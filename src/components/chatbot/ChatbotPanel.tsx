"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { X, Bot, ChevronLeft, AlertTriangle, FolderOpen } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRepositories } from "@/hooks/use-repositories";
import {
  useChatSessions,
  useChatHistory,
  chatbotKeys,
  sendChatMessage,
} from "@/hooks/use-chatbot";
import { useMe } from "@/hooks/use-auth";
import { ChatSessionsSidebar } from "./ChatSessionsSidebar";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import type { ChatMessage, Repository } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ChatbotPanelProps {
  projectId: string;
  onClose: () => void;
}

export function ChatbotPanel({ projectId, onClose }: ChatbotPanelProps) {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const { data: repos = [], isLoading: isLoadingRepos } =
    useRepositories(projectId);
  const indexedRepos = repos.filter((r) => r.status === "indexed");

  // ── Repo selection ─────────────────────────
  const [selectedRepoId, setSelectedRepoId] = useState<string>("all");
  // Default to first indexed repo once loaded if we want to default to specific, 
  // but "all" makes sense based on requirements. 
  useEffect(() => {
    // Keep "all" as default, do nothing here unless selectedRepoId is totally empty
    if (indexedRepos.length > 0 && !selectedRepoId) {
      setSelectedRepoId("all");
    }
  }, [indexedRepos, selectedRepoId]);

  // ── Session management ─────────────────────
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const { data: sessions = [], isLoading: isLoadingSessions } =
    useChatSessions(projectId, selectedRepoId === "all" ? null : selectedRepoId);
  const { data: history, isLoading: isLoadingHistory } =
    useChatHistory(activeSessionId);

  // ── Local message state ────────────────────
  // Merges loaded history + live messages accumulated this session
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastSessionIdRef = useRef<string | null>(null);

  // ── Chat input ─────────────────────────────
  const [input, setInput] = useState("");
  const [thinkMode, setThinkMode] = useState(false);

  // ── Sidebar visibility (mobile) ────────────
  const [showSessions, setShowSessions] = useState(true);

  // Sync history into local messages when session changes or history loads
  useEffect(() => {
    const nextHistory = history || [];
    const sessionChanged = activeSessionId !== lastSessionIdRef.current;
    if (sessionChanged) {
      lastSessionIdRef.current = activeSessionId;
    }
    if (sessionChanged || localMessages.length === 0) {
      setLocalMessages(nextHistory);
      setStreamingText("");
      setStreamError(null);
    }
  }, [history, activeSessionId, localMessages.length]);

  // ── Handlers ──────────────────────────────

  const handleSelectSession = useCallback(
    (sessionId: string) => {
      if (isStreaming) return;
      setActiveSessionId(sessionId);
      setLocalMessages([]);
      setStreamingText("");
      setStreamError(null);
    },
    [isStreaming]
  );

  const handleNewChat = useCallback(() => {
    if (isStreaming) return;
    setActiveSessionId(null);
    setLocalMessages([]);
    setStreamingText("");
    setStreamError(null);
    setInput("");
  }, [isStreaming]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
    // Keep whatever text was streamed
    if (streamingText) {
      setLocalMessages((prev) => [
        ...prev,
        { role: "assistant", content: streamingText },
      ]);
    }
    setStreamingText("");
  }, [streamingText]);

  const handleSend = useCallback(async () => {
    const query = input.trim();
    if (!query || isStreaming || !me || !selectedRepoId) return;

    setInput("");
    setStreamError(null);
    setStreamingText("");

    // Optimistically add user message
    const userMsg: ChatMessage = { role: "user", content: query };
    setLocalMessages((prev) => [...prev, userMsg]);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    let assembledText = "";
    let newSessionId: string | null = null;

    await sendChatMessage({
      request: {
        query,
        user_id: me.id,
        project_id: projectId,
        repo_id: selectedRepoId,
        session_id: activeSessionId ?? undefined,
        think: thinkMode,
      },
      signal: controller.signal,
      onChunk: (chunk) => {
        assembledText += chunk;
        setStreamingText(assembledText);
      },
      onDone: (sid) => {
        newSessionId = sid;
        setIsStreaming(false);
        setStreamingText("");
        // Commit assistant message
        setLocalMessages((prev) => {
          const next = [...prev, { role: "assistant", content: assembledText }];
          if (sid) {
            queryClient.setQueryData(chatbotKeys.history(sid), next);
          }
          return next;
        });
        // Update session if we got a new one
        if (sid && !activeSessionId) {
          setActiveSessionId(sid);
        }
        // Refresh sessions list so the new session appears
        queryClient.invalidateQueries({
          queryKey: chatbotKeys.sessionsByProject(projectId, selectedRepoId === "all" ? null : selectedRepoId),
        });
      },
      onError: (err) => {
        setIsStreaming(false);
        setStreamingText("");
        setStreamError(err.message);
        // Roll back optimistic user message
        setLocalMessages((prev) => prev.slice(0, -1));
      },
    });
  }, [
    input,
    isStreaming,
    me,
    selectedRepoId,
    projectId,
    activeSessionId,
    thinkMode,
    queryClient,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const noIndexedRepos = !isLoadingRepos && indexedRepos.length === 0;
  const chatDisabled = !me || !selectedRepoId || (noIndexedRepos && selectedRepoId !== "all");

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-label="Chatbot"
        aria-modal="true"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex flex-col",
          "w-full max-w-4xl",
          "bg-[var(--background)] border-l border-[var(--border)]",
          "shadow-2xl",
          "animate-in slide-in-from-right duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
        )}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile: sessions toggle */}
            <button
              id="chatbot-sessions-toggle"
              onClick={() => setShowSessions((v) => !v)}
              className="md:hidden flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors cursor-pointer"
              aria-label="Toggle sessions"
            >
              <ChevronLeft
                size={16}
                className={cn(
                  "transition-transform duration-200",
                  !showSessions && "rotate-180"
                )}
              />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[var(--teal)]/12 border border-[var(--teal)]/25 flex items-center justify-center">
                <Bot size={16} className="text-[var(--teal)]" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-serif text-base text-foreground leading-tight">
                  Codebase Chat
                </h2>
                <p className="text-[10px] text-muted-foreground font-sans leading-tight">
                  Powered by your knowledge graph
                </p>
              </div>
            </div>
          </div>

          {/* Repo selector + close */}
          <div className="flex items-center gap-3">
            {/* Repository selector */}
            <div className="hidden sm:flex items-center gap-2">
              <FolderOpen size={13} className="text-muted-foreground flex-shrink-0" />
              {isLoadingRepos ? (
                <span className="text-xs text-muted-foreground font-sans">
                  Loading repos…
                </span>
              ) : noIndexedRepos ? (
                <span className="flex items-center gap-1 text-xs text-amber-500 font-sans">
                  <AlertTriangle size={12} />
                  No indexed repos
                </span>
              ) : (
                <Select
                  value={selectedRepoId}
                  onValueChange={(v) => { if (v) setSelectedRepoId(v); }}
                  disabled={isStreaming}
                >
                  <SelectTrigger
                    id="chatbot-repo-selector"
                    className="h-7 text-xs font-sans border-[var(--border)] bg-[var(--card)] max-w-[180px] cursor-pointer"
                  >
                    <SelectValue placeholder="Select repository" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-sans font-medium">
                      All Repositories
                    </SelectItem>
                    {indexedRepos.map((repo: Repository) => (
                      <SelectItem
                        key={repo.id}
                        value={repo.id}
                        className="text-xs font-sans"
                      >
                        {repo.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <button
              id="chatbot-close-btn"
              onClick={onClose}
              className="flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors cursor-pointer"
              aria-label="Close chatbot"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Body: sessions sidebar + chat area ── */}
        <div className="flex flex-1 min-h-0">
          {/* Sessions sidebar */}
          <div
            className={cn(
              "flex-shrink-0 h-full",
              "transition-all duration-250 ease-[cubic-bezier(0.4,0,0.2,1)]",
              // Desktop: always visible; Mobile: toggleable
              showSessions
                ? "md:block w-64 overflow-hidden"
                : "hidden"
            )}
          >
            <ChatSessionsSidebar
              projectId={projectId}
              repoId={selectedRepoId === "all" ? null : selectedRepoId}
              sessions={sessions}
              isLoading={isLoadingSessions}
              activeSessionId={activeSessionId}
              onSelectSession={handleSelectSession}
              onNewChat={handleNewChat}
            />
          </div>

          {/* Chat area */}
          <div className="flex flex-col flex-1 min-w-0 min-h-0">
            {/* Mobile: repo selector */}
            <div className="sm:hidden flex items-center gap-2 px-4 py-2 border-b border-[var(--border)]">
              <FolderOpen size={12} className="text-muted-foreground" />
              {noIndexedRepos ? (
                <span className="text-xs text-amber-500 font-sans">
                  No indexed repositories
                </span>
              ) : (
                <Select
                  value={selectedRepoId}
                  onValueChange={(v) => { if (v) setSelectedRepoId(v); }}
                  disabled={isStreaming}
                >
                  <SelectTrigger className="h-7 text-xs font-sans border-[var(--border)] bg-[var(--card)] flex-1">
                    <SelectValue placeholder="Select repository" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-sans font-medium">
                      All Repositories
                    </SelectItem>
                    {indexedRepos.map((repo: Repository) => (
                      <SelectItem
                        key={repo.id}
                        value={repo.id}
                        className="text-xs font-sans"
                      >
                        {repo.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* No-indexed-repos warning banner */}
            {noIndexedRepos && (
              <div className="mx-4 mt-4 flex items-start gap-2.5 px-4 py-3 rounded-xl border border-amber-500/20 bg-amber-500/5">
                <AlertTriangle
                  size={14}
                  className="text-amber-500 flex-shrink-0 mt-0.5"
                />
                <p className="text-xs text-amber-500/90 font-sans leading-relaxed">
                  This project has no indexed repositories yet. Index a
                  repository first before starting a chat.
                </p>
              </div>
            )}

            {/* Messages */}
            <ChatMessages
              messages={localMessages}
              streamingText={streamingText}
              isStreaming={isStreaming}
              isLoadingHistory={isLoadingHistory && !!activeSessionId}
              error={streamError}
              thinkMode={thinkMode}
            />

            {/* Input */}
            <ChatInput
              value={input}
              onChange={setInput}
              onSend={handleSend}
              onStop={handleStop}
              isStreaming={isStreaming}
              disabled={chatDisabled}
              thinkMode={thinkMode}
              onToggleThink={() => setThinkMode((v) => !v)}
              placeholder={
                noIndexedRepos
                  ? "Index a repository first…"
                  : selectedRepoId
                  ? "Ask about your codebase… (⏎ to send)"
                  : "Select a repository to start…"
              }
            />
          </div>
        </div>
      </div>
    </>
  );
}
