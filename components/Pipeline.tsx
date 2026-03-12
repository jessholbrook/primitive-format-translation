"use client";

import FormatNode, { PipelineNode } from "./FormatNode";
import FormatSelector, { FormatType } from "./FormatSelector";

interface PipelineProps {
  nodes: PipelineNode[];
  inputText: string;
  onGenerate: (nodeId: string) => void;
  onToggleExpand: (nodeId: string) => void;
  onAddChild: (parentId: string, format: FormatType) => void;
  onAddRootNode: (format: FormatType) => void;
}

export default function Pipeline({
  nodes,
  inputText,
  onGenerate,
  onToggleExpand,
  onAddChild,
  onAddRootNode,
}: PipelineProps) {
  const rootFormats = nodes.map((n) => n.format);

  return (
    <div className="w-full">
      {/* Pipeline header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm">
          ⚡
        </div>
        <h2 className="text-lg font-semibold text-white/90">
          Transformation Pipeline
        </h2>
        {nodes.length > 0 && (
          <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/40">
            {countAllNodes(nodes)} step{countAllNodes(nodes) !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {nodes.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-white/10 px-8 py-12">
          <div className="text-4xl opacity-30">🔄</div>
          <p className="text-center text-sm text-white/30">
            Choose a format to start transforming your text
          </p>
          <FormatSelector onSelect={onAddRootNode} excludeFormats={[]} />
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="flex flex-col gap-6">
            {/* Input source node */}
            <div className="flex items-start gap-0">
              <div className="flex w-48 flex-shrink-0 flex-col rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="mb-1 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-xs">
                    📄
                  </span>
                  <span className="text-xs font-semibold text-white/60">
                    Source Text
                  </span>
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-white/40">
                  {inputText.slice(0, 120)}...
                </p>
              </div>
            </div>

            {/* Pipeline branches */}
            <div className="flex flex-col gap-4 pl-6">
              {nodes.map((node) => (
                <div key={node.id} className="flex items-start">
                  {/* Vertical connector from source */}
                  <div className="flex flex-shrink-0 items-center self-center">
                    <div className="h-0.5 w-6 bg-white/10" />
                    <div className="h-0 w-0 border-y-[5px] border-l-[6px] border-y-transparent border-l-white/20" />
                  </div>
                  <FormatNode
                    node={node}
                    sourceContent={inputText}
                    sourceFormat="Original Text"
                    onGenerate={onGenerate}
                    onToggleExpand={onToggleExpand}
                    onAddChild={onAddChild}
                    depth={0}
                    isFirst={true}
                  />
                </div>
              ))}

              {/* Add another root-level format */}
              <div className="flex items-center">
                <div className="flex flex-shrink-0 items-center self-center">
                  <div className="h-0.5 w-6 bg-white/10" />
                </div>
                <FormatSelector
                  onSelect={onAddRootNode}
                  excludeFormats={rootFormats}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function countAllNodes(nodes: PipelineNode[]): number {
  let count = 0;
  for (const node of nodes) {
    count += 1;
    count += countAllNodes(node.children);
  }
  return count;
}
