"use client";

import { useProjects } from "@/hooks/use-projects";
import { useGitHubInstallations } from "@/hooks/use-github";
import { Plus, ArrowRight, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { useEffect, useState } from "react";

export default function ProjectsPage() {
  const { data: projects, isLoading: isLoadingProjects, error } = useProjects();
  const { data: installations, isLoading: isLoadingInstallations } = useGitHubInstallations();
  const [showBanner, setShowBanner] = useState(false);
  const hasInstallations = (installations?.length ?? 0) > 0;

  // Load banner visibility state from localStorage on mount
  useEffect(() => {
    const isDismissed = sessionStorage.getItem("dismissed-repo-config-banner");
    if (!isDismissed) {
      setShowBanner(true);
    }
  }, []);

  const handleDismissBanner = () => {
    sessionStorage.setItem("dismissed-repo-config-banner", "true");
    setShowBanner(false);
  };

  // Removed the Phase 1 redirect logic: users without installations can still see the dashboard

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

  // No early return for zero installations anymore

  const hasProjects = projects && projects.length > 0;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      {/* Page header */}
      {showBanner && (
        <div className="relative mb-6 rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 pr-10 text-amber-600 dark:text-amber-500">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold text-amber-700 dark:text-amber-400">Important: Repository Configuration</h3>
              <p className="text-sm text-amber-600/90 dark:text-amber-500/90">
                To ensure our services only process the correct files, please make sure to add a <code className="font-mono font-bold bg-amber-500/20 px-1 py-0.5 rounded">.audocignore</code> or <code className="font-mono font-bold bg-amber-500/20 px-1 py-0.5 rounded">.audoclyphiaignore</code> file to the root of your repositories. List any files or directories you want our services to ignore.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismissBanner}
            className="absolute top-4 right-4 text-amber-600/70 hover:text-amber-600 dark:text-amber-500/70 dark:hover:text-amber-500 transition-colors"
            aria-label="Close alert"
          >
            <X size={18} />
          </button>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-foreground">Projects</h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            Manage your documentation ecosystems and linked repositories.
          </p>
        </div>
        {hasProjects && hasInstallations && (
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
            {hasInstallations ? (
              <p className="text-sm text-muted-foreground leading-relaxed">
                You have GitHub connected. Create your first project to start documenting.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed">
                You haven&apos;t been assigned to any projects yet, or you can install the GitHub App to create one.
              </p>
            )}
          </div>
          {hasInstallations && (
            <Link
              href="/projects/new"
              className="flex items-center gap-2 px-8 py-3 bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] rounded-xl transition-all font-medium shadow-[0_10px_30px_rgba(10,190,180,0.2)]"
            >
              Create your first project
              <ArrowRight size={18} />
            </Link>
          )}
          {!hasInstallations && (
            <Link
              href="/onboarding"
              className="flex items-center gap-2 px-8 py-3 border border-[var(--teal)]/40 hover:bg-[var(--teal)]/5 text-[var(--teal)] rounded-xl transition-all font-medium"
            >
              Install GitHub App
              <ArrowRight size={18} />
            </Link>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}

          {/* Create new project card — only visible if GitHub App is installed */}
          {hasInstallations && (
            <Link
              href="/projects/new"
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] p-6 text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/40 hover:bg-[var(--teal)]/5 transition-all duration-300 min-h-[220px]"
            >
              <div className="p-3 rounded-full bg-[var(--border)]/30 group-hover:bg-[var(--teal)]/10 transition-colors">
                <Plus size={24} />
              </div>
              <span className="font-sans text-sm font-medium">Add another project</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
