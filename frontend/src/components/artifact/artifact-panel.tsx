"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Code, Eye, Info, X } from "lucide-react";
import { cn } from "@/utils/cn";

interface ArtifactPanelProps {
  artifact: {
    title: string;
    content: string;
    type: "markdown" | "html" | "css";
    version?: number;
  } | null;
  onClose: () => void;
}

export default function ArtifactPanel({ artifact, onClose }: ArtifactPanelProps) {
  const [activeTab, setActiveTab] = useState<"preview" | "code" | "meta">("preview");

  if (!artifact) return null;

  // Render content based on type
  const renderPreview = () => {
    if (artifact.type === "html" || artifact.type === "css") {
      // Build basic srcDoc combining CSS if needed
      const srcDoc =
        artifact.type === "html"
          ? artifact.content
          : `<html><head><style>${artifact.content}</style></head><body><div class="styled-content">Style sheet loaded: inspect code.</div></body></html>`;

      return (
        <iframe
          srcDoc={srcDoc}
          title={artifact.title}
          className="w-full h-full border-0 bg-white"
          sandbox="allow-scripts"
        />
      );
    }

    // Markdown render
    return (
      <div className="p-6 overflow-y-auto h-full prose dark:prose-invert prose-xs max-w-none bg-neutral-50 dark:bg-neutral-900">
        <h1 className="text-xl font-bold border-b pb-2 mb-4 text-neutral-900 dark:text-neutral-50">
          {artifact.title}
        </h1>
        <pre className="whitespace-pre-wrap text-xs text-neutral-800 dark:text-neutral-200">
          {artifact.content}
        </pre>
      </div>
    );
  };

  return (
    <div className="w-[500px] flex-shrink-0 border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex flex-col h-full shadow-lg">
      {/* Panel Header */}
      <div className="h-14 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between px-4">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-50 truncate">
            {artifact.title}
          </h3>
          <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-mono">
            {artifact.type} • v{artifact.version || 1}
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-md text-neutral-400 hover:text-neutral-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="h-10 border-b border-neutral-200 dark:border-neutral-800 flex items-center px-2 bg-neutral-50 dark:bg-neutral-900/50 justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("preview")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-semibold transition-colors duration-150",
              activeTab === "preview"
                ? "bg-white dark:bg-neutral-850 text-neutral-900 dark:text-neutral-50 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            )}
          >
            <Eye className="h-3 w-3" />
            Preview
          </button>
          <button
            onClick={() => setActiveTab("code")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-semibold transition-colors duration-150",
              activeTab === "code"
                ? "bg-white dark:bg-neutral-850 text-neutral-900 dark:text-neutral-50 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            )}
          >
            <Code className="h-3 w-3" />
            Code
          </button>
          <button
            onClick={() => setActiveTab("meta")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-semibold transition-colors duration-150",
              activeTab === "meta"
                ? "bg-white dark:bg-neutral-850 text-neutral-900 dark:text-neutral-50 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            )}
          >
            <Info className="h-3 w-3" />
            Meta
          </button>
        </div>
      </div>

      {/* Content body */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "preview" && renderPreview()}

        {activeTab === "code" && (
          <Editor
            height="100%"
            language={artifact.type === "markdown" ? "markdown" : artifact.type === "css" ? "css" : "html"}
            theme="vs-dark"
            value={artifact.content}
            options={{
              readOnly: true,
              fontSize: 12,
              minimap: { enabled: false },
              wordWrap: "on",
              scrollBeyondLastLine: false,
            }}
          />
        )}

        {activeTab === "meta" && (
          <div className="p-6 space-y-4 text-xs text-neutral-600 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-900 h-full">
            <h4 className="font-semibold text-neutral-850 dark:text-neutral-250 mb-2 border-b pb-1.5 uppercase tracking-wider text-[10px]">
              Document Information
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Title:</span>
              <span className="col-span-2 text-neutral-900 dark:text-neutral-100">{artifact.title}</span>

              <span className="font-medium">File Format:</span>
              <span className="col-span-2 text-neutral-900 dark:text-neutral-100 uppercase font-mono">{artifact.type}</span>

              <span className="font-medium">Version:</span>
              <span className="col-span-2 text-neutral-900 dark:text-neutral-100">v{artifact.version || 1}</span>

              <span className="font-medium">Character Count:</span>
              <span className="col-span-2 text-neutral-900 dark:text-neutral-100">{artifact.content.length} characters</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
