"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  X,
  Bot,
  AlertTriangle,
  FolderOpen,
  MessageSquare,
  FileText,
  PanelLeftOpen,
  PanelLeftClose,
  Paperclip,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRepositories } from "@/hooks/use-repositories";
import {
  useChatSessions,
  useChatHistory,
  chatbotKeys,
  sendChatMessage,
} from "@/hooks/use-chatbot";
import { useAllProjectDocuments } from "@/hooks/use-documents";
import { useMe } from "@/hooks/use-auth";
import { ChatSessionsSidebar } from "./ChatSessionsSidebar";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import { FileExplorerPanel } from "./FileExplorerPanel";
import { DocViewerPane } from "./DocViewerPane";
import type { ChatMessage, Repository, GeneratedDocument } from "@/types";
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

type RightPanelMode = "chat" | "doc";

// ── Helper ─────────────────────────────────────────────────────────────────────
function getFileName(p: string) {
  return p.split("/").pop() ?? p;
}

// ── Context file pill ─────────────────────────────────────────────────────────
function ContextPill({
  doc,
  onRemove,
  onClick,
}: {
  doc: GeneratedDocument;
  onRemove: () => void;
  onClick: () => void;
}) {
  const name = getFileName(doc.filePath);
  const fmtColors: Record<string, string> = {
    mermaid: "border-purple-400/30 bg-purple-400/8 text-purple-300",
    markdown: "border-emerald-400/30 bg-emerald-400/8 text-emerald-300",
    md: "border-emerald-400/30 bg-emerald-400/8 text-emerald-300",
    yaml: "border-blue-400/30 bg-blue-400/8 text-blue-300",
    json: "border-sky-400/30 bg-sky-400/8 text-sky-300",
  };
  const cls =
    fmtColors[doc.outputFormat?.toLowerCase()] ??
    "border-[var(--teal)]/25 bg-[var(--teal)]/8 text-[var(--teal)]";

  return (
    <div
      className={cn(
        "group flex items-center gap-1.5 pl-2 pr-1 py-0.5 rounded-md border text-[10px] font-mono",
        "transition-all duration-150",
        cls
      )}
    >
      <FileText size={9} className="flex-shrink-0 opacity-70" />
      <button
        onClick={onClick}
        title={doc.filePath}
        className="max-w-[120px] truncate hover:opacity-70 transition-opacity cursor-pointer"
      >
        {name}
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="opacity-50 hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0"
        title={`Remove ${name} from context`}
      >
        <X size={9} />
      </button>
    </div>
  );
}

