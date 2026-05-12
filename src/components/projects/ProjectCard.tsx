"use client";

import { formatDistanceToNow } from "date-fns";
import { Shield, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const {
    id,
    name,
    description,
    isPublic,
    updatedAt,
    repoCount,
    indexedCount,
    pendingCount,
    errorCount,
  } = project;

  return (
    <Link
      href={`/projects/${id}`}
      className="group relative rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 hover:border-[var(--teal)]/40 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_20px_rgba(10,190,180,0.05)] transition-all duration-500 cursor-pointer flex flex-col h-full overflow-hidden"
    >
      {/* Background Glow Effect */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--teal)]/5 blur-[80px] rounded-full group-hover:bg-[var(--teal)]/10 transition-colors duration-500" />

      {/* Header */}
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="space-y-1">
          <h2 className="font-serif text-xl text-foreground group-hover:text-[var(--teal)] transition-colors duration-300 truncate max-w-[200px]">
            {name}
          </h2>
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border",
              isPublic 
                ? "bg-[var(--teal)]/10 border-[var(--teal)]/20 text-[var(--teal)]" 
                : "bg-amber-500/10 border-amber-500/20 text-amber-500"
            )}>
              {isPublic ? "public" : "private"}
            </span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-lg bg-[var(--muted)] flex items-center justify-center group-hover:bg-[var(--teal)] group-hover:text-[var(--primary-foreground)] transition-all duration-300">
          <ChevronRight size={16} />
        </div>
      </div>

      {/* Description */}
      <p className="font-sans text-sm text-muted-foreground mb-6 line-clamp-2 leading-relaxed flex-grow relative z-10">
        {description || "No description provided for this documentation project."}
      </p>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2 mb-6 relative z-10">
        <div className="flex flex-col gap-1 p-2 rounded-lg bg-[var(--muted)]/50 border border-[var(--border)]/50">
          <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">Repos</span>
          <span className="text-sm font-mono font-bold text-foreground">{repoCount}</span>
        </div>
        <div className="flex flex-col gap-1 p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
          <span className="text-[10px] text-emerald-500/70 uppercase tracking-tighter">Indexed</span>
          <span className="text-sm font-mono font-bold text-emerald-500">{indexedCount}</span>
        </div>
        <div className={cn(
          "flex flex-col gap-1 p-2 rounded-lg border",
          errorCount > 0 
            ? "bg-red-500/5 border-red-500/10" 
            : "bg-[var(--muted)]/50 border border-[var(--border)]/50"
        )}>
          <span className={cn(
            "text-[10px] uppercase tracking-tighter",
            errorCount > 0 ? "text-red-500/70" : "text-muted-foreground"
          )}>
            Errors
          </span>
          <span className={cn(
            "text-sm font-mono font-bold",
            errorCount > 0 ? "text-red-500" : "text-foreground"
          )}>
            {errorCount}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground pt-4 border-t border-[var(--border)]/30 relative z-10">
        <div className="flex items-center gap-1.5">
          <Clock size={12} className="text-[var(--teal)]" />
          <span>{formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}</span>
        </div>
        <div className="flex items-center gap-1">
          {pendingCount > 0 ? (
            <div className="flex items-center gap-1 text-amber-500">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>{pendingCount} Syncing</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[var(--teal)]">
              <Shield size={10} />
              <span>Verified</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
