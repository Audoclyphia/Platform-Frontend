"use client";

import { type GeneratedDocument } from "@/types";
import { MarkdownPreview } from "./MarkdownPreview";
import { MermaidPreview } from "./MermaidPreview";
import { CodePreview } from "./CodePreview";
import { FileText } from "lucide-react";

interface DocumentPreviewProps {
  doc: GeneratedDocument;
  /** Forwarded to MarkdownPreview to handle relative internal doc links. */
  onDocumentLinkClick?: (href: string) => void;
}

export function DocumentPreview({ doc, onDocumentLinkClick }: DocumentPreviewProps) {
  const content = doc.content;

  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <div className="w-12 h-12 rounded-full bg-[var(--muted)] flex items-center justify-center">
          <FileText size={20} className="text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">No content available</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            This document has no inline content.
            {doc.storageUrl && " It may be stored externally."}
          </p>
        </div>
        {doc.storageUrl && (
          <a
            href={doc.storageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[var(--teal)] hover:underline"
          >
            Open storage URL ↗
          </a>
        )}
      </div>
    );
  }

  const format = doc.outputFormat?.toLowerCase() ?? "";
  const contentTrim = content.trim();

  // Very robust check for pure Mermaid content (even if the DB marked it as markdown or text)
  const isPureMermaid = 
    format === "mermaid" ||
    contentTrim.startsWith("```mermaid") ||
    /^(?:graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|gitGraph|journey|mindmap|quadrantChart|timeline|C4Context|requirementDiagram)\b/i.test(contentTrim) ||
    /^---\n(?:.*?\n)*?---\n(?:graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|gitGraph|journey|mindmap|quadrantChart|timeline|C4Context|requirementDiagram)\b/i.test(contentTrim);

  // If the document is essentially just a Mermaid diagram, render it securely in the Mermaid previewer
  if (isPureMermaid) {
    return <MermaidPreview content={contentTrim} />;
  }

  // If it's markdown, render as markdown (which will delegate internal ```mermaid blocks automatically)
  if (format === "markdown" || format === "md") {
    return <MarkdownPreview content={content} onDocumentLinkClick={onDocumentLinkClick} />;
  }

  // Everything else: YAML, JSON, SVG, plain text, etc.
  return <CodePreview content={content} language={format || "text"} />;
}