export function ChatbotPanel({ projectId, onClose }: ChatbotPanelProps) {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const { data: repos = [], isLoading: isLoadingRepos } =
    useRepositories(projectId);
  const indexedRepos = repos.filter((r) => r.status === "indexed");

  // ── Documents (file explorer) ─────────────────────────────────────────────
  const { groups, isAnyLoading: isDocsLoading, totalCount } =
    useAllProjectDocuments(projectId, repos);

  // ── Multi-file context ────────────────────────────────────────────────────
  // contextDocs = files pinned to the chat context (shown as pills)
  // previewDoc  = the single doc shown in the right-panel preview mode
  const [contextDocs, setContextDocs] = useState<GeneratedDocument[]>([]);
  const [previewDoc, setPreviewDoc] = useState<GeneratedDocument | null>(null);
  const [rightMode, setRightMode] = useState<RightPanelMode>("chat");

  // Click in explorer: toggle in/out of context
  const handleSelectDoc = useCallback((doc: GeneratedDocument) => {
    setContextDocs((prev) =>
      prev.some((d) => d.id === doc.id)
        ? prev.filter((d) => d.id !== doc.id)
        : [...prev, doc]
    );
  }, []);

  // Click eye icon in explorer: switch to preview
  const handlePreviewDoc = useCallback((doc: GeneratedDocument) => {
    setPreviewDoc(doc);
    setRightMode("doc");
  }, []);

  // Remove one doc from context
  const handleRemoveContext = useCallback((docId: string) => {
    setContextDocs((prev) => prev.filter((d) => d.id !== docId));
  }, []);

  // Clear all context
  const handleClearContext = useCallback(() => {
    setContextDocs([]);
  }, []);

  // Close preview pane (go back to chat)
  const handleCloseDoc = useCallback(() => {
    setRightMode("chat");
  }, []);

  // ── Panel visibility ──────────────────────────────────────────────────────
  const [showExplorer, setShowExplorer] = useState(true);
  const [showSessions, setShowSessions] = useState(true);

  // ── Repo selection ────────────────────────────────────────────────────────
  const [selectedRepoId, setSelectedRepoId] = useState<string>("all");
  useEffect(() => {
    if (indexedRepos.length > 0 && !selectedRepoId) {
      setSelectedRepoId("all");
    }
  }, [indexedRepos, selectedRepoId]);

  // ── Session management ────────────────────────────────────────────────────
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const { data: sessions = [], isLoading: isLoadingSessions } = useChatSessions(
    projectId,
    selectedRepoId === "all" ? null : selectedRepoId
  );
  const { data: history, isLoading: isLoadingHistory } =
    useChatHistory(activeSessionId);

  // ── Local message state ───────────────────────────────────────────────────
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastSessionIdRef = useRef<string | null>(null);

  const [input, setInput] = useState("");
  const [thinkMode, setThinkMode] = useState(false);

  // Sync history when session changes
  useEffect(() => {
    const nextHistory = history || [];
    const sessionChanged = activeSessionId !== lastSessionIdRef.current;
    if (sessionChanged) lastSessionIdRef.current = activeSessionId;
    if (sessionChanged || localMessages.length === 0) {
      setLocalMessages(nextHistory);
      setStreamingText("");
      setStreamError(null);
    }
  }, [history, activeSessionId, localMessages.length]);

  // ── Handlers ──────────────────────────────────────────────────────────────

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
    setContextDocs([]);
  }, [isStreaming]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
    if (streamingText) {
      setLocalMessages((prev) => [
        ...prev,
        { role: "assistant" as const, content: streamingText },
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
    setRightMode("chat");

    const userMsg: ChatMessage = { role: "user", content: query };
    setLocalMessages((prev) => [...prev, userMsg]);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    let assembledText = "";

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
        setIsStreaming(false);
        setStreamingText("");
        setLocalMessages((prev) => {
          const next: ChatMessage[] = [
            ...prev,
            { role: "assistant", content: assembledText },
          ];
          if (sid) queryClient.setQueryData(chatbotKeys.history(sid), next);
          return next;
        });
        if (sid && !activeSessionId) setActiveSessionId(sid);
        queryClient.invalidateQueries({
          queryKey: chatbotKeys.sessionsByProject(
            projectId,
            selectedRepoId === "all" ? null : selectedRepoId
          ),
        });
      },
      onError: (err) => {
        setIsStreaming(false);
        setStreamingText("");
        setStreamError(err.message);
        setLocalMessages((prev) => prev.slice(0, -1));
      },
    });
  }, [
    input, isStreaming, me, selectedRepoId, projectId,
    activeSessionId, thinkMode, queryClient,
  ]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const noIndexedRepos = !isLoadingRepos && indexedRepos.length === 0;
  const chatDisabled =
    !me || !selectedRepoId || (noIndexedRepos && selectedRepoId !== "all");

  const previewDocRepo = previewDoc
    ? groups.find((g) => g.documents.some((d) => d.id === previewDoc.id))
        ?.repo.fullName ?? ""
    : "";

  // Placeholder text based on context
  const inputPlaceholder = noIndexedRepos
    ? "Index a repository first…"
    : contextDocs.length > 0
    ? `Ask about ${contextDocs.length} file${contextDocs.length > 1 ? "s" : ""}… (⏎ to send)`
    : "Ask about your codebase… (⏎ to send)";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-screen panel */}
      <div
        role="dialog"
        aria-label="Codebase Chat"
        aria-modal="true"
        className={cn(
          "fixed inset-4 z-50 flex flex-col",
          "rounded-2xl overflow-hidden",
          "bg-[var(--background)] border border-[var(--border)]",
          "shadow-[0_0_80px_rgba(0,0,0,0.8),0_0_0_1px_var(--border)]",
          "animate-in zoom-in-95 fade-in duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
        )}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <header className="flex items-center gap-3 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--card)] flex-shrink-0">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--teal)]/12 border border-[var(--teal)]/25 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-[var(--teal)]" strokeWidth={1.75} />
            </div>
            <div className="hidden sm:block">
              <h2 className="font-serif text-sm text-foreground leading-tight">
                Codebase Chat
              </h2>
              <p className="text-[9px] text-muted-foreground font-sans leading-tight">
                Powered by your knowledge graph
              </p>
            </div>
          </div>

          <div className="w-px h-5 bg-[var(--border)] flex-shrink-0" />

          {/* Panel toggles */}
          <div className="flex items-center gap-1">
            <button
              id="chatbot-explorer-toggle"
              onClick={() => setShowExplorer((v) => !v)}
              title={showExplorer ? "Hide explorer" : "Show explorer"}
              className={cn(
                "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[10px] font-sans font-medium transition-all duration-150 cursor-pointer",
                showExplorer
                  ? "bg-[var(--teal)]/12 text-[var(--teal)] border border-[var(--teal)]/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-[var(--muted)]"
              )}
            >
              {showExplorer ? (
                <PanelLeftClose size={12} strokeWidth={1.75} />
              ) : (
                <PanelLeftOpen size={12} strokeWidth={1.75} />
              )}
              <span className="hidden md:inline">Explorer</span>
            </button>

            <button
              id="chatbot-sessions-toggle"
              onClick={() => setShowSessions((v) => !v)}
              title={showSessions ? "Hide sessions" : "Show sessions"}
              className={cn(
                "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[10px] font-sans font-medium transition-all duration-150 cursor-pointer",
                showSessions
                  ? "bg-[var(--ember)]/10 text-[var(--ember)] border border-[var(--ember)]/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-[var(--muted)]"
              )}
            >
              <MessageSquare size={12} strokeWidth={1.75} />
              <span className="hidden md:inline">Sessions</span>
            </button>
          </div>

          {/* Spacer */}
          <div className="flex-1 min-w-0" />

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Repo selector */}
            <div className="hidden sm:flex items-center gap-1.5">
              <FolderOpen size={12} className="text-muted-foreground flex-shrink-0" />
              {isLoadingRepos ? (
                <span className="text-xs text-muted-foreground font-sans">Loading…</span>
              ) : noIndexedRepos ? (
                <span className="flex items-center gap-1 text-xs text-amber-500 font-sans">
                  <AlertTriangle size={11} />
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
                    className="h-7 text-xs font-sans border-[var(--border)] bg-[var(--card)] max-w-[170px] cursor-pointer"
                  >
                    <SelectValue 
                      placeholder="Select repo" 
                      displayValue={selectedRepoId === "all" ? "All Repositories" : indexedRepos.find(r => r.id === selectedRepoId)?.fullName}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-sans font-medium">All Repositories</SelectItem>
                    {indexedRepos.map((repo: Repository) => (
                      <SelectItem key={repo.id} value={repo.id} className="text-xs font-sans">
                        {repo.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Chat / Preview tabs */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--muted)]/40 border border-[var(--border)]">
              <button
                id="chatbot-tab-chat"
                onClick={() => setRightMode("chat")}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-sans font-medium transition-all duration-150 cursor-pointer",
                  rightMode === "chat"
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Bot size={11} strokeWidth={1.75} />
                Chat
              </button>
              <button
                id="chatbot-tab-doc"
                onClick={() => previewDoc && setRightMode("doc")}
                disabled={!previewDoc}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-sans font-medium transition-all duration-150",
                  rightMode === "doc"
                    ? "bg-[var(--card)] text-foreground shadow-sm border border-[var(--border)]"
                    : previewDoc
                    ? "text-muted-foreground hover:text-foreground cursor-pointer"
                    : "text-muted-foreground/30 cursor-not-allowed"
                )}
                title={previewDoc ? "Preview selected file" : "Select a file first"}
              >
                <FileText size={11} strokeWidth={1.75} />
                Preview
              </button>
            </div>

            {/* Close */}
            <button
              id="chatbot-close-btn"
              onClick={onClose}
              className="flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>
        </header>

        {/* ── Body ───────────────────────────────────────────────────────── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* LEFT: File Explorer */}
          <aside
            className={cn(
              "flex-shrink-0 border-r border-[var(--border)]",
              "transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
              showExplorer ? "w-56" : "w-0 overflow-hidden border-r-0"
            )}
          >
            <div className="h-full w-56">
              <FileExplorerPanel
                groups={groups}
                isAnyLoading={isDocsLoading}
                totalCount={totalCount}
                selectedDocId={previewDoc?.id ?? null}
                contextDocIds={contextDocs.map((d) => d.id)}
                onSelectDoc={handleSelectDoc}
                onPreviewDoc={handlePreviewDoc}
              />
            </div>
          </aside>

          {/* MIDDLE: Sessions */}
          <aside
            className={cn(
              "flex-shrink-0 border-r border-[var(--sidebar-border)]",
              "transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
              showSessions ? "w-52" : "w-0 overflow-hidden border-r-0"
            )}
          >
            <div className="h-full w-52">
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
          </aside>

          {/* RIGHT: Chat or Preview */}
          <main className="flex flex-col flex-1 min-w-0 min-h-0 bg-[var(--background)]">
            {rightMode === "doc" && previewDoc ? (
              <DocViewerPane
                doc={previewDoc}
                repoFullName={previewDocRepo}
                projectId={projectId}
                onClose={handleCloseDoc}
              />
            ) : (
              <div className="flex flex-col flex-1 min-h-0">
                {/* Mobile repo selector */}
                <div className="sm:hidden flex items-center gap-2 px-4 py-2 border-b border-[var(--border)]">
                  <FolderOpen size={12} className="text-muted-foreground" />
                  {noIndexedRepos ? (
                    <span className="text-xs text-amber-500 font-sans">No indexed repositories</span>
                  ) : (
                    <Select
                      value={selectedRepoId}
                      onValueChange={(v) => { if (v) setSelectedRepoId(v); }}
                      disabled={isStreaming}
                    >
                      <SelectTrigger className="h-7 text-xs font-sans border-[var(--border)] bg-[var(--card)] flex-1">
                        <SelectValue 
                          placeholder="Select repository" 
                          displayValue={selectedRepoId === "all" ? "All Repositories" : indexedRepos.find(r => r.id === selectedRepoId)?.fullName}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs font-sans font-medium">All Repositories</SelectItem>
                        {indexedRepos.map((repo: Repository) => (
                          <SelectItem key={repo.id} value={repo.id} className="text-xs font-sans">
                            {repo.fullName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* No-indexed-repos warning */}
                {noIndexedRepos && (
                  <div className="mx-4 mt-4 flex items-start gap-2.5 px-4 py-3 rounded-xl border border-amber-500/20 bg-amber-500/5 flex-shrink-0">
                    <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-500/90 font-sans leading-relaxed">
                      No indexed repositories. Index one first before starting a chat.
                    </p>
                  </div>
                )}

                {/* ── Multi-file context bar ── */}
                {contextDocs.length > 0 && (
                  <div className="flex-shrink-0 px-4 pt-2.5 pb-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1 text-[9px] font-mono text-muted-foreground/50 uppercase tracking-widest flex-shrink-0">
                        <Paperclip size={9} />
                        Context
                      </div>
                      {contextDocs.map((doc) => (
                        <ContextPill
                          key={doc.id}
                          doc={doc}
                          onRemove={() => handleRemoveContext(doc.id)}
                          onClick={() => {
                            setPreviewDoc(doc);
                            setRightMode("doc");
                          }}
                        />
                      ))}
                      {contextDocs.length > 1 && (
                        <button
                          onClick={handleClearContext}
                          className="text-[9px] font-sans text-muted-foreground/40 hover:text-muted-foreground transition-colors cursor-pointer ml-1"
                        >
                          Clear all
                        </button>
                      )}
                    </div>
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
                  placeholder={inputPlaceholder}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
