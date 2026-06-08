"use client";

import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check } from "lucide-react";

interface CodePreviewProps {
  content: string;
  language?: string;
}

const FORMAT_LANGUAGE_MAP: Record<string, string> = {
  yaml: "yaml",
  yml: "yaml",
  json: "json",
  markdown: "markdown",
  md: "markdown",
  mermaid: "text",
  text: "text",
  txt: "text",
  svg: "xml",
  xml: "xml",
  html: "html",
  python: "python",
  javascript: "javascript",
  typescript: "typescript",
};

export function CodePreview({ content, language = "text" }: CodePreviewProps) {
  const [copied, setCopied] = useState(false);

  const resolvedLang = FORMAT_LANGUAGE_MAP[language.toLowerCase()] ?? "text";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[var(--border)]">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a1a] border-b border-[var(--border)]">
        <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground hover:text-[var(--teal)] transition-colors duration-150 px-2 py-1 rounded"
          aria-label="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check size={11} className="text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code body */}
      <SyntaxHighlighter
        language={resolvedLang}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          background: "#1e1e1e",
          borderRadius: 0,
          padding: "1.25rem",
          fontSize: "0.8rem",
          maxHeight: "calc(100vh - 300px)",
          overflowY: "auto",
        }}
        wrapLongLines
        showLineNumbers
        lineNumberStyle={{
          color: "rgba(191, 173, 147, 0.25)",
          fontSize: "0.7rem",
          paddingRight: "1rem",
          userSelect: "none",
        }}
      >
        {content}
      </SyntaxHighlighter>
    </div>
  );
}
