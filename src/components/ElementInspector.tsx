import React from "react";
import { X } from "lucide-react";
import {
  CHART_STAGES,
  PLANETS,
  formatLongitudeZh,
  getHouseForLongitude,
  getZodiacForLongitude,
  type SelectedChartElement,
} from "../data/natalChartData";
import { PlanetGlyph, ZodiacGlyph } from "./ZodiacGlyph";

interface ElementInspectorProps {
  currentStep: number;
  selectedElement: SelectedChartElement | null;
  onClearSelection: () => void;
}

export const ElementInspector: React.FC<ElementInspectorProps> = ({
  currentStep,
  selectedElement,
  onClearSelection,
}) => {
  const stage = CHART_STAGES[currentStep - 1] ?? CHART_STAGES[0];

  if (!selectedElement) {
    return (
      <div className="border-t border-[#E5C170]/15 pt-5">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs font-mono-tabular text-[#E5C170]/90">
            步骤 {stage.code} / 07 · {stage.titleEn}
          </p>
        </div>
        <h3 className="text-lg font-semibold text-[#F4F1EA] mb-2">
          {stage.titleZh}
        </h3>
        <p className="text-sm leading-relaxed text-[#CBD5E1] mb-3">
          {stage.conceptNote}
        </p>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          画面重点：{stage.visualCue}
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-[#E5C170]/25 pt-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          {selectedElement.kind === "zodiac" && (
            <span className="flex items-center justify-center w-9 h-9 rounded-md border border-[#E5C170]/35 bg-[#0C1730] text-[#E5C170] shrink-0">
              <ZodiacGlyph id={selectedElement.data.id} size={20} />
            </span>
          )}
          {selectedElement.kind === "planet" && (
            <span className="flex items-center justify-center w-9 h-9 rounded-md border border-[#E5C170]/35 bg-[#0C1730] text-[#E5C170] shrink-0">
              <PlanetGlyph id={selectedElement.data.id} size={20} />
            </span>
          )}
          {selectedElement.kind === "house" && (
            <span className="flex items-center justify-center w-9 h-9 rounded-md border border-[#E5C170]/35 bg-[#0C1730] text-[#E5C170] font-display text-lg font-semibold shrink-0">
              {selectedElement.data.roman}
            </span>
          )}
          {selectedElement.kind === "axis" && (
            <span className="flex items-center justify-center px-2 h-9 rounded-md border border-[#E5C170]/45 bg-[#E5C170]/15 text-[#F5DC9B] font-display text-sm font-bold tracking-wider shrink-0">
              {selectedElement.data.id}
            </span>
          )}
          {selectedElement.kind === "aspect" && (
            <span className="flex items-center justify-center w-9 h-9 rounded-md border border-[#E5C170]/35 bg-[#0C1730] text-[#F5DC9B] text-lg shrink-0">
              {selectedElement.data.symbol}
            </span>
          )}

          <div className="min-w-0">
            {selectedElement.kind === "zodiac" && (
              <>
                <h3 className="text-base font-semibold text-[#F4F1EA] truncate">
                  {selectedElement.data.nameZh} · {selectedElement.data.nameEn}
                </h3>
                <p className="text-xs text-[#94A3B8] font-mono-tabular">
                  {selectedElement.data.startLongitude}°–
                  {selectedElement.data.startLongitude + 30}° ·{" "}
                  {selectedElement.data.elementZh} ·{" "}
                  {selectedElement.data.modalityZh}星座
                </p>
              </>
            )}

            {selectedElement.kind === "house" && (
              <>
                <h3 className="text-base font-semibold text-[#F4F1EA] truncate">
                  第 {selectedElement.data.number} 宫 ·{" "}
                  {selectedElement.data.themeZh}
                </h3>
                <p className="text-xs text-[#94A3B8] font-mono-tabular">
                  宫头 {formatLongitudeZh(selectedElement.data.cuspLongitude)} ·
                  跨度 {selectedElement.data.spanDegrees}° ·{" "}
                  {selectedElement.data.typeZh}
                </p>
              </>
            )}

            {selectedElement.kind === "planet" && (
              <>
                <h3 className="text-base font-semibold text-[#F4F1EA] truncate">
                  {selectedElement.data.nameZh} · {selectedElement.data.nameEn}
                </h3>
                <p className="text-xs text-[#94A3B8] font-mono-tabular">
                  {formatLongitudeZh(selectedElement.data.longitude)} · 第{" "}
                  {getHouseForLongitude(selectedElement.data.longitude).number}{" "}
                  宫 · {selectedElement.data.categoryZh}
                </p>
              </>
            )}

            {selectedElement.kind === "axis" && (
              <>
                <h3 className="text-base font-semibold text-[#F4F1EA] truncate">
                  {selectedElement.data.nameZh} ({selectedElement.data.id})
                </h3>
                <p className="text-xs text-[#94A3B8] font-mono-tabular">
                  {formatLongitudeZh(selectedElement.data.longitude)} ·{" "}
                  {selectedElement.data.axisGroupZh}
                </p>
              </>
            )}

            {selectedElement.kind === "aspect" && (() => {
              const pA = PLANETS.find((p) => p.id === selectedElement.data.from);
              const pB = PLANETS.find((p) => p.id === selectedElement.data.to);
              return (
                <>
                  <h3 className="text-base font-semibold text-[#F4F1EA] truncate">
                    {pA?.nameZh} {selectedElement.data.symbol} {pB?.nameZh} ·{" "}
                    {selectedElement.data.labelZh}
                  </h3>
                  <p className="text-xs text-[#94A3B8] font-mono-tabular">
                    实测夹角 {selectedElement.data.actualAngle}° · 容许度误差{" "}
                    {selectedElement.data.orb}° ·{" "}
                    {selectedElement.data.harmony === "harmonious"
                      ? "和谐相位"
                      : selectedElement.data.harmony === "challenging"
                      ? "张力相位"
                      : "合相聚焦"}
                  </p>
                </>
              );
            })()}
          </div>
        </div>

        <button
          type="button"
          onClick={onClearSelection}
          aria-label="返回当前步骤说明"
          className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#F4F1EA] hover:bg-white/5 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {selectedElement.kind === "zodiac" && (
        <div className="space-y-1.5 text-sm text-[#CBD5E1] leading-relaxed">
          <p>核心特质：{selectedElement.data.keywords}</p>
          <p className="text-xs text-[#94A3B8]">
            守护行星：{selectedElement.data.rulerZh} · 在黄道 360° 中占固定 30°
            等分扇区。
          </p>
        </div>
      )}

      {selectedElement.kind === "house" && (
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          {selectedElement.data.detailZh}
        </p>
      )}

      {selectedElement.kind === "planet" && (
        <div className="space-y-1.5 text-sm text-[#CBD5E1] leading-relaxed">
          <p>{selectedElement.data.detailZh}</p>
          <p className="text-xs text-[#94A3B8]">
            主司职能：{selectedElement.data.roleZh} · 精准黄道经度{" "}
            <span className="font-mono-tabular text-[#E5C170]">
              {selectedElement.data.longitude}° (
              {getZodiacForLongitude(selectedElement.data.longitude).sign.nameEn}{" "}
              {Math.floor(
                getZodiacForLongitude(selectedElement.data.longitude).degreeInSign
              )}
              °)
            </span>
          </p>
        </div>
      )}

      {selectedElement.kind === "axis" && (
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          {selectedElement.data.detailZh}
        </p>
      )}

      {selectedElement.kind === "aspect" && (
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          {selectedElement.data.meaningZh}
        </p>
      )}
    </div>
  );
};
