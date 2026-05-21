"use client";

import { useProjects } from "@/hooks/use-projects";
import { useGitHubInstallations } from "@/hooks/use-github";
import { Plus, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProjectsPage() {
  const router = useRouter();
  const { data: projects, isLoading: isLoadingProjects, error } = useProjects();
  const { data: installations, isLoading: isLoadingInstallations } = useGitHubInstallations();

  // Redirect to onboarding if no installations found (Phase 1 logic)
  useEffect(() => {
    if (!isLoadingInstallations && installations && installations.length === 0) {
      router.push("/onboarding");
    }
  }, [installations, isLoadingInstallations, router]);

  if (isLoadingProjects || isLoadingInstallations) {
    return (
      <div className="flex flex-col gap-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[220px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center max-w-md mx-auto mt-20">
        <h2 className="font-serif text-xl text-red-400 mb-2">Connection Error</h2>
        <p className="font-sans text-sm text-muted-foreground mb-6">
          We couldn&apos;t reach the backend service. Please check your connection or try again later.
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

  // Handle zero installations (redirecting, but show placeholder just in case)
  if (installations?.length === 0) {
    return null;
  }

  const hasProjects = projects && projects.length > 0;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-foreground">Projects</h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            Manage your documentation ecosystems and linked repositories.
          </p>
        </div>
        {hasProjects && (
          <Link
            href="/projects/new"
            className="flex items-center gap-2 px-4 py-2 bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] rounded-lg transition-all text-sm font-medium shadow-[0_0_20px_rgba(10,190,180,0.15)]"
          >
            <Plus size={16} />
            New Project
          </Link>
        )}
      </div>

      {!hasProjects ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/50 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[var(--teal)]/10 flex items-center justify-center text-[var(--teal)]">
            <Plus size={32} />
          </div>
          <div className="space-y-2 max-w-sm">
            <h3 className="font-serif text-2xl text-foreground">No projects yet</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You have GitHub installations connected, but haven&apos;t created a project to start documenting them.
            </p>
          </div>
          <Link
            href="/projects/new"
            className="flex items-center gap-2 px-8 py-3 bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] rounded-xl transition-all font-medium shadow-[0_10px_30px_rgba(10,190,180,0.2)]"
          >
            Create your first project
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}

          {/* Create new project card (mini version) */}
          <Link
            href="/projects/new"
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] p-6 text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/40 hover:bg-[var(--teal)]/5 transition-all duration-300 min-h-[220px]"
          >
            <div className="p-3 rounded-full bg-[var(--border)]/30 group-hover:bg-[var(--teal)]/10 transition-colors">
              <Plus size={24} />
            </div>
            <span className="font-sans text-sm font-medium">Add another project</span>
          </Link>
        </div>
      )}
    </div>
  );
}
