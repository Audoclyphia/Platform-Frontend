"use client";

import { useState } from "react";
import { useAvailableRepositories } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, ArrowLeft, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CreateProjectBody } from "@/types";

interface SelectMainRepoStepProps {
  pendingProjectData: CreateProjectBody;
  installationId?: string;
  onProceed: (mainRepoId: number) => void;
  onBack: () => void;
}

export function SelectMainRepoStep({
  pendingProjectData,
  installationId,
  onProceed,
  onBack,
}: SelectMainRepoStepProps) {
  const { data: availableRepos, isLoading } = useAvailableRepositories(
    installationId ? parseInt(installationId, 10) : undefined
  );

  const selectedRepos = availableRepos?.filter((repo) =>
    pendingProjectData.repositoryIds?.includes(repo.githubRepoId)
  ) || [];

  const [mainRepoId, setMainRepoId] = useState<number | null>(
    selectedRepos.length > 0 ? selectedRepos[0].githubRepoId : null
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--teal)]" />
        <p className="text-sm text-muted-foreground">Loading repositories...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-lg mx-auto">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--teal)]/20 to-[var(--ember)]/10 border border-[var(--teal)]/30 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(45,212,191,0.15)] mb-4">
          <Star className="w-8 h-8 text-[var(--teal)]" />
        </div>
        <h2 className="font-serif text-2xl text-foreground">
          Select Main Repository
        </h2>
        <p className="text-sm text-muted-foreground max-w-md leading-relaxed mx-auto">
          Choose the main repository for your project. This repo will contain the overall project documentation beside each repo documentation.
        </p>
      </div>

      <div className="w-full space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {selectedRepos.map((repo) => {
          const isSelected = mainRepoId === repo.githubRepoId;

          return (
            <button
              key={repo.githubRepoId}
              onClick={() => setMainRepoId(repo.githubRepoId)}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-300 text-left",
                isSelected
                  ? "border-[var(--teal)] bg-[var(--teal)]/10 shadow-[0_0_20px_rgba(45,212,191,0.1)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--teal)]/40 hover:bg-[var(--muted)]/50"
              )}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                    isSelected
                      ? "border-[var(--teal)]"
                      : "border-muted-foreground"
                  )}
                >
                  {isSelected && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--teal)]" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <p className="font-medium text-sm text-foreground truncate">
                    {repo.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Branch: {repo.defaultBranch}
                  </p>
                </div>
              </div>
              {isSelected && (
                <span className="text-[10px] font-mono font-bold text-[var(--teal)] bg-[var(--teal)]/10 px-2 py-0.5 rounded-full whitespace-nowrap ml-2">
                  MAIN
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between w-full mt-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button
          onClick={() => {
            if (mainRepoId !== null) {
              onProceed(mainRepoId);
            }
          }}
          disabled={mainRepoId === null}
          className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] shadow-[0_10px_20px_rgba(10,190,180,0.15)]"
        >
          Proceed <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
