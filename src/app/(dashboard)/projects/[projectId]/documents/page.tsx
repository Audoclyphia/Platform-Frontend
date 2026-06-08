"use client";

import { useParams } from "next/navigation";
import { useRepositories } from "@/hooks/use-repositories";
import { useAllProjectDocuments } from "@/hooks/use-documents";
import { DocumentsExplorer } from "@/components/projects/documents/DocumentsExplorer";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, AlertCircle } from "lucide-react";

export default function ProjectDocumentsPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const { data: repositories, isLoading: isLoadingRepos, isError: reposError } = useRepositories(projectId);

  const { groups, isAnyLoading, totalCount } = useAllProjectDocuments(
    projectId,
    repositories ?? []
  );

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoadingRepos) {
    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] overflow-hidden" style={{ height: "calc(100vh - 220px)", minHeight: 500 }}>
          <div className="flex h-full">
            {/* Tree skeleton */}
            <aside className="w-[260px] border-r border-[var(--border)] bg-[var(--card)] p-3 space-y-2">
              <Skeleton className="h-8 w-full rounded-lg" />
              <Skeleton className="h-4 w-24 mx-1" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="h-10 w-full rounded-xl" />
                  <Skeleton className="h-8 w-full rounded-lg ml-2" style={{ width: "calc(100% - 0.5rem)" }} />
                  <Skeleton className="h-8 w-full rounded-lg ml-2" style={{ width: "calc(100% - 0.5rem)" }} />
                </div>
              ))}
            </aside>
            {/* Preview skeleton */}
            <main className="flex-1 p-6 space-y-4">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-32 w-full rounded-xl mt-4" />
            </main>
          </div>
        </div>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (reposError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <AlertCircle size={24} className="text-red-400" />
        </div>
        <div>
          <h3 className="font-serif text-lg text-foreground">Failed to load repositories</h3>
          <p className="text-sm text-muted-foreground mt-1">Please refresh the page and try again.</p>
        </div>
      </div>
    );
  }

  // ── No repos ─────────────────────────────────────────────────────────────
  if (!repositories || repositories.length === 0) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h2 className="text-xl font-serif text-foreground">Documents</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Generated documentation for all repositories in this project.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center gap-5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)]/30">
          <div className="w-16 h-16 rounded-2xl bg-[var(--muted)]/50 border border-[var(--border)] flex items-center justify-center">
            <FileText size={28} className="text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-serif text-lg text-foreground">No repositories connected</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Connect a GitHub repository from the Repositories tab to start generating documentation automatically.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Main view ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-serif text-foreground">Documents</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Generated documentation across{" "}
            <span className="text-foreground font-medium">{repositories.length}</span>{" "}
            {repositories.length === 1 ? "repository" : "repositories"}.
            {!isAnyLoading && totalCount > 0 && (
              <>{" "}<span className="text-[var(--teal)] font-medium">{totalCount}</span> document{totalCount !== 1 ? "s" : ""} available.</>
            )}
          </p>
        </div>
      </div>

      {/* Explorer */}
      <DocumentsExplorer
        groups={groups}
        isAnyLoading={isAnyLoading}
        totalCount={totalCount}
      />
    </div>
  );
}
