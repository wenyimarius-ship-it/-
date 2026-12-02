import React from "react";
import type { PlanetId, ZodiacId } from "../data/natalChartData";

interface ZodiacGlyphProps {
  id: ZodiacId;
  size?: number;
  className?: string;
}

export const ZodiacGlyph: React.FC<ZodiacGlyphProps> = ({
  id,
  size = 20,
  className = "",
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.65,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (id) {
    case "aries":
      return (
        <svg {...common}>
          <path d="M12 20V9C12 5.8 9.8 4 7.4 4C5.4 4 4.2 5.3 4.2 7" />
          <path d="M12 9C12 5.8 14.2 4 16.6 4C18.6 4 19.8 5.3 19.8 7" />
        </svg>
      );
    case "taurus":
      return (
        <svg {...common}>
          <circle cx="12" cy="14.5" r="5" />
          <path d="M6.5 4.5C7.2 7.8 9.3 9.5 12 9.5C14.7 9.5 16.8 7.8 17.5 4.5" />
        </svg>
      );
    case "gemini":
      return (
        <svg {...common}>
          <path d="M5.5 5.2C8.8 6.8 15.2 6.8 18.5 5.2" />
          <path d="M5.5 18.8C8.8 17.2 15.2 17.2 18.5 18.8" />
          <path d="M9.2 6.4V17.6" />
          <path d="M14.8 6.4V17.6" />
        </svg>
      );
    case "cancer":
      return (
        <svg {...common}>
          <circle cx="8" cy="9" r="2.7" />
          <path d="M8 6.3C12.8 5.5 17.5 7.2 19.2 11.2" />
          <circle cx="16" cy="15" r="2.7" />
          <path d="M16 17.7C11.2 18.5 6.5 16.8 4.8 12.8" />
        </svg>
      );
    case "leo":
      return (
        <svg {...common}>
          <circle cx="7.5" cy="15.2" r="2.8" />
          <path d="M9.6 13.4C9.5 8.5 11.4 5 14.6 5C17.2 5 18.6 7.1 17.5 9.8C16.4 12.5 14.6 14.8 15.5 17.5C16.1 19 18 19.4 19.4 18.2" />
        </svg>
      );
    case "virgo":
      return (
        <svg {...common}>
          <path d="M4.5 6.5V17" />
          <path d="M4.5 9.2C4.5 7.1 6.3 6 7.7 6C9.1 6 10 7.2 10 9.2V17" />
          <path d="M10 9.2C10 7.1 11.8 6 13.2 6C14.6 6 15.5 7.2 15.5 9.2V16.8C15.5 18.6 16.8 19.5 18.6 19.5" />
          <path d="M15.5 9.8C17.3 8.8 19.5 9.6 19.5 11.8C19.5 14.6 16.4 16.8 13.5 19" />
        </svg>
      );
    case "libra":
      return (
        <svg {...common}>
          <path d="M4 18.2H20" />
          <path d="M4 14.5H8.5C7.6 13.4 7.3 12 7.7 10.6C8.3 8.5 10 7.2 12 7.2C14 7.2 15.7 8.5 16.3 10.6C16.7 12 16.4 13.4 15.5 14.5H20" />
        </svg>
      );
    case "scorpio":
      return (
        <svg {...common}>
          <path d="M4.2 6.5V16.5" />
          <path d="M4.2 9.2C4.2 7.2 5.9 6.2 7.3 6.2C8.7 6.2 9.6 7.3 9.6 9.2V16.5" />
          <path d="M9.6 9.2C9.6 7.2 11.3 6.2 12.7 6.2C14.1 6.2 15 7.3 15 9.2V15.8C15 17.7 16.4 18.5 18 17.4L20 15.8" />
          <path d="M17.2 15.5L20 15.8L19.4 18.5" />
        </svg>
      );
    case "sagittarius":
      return (
        <svg {...common}>
          <path d="M5.5 18.5L18.5 5.5" />
          <path d="M12.2 5.5H18.5V11.8" />
          <path d="M7.8 11.2L12.8 16.2" />
        </svg>
      );
    case "capricorn":
      return (
        <svg {...common}>
          <path d="M4.8 7.5L8.2 16.5L11.5 7.8C12.3 6 14.5 6.4 14.5 8.5V15.5C14.5 18.2 17.5 19.6 19.2 17.8C20.5 16.4 19.8 13.8 17.8 13.8C16 13.8 15 15.2 15 16.8C15 18.6 13.5 19.8 11.8 19.8" />
        </svg>
      );
    case "aquarius":
      return (
        <svg {...common}>
          <path d="M3.8 10L6.6 7.4L9.4 10L12.2 7.4L15 10L17.8 7.4L20.4 10" />
          <path d="M3.8 15.8L6.6 13.2L9.4 15.8L12.2 13.2L15 15.8L17.8 13.2L20.4 15.8" />
        </svg>
      );
    case "pisces":
      return (
        <svg {...common}>
          <path d="M6.2 5C9.4 8.2 9.4 15.8 6.2 19" />
          <path d="M17.8 5C14.6 8.2 14.6 15.8 17.8 19" />
          <path d="M5 12H19" />
        </svg>
      );
  }
};

interface PlanetGlyphProps {
  id: PlanetId;
  size?: number;
  className?: string;
}

export const PlanetGlyph: React.FC<PlanetGlyphProps> = ({
  id,
  size = 20,
  className = "",
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (id) {
    case "sun":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7.2" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "moon":
      return (
        <svg {...common}>
          <path d="M15.8 5.4A7.2 7.2 0 1 0 15.8 18.6A5.6 5.6 0 1 1 15.8 5.4Z" />
        </svg>
      );
    case "mercury":
      return (
        <svg {...common}>
          <circle cx="12" cy="11.5" r="3.8" />
          <path d="M8.6 4.8C9.3 6.7 10.5 7.7 12 7.7C13.5 7.7 14.7 6.7 15.4 4.8" />
          <path d="M12 15.3V20.5" />
          <path d="M9.2 18H14.8" />
        </svg>
      );
    case "venus":
      return (
        <svg {...common}>
          <circle cx="12" cy="9.2" r="4.5" />
          <path d="M12 13.7V20.2" />
          <path d="M8.8 17.2H15.2" />
        </svg>
      );
    case "mars":
      return (
        <svg {...common}>
          <circle cx="10.2" cy="13.8" r="4.8" />
          <path d="M13.6 10.4L18.8 5.2" />
          <path d="M14.2 5.2H18.8V9.8" />
        </svg>
      );
    case "jupiter":
      return (
        <svg {...common}>
          <path d="M7.5 6.8C9.8 5.2 12.6 6.8 11.4 9.8C10.5 12 8.2 13.8 6.5 14.8H17.5" />
          <path d="M14.8 7.5V19.5" />
        </svg>
      );
    case "saturn":
      return (
        <svg {...common}>
          <path d="M8.5 4.8V16.8" />
          <path d="M5.8 7.5H11.2" />
          <path d="M8.5 12.2C10.4 9.8 14.5 9.8 14.5 13C14.5 15.5 12.5 16.5 12.8 18.2C13 19.3 14.8 19.6 16.2 18.4" />
        </svg>
      );
    case "uranus":
      return (
        <svg {...common}>
          <circle cx="12" cy="17" r="2.7" />
          <path d="M12 14.3V5.5" />
          <path d="M6.8 6V12.5" />
          <path d="M17.2 6V12.5" />
          <path d="M6.8 9.2H17.2" />
        </svg>
      );
    case "neptune":
      return (
        <svg {...common}>
          <path d="M12 5V19.8" />
          <path d="M6.5 6.8V10.5C6.5 13 8.8 14.5 12 14.5C15.2 14.5 17.5 13 17.5 10.5V6.8" />
          <path d="M9.2 17.5H14.8" />
        </svg>
      );
    case "pluto":
      return (
        <svg {...common}>
          <circle cx="12" cy="8.2" r="2.6" />
          <path d="M7.2 9.5C7.2 12.5 9.3 14.4 12 14.4C14.7 14.4 16.8 12.5 16.8 9.5" />
          <path d="M12 14.4V20" />
          <path d="M9.2 17.5H14.8" />
        </svg>
      );
  }
};
