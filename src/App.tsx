import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Layers,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import {
  CHART_ASPECTS,
  CHART_STAGES,
  PLANETS,
  formatLongitudeZh,
  getHouseForLongitude,
  type SelectedChartElement,
} from "./data/natalChartData";
import {
  NatalChartWheel,
  type AspectFilterMode,
} from "./components/NatalChartWheel";
import { ElementInspector } from "./components/ElementInspector";
import { VideoStudio } from "./components/VideoStudio";
import { PlanetGlyph } from "./components/ZodiacGlyph";

type PlaybackSpeed = 0.75 | 1 | 1.5;

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [loopPlayback, setLoopPlayback] = useState<boolean>(true);
  const [focusCurrentLayer, setFocusCurrentLayer] = useState<boolean>(false);
  const [aspectFilter, setAspectFilter] = useState<AspectFilterMode>("all");
  const [selectedElement, setSelectedElement] =
    useState<SelectedChartElement | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeStage = CHART_STAGES[currentStep - 1] ?? CHART_STAGES[0];

  // Auto-advance choreography across the 7 assembly steps
  useEffect(() => {
    if (!isPlaying) return;

    const baseMs = activeStage.durationMs;
    const waitMs = Math.round(baseMs / speed);

    const timer = window.setTimeout(() => {
      if (currentStep < CHART_STAGES.length) {
        setCurrentStep((prev) => prev + 1);
      } else if (loopPlayback) {
        setCurrentStep(1);
      } else {
        setIsPlaying(false);
      }
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStep, speed, loopPlayback, activeStage.durationMs]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && currentStep === CHART_STAGES.length) {
        setCurrentStep(1);
      }
      return !prev;
    });
  }, [currentStep]);

  const handlePrevStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => (prev > 1 ? prev - 1 : CHART_STAGES.length));
  }, []);

  const handleNextStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => (prev < CHART_STAGES.length ? prev + 1 : 1));
  }, []);

  const handleReset = useCallback(() => {
    setSelectedElement(null);
    setCurrentStep(1);
    setIsPlaying(true);
  }, []);

  const handleSelectStage = useCallback((step: number) => {
    setIsPlaying(false);
    setCurrentStep(step);
    setSelectedElement(null);
  }, []);

  const handleExportSvg = useCallback(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const cloned = svgEl.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    cloned.setAttribute("width", "1200");
    cloned.setAttribute("height", "1200");

    const bgRect = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "rect"
    );
    bgRect.setAttribute("width", "1000");
    bgRect.setAttribute("height", "1000");
    bgRect.setAttribute("fill", "#060B18");
    cloned.insertBefore(bgRect, cloned.firstChild);

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(cloned);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `natal-chart-p10-step-${String(currentStep).padStart(
      2,
      "0"
    )}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [currentStep]);

  const handleInspectFromTable = useCallback(
    (element: SelectedChartElement, requiredStep: number) => {
      setIsPlaying(false);
      setCurrentStep((prev) => (prev < requiredStep ? requiredStep : prev));
      setSelectedElement(element);
      const stageEl = document.getElementById("stage");
      stageEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    []
  );

  return (
    <div className="min-h-screen bg-[#060B18] text-[#F4F1EA]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5C170]/14 bg-[#060B18]/92 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#stage"
            className="font-display text-xl font-semibold tracking-wide text-[#F5DC9B] whitespace-nowrap shrink-0"
          >
            星盘结构演示
          </a>

          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-7 text-sm text-[#CBD5E1]"
          >
            <a
              href="#stage"
              className="hover:text-[#F5DC9B] transition-colors whitespace-nowrap shrink-0"
            >
              动态演示
            </a>
            <a
              href="#layers"
              className="hover:text-[#F5DC9B] transition-colors whitespace-nowrap shrink-0"
            >
              七层拆解
            </a>
            <a
              href="#aspects"
              className="hover:text-[#F5DC9B] transition-colors whitespace-nowrap shrink-0"
            >
              星体与相位
            </a>
            <a
              href="#video-studio"
              className="hover:text-[#F5DC9B] transition-colors whitespace-nowrap shrink-0"
            >
              视频工坊
            </a>
          </nav>

          <a
            href="#video-studio"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E5C170] text-[#060B18] hover:bg-[#F0D188] transition-colors whitespace-nowrap shrink-0"
          >
            生成教学视频
          </a>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Main Two-Zone Educational Sandbox */}
        <section id="stage" className="pt-8 pb-14 scroll-mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-2">
                <span>单元一</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#E5C170]">
                  P10 星盘基础
                </span>
                <span aria-hidden="true">·</span>
                <span>2D 极简矢量动态演示</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F1EA] tracking-tight text-balance">
                本命星盘七层结构装配演示
              </h1>
            </div>
            <p className="text-sm text-[#94A3B8] max-w-lg leading-relaxed">
              从空白金色基准圆出发，按天球投影逻辑依次装配黄道刻度、十二星座、不等宽宫位、行星落位、四轴与内部相位网。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {/* Left Zone: Interactive Stage (7/12) */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E5C170]/16 bg-[#070E21]/90 p-5 sm:p-7">
              {/* Stage Top Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-3 border-b border-[#E5C170]/10">
                <div className="flex items-center gap-2.5 text-xs text-[#CBD5E1]">
                  <span className="font-mono-tabular text-[#E5C170] font-medium">
                    {activeStage.code} / 07
                  </span>
                  <span aria-hidden="true" className="text-[#475569]">
                    /
                  </span>
                  <span className="font-medium text-[#F4F1EA]">
                    {activeStage.titleZh}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {currentStep >= 7 && (
                    <div
                      className="flex items-center gap-0.5 p-0.5 rounded-md bg-[#060B18] border border-[#E5C170]/18"
                      role="group"
                      aria-label="相位筛选"
                    >
                      {(
                        [
                          { id: "all", label: "全部" },
                          { id: "harmonious", label: "和谐" },
                          { id: "challenging", label: "张力" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAspectFilter(opt.id)}
                          className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                            aspectFilter === opt.id
                              ? "bg-[#E5C170]/20 text-[#F5DC9B]"
                              : "text-[#94A3B8] hover:text-[#F4F1EA]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setFocusCurrentLayer((v) => !v)}
                    aria-pressed={focusCurrentLayer}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      focusCurrentLayer
                        ? "border-[#E5C170]/60 bg-[#E5C170]/15 text-[#F5DC9B]"
                        : "border-[#E5C170]/18 text-[#94A3B8] hover:text-[#F4F1EA]"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>高亮当前层</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border border-[#E5C170]/18 text-[#CBD5E1] hover:text-[#F5DC9B] hover:border-[#E5C170]/45 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出 SVG</span>
                  </button>
                </div>
              </div>

              {/* Centerpiece Animated Natal Chart Wheel */}
              <div className="py-2 flex-1 flex items-center justify-center">
                <NatalChartWheel
                  currentStep={currentStep}
                  selectedElement={selectedElement}
                  onSelectElement={setSelectedElement}
                  aspectFilter={aspectFilter}
                  focusCurrentLayer={focusCurrentLayer}
                  svgRef={svgRef}
                />
              </div>

              {/* Stage Footer Legend */}
              <div className="pt-4 mt-2 border-t border-[#E5C170]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
                <span>
                  交互提示：点击盘面任意星座、宫位、星体、四轴或相位线即可查看详解
                </span>
                <div className="flex items-center gap-4 font-mono-tabular">
                  <span className="text-[#68C4E0]">△ 120° / ⚹ 60° 和谐</span>
                  <span className="text-[#E67E62]">□ 90° / ☍ 180° 张力</span>
                </div>
              </div>
            </div>

            {/* Right Zone: Control & Concept Deck (5/12) */}
            <aside className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5C170]/16 bg-[#0A1226]/90 p-5 sm:p-6">
              <div>
                {/* Playback Transport Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E5C170]/14">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E5C170] text-[#060B18] text-xs font-semibold hover:bg-[#F0D188] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>暂停</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>播放演示</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handlePrevStep}
                      aria-label="上一步"
                      className="p-2 rounded-lg border border-[#E5C170]/20 text-[#CBD5E1] hover:text-[#F5DC9B] hover:border-[#E5C170]/45 transition-colors"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      aria-label="下一步"
                      className="p-2 rounded-lg border border-[#E5C170]/20 text-[#CBD5E1] hover:text-[#F5DC9B] hover:border-[#E5C170]/45 transition-colors"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="从第一步重播"
                      className="p-2 rounded-lg border border-[#E5C170]/20 text-[#CBD5E1] hover:text-[#F5DC9B] hover:border-[#E5C170]/45 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-0.5 p-0.5 rounded-md bg-[#060B18] border border-[#E5C170]/15"
                      role="group"
                      aria-label="播放倍速"
                    >
                      {([0.75, 1, 1.5] as PlaybackSpeed[]).map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSpeed(val)}
                          className={`px-2 py-1 text-xs font-mono-tabular rounded transition-colors ${
                            speed === val
                              ? "bg-[#1A294B] text-[#F5DC9B]"
                              : "text-[#94A3B8] hover:text-[#F4F1EA]"
                          }`}
                        >
                          {val}×
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLoopPlayback((v) => !v)}
                      aria-pressed={loopPlayback}
                      title="循环演示"
                      className={`p-2 rounded-md border transition-colors ${
                        loopPlayback
                          ? "border-[#E5C170]/50 bg-[#E5C170]/12 text-[#F5DC9B]"
                          : "border-[#E5C170]/15 text-[#64748B] hover:text-[#CBD5E1]"
                      }`}
                    >
                      <Repeat className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 7-Step Sequential Timeline */}
                <div className="py-4">
                  <ol className="divide-y divide-[#E5C170]/10">
                    {CHART_STAGES.map((stage) => {
                      const isCurrent = currentStep === stage.step;
                      const isAssembled = currentStep >= stage.step;
                      return (
                        <li key={stage.step}>
                          <button
                            type="button"
                            onClick={() => handleSelectStage(stage.step)}
                            className={`w-full text-left py-2.5 px-2.5 rounded-lg flex items-start gap-3 transition-colors ${
                              isCurrent
                                ? "bg-[#E5C170]/12 text-[#F4F1EA]"
                                : "hover:bg-white/[0.03] text-[#CBD5E1]"
                            }`}
                          >
                            <span
                              className={`font-mono-tabular text-xs pt-0.5 shrink-0 ${
                                isCurrent
                                  ? "text-[#F5DC9B] font-semibold"
                                  : isAssembled
                                  ? "text-[#E5C170]/70"
                                  : "text-[#64748B]"
                              }`}
                            >
                              {stage.code}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-sm font-medium truncate ${
                                    isCurrent
                                      ? "text-[#FFF3D1]"
                                      : isAssembled
                                      ? "text-[#E2E8F0]"
                                      : "text-[#94A3B8]"
                                  }`}
                                >
                                  {stage.titleZh}
                                </span>
                                <span className="text-[11px] font-mono-tabular text-[#64748B] shrink-0">
                                  {isCurrent
                                    ? "当前演示"
                                    : isAssembled
                                    ? "已装配"
                                    : "待展开"}
                                </span>
                              </div>
                              <p className="text-xs text-[#94A3B8] truncate mt-0.5">
                                {stage.summary}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Contextual P10 Concept & Element Inspector */}
              <ElementInspector
                currentStep={currentStep}
                selectedElement={selectedElement}
                onClearSelection={() => setSelectedElement(null)}
              />
            </aside>
          </div>
        </section>

        {/* Section 2: 7-Layer Assembly Logic Breakdown */}
        <section
          id="layers"
          className="border-t border-[#E5C170]/15 py-12 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-mono-tabular text-[#E5C170]/85 mb-2">
                P10 画面脚本与教学逻辑
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] text-balance">
                七层星盘装配序列拆解
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8]">
              点击任意步骤卡片，上方星盘将即刻定位至该装配层级
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CHART_STAGES.map((stage) => {
              const isActive = currentStep === stage.step;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => {
                    handleSelectStage(stage.step);
                    document
                      .getElementById("stage")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`text-left rounded-xl p-5 border transition-colors flex flex-col justify-between ${
                    isActive
                      ? "border-[#E5C170]/60 bg-[#0F1B36]"
                      : "border-[#E5C170]/14 bg-[#0A1226]/70 hover:border-[#E5C170]/35"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono-tabular text-xs text-[#E5C170]">
                        {stage.code}.
                      </span>
                      <span className="text-[11px] font-mono-tabular text-[#64748B]">
                        {stage.titleEn}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#F4F1EA] mb-2">
                      {stage.titleZh}
                    </h3>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      {stage.conceptNote}
                    </p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#E5C170]/10 text-[11px] text-[#94A3B8]">
                    {stage.visualCue}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Tabular Planets & Aspects Reference */}
        <section
          id="aspects"
          className="border-t border-[#E5C170]/15 py-12 scroll-mt-20"
        >
          <div className="mb-8">
            <p className="text-xs font-mono-tabular text-[#E5C170]/85 mb-2">
              演示星盘数据实参 · ASC 天秤 14° · MC 巨蟹 18°
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] text-balance">
              星体落位与几何相位图谱
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Planets Table */}
            <div className="lg:col-span-6 rounded-xl border border-[#E5C170]/15 bg-[#0A1226]/75 overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5C170]/12 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#F4F1EA]">
                  十颗主要星体落位（点击在盘面高亮）
                </h3>
                <span className="text-xs font-mono-tabular text-[#94A3B8]">
                  共 {PLANETS.length} 颗
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E5C170]/10 text-xs text-[#94A3B8]">
                      <th className="py-2.5 px-5 font-medium">星体</th>
                      <th className="py-2.5 px-3 font-medium">黄道落座</th>
                      <th className="py-2.5 px-3 font-medium">宫位</th>
                      <th className="py-2.5 px-5 font-medium">核心职能</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5C170]/8">
                    {PLANETS.map((planet) => {
                      const house = getHouseForLongitude(planet.longitude);
                      const isSelected =
                        selectedElement?.kind === "planet" &&
                        selectedElement.data.id === planet.id;
                      return (
                        <tr
                          key={planet.id}
                          onClick={() =>
                            handleInspectFromTable(
                              { kind: "planet", data: planet },
                              5
                            )
                          }
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#E5C170]/14"
                              : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <td className="py-2.5 px-5 font-medium text-[#F4F1EA] whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <PlanetGlyph
                                id={planet.id}
                                size={16}
                                className="text-[#E5C170]"
                              />
                              <span>{planet.nameZh}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-xs text-[#F5DC9B] whitespace-nowrap">
                            {formatLongitudeZh(planet.longitude)}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-xs text-[#CBD5E1] whitespace-nowrap">
                            第 {house.number} 宫 ({house.roman})
                          </td>
                          <td className="py-2.5 px-5 text-xs text-[#94A3B8]">
                            {planet.roleZh}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Aspects Table */}
            <div className="lg:col-span-6 rounded-xl border border-[#E5C170]/15 bg-[#0A1226]/75 overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5C170]/12 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#F4F1EA]">
                  内部几何相位连线（点击在盘面高亮）
                </h3>
                <span className="text-xs font-mono-tabular text-[#94A3B8]">
                  共 {CHART_ASPECTS.length} 组
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E5C170]/10 text-xs text-[#94A3B8]">
                      <th className="py-2.5 px-5 font-medium">星体组合</th>
                      <th className="py-2.5 px-3 font-medium">相位</th>
                      <th className="py-2.5 px-3 font-medium">夹角 / 容许度</th>
                      <th className="py-2.5 px-5 font-medium">属性</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5C170]/8">
                    {CHART_ASPECTS.map((aspect) => {
                      const pA = PLANETS.find((p) => p.id === aspect.from);
                      const pB = PLANETS.find((p) => p.id === aspect.to);
                      const isSelected =
                        selectedElement?.kind === "aspect" &&
                        selectedElement.data.id === aspect.id;

                      return (
                        <tr
                          key={aspect.id}
                          onClick={() =>
                            handleInspectFromTable(
                              { kind: "aspect", data: aspect },
                              7
                            )
                          }
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#E5C170]/14"
                              : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <td className="py-2.5 px-5 font-medium text-[#F4F1EA] whitespace-nowrap">
                            {pA?.nameZh} — {pB?.nameZh}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-[#E2E8F0] whitespace-nowrap">
                            {aspect.symbol} {aspect.labelZh}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-xs text-[#CBD5E1] whitespace-nowrap">
                            {aspect.actualAngle}° / ±{aspect.orb}°
                          </td>
                          <td
                            className={`py-2.5 px-5 text-xs whitespace-nowrap ${
                              aspect.harmony === "harmonious"
                                ? "text-[#68C4E0]"
                                : aspect.harmony === "challenging"
                                ? "text-[#E67E62]"
                                : "text-[#E5C170]"
                            }`}
                          >
                            {aspect.harmony === "harmonious"
                              ? "和谐流动"
                              : aspect.harmony === "challenging"
                              ? "催化张力"
                              : "聚焦合相"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: AI Video Generation Studio */}
        <VideoStudio />
      </main>

      <footer className="border-t border-[#E5C170]/12 py-8">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>单元一：星盘结构动态演示（P10 星盘基础）</span>
          <div className="flex items-center gap-6">
            <a href="#stage" className="hover:text-[#CBD5E1] transition-colors">
              返回星盘演示
            </a>
            <a
              href="#video-studio"
              className="hover:text-[#CBD5E1] transition-colors"
            >
              视频生成工坊
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
