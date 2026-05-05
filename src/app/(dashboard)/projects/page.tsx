"use client";

import { useProjects } from "@/hooks/use-projects";
import { Loader2, Plus, Network, ExternalLink } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default function ProjectsPage() {
  const { data: projects, isLoading, error } = useProjects();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--teal)]" />
        <p className="font-sans text-sm text-muted-foreground italic">
          Indexing your projects...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <h2 className="font-serif text-xl text-red-400 mb-2">Connection Error</h2>
        <p className="font-sans text-sm text-muted-foreground mb-6">
          We couldn&apos;t reach the backend service.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors font-sans text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-foreground">Projects</h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            All your connected repositories and documentation projects.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects?.map((proj) => (
          <Link
            key={proj.id}
            href={`/projects/${proj.id}`}
            className="group relative rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 hover:border-[var(--teal)]/30 hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(10,190,180,0.06)] transition-all duration-300 cursor-pointer flex flex-col"
          >
            <div className="flex items-start justify-between mb-4">
              <h2 className="font-serif text-lg text-foreground truncate max-w-[160px]">
                {proj.name}
              </h2>
              <span className={proj.isPublic ? "status-indexed text-[10px] px-2 py-0.5 rounded-full font-mono" : "status-indexing text-[10px] px-2 py-0.5 rounded-full font-mono"}>
                {proj.isPublic ? "public" : "private"}
              </span>
            </div>
            <p className="font-sans text-sm text-muted-foreground mb-4 line-clamp-2">
              {proj.description || "No description provided."}
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground mt-auto pt-4 border-t border-[var(--border)]/50">
              <div className="flex items-center gap-1.5">
                <Network size={12} className="text-[var(--teal)]" />
                <span>Active</span>
              </div>
              <span className="ml-auto">
                {formatDistanceToNow(new Date(proj.updatedAt), { addSuffix: true })}
              </span>
            </div>
          </Link>
        ))}

        {/* Create new project card */}
        <Link
          href="/projects/new"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] p-6 text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5 transition-all duration-200 cursor-pointer min-h-[160px]"
          id="btn-create-project"
        >
          <div className="p-3 rounded-full bg-[var(--border)]/30 group-hover:bg-[var(--teal)]/10 transition-colors">
            <Plus size={20} />
          </div>
          <span className="font-sans text-sm font-medium">New project</span>
        </Link>
      </div>
    </div>
  );
}
