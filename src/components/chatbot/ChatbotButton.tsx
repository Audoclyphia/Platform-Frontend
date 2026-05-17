"use client";

import { useState } from "react";
import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const ChatbotPanel = dynamic(
  () => import("./ChatbotPanel").then((m) => m.ChatbotPanel),
  { ssr: false }
);

interface ChatbotButtonProps {
  projectId: string;
  className?: string;
}

export function ChatbotButton({ projectId, className }: ChatbotButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        id="chatbot-open-btn"
        onClick={() => setOpen(true)}
        aria-label="Open codebase chat"
        title="Codebase Chat"
        className={cn(
          "group relative flex items-center gap-2 px-3.5 py-2 rounded-xl",
          "border border-[var(--teal)]/30 bg-[var(--teal)]/8",
          "text-[var(--teal)] text-xs font-medium font-sans",
          "hover:bg-[var(--teal)]/15 hover:border-[var(--teal)]/50",
          "hover:shadow-[0_0_16px_var(--teal-glow)]",
          "transition-all duration-200 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--teal)]/50",
          className
        )}
      >
        {/* Subtle pulse ring */}
        <span
          className="absolute inset-0 rounded-xl ring-1 ring-[var(--teal)]/20 animate-pulse"
          aria-hidden="true"
        />
        <Bot
          size={15}
          strokeWidth={1.75}
          className="group-hover:scale-110 transition-transform duration-200"
        />
        <span>Chat</span>
      </button>

      {open && (
        <ChatbotPanel projectId={projectId} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
