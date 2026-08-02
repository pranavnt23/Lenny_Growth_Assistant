"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { useChatStore } from "@/stores/use-chat-store";
import { useSettingsStore } from "@/stores/use-settings-store";
import { fetchSettings, sendMessageStream } from "@/services/api";
import { cn } from "@/utils/cn";
import ReactMarkdown from "react-markdown";

interface ChatAreaProps {
  onArtifactSelect: (artifact: { title: string; content: string; type: "markdown" | "html" | "css" }) => void;
}

export default function ChatArea({ onArtifactSelect }: ChatAreaProps) {
  const {
    activeSessionId,
    messages,
    isLoading,
    isStreaming,
    streamingContent,
    setMessages,
    addMessage,
    setStreaming,
    setStreamingContent,
    appendStreamingContent,
  } = useChatStore();

  const { settings, setSettings } = useSettingsStore();

  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load Settings on mount to verify provider is selected
  useEffect(() => {
    async function load() {
      if (!settings) {
        try {
          const config = await fetchSettings();
          setSettings(config);
        } catch (err) {
          console.error("Failed to load active setting provider config:", err);
        }
      }
    }
    load();
  }, []);

  // Auto-scroll when messages modify or stream updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !activeSessionId || isStreaming) return;

    const userPrompt = input;
    setInput("");
    setError(null);
    setStreaming(true);
    setStreamingContent("");

    // Persist user prompt locally immediately so the layout updates
    const localUserMsg = {
      id: crypto.randomUUID(),
      session_id: activeSessionId,
      role: "user" as const,
      content: userPrompt,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    addMessage(localUserMsg);

    await sendMessageStream(
      activeSessionId,
      userPrompt,
      (chunk) => {
        appendStreamingContent(chunk);
        // Basic parser inline to detect code block artifacts during streaming
        // e.g., looking for html blocks, css blocks, or markdown files
        detectArtifacts(chunk, userPrompt);
      },
      (err) => {
        setError(err);
        setStreaming(false);
      },
      () => {
        // Complete
        setStreaming(false);
        // Reload all messages to sync with database
        syncMessages();
      }
    );
  };

  const syncMessages = async () => {
    if (!activeSessionId) return;
    try {
      const { listMessages } = await import("@/services/api");
      const data = await listMessages(activeSessionId);
      setMessages(data);
    } catch (err) {
      console.error("Failed to sync message list:", err);
    }
  };

  const detectArtifacts = (streamChunk: string, prompt: string) => {
    // In later phases, the artifact parser will extract structured blocks.
    // For now, if we match words like `<html>`, `<css>`, or `markdown` tags, we log them.
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Quick action prompt buttons
  const prompts = [
    "What are Lenny's top growth hacks?",
    "Explain Mart Cagan's product strategies",
    "Generate a Ship30for30 essay about PM metrics",
  ];

  if (!activeSessionId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-white dark:bg-neutral-950">
        <Sparkles className="h-10 w-10 text-indigo-600 dark:text-indigo-400 mb-4 animate-pulse" />
        <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          Lenny Growth Assistant Workspace
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm text-center mb-6">
          Create or select a chat session from the sidebar to start exploring podcast transcripts and generating atomic essays.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-white dark:bg-neutral-950 relative">
      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={cn(
                "flex w-full max-w-3xl mx-auto gap-4",
                isUser ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "p-4 rounded-xl text-sm leading-relaxed max-w-[85%] border",
                  isUser
                    ? "bg-neutral-900 border-neutral-800 dark:bg-neutral-100 dark:border-neutral-200 text-white dark:text-neutral-900 shadow-sm"
                    : "bg-neutral-50 border-neutral-100 dark:bg-neutral-900 dark:border-neutral-850 text-neutral-800 dark:text-neutral-200"
                )}
              >
                <div className="flex items-center justify-between mb-1.5 border-b border-neutral-200/50 dark:border-neutral-800/50 pb-1 text-[10px] font-semibold tracking-wider text-neutral-400 dark:text-neutral-500 uppercase">
                  <span>{isUser ? "User" : `Assistant (${settings?.provider || "LLM"})`}</span>
                  <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="prose dark:prose-invert prose-xs max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          );
        })}

        {/* Streaming Answer Block */}
        {isStreaming && streamingContent && (
          <div className="flex w-full max-w-3xl mx-auto gap-4 justify-start">
            <div className="p-4 rounded-xl text-sm leading-relaxed max-w-[85%] border bg-neutral-50 border-neutral-100 dark:bg-neutral-900 dark:border-neutral-850 text-neutral-800 dark:text-neutral-200 shadow-sm">
              <div className="flex items-center justify-between mb-1.5 border-b border-neutral-200/50 dark:border-neutral-800/50 pb-1 text-[10px] font-semibold tracking-wider text-neutral-400 dark:text-neutral-500 uppercase">
                <span>Assistant (Streaming...)</span>
              </div>
              <div className="prose dark:prose-invert prose-xs max-w-none">
                <ReactMarkdown>{streamingContent}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex justify-center py-4">
            <RefreshCw className="h-5 w-5 text-neutral-400 animate-spin" />
          </div>
        )}

        {/* Error Alert Box */}
        {error && (
          <div className="flex items-center gap-2 p-4 max-w-3xl mx-auto border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-lg text-xs">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Input Container */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-950">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto relative flex items-end gap-2 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2 focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition shadow-sm bg-neutral-50 dark:bg-neutral-900">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about transcripts, generate a Ship30for30 essay, or write an artifact code block..."
            className="flex-1 max-h-36 min-h-[40px] h-[40px] px-2 py-2.5 bg-transparent border-0 focus:ring-0 text-xs font-normal resize-none focus:outline-none text-neutral-850 dark:text-neutral-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming || isLoading}
            className="h-8 w-8 flex items-center justify-center bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-250 dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:disabled:bg-neutral-800 text-white dark:text-neutral-900 rounded-md transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

        {/* Quick action buttons container */}
        {messages.length === 0 && (
          <div className="max-w-3xl mx-auto flex flex-wrap gap-2 mt-3 justify-center">
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setInput(p)}
                className="px-2.5 py-1 text-[10px] font-medium border border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-neutral-500 hover:text-neutral-850 dark:text-neutral-400 dark:hover:text-neutral-200 rounded-full bg-neutral-50/50 dark:bg-neutral-900/50 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
