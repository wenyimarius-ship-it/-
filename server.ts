import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

type AspectRatio = "16:9" | "9:16";
type VideoResolution = "360p" | "720p" | "1080p" | "4k";

interface StoredVideo {
  id: string;
  buffer: Buffer;
  mimeType: string;
  aspectRatio: AspectRatio;
  duration: string;
  resolution: VideoResolution;
  createdAt: number;
}

const MAX_CACHED_VIDEOS = 8;
const videoStore = new Map<string, StoredVideo>();

function cacheVideo(entry: StoredVideo): void {
  if (videoStore.size >= MAX_CACHED_VIDEOS) {
    const oldestKey = videoStore.keys().next().value;
    if (oldestKey) {
      videoStore.delete(oldestKey);
    }
  }
  videoStore.set(entry.id, entry);
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error(
        "未检测到 GEMINI_API_KEY。请在 AI Studio 的 Settings > Secrets 中配置已启用计费的 API Key。"
      ),
      { statusCode: 400, errorCode: "API_KEY_MISSING" }
    );
  }
  return new GoogleGenAI({ apiKey });
}

function normalizeAspectRatio(value: unknown): AspectRatio {
  return value === "9:16" ? "9:16" : "16:9";
}

function normalizeResolution(value: unknown): VideoResolution {
  if (value === "360p" || value === "720p" || value === "1080p" || value === "4k") {
    return value;
  }
  return "720p";
}

function normalizeDuration(value: unknown, maxSeconds = 15): string {
  const raw = typeof value === "string" ? value.trim() : "";
  const match = raw.match(/^(\d+)s$/);
  if (!match) return "10s";
  const sec = Number(match[1]);
  if (Number.isNaN(sec) || sec < 3 || sec > maxSeconds) return "10s";
  return `${sec}s`;
}

