import React, { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CARDINAL_AXES,
  CHART_ASPECTS,
  HOUSE_CUSPS,
  PLANETS,
  ZODIAC_SIGNS,
  describeSectorWedge,
  getZodiacForLongitude,
  longitudeToSvgAngle,
  polarToCartesian,
  type AspectConnection,
  type ElementKey,
  type SelectedChartElement,
} from "../data/natalChartData";
import { PlanetGlyph, ZodiacGlyph } from "./ZodiacGlyph";

export type AspectFilterMode = "all" | "harmonious" | "challenging";

interface NatalChartWheelProps {
  currentStep: number;
  selectedElement: SelectedChartElement | null;
  onSelectElement: (element: SelectedChartElement | null) => void;
  aspectFilter: AspectFilterMode;
  focusCurrentLayer: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

const CX = 500;
const CY = 500;
const R_AXIS_LABEL = 470;
const R_AXIS_TIP = 446;
const R_RULER_OUTER = 432;
const R_RULER_INNER = 408;
const R_ZODIAC_MID = 373;
const R_ZODIAC_INNER = 338;
const R_PLANET_GLYPH = 285;
const R_PLANET_DEG = 247;
const R_HOUSE_LABEL = 212;
const R_ASPECT_RING = 186;

const ELEMENT_STROKE: Record<ElementKey, string> = {
  fire: "#E5A952",
  earth: "#9BB57E",
  air: "#78BAD6",
  water: "#6D93D6",
};

const ELEMENT_TINT: Record<ElementKey, string> = {
  fire: "rgba(229, 169, 82, 0.08)",
  earth: "rgba(155, 181, 126, 0.07)",
  air: "rgba(120, 186, 214, 0.08)",
  water: "rgba(109, 147, 214, 0.08)",
};

function getAspectStroke(aspect: AspectConnection): {
  color: string;
  dashArray?: string;
  width: number;
} {
  switch (aspect.type) {
    case "trine":
      return { color: "#68C4E0", width: 1.8 };
    case "sextile":
      return { color: "#7ED3BC", dashArray: "5 4", width: 1.45 };
    case "square":
      return { color: "#E67E62", width: 1.8 };
    case "opposition":
      return { color: "#E8687B", width: 2.0 };
    case "conjunction":
      return { color: "#E5C170", width: 2.0 };
  }
}

export const NatalChartWheel: React.FC<NatalChartWheelProps> = ({
  currentStep,
  selectedElement,
  onSelectElement,
  aspectFilter,
  focusCurrentLayer,
  svgRef,
}) => {
  const rulerTicks = useMemo(() => {
    const items: Array<{
      deg: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      major: boolean;
      zodiacBoundary: boolean;
      mid: boolean;
    }> = [];
    for (let deg = 0; deg < 360; deg++) {
      const angle = longitudeToSvgAngle(deg);
      const zodiacBoundary = deg % 30 === 0;
      const major = deg % 10 === 0;
      const mid = deg % 5 === 0;
      const len = zodiacBoundary ? 24 : major ? 13 : mid ? 8.5 : 4.5;
      const p1 = polarToCartesian(CX, CY, R_RULER_OUTER, angle);
      const p2 = polarToCartesian(CX, CY, R_RULER_OUTER - len, angle);
      items.push({
        deg,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        major,
        zodiacBoundary,
        mid,
      });
    }
    return items;
  }, []);

  const filteredAspects = useMemo(() => {
    if (aspectFilter === "all") return CHART_ASPECTS;
    if (aspectFilter === "harmonious") {
      return CHART_ASPECTS.filter((a) => a.harmony === "harmonious");
    }
    return CHART_ASPECTS.filter((a) => a.harmony === "challenging");
  }, [aspectFilter]);

  const planetMap = useMemo(() => {
    return new Map(PLANETS.map((p) => [p.id, p]));
  }, []);

  const layerOpacity = (stepNum: number): number => {
    if (!focusCurrentLayer) return 1;
    if (currentStep === stepNum) return 1;
    return 0.28;
  };

  const selectedPlanetId =
    selectedElement?.kind === "planet" ? selectedElement.data.id : null;
  const selectedAspectId =
    selectedElement?.kind === "aspect" ? selectedElement.data.id : null;
  const selectedZodiacId =
    selectedElement?.kind === "zodiac" ? selectedElement.data.id : null;
  const selectedHouseNum =
    selectedElement?.kind === "house" ? selectedElement.data.number : null;
  const selectedAxisId =
    selectedElement?.kind === "axis" ? selectedElement.data.id : null;

  const ascPos = polarToCartesian(CX, CY, R_AXIS_TIP, longitudeToSvgAngle(CARDINAL_AXES[0].longitude));
  const dscPos = polarToCartesian(CX, CY, R_AXIS_TIP, longitudeToSvgAngle(CARDINAL_AXES[1].longitude));
  const mcPos = polarToCartesian(CX, CY, R_AXIS_TIP, longitudeToSvgAngle(CARDINAL_AXES[2].longitude));
  const icPos = polarToCartesian(CX, CY, R_AXIS_TIP, longitudeToSvgAngle(CARDINAL_AXES[3].longitude));

  return (
    <div className="relative w-full aspect-square max-w-[680px] mx-auto select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 1000 1000"
        className="w-full h-full overflow-visible"
        role="img"
        aria-label="单元一：本命星盘结构动态演示矢量图"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onSelectElement(null);
          }
        }}
      >
        <defs>
          <radialGradient id="midnight-disc" cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#0E1B38" />
            <stop offset="68%" stopColor="#081024" />
            <stop offset="100%" stopColor="#050A17" />
          </radialGradient>

          <linearGradient id="gold-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5DC9B" />
            <stop offset="50%" stopColor="#D6AE5A" />
            <stop offset="100%" stopColor="#9A7634" />
          </linearGradient>

          <filter id="soft-gold-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="aspect-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <marker
            id="axis-arrow"
            viewBox="0 0 12 12"
            refX="10"
            refY="6"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 1 2 L 10 6 L 1 10 L 3.4 6 Z" fill="#F2D48A" />
          </marker>
        </defs>

        {/* Subtle celestial backdrop disc */}
        <circle
          cx={CX}
          cy={CY}
          r={R_RULER_OUTER + 4}
          fill="url(#midnight-disc)"
          onClick={() => onSelectElement(null)}
        />

        {/* Delicate astronomical background guide circles */}
        <circle
          cx={CX}
          cy={CY}
          r={R_RULER_OUTER + 18}
          fill="none"
          stroke="rgba(229, 193, 112, 0.08)"
          strokeWidth="1"
          strokeDasharray="2 6"
        />

        {/* STAGE 1: Blank Glowing Golden Circle */}
        <g
          style={{
            opacity: layerOpacity(1),
            transition: "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <motion.circle
            cx={CX}
            cy={CY}
            r={R_RULER_OUTER}
            fill="none"
            stroke="url(#gold-ring-grad)"
            strokeWidth="2.2"
            filter="url(#soft-gold-glow)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.circle
            cx={CX}
            cy={CY}
            r={R_ZODIAC_INNER}
            fill="none"
            stroke="rgba(229, 193, 112, 0.45)"
            strokeWidth="1.25"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.0, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.circle
            cx={CX}
            cy={CY}
            r={R_ASPECT_RING}
            fill="rgba(7, 13, 29, 0.72)"
            stroke="rgba(229, 193, 112, 0.42)"
            strokeWidth="1.15"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          />
          {/* Subtle center Earth reference point */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            transition={{ duration: 0.7, delay: 0.5 }}
          >
            <circle cx={CX} cy={CY} r="4.5" fill="none" stroke="#E5C170" strokeWidth="1.1" />
            <line x1={CX - 9} y1={CY} x2={CX + 9} y2={CY} stroke="#E5C170" strokeWidth="0.9" />
            <line x1={CX} y1={CY - 9} x2={CX} y2={CY + 9} stroke="#E5C170" strokeWidth="0.9" />
          </motion.g>
        </g>

        {/* STAGE 2: 360-Degree Outer Ecliptic Ruler */}
        <AnimatePresence>
          {currentStep >= 2 && (
            <motion.g
              key="stage-2-ruler"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: layerOpacity(2), scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            >
              <circle
                cx={CX}
                cy={CY}
                r={R_RULER_INNER}
                fill="none"
                stroke="rgba(229, 193, 112, 0.55)"
                strokeWidth="1.2"
              />
              {rulerTicks.map((t) => (
                <line
                  key={t.deg}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={
                    t.zodiacBoundary
                      ? "#F0D188"
                      : t.major
                      ? "rgba(229, 193, 112, 0.78)"
                      : t.mid
                      ? "rgba(229, 193, 112, 0.48)"
                      : "rgba(180, 198, 224, 0.24)"
                  }
                  strokeWidth={t.zodiacBoundary ? 1.5 : t.major ? 1.15 : 0.75}
                />
              ))}

              {/* Every 30° degree markers on outer rim */}
              {Array.from({ length: 12 }, (_, idx) => {
                const deg = idx * 30;
                const angle = longitudeToSvgAngle(deg);
                const pos = polarToCartesian(CX, CY, R_RULER_OUTER + 13, angle);
                return (
                  <text
                    key={`deg-lbl-${deg}`}
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="rgba(218, 196, 146, 0.65)"
                    fontSize="10.5"
                    className="font-mono-tabular"
                  >
                    {deg}°
                  </text>
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STAGE 3: Twelve 30-Degree Zodiac Sign Segments */}
        <AnimatePresence>
          {currentStep >= 3 && (
            <motion.g
              key="stage-3-zodiac"
              initial={{ opacity: 0 }}
              animate={{ opacity: layerOpacity(3) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {ZODIAC_SIGNS.map((sign, idx) => {
                const wedgePath = describeSectorWedge(
                  CX,
                  CY,
                  R_ZODIAC_INNER,
                  R_RULER_INNER,
                  sign.startLongitude,
                  30
                );
                const midAngle = longitudeToSvgAngle(sign.startLongitude + 15);
                const glyphPos = polarToCartesian(CX, CY, R_ZODIAC_MID, midAngle);
                const isSelected = selectedZodiacId === sign.id;
                const startAngle = longitudeToSvgAngle(sign.startLongitude);
                const divInner = polarToCartesian(CX, CY, R_ZODIAC_INNER, startAngle);
                const divOuter = polarToCartesian(CX, CY, R_RULER_INNER, startAngle);

                // Element outer accent arc along R_RULER_INNER - 2
                const arcStart = polarToCartesian(
                  CX,
                  CY,
                  R_RULER_INNER - 2.5,
                  longitudeToSvgAngle(sign.startLongitude + 1.5)
                );
                const arcEnd = polarToCartesian(
                  CX,
                  CY,
                  R_RULER_INNER - 2.5,
                  longitudeToSvgAngle(sign.startLongitude + 28.5)
                );

                return (
                  <motion.g
                    key={sign.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: `${CX}px ${CY}px` }}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectElement({ kind: "zodiac", data: sign });
                    }}
                  >
                    <path
                      d={wedgePath}
                      fill={
                        isSelected
                          ? "rgba(229, 193, 112, 0.2)"
                          : ELEMENT_TINT[sign.element]
                      }
                      stroke={
                        isSelected
                          ? "#F2D48A"
                          : "rgba(229, 193, 112, 0.25)"
                      }
                      strokeWidth={isSelected ? 1.6 : 0.75}
                      className="transition-colors duration-200 hover:fill-[#E5C170]/16"
                    />
                    <path
                      d={`M ${arcStart.x.toFixed(2)} ${arcStart.y.toFixed(2)} A ${
                        R_RULER_INNER - 2.5
                      } ${R_RULER_INNER - 2.5} 0 0 0 ${arcEnd.x.toFixed(2)} ${arcEnd.y.toFixed(2)}`}
                      fill="none"
                      stroke={ELEMENT_STROKE[sign.element]}
                      strokeWidth={isSelected ? 3.2 : 2.1}
                      strokeOpacity={isSelected ? 1 : 0.65}
                    />
                    <line
                      x1={divInner.x}
                      y1={divInner.y}
                      x2={divOuter.x}
                      y2={divOuter.y}
                      stroke="rgba(229, 193, 112, 0.42)"
                      strokeWidth="1"
                    />
                    <g
                      transform={`translate(${glyphPos.x - 13}, ${glyphPos.y - 13})`}
                      style={{
                        color: isSelected ? "#FFF4D4" : ELEMENT_STROKE[sign.element],
                      }}
                    >
                      <ZodiacGlyph id={sign.id} size={26} />
                    </g>
                  </motion.g>
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STAGE 4: Twelve Unequal House Sectors Lighting Up Sequentially */}
        <AnimatePresence>
          {currentStep >= 4 && (
            <motion.g
              key="stage-4-houses"
              initial={{ opacity: 0 }}
              animate={{ opacity: layerOpacity(4) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {/* Subtle house numeral ring separator */}
              <circle
                cx={CX}
                cy={CY}
                r={232}
                fill="none"
                stroke="rgba(229, 193, 112, 0.14)"
                strokeWidth="0.9"
                strokeDasharray="3 4"
              />

              {HOUSE_CUSPS.map((house, idx) => {
                const wedgePath = describeSectorWedge(
                  CX,
                  CY,
                  R_ASPECT_RING,
                  R_ZODIAC_INNER,
                  house.cuspLongitude,
                  house.spanDegrees
                );
                const cuspAngle = longitudeToSvgAngle(house.cuspLongitude);
                const lineInner = polarToCartesian(CX, CY, R_ASPECT_RING, cuspAngle);
                const lineOuter = polarToCartesian(CX, CY, R_ZODIAC_INNER, cuspAngle);

                const midLon = (house.cuspLongitude + house.spanDegrees / 2) % 360;
                const midAngle = longitudeToSvgAngle(midLon);
                const labelPos = polarToCartesian(CX, CY, R_HOUSE_LABEL, midAngle);

                const isAngular =
                  house.number === 1 ||
                  house.number === 4 ||
                  house.number === 7 ||
                  house.number === 10;
                const isSelected = selectedHouseNum === house.number;

                return (
                  <motion.g
                    key={`house-${house.number}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectElement({ kind: "house", data: house });
                    }}
                  >
                    <motion.path
                      d={wedgePath}
                      initial={{ fillOpacity: 0.34 }}
                      animate={{
                        fillOpacity: isSelected ? 0.24 : isAngular ? 0.08 : 0.035,
                      }}
                      transition={{
                        duration: 0.75,
                        delay: idx * 0.1,
                      }}
                      fill={isSelected ? "#E5C170" : isAngular ? "#D9B462" : "#6D93D6"}
                      className="hover:fill-[#E5C170]/15 transition-colors duration-200"
                    />
                    <line
                      x1={lineInner.x}
                      y1={lineInner.y}
                      x2={lineOuter.x}
                      y2={lineOuter.y}
                      stroke={
                        isSelected
                          ? "#F5DC9B"
                          : isAngular
                          ? "rgba(229, 193, 112, 0.62)"
                          : "rgba(229, 193, 112, 0.26)"
                      }
                      strokeWidth={isSelected ? 1.7 : isAngular ? 1.35 : 0.9}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={
                        isSelected
                          ? "#FFF3D1"
                          : isAngular
                          ? "rgba(242, 212, 138, 0.92)"
                          : "rgba(203, 213, 225, 0.64)"
                      }
                      fontSize={isAngular ? "16" : "13.5"}
                      fontWeight={isAngular ? "600" : "500"}
                      className="font-display pointer-events-none"
                    >
                      {house.roman}
                    </text>
                  </motion.g>
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STAGE 7: Geometric Aspect Lines (rendered beneath planet hubs for crisp overlap) */}
        <AnimatePresence>
          {currentStep >= 7 && (
            <motion.g
              key="stage-7-aspects"
              initial={{ opacity: 0 }}
              animate={{ opacity: layerOpacity(7) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {filteredAspects.map((aspect, idx) => {
                const pA = planetMap.get(aspect.from);
                const pB = planetMap.get(aspect.to);
                if (!pA || !pB) return null;

                const posA = polarToCartesian(
                  CX,
                  CY,
                  R_ASPECT_RING - 2,
                  longitudeToSvgAngle(pA.longitude)
                );
                const posB = polarToCartesian(
                  CX,
                  CY,
                  R_ASPECT_RING - 2,
                  longitudeToSvgAngle(pB.longitude)
                );
                const strokeStyle = getAspectStroke(aspect);

                const isSelected = selectedAspectId === aspect.id;
                const isConnectedToSelectedPlanet =
                  selectedPlanetId !== null &&
                  (aspect.from === selectedPlanetId || aspect.to === selectedPlanetId);

                const dimOtherAspects =
                  (selectedAspectId !== null && !isSelected) ||
                  (selectedPlanetId !== null && !isConnectedToSelectedPlanet);

                const linePath = `M ${posA.x.toFixed(2)} ${posA.y.toFixed(2)} L ${posB.x.toFixed(
                  2
                )} ${posB.y.toFixed(2)}`;

                return (
                  <g
                    key={aspect.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectElement({ kind: "aspect", data: aspect });
                    }}
                  >
                    {/* Wider invisible hit target for easy click/hover */}
                    <path d={linePath} fill="none" stroke="transparent" strokeWidth="14" />
                    <motion.path
                      d={linePath}
                      fill="none"
                      stroke={strokeStyle.color}
                      strokeWidth={
                        isSelected || isConnectedToSelectedPlanet
                          ? strokeStyle.width + 1.1
                          : strokeStyle.width
                      }
                      strokeDasharray={strokeStyle.dashArray}
                      strokeLinecap="round"
                      filter="url(#aspect-glow)"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{
                        pathLength: 1,
                        opacity: dimOtherAspects ? 0.16 : isSelected ? 1 : 0.84,
                      }}
                      transition={{
                        pathLength: {
                          duration: 0.75,
                          delay: idx * 0.065,
                          ease: [0.16, 1, 0.3, 1],
                        },
                        opacity: { duration: 0.25 },
                      }}
                    />
                  </g>
                );
              })}

              {/* Small aspect anchor dots on the inner ring for each planet */}
              {PLANETS.map((planet) => {
                const dotPos = polarToCartesian(
                  CX,
                  CY,
                  R_ASPECT_RING,
                  longitudeToSvgAngle(planet.longitude)
                );
                const isHighlighted = selectedPlanetId === planet.id;
                return (
                  <motion.circle
                    key={`aspect-node-${planet.id}`}
                    cx={dotPos.x}
                    cy={dotPos.y}
                    r={isHighlighted ? 4.2 : 2.6}
                    fill={isHighlighted ? "#FFF2CC" : "#E5C170"}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.9 }}
                    transition={{ duration: 0.35, delay: 0.15 }}
                  />
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STAGE 5: Planetary Glyphs Dropping onto Ecliptic Positions */}
        <AnimatePresence>
          {currentStep >= 5 && (
            <motion.g
              key="stage-5-planets"
              initial={{ opacity: 0 }}
              animate={{ opacity: layerOpacity(5) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {PLANETS.map((planet, idx) => {
                const angle = longitudeToSvgAngle(planet.longitude);
                const tickPos = polarToCartesian(CX, CY, R_ZODIAC_INNER, angle);
                const stemEnd = polarToCartesian(CX, CY, R_PLANET_GLYPH + 18, angle);
                const glyphPos = polarToCartesian(CX, CY, R_PLANET_GLYPH, angle);
                const dropOrigin = polarToCartesian(CX, CY, R_ZODIAC_INNER + 28, angle);
                const degPos = polarToCartesian(CX, CY, R_PLANET_DEG, angle);
                const { degreeInSign } = getZodiacForLongitude(planet.longitude);
                const isSelected = selectedPlanetId === planet.id;
                const isAspectEndpoint =
                  selectedElement?.kind === "aspect" &&
                  (selectedElement.data.from === planet.id ||
                    selectedElement.data.to === planet.id);

                return (
                  <motion.g
                    key={planet.id}
                    initial={{
                      opacity: 0,
                      x: dropOrigin.x - glyphPos.x,
                      y: dropOrigin.y - glyphPos.y,
                    }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.085,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectElement({ kind: "planet", data: planet });
                    }}
                  >
                    {/* Exact ecliptic position tick & connector stem */}
                    <circle
                      cx={tickPos.x}
                      cy={tickPos.y}
                      r={isSelected || isAspectEndpoint ? 3.8 : 2.6}
                      fill="#F2D48A"
                    />
                    <line
                      x1={tickPos.x}
                      y1={tickPos.y}
                      x2={stemEnd.x}
                      y2={stemEnd.y}
                      stroke={
                        isSelected || isAspectEndpoint
                          ? "#F5DC9B"
                          : "rgba(229, 193, 112, 0.45)"
                      }
                      strokeWidth={isSelected || isAspectEndpoint ? 1.4 : 0.9}
                    />

                    {/* Planet astrolabe medallion */}
                    <circle
                      cx={glyphPos.x}
                      cy={glyphPos.y}
                      r={18}
                      fill={
                        isSelected || isAspectEndpoint
                          ? "rgba(229, 193, 112, 0.22)"
                          : "#0A1328"
                      }
                      stroke={
                        isSelected || isAspectEndpoint
                          ? "#F7E2AA"
                          : "rgba(229, 193, 112, 0.65)"
                      }
                      strokeWidth={isSelected || isAspectEndpoint ? 1.85 : 1.15}
                      filter={isSelected ? "url(#soft-gold-glow)" : undefined}
                      className="transition-colors duration-200 hover:stroke-[#F7E2AA]"
                    />

                    <g
                      transform={`translate(${glyphPos.x - 10.5}, ${glyphPos.y - 10.5})`}
                      style={{
                        color:
                          isSelected || isAspectEndpoint ? "#FFF7E0" : "#F0D38E",
                      }}
                    >
                      <PlanetGlyph id={planet.id} size={21} />
                    </g>

                    {/* Tabular degree inside planet glyph */}
                    <text
                      x={degPos.x}
                      y={degPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={
                        isSelected || isAspectEndpoint
                          ? "#F5DC9B"
                          : "rgba(203, 213, 225, 0.72)"
                      }
                      fontSize="10.5"
                      className="font-mono-tabular pointer-events-none"
                    >
                      {Math.floor(degreeInSign)}°
                    </text>
                  </motion.g>
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STAGE 6: Four Cardinal Axis Lines (ASC / DSC / MC / IC) */}
        <AnimatePresence>
          {currentStep >= 6 && (
            <motion.g
              key="stage-6-axes"
              initial={{ opacity: 0 }}
              animate={{ opacity: layerOpacity(6) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {/* Horizon Axis: DSC -> ASC */}
              <motion.line
                x1={dscPos.x}
                y1={dscPos.y}
                x2={ascPos.x}
                y2={ascPos.y}
                stroke="#F2D48A"
                strokeWidth="2.1"
                markerEnd="url(#axis-arrow)"
                filter="url(#soft-gold-glow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Meridian Axis: IC -> MC */}
              <motion.line
                x1={icPos.x}
                y1={icPos.y}
                x2={mcPos.x}
                y2={mcPos.y}
                stroke="#F2D48A"
                strokeWidth="1.9"
                markerEnd="url(#axis-arrow)"
                filter="url(#soft-gold-glow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.92 }}
                transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Four Axis Interactive Callout Labels */}
              {CARDINAL_AXES.map((axis, idx) => {
                const angle = longitudeToSvgAngle(axis.longitude);
                const labelPos = polarToCartesian(CX, CY, R_AXIS_LABEL, angle);
                const isSelected = selectedAxisId === axis.id;

                return (
                  <motion.g
                    key={axis.id}
                    initial={{ opacity: 0, scale: 0.82 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.32 + idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: `${labelPos.x}px ${labelPos.y}px` }}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectElement({ kind: "axis", data: axis });
                    }}
                  >
                    <rect
                      x={labelPos.x - 26}
                      y={labelPos.y - 14}
                      width="52"
                      height="28"
                      rx="4"
                      fill={isSelected ? "#E5C170" : "#0B152C"}
                      stroke="#E5C170"
                      strokeWidth={isSelected ? 1.8 : 1.2}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 0.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isSelected ? "#060B18" : "#F7E2AA"}
                      fontSize="13.5"
                      fontWeight="700"
                      letterSpacing="0.08em"
                      className="font-display pointer-events-none"
                    >
                      {axis.id}
                    </text>
                  </motion.g>
                );
              })}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
};
