"use client";

import { useEffect, useState } from "react";
import { Plus, MessageSquare, Trash2, Edit2, Check, X } from "lucide-react";
import { useChatStore } from "@/stores/use-chat-store";
import { listSessions, createSession, updateSession, deleteSession, listMessages } from "@/services/api";
import { cn } from "@/utils/cn";

export default function ChatSidebar() {
  const {
    sessions,
    activeSessionId,
    setSessions,
    setActiveSessionId,
    setMessages,
    setLoading,
  } = useChatStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Fetch sessions on mount
  useEffect(() => {
    async function load() {
      try {
        const data = await listSessions();
        setSessions(data);
        if (data.length > 0 && !activeSessionId) {
          // Select first session by default
          selectSession(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load sessions:", err);
      }
    }
    load();
  }, []);

  const selectSession = async (id: string) => {
    setActiveSessionId(id);
    setLoading(true);
    try {
      const messages = await listMessages(id);
      setMessages(messages);
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    try {
      const newSession = await createSession(`Chat Session ${sessions.length + 1}`);
      setSessions([newSession, ...sessions]);
      selectSession(newSession.id);
    } catch (err) {
      console.error("Failed to create session:", err);
    }
  };

  const handleStartRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const handleSaveRename = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editTitle.trim()) return;
    try {
      const updated = await updateSession(id, editTitle);
      setSessions(sessions.map((s) => (s.id === id ? updated : s)));
      setEditingId(null);
    } catch (err) {
      console.error("Failed to rename session:", err);
    }
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this chat session?")) return;
    try {
      await deleteSession(id);
      const filtered = sessions.filter((s) => s.id !== id);
      setSessions(filtered);
      if (activeSessionId === id) {
        if (filtered.length > 0) {
          selectSession(filtered[0].id);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  };

  return (
    <aside className="w-64 flex-shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-col h-full">
      <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
        <button
          onClick={handleCreateSession}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-xs font-semibold transition-colors duration-150 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {sessions.map((session) => {
          const isSelected = session.id === activeSessionId;
          const isEditing = session.id === editingId;

          return (
            <div
              key={session.id}
              onClick={() => !isEditing && selectSession(session.id)}
              className={cn(
                "group relative flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-xs font-medium transition-colors duration-150",
                isSelected
                  ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 border border-neutral-200 dark:border-neutral-700 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-50 dark:hover:bg-neutral-800 border border-transparent"
              )}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 pr-6">
                <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-neutral-400" />
                {isEditing ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-neutral-100 dark:bg-neutral-750 px-1 py-0.5 rounded text-neutral-900 dark:text-neutral-50 focus:outline-none border border-neutral-300 dark:border-neutral-600"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="truncate">{session.title}</span>
                )}
              </div>

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-neutral-50 group-hover:bg-neutral-100 dark:bg-neutral-900 group-hover:dark:bg-neutral-800 px-1 rounded">
                {isEditing ? (
                  <>
                    <button
                      onClick={(e) => handleSaveRename(session.id, e)}
                      className="p-1 hover:text-green-600 rounded"
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    <button
                      onClick={handleCancelRename}
                      className="p-1 hover:text-red-600 rounded"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={(e) => handleStartRename(session.id, session.title, e)}
                      className="p-1 hover:text-neutral-900 dark:hover:text-neutral-100 rounded text-neutral-400"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="p-1 hover:text-red-500 rounded text-neutral-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {sessions.length === 0 && (
          <div className="text-center py-6 text-neutral-400 text-xs">
            No active sessions
          </div>
        )}
      </div>
    </aside>
  );
}
