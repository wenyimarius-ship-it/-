import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Film,
  Loader2,
  PlusCircle,
  RotateCcw,
  Wand2,
} from "lucide-react";
import { DEFAULT_VIDEO_PROMPT } from "../data/natalChartData";

type AspectRatio = "16:9" | "9:16";
type VideoResolution = "720p" | "1080p" | "4k";
type VideoDuration = "5s" | "10s" | "15s";

interface GeneratedVideoResult {
  interactionId: string;
  videoUrl: string;
  mimeType: string;
  aspectRatio: AspectRatio;
  duration: string;
  resolution: string;
  promptSummary: string;
}

interface ApiErrorPayload {
  code?: string;
  error?: string;
  hint?: string;
}

export const VideoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState<string>(DEFAULT_VIDEO_PROMPT);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [duration, setDuration] = useState<VideoDuration>("10s");
  const [resolution, setResolution] = useState<VideoResolution>("720p");

  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeOperation, setActiveOperation] = useState<
    "generate" | "edit" | "extend" | null
  >(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorState, setErrorState] = useState<ApiErrorPayload | null>(null);
  const [result, setResult] = useState<GeneratedVideoResult | null>(null);

  const [followUpInstruction, setFollowUpInstruction] = useState("");

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = prompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleGenerateVideo = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setActiveOperation("generate");
    setErrorState(null);

    try {
      const response = await fetch("/api/video/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
          duration,
          resolution,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorState({
          code: data.code,
          error: data.error || "视频生成请求失败。",
          hint: data.hint,
        });
        return;
      }

      setResult({
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || "video/mp4",
        aspectRatio: data.aspectRatio || aspectRatio,
        duration: data.duration || duration,
        resolution: data.resolution || resolution,
        promptSummary: prompt.trim().slice(0, 96),
      });
    } catch (err) {
      setErrorState({
        code: "NETWORK_ERROR",
        error:
          err instanceof Error
            ? err.message
            : "无法连接至视频生成服务，请检查网络或服务状态。",
      });
    } finally {
      setIsGenerating(false);
      setActiveOperation(null);
    }
  };

  const handleEditVideo = async () => {
    if (!result?.interactionId || !followUpInstruction.trim() || isGenerating) {
      return;
    }
    setIsGenerating(true);
    setActiveOperation("edit");
    setErrorState(null);

    try {
      const response = await fetch("/api/video/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previousInteractionId: result.interactionId,
          instruction: followUpInstruction.trim(),
          aspectRatio: result.aspectRatio,
          resolution,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorState({
          code: data.code,
          error: data.error || "视频编辑请求失败。",
          hint: data.hint,
        });
        return;
      }

      setResult({
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || "video/mp4",
        aspectRatio: data.aspectRatio || result.aspectRatio,
        duration: data.duration || result.duration,
        resolution: data.resolution || resolution,
        promptSummary: followUpInstruction.trim(),
      });
      setFollowUpInstruction("");
    } catch (err) {
      setErrorState({
        code: "NETWORK_ERROR",
        error: err instanceof Error ? err.message : "编辑请求失败。",
      });
    } finally {
      setIsGenerating(false);
      setActiveOperation(null);
    }
  };

  const handleExtendVideo = async () => {
    if (!result?.interactionId || isGenerating) return;
    setIsGenerating(true);
    setActiveOperation("extend");
    setErrorState(null);

    const instruction =
      followUpInstruction.trim() ||
      "Extend this video smoothly: keep the completed golden natal chart centered while subtle geometric aspect lines pulse softly across the midnight blue background.";

    try {
      const response = await fetch("/api/video/extend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previousInteractionId: result.interactionId,
          instruction,
          aspectRatio: result.aspectRatio,
          duration: "8s",
          resolution,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorState({
          code: data.code,
          error: data.error || "视频续写延展失败。",
          hint: data.hint,
        });
        return;
      }

      setResult({
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || "video/mp4",
        aspectRatio: data.aspectRatio || result.aspectRatio,
        duration: data.duration || "8s",
        resolution: data.resolution || resolution,
        promptSummary: instruction,
      });
      setFollowUpInstruction("");
    } catch (err) {
      setErrorState({
        code: "NETWORK_ERROR",
        error: err instanceof Error ? err.message : "续写请求失败。",
      });
    } finally {
      setIsGenerating(false);
      setActiveOperation(null);
    }
  };

  return (
    <section
      id="video-studio"
      className="border-t border-[#E5C170]/15 pt-12 pb-16 scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-mono-tabular text-[#E5C170]/85 mb-2">
            动态教学片生成 · Gemini Omni Flash
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] text-balance">
            星盘结构动态视频工坊
          </h2>
        </div>
        <p className="text-sm text-[#94A3B8] max-w-xl">
          支持一键复制 P10 标准分镜提示词，或直接调用服务端视频生成接口渲染
          16:9 课件横屏 / 9:16 短视频竖屏教学动画。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Prompt & Generation Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5C170]/18 bg-[#0A1226]/90 p-6">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label
                  htmlFor="video-prompt-input"
                  className="text-sm font-medium text-[#F4F1EA]"
                >
                  画面分镜提示词（复制指令）
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPrompt(DEFAULT_VIDEO_PROMPT)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
                    title="恢复 P10 默认提示词"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>恢复默认</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#E5C170]/30 text-[#F5DC9B] hover:bg-[#E5C170]/12 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制指令</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <textarea
                id="video-prompt-input"
                rows={7}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
                className="w-full rounded-lg border border-[#E5C170]/20 bg-[#060B18] px-3.5 py-3 text-sm leading-relaxed text-[#E2E8F0] placeholder:text-[#64748B] focus:border-[#E5C170]/70 focus:outline-none resize-y disabled:opacity-60"
                placeholder="输入星盘动画分镜英文或中文提示词..."
              />
            </div>

            {/* Aspect Ratio Selector */}
            <div>
              <span className="block text-xs text-[#94A3B8] mb-2">
                画面比例（Aspect Ratio）
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#060B18] border border-[#E5C170]/15">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setAspectRatio("16:9")}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    aspectRatio === "16:9"
                      ? "bg-[#E5C170] text-[#060B18]"
                      : "text-[#CBD5E1] hover:text-[#F4F1EA]"
                  }`}
                >
                  16:9 横屏课件
                </button>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setAspectRatio("9:16")}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    aspectRatio === "9:16"
                      ? "bg-[#E5C170] text-[#060B18]"
                      : "text-[#CBD5E1] hover:text-[#F4F1EA]"
                  }`}
                >
                  9:16 竖屏短视频
                </button>
              </div>
            </div>

            {/* Duration & Resolution Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="block text-xs text-[#94A3B8] mb-2">
                  时长（Duration）
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#060B18] border border-[#E5C170]/15">
                  {(["5s", "10s", "15s"] as VideoDuration[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setDuration(item)}
                      className={`py-1.5 text-xs font-mono-tabular rounded-md transition-colors ${
                        duration === item
                          ? "bg-[#19284A] text-[#F5DC9B] border border-[#E5C170]/35"
                          : "text-[#94A3B8] hover:text-[#F4F1EA]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#94A3B8] mb-2">
                  清晰度（Resolution）
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#060B18] border border-[#E5C170]/15">
                  {(["720p", "1080p", "4k"] as VideoResolution[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setResolution(item)}
                      className={`py-1.5 text-xs font-mono-tabular rounded-md transition-colors ${
                        resolution === item
                          ? "bg-[#19284A] text-[#F5DC9B] border border-[#E5C170]/35"
                          : "text-[#94A3B8] hover:text-[#F4F1EA]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-[#E5C170]/12">
            <button
              type="button"
              onClick={handleGenerateVideo}
              disabled={isGenerating || !prompt.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E5C170] text-[#060B18] text-sm font-semibold hover:bg-[#F0D188] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {isGenerating && activeOperation === "generate" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="tabular-nums">
                    正在渲染视频（{elapsedSec}s）…
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>生成教学视频（{aspectRatio}）</span>
                </>
              )}
            </button>
            <p className="mt-2.5 text-xs text-[#94A3B8] leading-relaxed">
              服务端将使用 <span className="font-mono-tabular text-[#CBD5E1]">gemini-omni-1.2-flash</span>{" "}
              实时生成视频，通常需要 30–120 秒，需在 Settings &gt; Secrets 中配置计费 API Key。
            </p>
          </div>
        </div>

        {/* Right: Video Preview & Multi-Turn Edit/Extend */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E5C170]/18 bg-[#080F22]/90 p-6">
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#E5C170]/12">
            <div className="text-sm font-medium text-[#F4F1EA]">
              生成预览画布
            </div>
            <div className="flex items-center gap-3 text-xs text-[#94A3B8] font-mono-tabular">
              <span>{result ? result.aspectRatio : aspectRatio}</span>
              <span aria-hidden="true">·</span>
              <span>{result ? result.resolution : resolution}</span>
              <span aria-hidden="true">·</span>
              <span>{result ? result.duration : duration}</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center min-h-[320px]">
            {errorState && (
              <div
                role="alert"
                className="w-full mb-5 rounded-lg border border-[#E67E62]/45 bg-[#261217]/80 p-4 text-left"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-[#F29C84] shrink-0 mt-0.5" />
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-sm font-medium text-[#FBD5CA]">
                      视频生成未能完成
                    </p>
                    <p className="text-xs text-[#E2B5AA] break-words leading-relaxed">
                      {errorState.error}
                    </p>
                    {errorState.hint && (
                      <p className="text-xs text-[#F5DC9B]/90 leading-relaxed pt-1">
                        解决建议：{errorState.hint}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {isGenerating ? (
              <div className="flex flex-col items-center justify-center text-center py-12 px-6">
                <div className="relative w-16 h-16 mb-5 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-[#E5C170]/25" />
                  <div className="absolute inset-0 rounded-full border-t-2 border-[#E5C170] animate-spin" />
                  <Film className="w-6 h-6 text-[#E5C170]" />
                </div>
                <p className="text-base font-medium text-[#F4F1EA] mb-1.5">
                  {activeOperation === "edit"
                    ? "正在按新指令精修视频画面…"
                    : activeOperation === "extend"
                    ? "正在无缝延展尾帧动画…"
                    : "正在生成星盘动态教学视频…"}
                </p>
                <p className="text-xs text-[#94A3B8] font-mono-tabular">
                  已用时 {elapsedSec}s · 比例 {aspectRatio} · 分辨率 {resolution}
                </p>
              </div>
            ) : result ? (
              <div className="w-full flex flex-col items-center gap-4">
                <div
                  className={`w-full overflow-hidden rounded-lg border border-[#E5C170]/25 bg-black flex items-center justify-center ${
                    result.aspectRatio === "9:16"
                      ? "max-w-[270px] aspect-[9/16]"
                      : "aspect-video"
                  }`}
                >
                  <video
                    key={result.videoUrl}
                    src={result.videoUrl}
                    controls
                    playsInline
                    loop
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-[#94A3B8] truncate max-w-md">
                    {result.promptSummary}
                  </p>
                  <a
                    href={
                      result.videoUrl.startsWith("/api/")
                        ? `${result.videoUrl}?download=1`
                        : result.videoUrl
                    }
                    download={`natal-chart-p10-${result.aspectRatio.replace(":", "x")}.mp4`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#E5C170]/35 text-[#F5DC9B] hover:bg-[#E5C170]/12 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>下载 MP4</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center justify-center text-center py-10 px-6 rounded-lg border border-dashed border-[#E5C170]/20 bg-[#060B18]/60">
                <div
                  className={`mb-5 rounded border border-[#E5C170]/25 bg-[#0A1328] flex items-center justify-center text-[#E5C170]/75 transition-all duration-300 ${
                    aspectRatio === "9:16" ? "w-16 h-28" : "w-32 h-18"
                  }`}
                >
                  <span className="text-xs font-mono-tabular">{aspectRatio}</span>
                </div>
                <p className="text-sm font-medium text-[#E2E8F0] mb-1.5">
                  等待生成教学视频
                </p>
                <p className="text-xs text-[#94A3B8] max-w-md leading-relaxed">
                  左侧已预填 P10 完整英文分镜脚本。选择 16:9 或 9:16 比例后点击「生成教学视频」，即可在此预览并下载成品 MP4。
                </p>
              </div>
            )}
          </div>

          {/* Multi-turn Edit & Extend Bar (visible once a video exists) */}
          {result && (
            <div className="mt-6 pt-5 border-t border-[#E5C170]/15 space-y-3">
              <label
                htmlFor="video-followup-input"
                className="block text-xs text-[#CBD5E1]"
              >
                多轮编辑或无缝延展当前视频（基于同一交互上下文）
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="video-followup-input"
                  type="text"
                  value={followUpInstruction}
                  onChange={(e) => setFollowUpInstruction(e.target.value)}
                  disabled={isGenerating}
                  placeholder="例如：将金色线条辉光调更柔和，并放慢四轴出现节奏…"
                  className="flex-1 rounded-lg border border-[#E5C170]/20 bg-[#060B18] px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#64748B] focus:border-[#E5C170]/65 focus:outline-none"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleEditVideo}
                    disabled={isGenerating || !followUpInstruction.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5C170]/35 text-xs font-medium text-[#F5DC9B] hover:bg-[#E5C170]/12 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>编辑画面</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExtendVideo}
                    disabled={isGenerating}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#68C4E0]/40 text-xs font-medium text-[#9BDDF2] hover:bg-[#68C4E0]/12 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>续写延展</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
