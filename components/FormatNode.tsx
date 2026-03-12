"use client";

import { useState } from "react";
import { FORMAT_CONFIG, FormatType } from "./FormatSelector";
import FormatSelector from "./FormatSelector";

export interface PipelineNode {
  id: string;
  format: FormatType;
  content: string;
  isLoading: boolean;
  isExpanded: boolean;
  children: PipelineNode[];
}

interface FormatNodeProps {
  node: PipelineNode;
  sourceContent: string;
  sourceFormat: string;
  onGenerate: (nodeId: string) => void;
  onToggleExpand: (nodeId: string) => void;
  onAddChild: (parentId: string, format: FormatType) => void;
  depth: number;
  isFirst: boolean;
}

export default function FormatNode({
  node,
  sourceContent,
  sourceFormat,
  onGenerate,
  onToggleExpand,
  onAddChild,
  depth,
  isFirst,
}: FormatNodeProps) {
  const [showSelector, setShowSelector] = useState(false);
  const config = FORMAT_CONFIG[node.format];
  const hasContent = node.content.length > 0;

  const existingChildFormats = node.children.map((c) => c.format);

  return (
    <div className="flex items-start gap-0">
      {/* Arrow connector from previous node */}
      {!isFirst && (
        <div className="flex flex-shrink-0 items-center self-center">
          <div
            className="h-0.5 w-8"
            style={{ backgroundColor: config.color, opacity: 0.4 }}
          />
          <div
            className="h-0 w-0 border-y-[6px] border-l-[8px] border-y-transparent"
            style={{ borderLeftColor: config.color, opacity: 0.6 }}
          />
        </div>
      )}

      <div className="flex flex-col items-start gap-3">
        {/* The node card */}
        <div
          className="w-72 flex-shrink-0 overflow-hidden rounded-xl border transition-all duration-300"
          style={{
            borderColor: hasContent ? config.borderColor : "rgba(255,255,255,0.08)",
            backgroundColor: hasContent ? config.bgColor : "rgba(255,255,255,0.03)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{
              borderBottom: hasContent
                ? `1px solid ${config.borderColor}`
                : "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-base"
                style={{ backgroundColor: config.bgColor }}
              >
                {config.icon}
              </span>
              <span className="text-sm font-semibold" style={{ color: config.color }}>
                {node.format}
              </span>
            </div>

            {hasContent && (
              <button
                onClick={() => onToggleExpand(node.id)}
                className="rounded-md p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white/70"
              >
                <svg
                  className={`h-4 w-4 transition-transform duration-200 ${
                    node.isExpanded ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Generate button or content */}
          {!hasContent && !node.isLoading && (
            <button
              onClick={() => onGenerate(node.id)}
              disabled={!sourceContent}
              className="flex w-full items-center justify-center gap-2 px-4 py-4 text-sm font-medium transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              style={{ color: config.color }}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Generate {node.format}
            </button>
          )}

          {node.isLoading && (
            <div className="flex items-center justify-center gap-2 px-4 py-4">
              <div
                className="h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"
                style={{ borderColor: `${config.color}40`, borderTopColor: "transparent" }}
              />
              <span className="text-sm" style={{ color: `${config.color}99` }}>
                Translating...
              </span>
            </div>
          )}

          {hasContent && node.isExpanded && (
            <div className="max-h-80 overflow-auto px-4 py-3">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/80">
                {node.content}
              </pre>
            </div>
          )}

          {hasContent && !node.isExpanded && (
            <div className="px-4 py-2">
              <p className="truncate text-xs text-white/40">
                {node.content.slice(0, 80)}...
              </p>
            </div>
          )}
        </div>

        {/* Add child button and children */}
        {hasContent && (
          <div className="flex flex-wrap items-start gap-3 pl-4">
            {node.children.map((child) => (
              <FormatNode
                key={child.id}
                node={child}
                sourceContent={node.content}
                sourceFormat={node.format}
                onGenerate={onGenerate}
                onToggleExpand={onToggleExpand}
                onAddChild={onAddChild}
                depth={depth + 1}
                isFirst={false}
              />
            ))}

            <div className="flex items-center self-center">
              {node.children.length > 0 && (
                <div className="flex items-center">
                  <div
                    className="h-0.5 w-4"
                    style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                  />
                </div>
              )}
              <FormatSelector
                onSelect={(format) => onAddChild(node.id, format)}
                excludeFormats={existingChildFormats}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
