"use client";

import {
  FileText,
  BookOpen,
  Code2,
  Share2,
  Clock,
  Hash,
  Loader2,
  AlertCircle,
  X,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { type GeneratedDocument, type DocType } from "@/types";
import { useDocument } from "@/hooks/use-documents";
import { DocumentPreview } from "@/components/projects/documents/DocumentPreview";

// ── Doc type metadata ────────────────────────────────────────────────────────
const DOC_TYPE_META: Record<
  DocType | string,
  { label: string; icon: React.ElementType; color: string }
> = {
  readme:          { label: "README",          icon: BookOpen, color: "text-emerald-400" },
  api:             { label: "API Docs",         icon: Code2,    color: "text-blue-400"   },
  uml:             { label: "Diagrams",         icon: Share2,   color: "text-purple-400" },
  changelog:       { label: "Changelog",        icon: Clock,    color: "text-amber-400"  },
  inline_comments: { label: "Inline Comments",  icon: Hash,     color: "text-teal-400"   },
};

function getDocMeta(docType: string) {
  return DOC_TYPE_META[docType] ?? { label: docType, icon: FileText, color: "text-muted-foreground" };
}

function getFileName(filePath: string): string {
  return filePath.split("/").pop() ?? filePath;
}

interface DocViewerPaneProps {
  doc: GeneratedDocument;
  repoFullName: string;
  projectId: string;
  onClose: () => void;
}

export function DocViewerPane({ doc, repoFullName, projectId, onClose }: DocViewerPaneProps) {
  const { data: fullDoc, isLoading, isError } = useDocument(
    projectId,
    doc.repositoryId,
    doc.id
  );

  const activeDoc = fullDoc ?? doc;
  const meta = getDocMeta(doc.docType);
  const Icon = meta.icon;
  const fileName = getFileName(doc.filePath);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Meta bar */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--card)] flex-shrink-0">
        <div className={cn("w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0", `${meta.color.replace("text-", "bg-").replace("400", "400/10")}`)}>
          <Icon size={12} className={meta.color} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs text-foreground font-medium truncate leading-tight">
            {fileName}
          </p>
          <p className="font-mono text-[9px] text-muted-foreground/50 truncate leading-none mt-0.5">
            {repoFullName}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Format badge */}
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border border-[var(--border)] text-muted-foreground bg-[var(--muted)]">
            {doc.outputFormat || "—"}
          </span>

          {/* Commit SHA */}
          {doc.commitSha && (
            <span className="hidden sm:inline font-mono text-[9px] text-muted-foreground bg-[var(--muted)] px-1.5 py-0.5 rounded border border-[var(--border)]">
              {doc.commitSha.slice(0, 7)}
            </span>
          )}

          {/* Storage link */}
          {doc.storageUrl && (
            <a
              href={doc.storageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors cursor-pointer"
              title="Open in new tab"
            >
              <ExternalLink size={11} />
            </a>
          )}

          {/* Generated time */}
          {doc.generatedAt && (
            <span className="hidden md:inline font-mono text-[9px] text-muted-foreground/40">
              {formatDistanceToNow(new Date(doc.generatedAt), { addSuffix: true })}
            </span>
          )}

          {/* Close */}
          <button
            onClick={onClose}
            className="flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-colors cursor-pointer ml-1"
            title="Close viewer"
          >
            <X size={11} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--teal)] opacity-50" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Loading document…</p>
              <p className="text-xs text-muted-foreground">Fetching content from knowledge base</p>
            </div>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
            <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <AlertCircle size={18} className="text-red-400" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Failed to load</p>
              <p className="text-xs text-muted-foreground">There was an error fetching this document.</p>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <DocumentPreview doc={activeDoc} />
          </div>
        )}
      </div>
    </div>
  );
}
