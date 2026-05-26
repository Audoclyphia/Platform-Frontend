"use client";

// ─────────────────────────────────────────────
//  Chatbot hooks
//  All requests go through /api/chatbot/* which
//  proxies to CHATBOT_URL with auth injection.
// ─────────────────────────────────────────────

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  ChatSession,
  ChatMessage,
  ChatHistoryResponse,
  ChatStreamChunk,
  ChatRequest,
} from "@/types";

// ── Helpers ───────────────────────────────────

/** Fetch against the chatbot proxy (/api/chatbot/*) */
async function chatbotFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const url = `/api/chatbot${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      if (data?.detail) detail = String(data.detail);
    } catch { /* ignore */ }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Query Keys ────────────────────────────────

export const chatbotKeys = {
  all: ["chatbot"] as QueryKey,
  sessionsByProject: (projectId: string, repoId: string | null) =>
    ["chatbot", "sessions", "project", projectId, repoId] as QueryKey,
  history: (sessionId: string) =>
    ["chatbot", "history", sessionId] as QueryKey,
};

// ── Queries ───────────────────────────────────

/** List all sessions for a given project */
export function useChatSessions(projectId: string, repoId: string | null) {
  return useQuery({
    queryKey: chatbotKeys.sessionsByProject(projectId, repoId),
    queryFn: async () => {
      let url = `/sessions/project/${projectId}`;
      if (repoId) {
        url += `?repo_id=${encodeURIComponent(repoId)}`;
      }
      const data = await chatbotFetch<ChatSession[] | { sessions?: ChatSession[] }>(url);
      // Backend may return array or { sessions: [] }
      const sessions = Array.isArray(data)
        ? (data as ChatSession[])
        : ((data as { sessions?: ChatSession[] }).sessions ?? []);
      // Normalize DB shape (id) to UI shape (session_id)
      const normalized = sessions.map((session: ChatSession & { id?: string }) => ({
        ...session,
        session_id: session.session_id || session.id || "",
      }));
      // For the "all" selection, show only sessions not tied to a single repo
      if (repoId === null) {
        return normalized.filter((session) => !session.repo_id || session.repo_id === "all");
      }
      return normalized;
    },
    enabled: !!projectId,
    staleTime: 30 * 1000, // 30 s
  });
}

/** Get full message history for a session */
export function useChatHistory(sessionId: string | null) {
  return useQuery({
    queryKey: chatbotKeys.history(sessionId ?? ""),
    queryFn: () =>
      chatbotFetch<ChatHistoryResponse>(`/chat/session/${sessionId}/history`).then(
        (r) => r.history ?? []
      ),
    enabled: !!sessionId,
    staleTime: 0, // always fresh
  });
}

// ── Mutations ─────────────────────────────────

/** Delete a chat session + its history */
export function useDeleteChatSession(projectId: string, repoId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      chatbotFetch<void>(`/chat/history/${sessionId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: chatbotKeys.sessionsByProject(projectId, repoId),
      });
      toast.success("Chat session deleted");
    },
    onError: () => {
      toast.error("Failed to delete session");
    },
  });
}

// ── Streaming chat ────────────────────────────

export interface SendMessageOptions {
  request: ChatRequest;
  /** Called with each assembled text delta */
  onChunk: (text: string) => void;
  /** Called when the stream ends cleanly */
  onDone: (sessionId: string | null) => void;
  /** Called on error */
  onError: (err: Error) => void;
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
}

/**
 * sendChatMessage
 *
 * Fires a POST /chat/stream request and reads the NDJSON stream
 * chunk-by-chunk, calling the supplied callbacks.
 *
 * Returns a cleanup function (aborts the stream).
 */
export async function sendChatMessage({
  request,
  onChunk,
  onDone,
  onError,
  signal,
}: SendMessageOptions): Promise<void> {
  try {
    const res = await fetch("/api/chatbot/chat/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/x-ndjson, application/json",
      },
      body: JSON.stringify(request),
      cache: "no-store",
      signal,
    });

    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const d = await res.json();
        if (d?.detail) msg = String(d.detail);
      } catch { /* ignore */ }
      onError(new Error(msg));
      return;
    }

    if (!res.body) {
      onError(new Error("No response body"));
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let sessionId: string | null = null;
    let streamDone = false;

    while (!streamDone) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      // Keep the last (possibly incomplete) line in the buffer
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const chunk: ChatStreamChunk = JSON.parse(trimmed);
          if (chunk.session_id) sessionId = chunk.session_id;
          if (chunk.type === "text" && chunk.content) {
            onChunk(chunk.content);
          } else if (chunk.type === "error") {
            onError(new Error(chunk.error ?? "Stream error"));
            return;
          } else if (chunk.type === "done") {
            streamDone = true;
            break;
          }
        } catch {
          // Non-JSON line — skip
        }
      }
    }

    if (streamDone) {
      try {
        await reader.cancel();
      } catch {
        // ignore
      }
    }

    onDone(sessionId);
  } catch (err) {
    if ((err as Error).name === "AbortError") return; // cancelled — no error
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}