function parseApiError(err: unknown): {
  status: number;
  message: string;
  code: string;
  hint?: string;
} {
  const errorObj = err as {
    status?: number;
    statusCode?: number;
    errorCode?: string;
    message?: string;
  };
  const rawMessage = errorObj?.message || "视频生成请求失败，请稍后重试。";
  const status = errorObj?.status || errorObj?.statusCode || 500;

  if (
    errorObj?.errorCode === "API_KEY_MISSING" ||
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    status === 403
  ) {
    return {
      status: status === 400 ? 400 : 403,
      code: "BILLING_OR_KEY_REQUIRED",
      message: rawMessage,
      hint: "gemini-omni-1.2-flash 属于计费模型，请在 AI Studio 的 Settings > Secrets 中配置已启用计费（Paid Tier）的 GEMINI_API_KEY。",
    };
  }

  if (rawMessage.includes("RESOURCE_EXHAUSTED") || status === 429) {
    return {
      status: 429,
      code: "RESOURCE_EXHAUSTED",
      message: rawMessage,
      hint: "当前配额已耗尽或免费密钥不支持该计费模型，请在 Settings > Secrets 中切换为已启用计费的 API Key。",
    };
  }

  if (rawMessage.includes("NOT_FOUND") || status === 404) {
    return {
      status: 404,
      code: "MODEL_NOT_FOUND",
      message: rawMessage,
      hint: "未能访问 gemini-omni-1.2-flash 模型，请确认您的账号与项目已开通视频生成权限。",
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: "GENERATION_FAILED",
    message: rawMessage,
  };
}

async function extractVideoPayload(
  interaction: {
    id?: string;
    output_video?: { data?: string; uri?: string; mime_type?: string } | null;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; uri?: string; mime_type?: string }>;
    }>;
  },
  meta: {
    aspectRatio: AspectRatio;
    duration: string;
    resolution: VideoResolution;
  }
): Promise<{
  interactionId: string;
  videoUrl: string;
  mimeType: string;
  aspectRatio: AspectRatio;
  duration: string;
  resolution: VideoResolution;
}> {
  let videoPart = interaction.output_video ?? null;

  if (!videoPart && Array.isArray(interaction.steps)) {
    for (let i = interaction.steps.length - 1; i >= 0; i--) {
      const step = interaction.steps[i];
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        const found = step.content.find((item) => item.type === "video");
        if (found) {
          videoPart = found;
          break;
        }
      }
    }
  }

  if (!videoPart || (!videoPart.data && !videoPart.uri)) {
    throw new Error("模型已返回响应，但未包含可用的视频输出数据。");
  }

  const interactionId = interaction.id || `vid_${Date.now()}`;
  const mimeType = videoPart.mime_type || "video/mp4";

  if (videoPart.data) {
    const buffer = Buffer.from(videoPart.data, "base64");
    cacheVideo({
      id: interactionId,
      buffer,
      mimeType,
      aspectRatio: meta.aspectRatio,
      duration: meta.duration,
      resolution: meta.resolution,
      createdAt: Date.now(),
    });

    return {
      interactionId,
      videoUrl: `/api/video/stream/${encodeURIComponent(interactionId)}`,
      mimeType,
      aspectRatio: meta.aspectRatio,
      duration: meta.duration,
      resolution: meta.resolution,
    };
  }

  return {
    interactionId,
    videoUrl: videoPart.uri as string,
    mimeType,
    aspectRatio: meta.aspectRatio,
    duration: meta.duration,
    resolution: meta.resolution,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      model: "gemini-omni-1.2-flash",
      hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post("/api/video/generate", async (req: Request, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
      if (!prompt) {
        res.status(400).json({
          code: "INVALID_PROMPT",
          error: "请提供有效的视频生成提示词。",
        });
        return;
      }

      const aspectRatio = normalizeAspectRatio(req.body?.aspectRatio);
      const duration = normalizeDuration(req.body?.duration, 15);
      const resolution = normalizeResolution(req.body?.resolution);

      const ai = getGenAIClient();
      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          input: prompt,
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: aspectRatio,
            duration,
            resolution,
          },
        } as unknown as Parameters<typeof ai.interactions.create>[0],
        { timeout: 300000 }
      );

      const payload = await extractVideoPayload(
        interaction as unknown as Parameters<typeof extractVideoPayload>[0],
        { aspectRatio, duration, resolution }
      );
      res.json(payload);
    } catch (err) {
      const parsed = parseApiError(err);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
        hint: parsed.hint,
      });
    }
  });

  app.post("/api/video/edit", async (req: Request, res: Response) => {
    try {
      const previousInteractionId =
        typeof req.body?.previousInteractionId === "string"
          ? req.body.previousInteractionId.trim()
          : "";
      const instruction =
        typeof req.body?.instruction === "string" ? req.body.instruction.trim() : "";

      if (!previousInteractionId || !instruction) {
        res.status(400).json({
          code: "INVALID_EDIT_REQUEST",
          error: "缺少上一轮视频交互 ID 或修改指令。",
        });
        return;
      }

      const aspectRatio = normalizeAspectRatio(req.body?.aspectRatio);
      const duration = normalizeDuration(req.body?.duration, 15);
      const resolution = normalizeResolution(req.body?.resolution);

      const ai = getGenAIClient();
      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          previous_interaction_id: previousInteractionId,
          input: instruction,
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: aspectRatio,
            resolution,
          },
        } as unknown as Parameters<typeof ai.interactions.create>[0],
        { timeout: 300000 }
      );

      const payload = await extractVideoPayload(
        interaction as unknown as Parameters<typeof extractVideoPayload>[0],
        { aspectRatio, duration, resolution }
      );
      res.json(payload);
    } catch (err) {
      const parsed = parseApiError(err);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
        hint: parsed.hint,
      });
    }
  });

  app.post("/api/video/extend", async (req: Request, res: Response) => {
    try {
      const previousInteractionId =
        typeof req.body?.previousInteractionId === "string"
          ? req.body.previousInteractionId.trim()
          : "";
      const instruction =
        typeof req.body?.instruction === "string" && req.body.instruction.trim()
          ? req.body.instruction.trim()
          : "Extend this video seamlessly: gently pulse the golden geometric aspect lines across the natal chart center.";

      if (!previousInteractionId) {
        res.status(400).json({
          code: "INVALID_EXTEND_REQUEST",
          error: "缺少可供延展的视频交互 ID。",
        });
        return;
      }

      const aspectRatio = normalizeAspectRatio(req.body?.aspectRatio);
      const duration = normalizeDuration(req.body?.duration || "8s", 10);
      const resolution = normalizeResolution(req.body?.resolution);

      const ai = getGenAIClient();
      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          previous_interaction_id: previousInteractionId,
          input: instruction,
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: aspectRatio,
            duration,
            resolution,
          },
        } as unknown as Parameters<typeof ai.interactions.create>[0],
        { timeout: 300000 }
      );

      const payload = await extractVideoPayload(
        interaction as unknown as Parameters<typeof extractVideoPayload>[0],
        { aspectRatio, duration, resolution }
      );
      res.json(payload);
    } catch (err) {
      const parsed = parseApiError(err);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
        hint: parsed.hint,
      });
    }
  });

  app.get("/api/video/stream/:id", (req: Request, res: Response) => {
    const id = req.params.id;
    const stored = videoStore.get(id);
    if (!stored) {
      res.status(404).json({ error: "视频缓存已过期或不存在，请重新生成。" });
      return;
    }

    const total = stored.buffer.length;
    res.setHeader("Content-Type", stored.mimeType);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "private, max-age=3600");

    if (req.query.download === "1") {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="natal-chart-p10-${stored.aspectRatio.replace(":", "x")}.mp4"`
      );
    }

    const range = req.headers.range;
    if (range) {
      const match = range.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
        if (start >= 0 && start <= end && end < total) {
          res.status(206);
          res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
          res.setHeader("Content-Length", String(end - start + 1));
          res.end(stored.buffer.subarray(start, end + 1));
          return;
        }
      }
    }

    res.setHeader("Content-Length", String(total));
    res.end(stored.buffer);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Natal Chart P10 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
