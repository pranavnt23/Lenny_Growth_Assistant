import { ChatSession, Message, LLMSetting, Document, Artifact } from "@/types";

export const API_BASE_URL = "http://localhost:8000/api";

export async function listSessions(): Promise<ChatSession[]> {
  const url = `${API_BASE_URL}/chat/sessions`;
  console.log("GET:", url);

  const res = await fetch(url);

  if (!res.ok) {
    console.error("Status:", res.status, await res.text());
    throw new Error("Failed to fetch sessions");
  }

  return res.json();
}

export async function createSession(title: string): Promise<ChatSession> {
  const res = await fetch(`${API_BASE_URL}/chat/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Failed to create session");
  return res.json();
}

export async function updateSession(sessionId: string, title: string): Promise<ChatSession> {
  const res = await fetch(`${API_BASE_URL}/chat/sessions/${sessionId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Failed to rename session");
  return res.json();
}

export async function deleteSession(sessionId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/chat/sessions/${sessionId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete session");
}

export async function listMessages(sessionId: string): Promise<Message[]> {
  const res = await fetch(`${API_BASE_URL}/chat/sessions/${sessionId}/messages`);
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}

export async function fetchSettings(): Promise<LLMSetting> {
  const res = await fetch(`${API_BASE_URL}/settings`);
  if (!res.ok) throw new Error("Failed to fetch settings");
  return res.json();
}

export async function updateSettings(
  payload: Omit<LLMSetting, "id" | "user_id" | "created_at" | "updated_at">
): Promise<LLMSetting> {
  const res = await fetch(`${API_BASE_URL}/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.detail || "Failed to save settings");
  }
  return res.json();
}

export async function listDocuments(): Promise<Document[]> {
  const res = await fetch(`${API_BASE_URL}/documents`);
  if (!res.ok) throw new Error("Failed to list documents");
  return res.json();
}

export async function scanDocuments(): Promise<Document[]> {
  const res = await fetch(`${API_BASE_URL}/documents/scan`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed scanning transcripts directory");
  return res.json();
}

export async function listArtifacts(): Promise<Artifact[]> {
  const res = await fetch(`${API_BASE_URL}/artifacts`);
  if (!res.ok) throw new Error("Failed to list artifacts");
  return res.json();
}

export async function fetchArtifact(id: string): Promise<Artifact> {
  const res = await fetch(`${API_BASE_URL}/artifacts/${id}`);
  if (!res.ok) throw new Error("Failed to load artifact");
  return res.json();
}

export async function sendMessageStream(
  sessionId: string,
  content: string,
  onChunk: (text: string) => void,
  onError: (err: string) => void,
  onDone: () => void
) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/sessions/${sessionId}/messages?stream=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      const errText = await response.text();
      onError(errText || "Network request failed");
      return;
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) {
      onError("Cannot read streaming interface");
      return;
    }

    let buffer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        if (part.startsWith("data: ")) {
          const chunk = part.slice(6);
          onChunk(chunk);
        } else if (part.includes("event: error")) {
          // Extract matching error message block
          const dataLine = part.split("\n").find((line) => line.startsWith("data: "));
          const errDetail = dataLine ? dataLine.slice(6) : "An error occurred during generation";
          onError(errDetail);
        }
      }
    }

    if (buffer.startsWith("data: ")) {
      onChunk(buffer.slice(6));
    }
    onDone();
  } catch (err: any) {
    onError(err.message || "Failed to connect to backend");
  }
}
