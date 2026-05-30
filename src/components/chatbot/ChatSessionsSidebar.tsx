"use client";

import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import {
  MessageSquare,
  Plus,
  Trash2,
  Loader2,
  ChevronRight,
  MessagesSquare,
} from "lucide-react";
import type { ChatSession } from "@/types";
import { useDeleteChatSession } from "@/hooks/use-chatbot";

interface ChatSessionsSidebarProps {
  projectId: string;
  repoId: string | null;
  sessions: ChatSession[];
  isLoading: boolean;
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
}

export function ChatSessionsSidebar({
  projectId,
  repoId,
  sessions,
  isLoading,
  activeSessionId,
  onSelectSession,
  onNewChat,
}: ChatSessionsSidebarProps) {
  const { mutate: deleteSession, isPending: isDeleting } =
    useDeleteChatSession(projectId, repoId);

  return (
    <div className="flex flex-col h-full w-64 flex-shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar)]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--sidebar-border)]">
        <div className="flex items-center gap-2">
          <MessagesSquare size={15} className="text-[var(--teal)]" />
          <span className="text-xs font-semibold font-sans uppercase tracking-widest text-muted-foreground">
            Sessions
          </span>
        </div>
        <button
          id="chatbot-new-session-btn"
          onClick={onNewChat}
          className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-md",
            "text-[10px] font-medium font-sans",
            "bg-[var(--teal)]/10 text-[var(--teal)]",
            "hover:bg-[var(--teal)]/20 transition-colors duration-150",
            "cursor-pointer"
          )}
          aria-label="Start new chat"
          title="New chat"
        >
          <Plus size={11} />
          New
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto py-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={16} className="animate-spin text-muted-foreground" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 px-4 text-center">
            <MessageSquare
              size={28}
              className="text-muted-foreground/40"
              strokeWidth={1.2}
            />
            <p className="text-xs text-muted-foreground font-sans leading-relaxed">
              No chat sessions yet.
              <br />
              Click <strong className="text-foreground">New</strong> to start.
            </p>
          </div>
        ) : (
          <ul role="list" className="space-y-0.5 px-2">
            {sessions.map((session) => {
              const isActive = session.session_id === activeSessionId;
              return (
                <li key={session.session_id}>
                  <div
                    role="button"
                    tabIndex={0}
                    id={`chat-session-${session.session_id}`}
                    onClick={() => onSelectSession(session.session_id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onSelectSession(session.session_id);
                      }
                      if (e.key === " ") {
                        e.preventDefault();
                        onSelectSession(session.session_id);
                      }
                    }}
                    className={cn(
                      "group flex items-center gap-2 w-full px-2.5 py-2 rounded-lg cursor-pointer",
                      "transition-all duration-150",
                      isActive
                        ? "bg-[var(--teal)]/12 text-[var(--teal)]"
                        : "text-[var(--sidebar-foreground)]/70 hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)]"
                    )}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <MessageSquare
                      size={13}
                      strokeWidth={1.75}
                      className="flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium font-sans truncate leading-tight">
                        {session.title ?? `Session ${session.session_id.slice(0, 8)}`}
                      </p>
                      {session.created_at && (
                        <p className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">
                          {formatDistanceToNow(new Date(session.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      )}
                    </div>

                    {/* Delete button — shown on hover */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session.session_id);
                      }}
                      disabled={isDeleting}
                      className={cn(
                        "opacity-0 group-hover:opacity-100 flex-shrink-0 p-0.5 rounded",
                        "text-muted-foreground hover:text-destructive",
                        "transition-all duration-150 cursor-pointer",
                        isActive && "opacity-60"
                      )}
                      aria-label="Delete session"
                      title="Delete session"
                    >
                      <Trash2 size={11} />
                    </button>

                    {isActive && (
                      <ChevronRight
                        size={11}
                        className="flex-shrink-0 text-[var(--teal)]"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
