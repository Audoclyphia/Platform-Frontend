"use client";

import { useState, useMemo, useCallback } from "react";
import { useParams } from "next/navigation";
import {
  FileText, GitBranch, ChevronDown, ChevronRight,
  BookOpen, Code2, Share2, Clock, Hash, ArrowLeft,
  Loader2, FolderOpen, Search, X, AlertCircle, Maximize2, Minimize2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { type GeneratedDocument, type DocType } from "@/types";
import { type RepoDocGroup, useDocument } from "@/hooks/use-documents";
import { DocumentPreview } from "./DocumentPreview";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

/** Resolve a relative path href against a base file path (like Node's path.resolve).
 *  e.g. resolveRelativePath("docs/guide.md", "../api/intro.md") → "api/intro.md" */
function resolveRelativePath(baseFilePath: string, relativeHref: string): string {
  // Strip URL fragments/query strings (e.g. "./foo.md#section")
  const hrefClean = relativeHref.split("#")[0].split("?")[0];
  const baseParts = baseFilePath.split("/").slice(0, -1); // parent dir segments
  const relParts = hrefClean.split("/");
  const resolved = [...baseParts];
  for (const part of relParts) {
    if (part === "..") {
      resolved.pop();
    } else if (part !== ".") {
      resolved.push(part);
    }
  }
  return resolved.join("/");
}

// ── Icons per doc type ───────────────────────────────────────────────────────
const DOC_TYPE_META: Record<DocType | string, { label: string; icon: React.ElementType; color: string }> = {
  readme:          { label: "README",         icon: BookOpen, color: "text-emerald-400" },
  api:             { label: "API Docs",        icon: Code2,    color: "text-blue-400"    },
  uml:             { label: "Diagrams",        icon: Share2,   color: "text-purple-400"  },
  changelog:       { label: "Changelog",       icon: Clock,    color: "text-amber-400"   },
  inline_comments: { label: "Inline Comments", icon: Hash,     color: "text-teal-400"    },
};

function getDocMeta(docType: string) {
  return DOC_TYPE_META[docType] ?? { label: docType, icon: FileText, color: "text-muted-foreground" };
}

// ── Format badge ─────────────────────────────────────────────────────────────
function FormatBadge({ format }: { format: string }) {
  const colors: Record<string, string> = {
    markdown: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    yaml:     "text-blue-400 bg-blue-400/10 border-blue-400/20",
    mermaid:  "text-purple-400 bg-purple-400/10 border-purple-400/20",
    svg:      "text-amber-400 bg-amber-400/10 border-amber-400/20",
    json:     "text-sky-400 bg-sky-400/10 border-sky-400/20",
  };
  const cls = colors[format?.toLowerCase()] ?? "text-muted-foreground bg-[var(--muted)] border-[var(--border)]";
  return (
    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider border", cls)}>
      {format || "—"}
    </span>
  );
}

// ── Document tree item ───────────────────────────────────────────────────────
function DocTreeItem({
  doc,
  isSelected,
  onClick,
}: {
  doc: GeneratedDocument;
  isSelected: boolean;
  onClick: () => void;
}) {
  const fileName = doc.filePath.split("/").slice(-1)[0];
  const name = fileName.split(".").slice(0, -1)[0];
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-sans transition-all duration-150",
        isSelected
          ? "bg-[var(--teal)]/12 text-[var(--teal)] border border-[var(--teal)]/20"
          : "text-muted-foreground hover:text-foreground hover:bg-[var(--muted)]/60"
      )}
    >
      <FileText size={12} className="flex-shrink-0 opacity-60" />
      <span className="truncate flex-1">{name}</span>
      <FormatBadge format={doc.outputFormat} />
    </button>
  );
}

