"use client";

import { useWebSocketNotifications } from "@/hooks/use-websocket-notifications";
import { Button } from "@/components/ui/button";
import { FolderGit2, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GitHubInstallation } from "@/types";
import { useEffect, useState } from "react";
import { useAvailableRepositories } from "@/hooks";

interface ReviewReposStepProps {
  installation: GitHubInstallation;
  onProceed: () => void;
}

export function ReviewReposStep({ installation, onProceed }: ReviewReposStepProps) {
  const { isConnected, lastNotification } = useWebSocketNotifications();
  const { data: availableRepos, isLoading: isLoadingRepos, refetch: refetchRepos } = useAvailableRepositories(installation.installationId);
  
  // We use this to show a loading state if we haven't received validation yet
  const [waitingForValidation, setWaitingForValidation] = useState(true);

  // If we receive a notification for this installation, or we already have repos, we are no longer waiting
  useEffect(() => {
    if (lastNotification?.installationId === String(installation.installationId)) {
      setWaitingForValidation(false);
      refetchRepos(); // Fetch the newly validated repos
    } else if (availableRepos && availableRepos.length > 0) {
      setWaitingForValidation(false);
    }
  }, [lastNotification, installation.installationId, availableRepos, refetchRepos]);

  // Fallback: If after 5 seconds we haven't received anything via websocket but we have repos, proceed
  useEffect(() => {
    const timer = setTimeout(() => {
      setWaitingForValidation(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const hasSupportedRepos = availableRepos && availableRepos.length > 0;
  
  // Try to parse unsupported repos from the latest notification if it belongs to us
  const unsupportedDetails = lastNotification?.installationId === String(installation.installationId) 
    ? lastNotification.data.details?.filter(d => !d.languages.some(l => l.supported)) || []
    : [];

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-2xl text-foreground">Review Repositories</h2>
        <p className="text-sm text-muted-foreground">
          We've analyzed your repositories for supported languages.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-[var(--shadow-card)]">
        {/* Connection status header */}
        <div className="bg-[var(--sidebar)] border-b border-[var(--border)] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500")} />
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              {isConnected ? "Live Sync Active" : "Connecting..."}
            </span>
          </div>
          {waitingForValidation && (
            <Loader2 className="w-4 h-4 text-[var(--teal)] animate-spin" />
          )}
        </div>

        <div className="p-4 space-y-4">
          {/* Supported Repos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Supported Repositories
              </h3>
              <span className="text-xs text-muted-foreground font-mono bg-[var(--muted)] px-2 py-0.5 rounded-full">
                {isLoadingRepos ? "..." : availableRepos?.length || 0}
              </span>
            </div>
            
            {isLoadingRepos || waitingForValidation ? (
              <div className="py-6 flex flex-col items-center justify-center gap-2 text-muted-foreground border border-dashed border-[var(--border)] rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-[var(--teal)]" />
                <span className="text-xs">Analyzing languages...</span>
              </div>
            ) : hasSupportedRepos ? (
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {availableRepos.map(repo => (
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

          {/* Unsupported Repos (only show if we have data from websocket) */}
          {unsupportedDetails.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-[var(--border)]/50">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  Unsupported Repositories
                </h3>
                <span className="text-xs text-muted-foreground font-mono bg-[var(--muted)]/50 px-2 py-0.5 rounded-full">
                  {unsupportedDetails.length}
                </span>
              </div>
              <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar opacity-70 hover:opacity-100 transition-opacity">
                {unsupportedDetails.map(detail => (
                  <div key={detail.repositoryName} className="flex flex-col gap-1 p-2 rounded-md bg-amber-500/5 border border-amber-500/10">
                    <span className="text-xs text-foreground font-medium truncate">{detail.repositoryName}</span>
                    <div className="flex flex-wrap gap-1">
                      {detail.languages.length > 0 ? (
                        detail.languages.map(l => (
                          <span key={l.name} className="text-[10px] text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                            {l.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">No language detected</span>
                      )}
                    </div>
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
          disabled={!hasSupportedRepos || waitingForValidation || isLoadingRepos}
          className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-white"
        >
          Next Step <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
