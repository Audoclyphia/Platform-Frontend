"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  GitBranch,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Code2,
  Share2,
  Clock,
  Hash,
  Paperclip,
  Search,
  X,
  Loader2,
  FolderOpen,
  Eye,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { type GeneratedDocument, type DocType } from "@/types";
import { type RepoDocGroup } from "@/hooks/use-documents";

// ── Icons per doc type ───────────────────────────────────────────────────────
const DOC_TYPE_META: Record<
  DocType | string,
  { label: string; icon: React.ElementType; color: string; bgColor: string }
> = {
  readme: {
    label: "README",
    icon: BookOpen,
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
  },
  api: {
    label: "API Docs",
    icon: Code2,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
  },
  uml: {
    label: "Diagrams",
    icon: Share2,
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
  },
  changelog: {
    label: "Changelog",
    icon: Clock,
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
  },
  inline_comments: {
    label: "Inline Comments",
    icon: Hash,
    color: "text-teal-400",
    bgColor: "bg-teal-400/10",
  },
};

function getDocMeta(docType: string) {
  return (
    DOC_TYPE_META[docType] ?? {
      label: docType,
      icon: FileText,
      color: "text-muted-foreground",
      bgColor: "bg-[var(--muted)]",
    }
  );
}

function getFileExtension(filePath: string, outputFormat: string): string {
  const ext = filePath.split(".").pop()?.toLowerCase();
  if (ext && ext !== filePath) return `.${ext}`;
  const formatMap: Record<string, string> = {
    markdown: ".md",
    mermaid: ".mmd",
    yaml: ".yaml",
    json: ".json",
    svg: ".svg",
  };
  return formatMap[outputFormat?.toLowerCase()] ?? ".txt";
}

function getFileName(filePath: string): string {
  return filePath.split("/").pop() ?? filePath;
}

// ── Format badge ─────────────────────────────────────────────────────────────
function FormatBadge({ format }: { format: string }) {
  const colors: Record<string, string> = {
    markdown: "text-emerald-400 bg-emerald-400/8 border-emerald-400/20",
    md: "text-emerald-400 bg-emerald-400/8 border-emerald-400/20",
    yaml: "text-blue-400 bg-blue-400/8 border-blue-400/20",
    mermaid: "text-purple-400 bg-purple-400/8 border-purple-400/20",
    svg: "text-amber-400 bg-amber-400/8 border-amber-400/20",
    json: "text-sky-400 bg-sky-400/8 border-sky-400/20",
  };
  const cls =
    colors[format?.toLowerCase()] ??
    "text-muted-foreground bg-[var(--muted)] border-[var(--border)]";
  return (
    <span
      className={cn(
        "px-1 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border flex-shrink-0",
        cls
      )}
    >
      {format || "—"}
    </span>
  );
}

// ── Single document tree item ─────────────────────────────────────────────────
function DocTreeItem({
  doc,
  isSelected,
  isContext,
  onClick,
  onPreview,
}: {
  doc: GeneratedDocument;
  isSelected: boolean;
  isContext: boolean;
  onClick: () => void;
  onPreview: () => void;
}) {
  const fileName = getFileName(doc.filePath);

  return (
    <div
      className={cn(
        "group w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-sans transition-all duration-150",
        isSelected
          ? "bg-[var(--teal)]/12 text-[var(--teal)] border border-[var(--teal)]/20"
          : isContext
          ? "bg-purple-500/8 text-purple-300 border border-purple-500/20"
          : "text-[var(--sidebar-foreground)]/70 hover:bg-[var(--sidebar-accent)]"
      )}
    >
      <button
        onClick={onClick}
        title={`Add ${doc.filePath} to context`}
        className="flex-1 flex items-center gap-2 truncate text-left hover:text-foreground cursor-pointer"
      >
        {isContext && !isSelected ? (
          <Paperclip size={10} className="flex-shrink-0 text-purple-400" />
        ) : (
          <FileText
            size={11}
            className={cn(
              "flex-shrink-0 transition-colors",
              isSelected ? "text-[var(--teal)]" : "text-muted-foreground/60"
            )}
          />
        )}
        <span className="truncate flex-1 leading-tight">{fileName}</span>
      </button>

      <FormatBadge format={doc.outputFormat} />
      
      <button
        onClick={onPreview}
        title="Preview document"
        className={cn(
          "flex-shrink-0 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/20 cursor-pointer",
          isSelected && "opacity-100 text-[var(--teal)]"
        )}
      >
        <Eye size={12} />
      </button>
    </div>
  );
}

