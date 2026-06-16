"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { cn } from "@/lib/utils";
import { Bot, User, Loader2, AlertCircle, Sparkles } from "lucide-react";
import type { ChatMessage } from "@/types";

interface ChatMessagesProps {
  messages: ChatMessage[];
  streamingText: string;
  isStreaming: boolean;
  isLoadingHistory: boolean;
  error: string | null;
  thinkMode: boolean;
}

export function ChatMessages({
  messages,
  streamingText,
  isStreaming,
  isLoadingHistory,
  error,
  thinkMode,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages/streaming
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  if (isLoadingHistory) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={20} className="animate-spin text-[var(--teal)]" />
          <p className="text-xs text-muted-foreground font-sans">
            Loading history…
          </p>
        </div>
      </div>
    );
  }

  const allMessages = messages.filter((m) => m.role !== "system");
  const hasContent = allMessages.length > 0 || isStreaming;

  if (!hasContent && !error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-sm text-center px-6">
          {/* Decorative icon */}
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-[var(--teal)]/10 border border-[var(--teal)]/20 flex items-center justify-center">
              <Sparkles
                size={24}
                className="text-[var(--teal)]"
                strokeWidth={1.5}
              />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[var(--ember)]/20 border border-[var(--ember)]/30 flex items-center justify-center">
              <span className="text-[8px] text-[var(--ember)]">AI</span>
            </div>
          </div>
          <div>
            <h3 className="font-serif text-lg text-foreground">
              Ask anything about your codebase
            </h3>
            <p className="text-xs text-muted-foreground font-sans mt-1 leading-relaxed">
              I have deep context about your project's knowledge graph. Ask about
              architecture, functions, dependencies, or anything else.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              "Explain the architecture",
              "What does this module do?",
              "Find related functions",
            ].map((hint) => (
              <span
                key={hint}
                className="text-[10px] font-sans px-2.5 py-1 rounded-full border border-[var(--border)] text-muted-foreground bg-[var(--muted)]/30"
              >
                {hint}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
      {error && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-destructive/20 bg-destructive/5">
          <AlertCircle
            size={14}
            className="text-destructive flex-shrink-0 mt-0.5"
          />
          <p className="text-xs text-destructive font-sans">{error}</p>
        </div>
      )}

      {allMessages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}

      {/* Streaming assistant bubble */}
      {isStreaming && (
        <div className="flex items-start gap-3">
          <AssistantAvatar />
          <div className="max-w-[78%]">
            <div
              className={cn(
                "px-4 py-3 rounded-2xl rounded-tl-sm",
                "bg-[var(--card)] border border-[var(--border)]",
                "text-sm font-sans text-foreground leading-relaxed"
              )}
            >
              {streamingText ? (
                <div className="chat-markdown">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code: ({ className, children }) => {
                        const match = /language-(\w+)/.exec(className || "");
                        const language = match ? match[1] : "";
                        const value = String(children).replace(/\n$/, "");

                        if (!language) {
                          return <code className="inline font-mono text-[0.82em] text-[var(--teal)] bg-[var(--teal)]/10 border border-[var(--teal)]/20 px-1.5 py-0.5 rounded-md">{children}</code>;
                        }

                        return (
                          <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={language}
                            PreTag="div"
                            customStyle={{ margin: 0, background: "transparent" }}
                          >
                            {value}
                          </SyntaxHighlighter>
                        );
                      },
                    }}
                  >
                    {streamingText}
                  </ReactMarkdown>
                  <span className="inline-block w-1 h-3.5 bg-[var(--teal)] ml-0.5 align-middle animate-pulse rounded-sm" />
                </div>
              ) : (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Loader2 size={12} className="animate-spin" />
                  {thinkMode ? "Thinking…" : "Generating…"}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}
    >
      {isUser ? <UserAvatar /> : <AssistantAvatar />}

      <div className={cn("max-w-[78%]", isUser && "items-end flex flex-col")}>
        <div
          className={cn(
            "px-4 py-3 rounded-2xl text-sm font-sans leading-relaxed whitespace-pre-wrap",
            isUser
              ? [
                  "rounded-tr-sm",
                  "bg-[var(--teal)] text-[var(--primary-foreground)]",
                ].join(" ")
              : [
                  "rounded-tl-sm",
                  "bg-[var(--card)] border border-[var(--border)] text-foreground",
                ].join(" ")
          )}
        >
          {isUser ? (
            message.content
          ) : (
            <div className="chat-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ children, ...props }) => (
                    <a
                      {...props}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--teal)] underline underline-offset-2"
                    >
                      {children}
                    </a>
                  ),
                  code: ({ className, children }) => {
                    const match = /language-(\w+)/.exec(className || "");
                    const language = match ? match[1] : "";
                    const value = String(children).replace(/\n$/, "");

                    if (!language) {
                      return <code className="inline font-mono text-[0.82em] text-[var(--teal)] bg-[var(--teal)]/10 border border-[var(--teal)]/20 px-1.5 py-0.5 rounded-md">{children}</code>;
                    }

                    return (
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={language}
                        PreTag="div"
                        customStyle={{ margin: 0, background: "transparent" }}
                      >
                        {value}
                      </SyntaxHighlighter>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
        {message.timestamp && (
          <p
            className={cn(
              "text-[10px] text-muted-foreground font-sans mt-1 px-1",
              isUser ? "text-right" : "text-left"
            )}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <div className="w-7 h-7 rounded-lg bg-[var(--teal)]/15 border border-[var(--teal)]/25 flex items-center justify-center flex-shrink-0 mt-0.5">
      <Bot size={14} className="text-[var(--teal)]" strokeWidth={1.75} />
    </div>
  );
}

function UserAvatar() {
  return (
    <div className="w-7 h-7 rounded-lg bg-[var(--ember)]/15 border border-[var(--ember)]/25 flex items-center justify-center flex-shrink-0 mt-0.5">
      <User size={14} className="text-[var(--ember)]" strokeWidth={1.75} />
    </div>
  );
}
