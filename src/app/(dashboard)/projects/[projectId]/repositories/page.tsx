"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useRepositories, useRemoveRepository, useAllRepos, useAddRepository } from "@/hooks/use-repositories";
import { useGitHubInstallations } from "@/hooks/use-github";
import { useIsProjectOwner } from "@/hooks/use-members";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Plus, Trash2, GitBranch, RefreshCw, AlertCircle, Settings, Lock } from "lucide-react";
import { Github } from "@/components/ui/social-icons";
import { formatDistanceToNow } from "date-fns";
import { type Repository } from "@/types";

export default function ProjectRepositoriesPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { isOwner } = useIsProjectOwner(projectId);

  const { data: repositories, isLoading } = useRepositories(projectId);
  const { mutate: removeRepo, isPending: isRemoving } = useRemoveRepository(projectId);

  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif text-foreground">Repositories</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isOwner
              ? "Manage GitHub repositories connected to this project."
              : "Browse GitHub repositories connected to this project."}
          </p>
        </div>

        {isOwner && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={
              <Button className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-white font-medium">
                <Plus className="w-4 h-4 mr-2" />
                Add Repository
              </Button>
            } />
            <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-800 text-slate-50">
              <DialogHeader>
                <DialogTitle>Add Repository</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Select an unassigned repository from your GitHub App installations.
                </DialogDescription>
              </DialogHeader>
              <AddRepositoryForm
                projectId={projectId}
                onSuccess={() => setIsAddOpen(false)}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card className="border-[var(--border)] bg-[var(--card)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--teal)]" />
            </div>
          ) : !repositories || repositories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                <Github className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-200 mb-2">No repositories connected</h3>
              <p className="text-sm text-slate-400 max-w-md mb-6">
                Connect a GitHub repository to start automatically generating documentation on every commit.
              </p>
              {isOwner && (
                <Button onClick={() => setIsAddOpen(true)} variant="outline" className="border-slate-700 hover:bg-slate-800">
                  <Plus className="w-4 h-4 mr-2" />
                  Add your first repository
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Supported Repositories */}
              {repositories.filter(repo => repo.isSupported !== false).length > 0 && (
                <div className="divide-y divide-[var(--border)]">
                  {repositories.filter(repo => repo.isSupported !== false).map((repo) => (
                    <div key={repo.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4 hover:bg-slate-800/20 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="mt-1 bg-slate-800 p-2 rounded-md">
                          <Github className="w-5 h-5 text-slate-300" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-slate-200">{repo.fullName}</h3>
                            {repo.isMain && (
                              <span className="text-[10px] font-mono font-bold text-[var(--teal)] bg-[var(--teal)]/10 px-2 py-0.5 rounded-full border border-[var(--teal)]/20 whitespace-nowrap">
                                MAIN
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <GitBranch className="w-3 h-3" />
                              {repo.defaultBranch}
                            </span>
                            <span>•</span>
                            <StatusBadge status={repo.status} />
                          </div>
                          {repo.lastSyncedAt && (
                            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                              <RefreshCw className="w-3 h-3" />
                              Last synced {formatDistanceToNow(new Date(repo.lastSyncedAt), { addSuffix: true })}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {isOwner ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                window.location.href = `/projects/${projectId}/repositories/${repo.id}/config`;
                              }}
                              className="text-[var(--teal)] hover:text-[var(--teal)]/80 hover:bg-[var(--teal)]/10"
                            >
                              <Settings size={14} className="mr-1.5" />
                              Configure
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeRepo(repo.id)}
                              disabled={isRemoving}
                              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted">
                            <Lock className="w-3 h-3" />
                            Read only
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Unsupported Repositories */}
              {repositories.filter(repo => repo.isSupported === false).length > 0 && (
                <div className="border-t border-[var(--border)]">
                  <div className="px-6 py-4 bg-slate-900/50 flex items-center gap-2 border-b border-[var(--border)]">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-medium text-amber-500">Unsupported Repositories</h3>
                    <span className="text-xs text-slate-500 ml-auto">These repositories lack supported primary languages</span>
                  </div>
                  <div className="divide-y divide-[var(--border)] opacity-75 bg-slate-950/30">
                    {repositories.filter(repo => repo.isSupported === false).map((repo) => (
                      <div key={repo.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4 hover:bg-slate-800/20 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className="mt-1 bg-slate-800/50 p-2 rounded-md">
                            <Github className="w-5 h-5 text-slate-500" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-slate-400">{repo.fullName}</h3>
                              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded">
                                Unsupported
                              </span>
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <GitBranch className="w-3 h-3" />
                                {repo.defaultBranch}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          {isOwner ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeRepo(repo.id)}
                              disabled={isRemoving}
                              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          ) : (
                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted">
                              <Lock className="w-3 h-3" />
                              Read only
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: Repository["status"] }) {
  const statusStyles = {
    pending: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    indexing: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    generating: "text-purple-400 bg-purple-400/10 border-purple-400/20", // added
    indexed: "text-green-400 bg-green-400/10 border-green-400/20",
    error: "text-red-400 bg-red-400/10 border-red-400/20",
    suspended: "text-slate-400 bg-slate-400/10 border-slate-400/20",
  };

  return (
    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono uppercase tracking-wider ${statusStyles[status]}`}>
      {status}
    </span>
  );
}

function AddRepositoryForm({ projectId, onSuccess }: { projectId: string; onSuccess: () => void }) {
  const { data: installations, isLoading: isLoadingInst } = useGitHubInstallations();
  const { data: currentRepos } = useRepositories(projectId);
  const [installationId, setInstallationId] = useState<string>("");
  
  const { data: allRepos, isLoading: isLoadingRepos } = useAllRepos(
    installationId ? parseInt(installationId, 10) : undefined
  );
  
  const { mutate: addRepo, isPending } = useAddRepository(projectId);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  // Create a Set of githubRepoIds that are already in the current project
  const currentRepoGithubIds = new Set(
    (currentRepos || []).map((r) => r.githubRepoId?.toString() || "")
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!installationId || !selectedRepoId) return;

    const selectedRepo = allRepos?.find(r => r.githubRepoId.toString() === selectedRepoId);
    if (!selectedRepo?.fullName) {
      console.error("Selected repository missing fullName");
      return;
    }

    addRepo({
      githubRepoId: parseInt(selectedRepoId, 10),
      installationId: parseInt(installationId, 10),
      fullName: selectedRepo.fullName,
    }, {
      onSuccess: () => {
        onSuccess();
      }
    });
  };

  if (isLoadingInst) {
    return <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-[var(--teal)]" /></div>;
  }

  if (!installations || installations.length === 0) {
    return (
      <div className="py-6 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
        <p className="text-sm text-slate-300">You don't have any GitHub App installations.</p>
        <Button onClick={() => window.open('https://github.com/apps/audoclyphia', '_blank')} className="bg-slate-800 hover:bg-slate-700">
          Install GitHub App
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 py-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-200">GitHub Installation</label>
        <Select value={installationId} onValueChange={(val: string | null) => { setInstallationId(val || ""); setSelectedRepoId(""); }}>
          <SelectTrigger className="w-full bg-slate-950 border-slate-800">
            <SelectValue
              placeholder="Select installation account"
              displayValue={
                installationId
                  ? (installations.find(i => i.installationId.toString() === installationId)?.accountLogin ?? installationId)
                  : undefined
              }
            />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            {installations.map((inst) => (
              <SelectItem key={inst.id} value={inst.installationId.toString()}>
                {inst.accountLogin} ({inst.accountType})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {installationId && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Repository</label>
          {isLoadingRepos ? (
            <div className="flex items-center gap-2 text-sm text-slate-400 h-10">
              <Loader2 className="w-4 h-4 animate-spin" /> Fetching repositories...
            </div>
          ) : !allRepos || allRepos.length === 0 ? (
            <div className="text-sm text-slate-400 p-3 border border-dashed border-slate-800 rounded-md bg-slate-950/50">
              No repositories available in this installation.
            </div>
          ) : (
            <Select value={selectedRepoId} onValueChange={(val: string | null) => setSelectedRepoId(val || "")}>
              <SelectTrigger className="w-full bg-slate-950 border-slate-800">
                <SelectValue
                  placeholder="Select a repository"
                  displayValue={
                    selectedRepoId
                      ? (allRepos?.find(r => r.githubRepoId.toString() === selectedRepoId)?.fullName ?? selectedRepoId)
                      : undefined
                  }
                />
              </SelectTrigger>
              <SelectContent 
                className="bg-slate-900 border-slate-800 !max-h-[200px]"
                position="popper"
                sideOffset={5}
              >
                {allRepos.map((repo) => {
                  const isSupported = repo.isSupported !== false;
                  const isAlreadyInCurrentProject = currentRepoGithubIds.has(repo.githubRepoId.toString());
                  const isDisabled = !isSupported || isAlreadyInCurrentProject;
                  
                  return (
                    <SelectItem 
                      key={repo.githubRepoId} 
                      value={repo.githubRepoId.toString()}
                      disabled={isDisabled}
                      className={isDisabled ? "opacity-50" : ""}
                      title={
                        isAlreadyInCurrentProject 
                          ? "This repository is already in this project" 
                          : !isSupported 
                          ? "This repository contains unsupported languages" 
                          : undefined
                      }
                    >
                      <div className="flex items-center justify-between w-full gap-3">
                        <span className="flex-1 truncate">{repo.fullName}</span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {isAlreadyInCurrentProject && (
                            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 bg-slate-500/10 px-1.5 py-0.5 rounded border border-slate-500/20">
                              Already Added
                            </span>
                          )}
                          {!isSupported && !isAlreadyInCurrentProject && (
                            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                              Unsupported
                            </span>
                          )}
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
        <Button variant="ghost" type="button" onClick={onSuccess}>Cancel</Button>
        <Button type="submit" disabled={isPending || !selectedRepoId} className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-white">
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Add Repository
        </Button>
      </div>
    </form>
  );
}
