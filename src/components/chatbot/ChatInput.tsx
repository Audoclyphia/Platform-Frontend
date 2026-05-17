"use client";

import { useRef, useEffect, KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { Send, Square, Lightbulb } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled: boolean;
  thinkMode: boolean;
  onToggleThink: () => void;
  placeholder?: string;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  disabled,
  thinkMode,
  onToggleThink,
  placeholder = "Ask about your codebase…",
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && !disabled && value.trim()) onSend();
    }
  };

  return (
    <div className="px-4 pb-4 pt-2 border-t border-[var(--border)]">
      <div
        className={cn(
          "relative flex flex-col gap-2 rounded-xl border transition-all duration-200",
          "bg-[var(--card)] focus-within:border-[var(--teal)]/50",
          disabled && !isStreaming
            ? "border-[var(--border)]/50 opacity-60"
            : "border-[var(--border)]"
        )}
      >
        <textarea
          ref={textareaRef}
          id="chatbot-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled && !isStreaming}
          placeholder={placeholder}
          rows={1}
          className={cn(
            "w-full resize-none bg-transparent px-4 pt-3.5 pb-1",
            "text-sm font-sans text-foreground placeholder:text-muted-foreground/50",
            "focus:outline-none leading-relaxed",
            "scrollbar-thin"
          )}
          aria-label="Chat message input"
          style={{ minHeight: "44px", maxHeight: "160px" }}
        />

        {/* Bottom toolbar */}
        <div className="flex items-center justify-between px-3 pb-2.5">
          {/* Think mode toggle */}
          <button
            type="button"
            id="chatbot-think-toggle"
            onClick={onToggleThink}
            disabled={isStreaming}
            title="Toggle extended thinking mode"
            aria-pressed={thinkMode}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-full",
              "text-[10px] font-medium font-sans",
              "transition-all duration-150 cursor-pointer",
              thinkMode
                ? "bg-[var(--ember)]/15 border border-[var(--ember)]/30 text-[var(--ember)]"
                : "bg-[var(--muted)]/50 border border-[var(--border)] text-muted-foreground hover:text-foreground"
            )}
          >
            <Lightbulb size={11} strokeWidth={1.75} />
            Think
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-mono select-none hidden sm:block">
              ⏎ send · ⇧⏎ newline
            </span>

            {/* Send / Stop button */}
            {isStreaming ? (
              <button
                type="button"
                id="chatbot-stop-btn"
                onClick={onStop}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-lg",
                  "bg-destructive/15 border border-destructive/25 text-destructive",
                  "hover:bg-destructive/25 transition-all duration-150 cursor-pointer"
                )}
                aria-label="Stop generation"
                title="Stop"
              >
                <Square size={13} fill="currentColor" strokeWidth={0} />
              </button>
            ) : (
              <button
                type="button"
                id="chatbot-send-btn"
                onClick={onSend}
                disabled={!value.trim() || disabled}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-lg",
                  "transition-all duration-150",
                  value.trim() && !disabled
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 cursor-pointer"
                    : "bg-[var(--muted)] text-muted-foreground cursor-not-allowed opacity-50"
                )}
                aria-label="Send message"
                title="Send (Enter)"
              >
                <Send size={13} strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