// ── Repo accordion section ───────────────────────────────────────────────────
function RepoSection({
  group,
  selectedDocId,
  onSelect,
  filterText,
}: {
  group: RepoDocGroup;
  selectedDocId: string | null;
  onSelect: (doc: GeneratedDocument) => void;
  filterText: string;
}) {
  const [open, setOpen] = useState(true);

  const filtered = filterText
    ? group.documents.filter(
        (d) =>
          d.docType.toLowerCase().includes(filterText) ||
          d.outputFormat.toLowerCase().includes(filterText)
      )
    : group.documents;

  if (!group.isLoading && filtered.length === 0 && filterText) return null;

  // Group by doc_type
  const byType = filtered.reduce<Record<string, GeneratedDocument[]>>((acc, doc) => {
    const key = doc.docType;
    if (!acc[key]) acc[key] = [];
    acc[key].push(doc);
    return acc;
  }, {});

  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden">
      {/* Repo header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-3 py-3 bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors duration-150 text-left"
      >
        {open ? (
          <ChevronDown size={13} className="text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronRight size={13} className="text-muted-foreground flex-shrink-0" />
        )}
        <GitBranch size={13} className="text-[var(--teal)] flex-shrink-0" />
        <span className="font-sans font-medium text-xs text-foreground truncate flex-1">
          {group.repo.fullName}
        </span>
        {group.isLoading ? (
          <Loader2 size={11} className="animate-spin text-muted-foreground" />
        ) : (
          <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">
            {filtered.length}
          </span>
        )}
      </button>

      {/* Doc list */}
      {open && (
        <div className="px-2 py-2 space-y-3">
          {group.isLoading ? (
            <div className="space-y-1.5 px-1">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-full rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">No documents generated yet.</p>
          ) : (
            Object.entries(byType).map(([docType, docs]) => {
              const meta = getDocMeta(docType);
              const Icon = meta.icon;
              return (
                <div key={docType}>
                  <div className="flex items-center gap-1.5 px-2 mb-1">
                    <Icon size={11} className={cn("flex-shrink-0", meta.color)} />
                    <span className={cn("text-[10px] font-mono font-semibold uppercase tracking-widest", meta.color)}>
                      {meta.label}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {docs.map((doc) => (
                      <DocTreeItem
                        key={doc.id}
                        doc={doc}
                        isSelected={selectedDocId === doc.id}
                        onClick={() => onSelect(doc)}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Document metadata header ─────────────────────────────────────────────────
function DocMetaBar({ doc, repo, isFullscreen, toggleFullscreen }: { doc: GeneratedDocument; repo: string; isFullscreen: boolean; toggleFullscreen: () => void }) {
  const meta = getDocMeta(doc.filePath);
  const Icon = meta.icon;
  
  return (
    <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[var(--border)] bg-[var(--card)] flex-shrink-0">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Icon size={15} className={cn("flex-shrink-0", meta.color)} />
        <span className="font-sans font-medium text-sm text-foreground truncate">{meta.label}</span>
        <span className="text-muted-foreground/50 text-xs">·</span>
        <span className="font-mono text-xs text-muted-foreground truncate">{repo}</span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <FormatBadge format={doc.outputFormat} />
        {doc.commitSha && (
          <span className="font-mono text-[10px] text-muted-foreground bg-[var(--muted)] px-2 py-0.5 rounded border border-[var(--border)]">
            {doc.commitSha.slice(0, 7)}
          </span>
        )}
        {doc.generatedAt && (
          <span className="font-mono text-[10px] text-muted-foreground">
            Generated {formatDistanceToNow(new Date(doc.generatedAt), { addSuffix: true })}
          </span>
        )}
        <button
          onClick={toggleFullscreen}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[var(--muted)] transition-all duration-200"
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </div>
  );
}

// ── Empty / placeholder panel ────────────────────────────────────────────────
function EmptyPreview() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
      <div className="w-16 h-16 rounded-2xl bg-[var(--muted)]/50 border border-[var(--border)] flex items-center justify-center">
        <FolderOpen size={28} className="text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Select a document</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          Choose a document from the repository tree on the left to preview it here.
        </p>
      </div>
    </div>
  );
}

// ── Main explorer ─────────────────────────────────────────────────────────────
interface DocumentsExplorerProps {
  groups: RepoDocGroup[];
  isAnyLoading: boolean;
  totalCount: number;
}

export function DocumentsExplorer({ groups, isAnyLoading, totalCount }: DocumentsExplorerProps) {
  const params = useParams();
  const projectId = params.projectId as string;
  const [selectedDoc, setSelectedDoc] = useState<GeneratedDocument | null>(null);
  const [filter, setFilter] = useState("");
  const [mobileView, setMobileView] = useState<"tree" | "preview">("tree");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch full document details (with content) when a document is selected
  const { 
    data: fullDoc, 
    isLoading: isDocLoading,
    isError: isDocError 
  } = useDocument(
    projectId,
    selectedDoc?.repositoryId ?? "",
    selectedDoc?.id ?? ""
  );

  // Use the full document data if available, otherwise fall back to the list item
  const activeDoc = fullDoc || selectedDoc;

  const selectedRepo = useMemo(() => {
    if (!selectedDoc) return "";
    for (const g of groups) {
      if (g.documents.some((d) => d.id === selectedDoc.id)) {
        return g.repo.fullName;
      }
    }
    return "";
  }, [selectedDoc, groups]);

  const handleSelect = (doc: GeneratedDocument) => {
    setSelectedDoc(doc);
    setMobileView("preview");
  };

  /** Called by MarkdownPreview when the user clicks a relative internal link.
   *
   * Search strategy (same-repo-first):
   *   1. Match within the SAME repository as the active document.
   *   2. Fall back to other repos only if no same-repo match found.
   *
   * This prevents `./architecture.md` in Repo A from accidentally navigating
   * to Repo B's `architecture.md` in multi-repository projects. */
  const handleDocumentLinkClick = useCallback((href: string) => {
    if (!selectedDoc) return;

    const resolved = resolveRelativePath(selectedDoc.filePath, href).toLowerCase();

    /** Normalise a stored filePath for comparison. */
    const normalize = (fp: string) =>
      fp.toLowerCase().replace(/\\/g, "/").replace(/^\.?\//, "");

    /** True when `doc`'s path matches the resolved href. */
    const matches = (doc: GeneratedDocument): boolean => {
      const fp = normalize(doc.filePath);
      const rs = normalize(resolved);
      return fp === rs || fp.endsWith("/" + rs) || rs.endsWith("/" + fp);
    };

    // ── 1. Same-repository search ─────────────────────────────────────────
    const sameRepoGroup = groups.find((g) =>
      g.documents.some((d) => d.repositoryId === selectedDoc.repositoryId)
    );
    const sameRepoMatch = sameRepoGroup?.documents.find(matches);

    if (sameRepoMatch) {
      handleSelect(sameRepoMatch);
      return;
    }

    // ── 2. Cross-repository fallback ──────────────────────────────────────
    const crossRepoMatch = groups
      .filter((g) => !g.documents.some((d) => d.repositoryId === selectedDoc.repositoryId))
      .flatMap((g) => g.documents)
      .find(matches);

    if (crossRepoMatch) {
      handleSelect(crossRepoMatch);
      return;
    }

    // ── 3. Not found in any indexed repo ─────────────────────────────────
    toast.info(`"${href}" is not indexed yet`, {
      description:
        "This file exists in the repository but hasn't been processed as a document. Browse the sidebar tree to find related files.",
      duration: 5000,
    });
  }, [selectedDoc, groups]);

  const filterLower = filter.toLowerCase();

  return (
    <div className={cn(
      "flex h-[calc(100vh-220px)] min-h-[500px] gap-0 rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--background)]",
      isFullscreen && "fixed inset-0 z-50 w-full h-full rounded-none border-none"
    )}>
      {/* ── Left tree panel ────────────────────────────────────────────────── */}
      <aside
        className={cn(
          "flex flex-col border-r border-[var(--border)] bg-[var(--card)] flex-shrink-0",
          "w-[260px]",
          // Mobile: show/hide based on view
          mobileView === "preview" ? "hidden md:flex" : "flex",
          "md:flex"
        )}
      >
        {/* Search */}
        <div className="px-3 py-3 border-b border-[var(--border)]">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter documents…"
              className="w-full pl-8 pr-8 py-1.5 text-xs font-sans bg-[var(--background)] border border-[var(--border)] rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[var(--teal)] transition-all"
            />
            {filter && (
              <button
                onClick={() => setFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Summary row */}
        <div className="px-4 py-2 border-b border-[var(--border)]/50 flex items-center justify-between">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Documents
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            {isAnyLoading ? "…" : totalCount}
          </span>
        </div>

        {/* Repo tree */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {groups.length === 0 && !isAnyLoading ? (
            <div className="px-3 py-6 text-center">
              <p className="text-xs text-muted-foreground">No repositories connected.</p>
            </div>
          ) : (
            groups.map((group) => (
              <RepoSection
                key={group.repo.id}
                group={group}
                selectedDocId={selectedDoc?.id ?? null}
                onSelect={handleSelect}
                filterText={filterLower}
              />
            ))
          )}
        </div>
      </aside>

      {/* ── Right preview panel ─────────────────────────────────────────────── */}
      <main
        className={cn(
          "flex flex-col flex-1 min-w-0 bg-[var(--background)]",
          mobileView === "tree" ? "hidden md:flex" : "flex",
          "md:flex"
        )}
      >
        {selectedDoc ? (
          <>
            {/* Mobile back button */}
            <div className="md:hidden flex items-center gap-2 px-4 py-2 border-b border-[var(--border)] bg-[var(--card)]">
              <button
                onClick={() => setMobileView("tree")}
                className="flex items-center gap-1.5 text-xs text-[var(--teal)] font-medium"
              >
                <ArrowLeft size={13} />
                Back to tree
              </button>
            </div>

            {/* Meta bar */}
            <DocMetaBar doc={activeDoc!} repo={selectedRepo} isFullscreen={isFullscreen} toggleFullscreen={() => setIsFullscreen(!isFullscreen)} />

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-0 bg-[var(--background)]">
              {isDocLoading ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
                  <Loader2 className="h-10 w-10 animate-spin text-[var(--teal)] opacity-60" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">Loading document...</p>
                    <p className="text-xs text-muted-foreground">Retrieving content from knowledge base</p>
                  </div>
                </div>
              ) : isDocError ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                    <AlertCircle size={20} className="text-red-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">Failed to load content</p>
                    <p className="text-xs text-muted-foreground">There was an error fetching the document details.</p>
                  </div>
                </div>
              ) : activeDoc ? (
                <div className={cn(isFullscreen ? "p-8 h-full" : "p-6")}>
                  <DocumentPreview doc={activeDoc} onDocumentLinkClick={handleDocumentLinkClick} />
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <EmptyPreview />
        )}
      </main>
    </div>
  );
}
