"use client";

import { useState, useRef, useEffect } from "react";

export type FormatType =
  | "Prose"
  | "Bullet Points"
  | "Table"
  | "Mermaid Diagram"
  | "Haiku"
  | "Code"
  | "Song Lyrics"
  | "Email";

export const FORMAT_CONFIG: Record<
  FormatType,
  { icon: string; color: string; bgColor: string; borderColor: string }
> = {
  Prose: {
    icon: "\u{1F4DD}",
    color: "#a78bfa",
    bgColor: "rgba(167, 139, 250, 0.1)",
    borderColor: "rgba(167, 139, 250, 0.3)",
  },
  "Bullet Points": {
    icon: "\u2022",
    color: "#60a5fa",
    bgColor: "rgba(96, 165, 250, 0.1)",
    borderColor: "rgba(96, 165, 250, 0.3)",
  },
  Table: {
    icon: "\u{1F4CA}",
    color: "#34d399",
    bgColor: "rgba(52, 211, 153, 0.1)",
    borderColor: "rgba(52, 211, 153, 0.3)",
  },
  "Mermaid Diagram": {
    icon: "\u{1F500}",
    color: "#f472b6",
    bgColor: "rgba(244, 114, 182, 0.1)",
    borderColor: "rgba(244, 114, 182, 0.3)",
  },
  Haiku: {
    icon: "\u{1F38B}",
    color: "#fbbf24",
    bgColor: "rgba(251, 191, 36, 0.1)",
    borderColor: "rgba(251, 191, 36, 0.3)",
  },
  Code: {
    icon: "\u{1F4BB}",
    color: "#fb923c",
    bgColor: "rgba(251, 146, 60, 0.1)",
    borderColor: "rgba(251, 146, 60, 0.3)",
  },
  "Song Lyrics": {
    icon: "\u{1F3B5}",
    color: "#e879f9",
    bgColor: "rgba(232, 121, 249, 0.1)",
    borderColor: "rgba(232, 121, 249, 0.3)",
  },
  Email: {
    icon: "\u{1F4E7}",
    color: "#2dd4bf",
    bgColor: "rgba(45, 212, 191, 0.1)",
    borderColor: "rgba(45, 212, 191, 0.3)",
  },
};

export const ALL_FORMATS: FormatType[] = [
  "Prose",
  "Bullet Points",
  "Table",
  "Mermaid Diagram",
  "Haiku",
  "Code",
  "Song Lyrics",
  "Email",
];

interface FormatSelectorProps {
  onSelect: (format: FormatType) => void;
  excludeFormats?: FormatType[];
}

export default function FormatSelector({
  onSelect,
  excludeFormats = [],
}: FormatSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const availableFormats = ALL_FORMATS.filter(
    (f) => !excludeFormats.includes(f)
  );

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
      >
        <span className="text-lg leading-none">+</span>
        <span>Add format</span>
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#16213e] shadow-2xl">
          <div className="p-1">
            {availableFormats.map((format) => {
              const config = FORMAT_CONFIG[format];
              return (
                <button
                  key={format}
                  onClick={() => {
                    onSelect(format);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-base"
                    style={{ backgroundColor: config.bgColor }}
                  >
                    {config.icon}
                  </span>
                  <span className="font-medium" style={{ color: config.color }}>
                    {format}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
