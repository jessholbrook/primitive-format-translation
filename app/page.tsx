"use client";

import { useState, useCallback } from "react";
import Pipeline from "../components/Pipeline";
import { PipelineNode } from "../components/FormatNode";
import { FormatType } from "../components/FormatSelector";

const DEFAULT_TEXT = `Climate change represents one of the most pressing challenges facing humanity today. Global temperatures have risen approximately 1.1°C above pre-industrial levels, driven primarily by greenhouse gas emissions from burning fossil fuels, deforestation, and industrial processes.

The consequences are already visible: rising sea levels threaten coastal communities, extreme weather events are becoming more frequent and severe, and ecosystems worldwide face unprecedented disruption. The Arctic is warming nearly four times faster than the global average, causing ice sheets to melt at accelerating rates.

Scientists emphasize that limiting warming to 1.5°C above pre-industrial levels requires cutting global CO2 emissions by 45% from 2010 levels by 2030, reaching net zero by 2050. This demands a rapid transition to renewable energy sources, improved energy efficiency, changes in land use practices, and the development of carbon capture technologies.

Despite these challenges, there are reasons for optimism. Solar and wind energy costs have plummeted by over 85% in the past decade. Electric vehicle adoption is accelerating globally. Many nations and corporations have committed to ambitious emissions reduction targets. The Paris Agreement, signed by 196 parties, provides a framework for international cooperation on climate action.`;

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export default function Home() {
  const [inputText, setInputText] = useState(DEFAULT_TEXT);
  const [pipelineNodes, setPipelineNodes] = useState<PipelineNode[]>([]);

  const findNodeAndParent = useCallback(
    (
      nodes: PipelineNode[],
      targetId: string,
      parentContent?: string,
      parentFormat?: string
    ): {
      node: PipelineNode;
      parentContent: string;
      parentFormat: string;
    } | null => {
      for (const node of nodes) {
        if (node.id === targetId) {
          return {
            node,
            parentContent: parentContent || inputText,
            parentFormat: parentFormat || "Original Text",
          };
        }
        const found = findNodeAndParent(
          node.children,
          targetId,
          node.content,
          node.format
        );
        if (found) return found;
      }
      return null;
    },
    [inputText]
  );

  const updateNodeInTree = useCallback(
    (
      nodes: PipelineNode[],
      targetId: string,
      updater: (node: PipelineNode) => PipelineNode
    ): PipelineNode[] => {
      return nodes.map((node) => {
        if (node.id === targetId) {
          return updater(node);
        }
        return {
          ...node,
          children: updateNodeInTree(node.children, targetId, updater),
        };
      });
    },
    []
  );

  const handleGenerate = useCallback(
    async (nodeId: string) => {
      const result = findNodeAndParent(pipelineNodes, nodeId);
      if (!result) return;

      const { node, parentContent, parentFormat } = result;

      // Set loading state
      setPipelineNodes((prev) =>
        updateNodeInTree(prev, nodeId, (n) => ({
          ...n,
          isLoading: true,
        }))
      );

      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: parentContent,
            fromFormat: parentFormat,
            toFormat: node.format,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Translation failed");
        }

        setPipelineNodes((prev) =>
          updateNodeInTree(prev, nodeId, (n) => ({
            ...n,
            content: data.result,
            isLoading: false,
            isExpanded: true,
          }))
        );
      } catch (error) {
        console.error("Generate error:", error);
        const message =
          error instanceof Error ? error.message : "Translation failed";
        setPipelineNodes((prev) =>
          updateNodeInTree(prev, nodeId, (n) => ({
            ...n,
            content: `Error: ${message}`,
            isLoading: false,
            isExpanded: true,
          }))
        );
      }
    },
    [pipelineNodes, findNodeAndParent, updateNodeInTree]
  );

  const handleToggleExpand = useCallback(
    (nodeId: string) => {
      setPipelineNodes((prev) =>
        updateNodeInTree(prev, nodeId, (n) => ({
          ...n,
          isExpanded: !n.isExpanded,
        }))
      );
    },
    [updateNodeInTree]
  );

  const handleAddChild = useCallback(
    (parentId: string, format: FormatType) => {
      const newNode: PipelineNode = {
        id: generateId(),
        format,
        content: "",
        isLoading: false,
        isExpanded: false,
        children: [],
      };

      setPipelineNodes((prev) =>
        updateNodeInTree(prev, parentId, (n) => ({
          ...n,
          children: [...n.children, newNode],
        }))
      );
    },
    [updateNodeInTree]
  );

  const handleAddRootNode = useCallback((format: FormatType) => {
    const newNode: PipelineNode = {
      id: generateId(),
      format,
      content: "",
      isLoading: false,
      isExpanded: false,
      children: [],
    };
    setPipelineNodes((prev) => [...prev, newNode]);
  }, []);

  return (
    <div className="min-h-screen bg-[#1a1a2e]">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#16213e]/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-base font-bold text-white shadow-lg shadow-violet-500/20">
              F
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                Format Translation
              </h1>
              <p className="text-xs text-white/40">
                Transform content across formats with AI
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Input section */}
        <section className="mb-10">
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-medium text-white/60">
              Source Content
            </label>
            <span className="text-xs text-white/30">
              {inputText.length} characters
            </span>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={6}
            className="w-full resize-y rounded-xl border border-white/10 bg-[#16213e] px-4 py-3 font-mono text-sm leading-relaxed text-white/80 placeholder-white/20 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
            placeholder="Enter or paste text to transform..."
          />
        </section>

        {/* Pipeline section */}
        <section>
          <Pipeline
            nodes={pipelineNodes}
            inputText={inputText}
            onGenerate={handleGenerate}
            onToggleExpand={handleToggleExpand}
            onAddChild={handleAddChild}
            onAddRootNode={handleAddRootNode}
          />
        </section>
      </main>
    </div>
  );
}