// ── Repo accordion ────────────────────────────────────────────────────────────
function RepoSection({
  group,
  selectedDocId,
  contextDocIds,
  onSelect,
  onPreview,
  filterText,
}: {
  group: RepoDocGroup;
  selectedDocId: string | null;
  contextDocIds: string[];
  onSelect: (doc: GeneratedDocument) => void;
  onPreview: (doc: GeneratedDocument) => void;
  filterText: string;
}) {
  const [open, setOpen] = useState(true);

  const filtered = filterText
    ? group.documents.filter(
        (d) =>
          d.docType.toLowerCase().includes(filterText) ||
          d.outputFormat.toLowerCase().includes(filterText) ||
          getFileName(d.filePath).toLowerCase().includes(filterText)
      )
    : group.documents;

  if (!group.isLoading && filtered.length === 0 && filterText) return null;

  // Group by doc_type
  const byType = filtered.reduce<Record<string, GeneratedDocument[]>>(
    (acc, doc) => {
      const key = doc.docType;
      if (!acc[key]) acc[key] = [];
      acc[key].push(doc);
      return acc;
    },
    {}
  );

  const repoName = group.repo.fullName.split("/").pop() ?? group.repo.fullName;
  const repoOwner = group.repo.fullName.split("/")[0] ?? "";

  return (
    <div className="space-y-0.5">
      {/* Repo header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--sidebar-accent)] transition-colors duration-150 text-left cursor-pointer group"
      >
        {open ? (
          <ChevronDown
            size={11}
            className="text-muted-foreground/50 flex-shrink-0"
          />
        ) : (
          <ChevronRight
            size={11}
            className="text-muted-foreground/50 flex-shrink-0"
          />
        )}
        <GitBranch size={11} className="text-[var(--teal)] flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-sans font-semibold text-[11px] text-foreground truncate leading-tight">
            {repoName}
          </p>
          <p className="font-mono text-[9px] text-muted-foreground/60 truncate leading-tight">
            {repoOwner}
          </p>
        </div>
        {group.isLoading ? (
          <Loader2 size={10} className="animate-spin text-muted-foreground" />
        ) : (
          <span className="text-[9px] font-mono text-muted-foreground/40 flex-shrink-0">
            {filtered.length}
          </span>
        )}
      </button>

      {/* Doc list */}
      {open && (
        <div className="pl-4 space-y-2.5">
          {group.isLoading ? (
            <div className="space-y-1 py-1">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-7 rounded-lg bg-[var(--sidebar-accent)] animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-2 py-2 text-[10px] text-muted-foreground/50 font-sans italic">
              No documents yet.
            </p>
          ) : (
            Object.entries(byType).map(([docType, docs]) => {
              const meta = getDocMeta(docType);
              const Icon = meta.icon;
              return (
                <div key={docType} className="space-y-0.5">
                  {/* Type label */}
                  <div className="flex items-center gap-1.5 px-1 mb-0.5">
                    <Icon
                      size={9}
                      className={cn("flex-shrink-0", meta.color)}
                    />
                    <span
                      className={cn(
                        "text-[9px] font-mono font-bold uppercase tracking-widest",
                        meta.color
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  {/* Docs */}
                  {docs.map((doc) => (
                    <DocTreeItem
                      key={doc.id}
                      doc={doc}
                      isSelected={selectedDocId === doc.id}
                      isContext={contextDocIds.includes(doc.id)}
                      onClick={() => onSelect(doc)}
                      onPreview={() => onPreview(doc)}
                    />
                  ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Main FileExplorerPanel ────────────────────────────────────────────────────
export interface FileExplorerPanelProps {
  groups: RepoDocGroup[];
  isAnyLoading: boolean;
  totalCount: number;
  selectedDocId: string | null;
  contextDocIds: string[];
  onSelectDoc: (doc: GeneratedDocument) => void;
  onPreviewDoc: (doc: GeneratedDocument) => void;
}

export function FileExplorerPanel({
  groups,
  isAnyLoading,
  totalCount,
  selectedDocId,
  contextDocIds,
  onSelectDoc,
  onPreviewDoc,
}: FileExplorerPanelProps) {
  const [filter, setFilter] = useState("");
  const filterLower = filter.toLowerCase();

  const hasAnyDocs = useMemo(
    () => groups.some((g) => g.documents.length > 0),
    [groups]
  );

  const router = useRouter();

  return (
    <div className="flex flex-col h-full bg-[var(--sidebar)] border-r border-[var(--sidebar-border)]">
      {/* Header */}
      <div className="px-3 py-3 border-b border-[var(--sidebar-border)] flex-shrink-0">
        <div className="flex items-center gap-2 mb-2.5">
          <FolderOpen size={13} className="text-[var(--teal)]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
            Explorer
          </span>
          {!isAnyLoading && totalCount > 0 && (
            <span className="text-[9px] font-mono text-muted-foreground/50 bg-[var(--sidebar-accent)] px-1.5 py-0.5 rounded">
              {totalCount}
            </span>
          )}
          <button
            onClick={() => router.push("/projects/new")}
            title="Add new repository"
            className="ml-auto flex items-center justify-center w-5 h-5 rounded-md bg-[var(--teal)]/10 hover:bg-[var(--teal)]/20 text-[var(--teal)] transition-colors duration-150 cursor-pointer"
          >
            <Plus size={11} strokeWidth={2.5} />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={11}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter files…"
            className="w-full pl-7 pr-6 py-1.5 text-[11px] font-sans bg-[var(--background)] border border-[var(--sidebar-border)] rounded-lg text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-[var(--teal)]/50 transition-all"
          />
          {filter && (
            <button
              onClick={() => setFilter("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground transition-colors cursor-pointer"
            >
              <X size={10} />
            </button>
          )}
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {groups.length === 0 && !isAnyLoading ? (
          <div className="flex flex-col items-center gap-2 py-10 px-3 text-center">
            <FolderOpen
              size={24}
              className="text-muted-foreground/20"
              strokeWidth={1.2}
            />
            <p className="text-[10px] text-muted-foreground/50 font-sans leading-relaxed">
              No repositories connected.
              <br />
              Connect a repo to see generated docs here.
            </p>
          </div>
        ) : !isAnyLoading && !hasAnyDocs ? (
          <div className="flex flex-col items-center gap-2 py-8 px-3 text-center">
            <FileText
              size={22}
              className="text-muted-foreground/20"
              strokeWidth={1.2}
            />
            <p className="text-[10px] text-muted-foreground/50 font-sans leading-relaxed">
              No documents generated yet.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <RepoSection
              key={group.repo.id}
              group={group}
              selectedDocId={selectedDocId}
              contextDocIds={contextDocIds}
              onSelect={onSelectDoc}
              onPreview={onPreviewDoc}
              filterText={filterLower}
            />
          ))
        )}
      </div>

      {/* Footer hint */}
      {hasAnyDocs && (
        <div className="px-3 py-2 border-t border-[var(--sidebar-border)] flex-shrink-0">
          <p className="text-[9px] text-muted-foreground/35 font-sans text-center">
            Click a file to preview · Ask AI about it
          </p>
        </div>
      )}
    </div>
  );
}
