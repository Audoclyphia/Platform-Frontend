"use client";

import { useMemo, isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { Components } from "react-markdown";
import { FileSymlink } from "lucide-react";
import { MermaidPreview } from "./MermaidPreview";

interface MarkdownPreviewProps {
  content: string;
  /** Called with the raw href when the user clicks a relative (internal) doc link.
   *  The caller resolves the path and navigates to the matching document. */
  onDocumentLinkClick?: (href: string) => void;
}

/** Returns true for hrefs that look like relative internal paths (not http/mailto/#). */
function isInternalDocLink(href: string | undefined): boolean {
  if (!href) return false;
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("#")
  ) return false;
  return true;
}

/** GitHub-compatible heading slug: lowercase, strip non-word chars, spaces→hyphens. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Recursively extract plain text from React children for slug generation. */
function headingTextOf(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(headingTextOf).join("");
  if (isValidElement(children)) {
    return headingTextOf((children as React.ReactElement<any>).props?.children);
  }
  return "";
}

export function MarkdownPreview({ content, onDocumentLinkClick }: MarkdownPreviewProps) {
  const components: Components = useMemo(() => ({
  // ── Headings (id attrs enable #anchor scroll-to-section) ─────────────
  h1: ({ children }) => (
    <h1 id={slugify(headingTextOf(children))} className="font-serif text-2xl text-foreground mt-0 mb-4 pb-3 border-b border-[var(--border)] leading-tight scroll-mt-4">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 id={slugify(headingTextOf(children))} className="font-serif text-xl text-foreground mt-7 mb-3 pb-2 border-b border-[var(--border)]/50 leading-tight scroll-mt-4">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={slugify(headingTextOf(children))} className="font-serif text-lg text-foreground mt-5 mb-2 leading-tight scroll-mt-4">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 id={slugify(headingTextOf(children))} className="font-sans font-semibold text-base text-foreground mt-4 mb-1.5 scroll-mt-4">
      {children}
    </h4>
  ),
  h5: ({ children }) => (
    <h5 id={slugify(headingTextOf(children))} className="font-sans font-semibold text-sm text-foreground mt-3 mb-1 scroll-mt-4">
      {children}
    </h5>
  ),
  h6: ({ children }) => (
    <h6 id={slugify(headingTextOf(children))} className="font-sans font-semibold text-sm text-muted-foreground mt-3 mb-1 scroll-mt-4">
      {children}
    </h6>
  ),

  // ── Body ──────────────────────────────────────────────────────────────
  p: ({ children }) => (
    <div className="font-sans text-sm text-foreground/90 leading-relaxed mb-3">
      {children}
    </div>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-foreground/80">{children}</em>
  ),

  // ── Lists ─────────────────────────────────────────────────────────────
  ul: ({ children }) => (
    <ul className="list-disc list-outside ml-5 mb-3 space-y-1 font-sans text-sm text-foreground/90">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-outside ml-5 mb-3 space-y-1 font-sans text-sm text-foreground/90">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed">{children}</li>
  ),

  // ── Blockquote ────────────────────────────────────────────────────────
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[var(--teal)] pl-4 my-3 text-muted-foreground italic font-sans text-sm">
      {children}
    </blockquote>
  ),

  // ── Links ─────────────────────────────────────────────────────────────
  a: ({ href, children }) => {
    // ── #anchor → smooth scroll to heading within the preview panel ──────
    if (href?.startsWith("#")) {
      const targetId = href.slice(1);
      return (
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById(targetId);
            if (el) {
              // scrollIntoView targets the nearest scrollable ancestor (the
              // overflow-y-auto preview panel) — not the browser window.
              el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }}
          className="text-[var(--teal)] hover:text-[var(--teal)]/80 underline underline-offset-2 transition-colors duration-150 cursor-pointer"
          title={`Jump to: ${targetId}`}
        >
          {children}
        </button>
      );
    }

    // ── Relative path → navigate to another indexed document ─────────────
    if (onDocumentLinkClick && isInternalDocLink(href)) {
      return (
        <button
          type="button"
          onClick={() => onDocumentLinkClick(href!)}
          className="inline-flex items-center gap-1 text-[var(--teal)] hover:text-[var(--teal)]/80 underline underline-offset-2 transition-colors duration-150 cursor-pointer"
          title={`Open document: ${href}`}
        >
          {children}
          <FileSymlink size={10} className="opacity-60 flex-shrink-0" />
        </button>
      );
    }

    // ── External link: open in new tab ───────────────────────────────────
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--teal)] hover:text-[var(--teal)]/80 underline underline-offset-2 transition-colors duration-150"
      >
        {children}
      </a>
    );
  },

  // ── Code blocks and Inline code ───────────────────────────────────────
  code: ({ node, inline, className, children, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || "");
    const language = match ? match[1] : "";
    const codeStr = String(children).replace(/\n$/, "");
    
    // Force inline treatment for code without language (single backticks)
    const isInline = !language || inline;
    
    if (!isInline && language === "mermaid") {
      return (
        <div className="my-6">
          <div className="flex items-center justify-between px-4 py-1.5 bg-[#1a1a1a] border-t border-l border-r border-[var(--border)] rounded-t-xl">
            <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              Mermaid Diagram
            </span>
          </div>
          <div className="border border-[var(--border)] rounded-b-xl overflow-hidden p-0 bg-[#0d0d0d]">
            <MermaidPreview content={codeStr} />
          </div>
        </div>
      );
    }

    if (!isInline && language) {
      return (
        <div className="my-4 rounded-xl overflow-hidden border border-[var(--border)]">
          <div className="flex items-center justify-between px-4 py-1.5 bg-[#1a1a1a] border-b border-[var(--border)]">
            <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
              {language}
            </span>
          </div>
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              background: "#1e1e1e",
              borderRadius: 0,
              padding: "1rem",
              fontSize: "0.8rem",
            }}
            wrapLongLines
          >
            {codeStr}
          </SyntaxHighlighter>
        </div>
      );
    }

    if (!isInline) {
      return (
        <p className="font-mono text-xs bg-[#1e1e1e] rounded-xl p-4 my-4 overflow-auto border border-[var(--border)]">
          <code className={className} {...props}>
            {children}
          </code>
        </p>
      );
    }

    return (
      <code 
        className="font-mono text-[0.82em] text-[var(--teal)] bg-[var(--teal)]/10 border border-[var(--teal)]/20 px-1.5 py-0.5 rounded-md" 
        {...props}
      >
        {children}
      </code>
    );
  },

  // ── Tables ────────────────────────────────────────────────────────────
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-[var(--border)]">
      <table className="w-full text-sm border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[var(--muted)]/40">{children}</thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-[var(--border)]/50">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="hover:bg-[var(--muted)]/20 transition-colors">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground border-b border-[var(--border)]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 text-foreground/85 font-sans text-xs">{children}</td>
  ),

  // ── Horizontal rule ───────────────────────────────────────────────────
  hr: () => (
    <hr className="my-6 border-[var(--border)]" />
  ),

  // ── Images ────────────────────────────────────────────────────────────
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? ""}
      className="inline-block align-middle max-w-full rounded border border-[var(--border)] my-1 mr-1.5 last:mr-0"
    />
  ),
  }),
  // Rebuild components only when the callback identity changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [onDocumentLinkClick]);

  return (
    <div className="px-1">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
