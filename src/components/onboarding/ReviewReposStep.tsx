"use client";

import { Button } from "@/components/ui/button";
import { FolderGit2, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import type { GitHubInstallation } from "@/types";
import { useAvailableRepositories } from "@/hooks";

interface ReviewReposStepProps {
  installation: GitHubInstallation;
  onProceed: () => void;
}

export function ReviewReposStep({ installation, onProceed }: ReviewReposStepProps) {
  const { data: availableRepos, isLoading: isLoadingRepos } = useAvailableRepositories(installation.installationId);
  
  if (availableRepos) {
    console.log("Repositories found for installation", installation.installationId, ":", availableRepos);
  }
  
  const supportedRepos = availableRepos?.filter(repo => repo.isSupported !== false) || [];
  const unsupportedRepos = availableRepos?.filter(repo => repo.isSupported === false) || [];
  const hasSupportedRepos = supportedRepos.length > 0;

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-2xl text-foreground">Review Repositories</h2>
        <p className="text-sm text-muted-foreground">
          We've analyzed your repositories for supported languages.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-[var(--shadow-card)]">
        <div className="p-4 space-y-4">
          {/* Supported Repos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Supported Repositories
              </h3>
              <span className="text-xs text-muted-foreground font-mono bg-[var(--muted)] px-2 py-0.5 rounded-full">
                {isLoadingRepos ? "..." : supportedRepos.length}
              </span>
            </div>
            
            {isLoadingRepos ? (
              <div className="py-6 flex flex-col items-center justify-center gap-2 text-muted-foreground border border-dashed border-[var(--border)] rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-[var(--teal)]" />
                <span className="text-xs">Loading repositories...</span>
              </div>
            ) : hasSupportedRepos ? (
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {supportedRepos.map(repo => (
                  <div key={repo.githubRepoId} className="flex items-center gap-2 p-2 rounded-md bg-[var(--muted)]/30 border border-[var(--border)]">
                    <FolderGit2 className="w-4 h-4 text-[var(--teal)] flex-shrink-0" />
                    <span className="text-sm text-foreground truncate">{repo.fullName}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-4 text-center border border-dashed border-[var(--border)] rounded-lg">
                <span className="text-xs text-muted-foreground">No supported repositories found.</span>
              </div>
            )}
          </div>

          {/* Unsupported Repos */}
          {unsupportedRepos.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-[var(--border)]/50">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  Unsupported Repositories
                </h3>
                <span className="text-xs text-muted-foreground font-mono bg-[var(--muted)]/50 px-2 py-0.5 rounded-full">
                  {unsupportedRepos.length}
                </span>
              </div>
              <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar opacity-70 hover:opacity-100 transition-opacity">
                {unsupportedRepos.map(repo => (
                  <div key={repo.githubRepoId} className="flex flex-col gap-1 p-2 rounded-md bg-amber-500/5 border border-amber-500/10">
                    <span className="text-xs text-foreground font-medium truncate">{repo.fullName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center mt-2">
        <p className="text-xs text-muted-foreground">
          You need at least one supported repository to create a project.
        </p>
        <Button 
          onClick={onProceed} 
          disabled={!hasSupportedRepos || isLoadingRepos}
          className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-white"
        >
          Next Step <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
