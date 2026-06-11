"use client";

import { useState, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateProject, useGitHubInstallations, useAvailableRepositories } from "@/hooks";
import { Loader2, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { Github } from "@/components/ui/social-icons";
import { toast } from "sonner";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectCreateFormProps {
  onSuccess: (project: Project) => void;
  onCancel?: () => void;
  onCollectData?: (data: any) => void;
  preselectedInstallationId?: string;
  isInsideWizard?: boolean;
}

export function ProjectCreateForm({ 
  onSuccess, 
  onCancel, 
  onCollectData,
  preselectedInstallationId,
  isInsideWizard = false 
}: ProjectCreateFormProps) {
  const { mutate: createProject, isPending: isCreating } = useCreateProject();
  const { data: installations, isLoading: isLoadingInstallations } = useGitHubInstallations();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [publicUrlSlug, setPublicUrlSlug] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  
  // Use preselected installation if provided, else let user select
  const [selectedInstallationId, setSelectedInstallationId] = useState<string>(preselectedInstallationId || "");
  const [selectedRepoIds, setSelectedRepoIds] = useState<number[]>([]);

  const { data: availableRepos, isLoading: isLoadingRepos, refetch: refetchRepos } = useAvailableRepositories(
    selectedInstallationId ? parseInt(selectedInstallationId, 10) : undefined
  );

  // Open GitHub App config in a new tab, then auto-refetch when user returns
  const openGitHubConfig = useCallback(() => {
    const url = `https://github.com/apps/${
      process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "audoclyphia"
    }/installations/new`;
    window.open(url, "_blank");
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refetchRepos();
        document.removeEventListener("visibilitychange", handleVisibility);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
  }, [refetchRepos]);

  const toggleRepo = (id: number) => {
    setSelectedRepoIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required.");
      return;
    }

    const projectData = {
      name,
      description,
      publicUrlSlug,
      isPublic,
      repositoryIds: selectedRepoIds.length > 0 ? selectedRepoIds : undefined,
      installationId: selectedInstallationId || undefined,
    };

    if (isInsideWizard && onCollectData) {
      onCollectData(projectData);
      return;
    }

    createProject(
      projectData,
      {
        onSuccess: (project) => {
          onSuccess(project);
        },
      }
    );
  };

  // If inside wizard, we might not want the outer card borders
  const CardWrapper = isInsideWizard ? 'div' : Card;
  const cardProps = isInsideWizard ? { className: "space-y-8" } : { className: "border-[var(--border)] bg-[var(--card)]" };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-300">
      <CardWrapper {...cardProps}>
        {!isInsideWizard && (
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>Basic information about your new documentation project.</CardDescription>
          </CardHeader>
        )}
        <CardContent className={isInsideWizard ? "p-0 space-y-6" : "space-y-6"}>
          {isInsideWizard && (
             <div className="space-y-2 mb-6">
                <h3 className="font-serif text-xl">Project Details</h3>
                <p className="text-sm text-muted-foreground">Name your project and select the repositories you want to include.</p>
             </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Project Name <span className="text-red-500">*</span></Label>
            <Input
              id="name"
              placeholder="e.g. Acme API Docs"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[var(--input)] border-[var(--border)]"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of your project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-[var(--input)] border-[var(--border)]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="slug">Public URL Slug</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-[var(--border)] bg-[var(--muted)] text-muted-foreground text-sm">
                  audoclyphia.com/
                </span>
                <Input
                  id="slug"
                  placeholder="acme-api"
                  value={publicUrlSlug}
                  onChange={(e) => setPublicUrlSlug(e.target.value)}
                  className="rounded-l-none bg-[var(--input)] border-[var(--border)]"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2 pt-8">
              <Switch
                id="public"
                checked={isPublic}
                onCheckedChange={setIsPublic}
              />
              <Label htmlFor="public" className="font-normal cursor-pointer">
                Make project public
              </Label>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--border)]/50 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Github className="w-5 h-5" />
              <h3 className="font-medium">Link Repositories</h3>
            </div>
            
            {isLoadingInstallations ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading GitHub installations...
              </div>
            ) : installations && installations.length > 0 ? (
              <div className="space-y-4">
                {!preselectedInstallationId && (
                  <div className="space-y-2">
                    <Label>Select GitHub Installation</Label>
                    <Select value={selectedInstallationId} onValueChange={(v) => setSelectedInstallationId(v || "")}>
                      <SelectTrigger className="w-[300px] bg-[var(--input)] border-[var(--border)]">
                        {selectedInstallationId ? (
                          <span className="text-sm">
                            {installations.find(i => i.installationId.toString() === selectedInstallationId)?.accountLogin ?? selectedInstallationId}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">Choose installation account...</span>
                        )}
                      </SelectTrigger>
                      <SelectContent>
                        {installations.map((inst) => (
                          <SelectItem key={inst.id} value={inst.installationId.toString()}>
                            {inst.accountLogin} ({inst.accountType})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {selectedInstallationId && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Available Repositories</Label>
                      <button
                        type="button"
                        onClick={openGitHubConfig}
                        className="flex items-center gap-1.5 text-xs text-[var(--teal)] hover:text-[var(--teal)]/80 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Configure GitHub App
                      </button>
                    </div>
                    {isLoadingRepos ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Fetching available repositories...
                      </div>
                    ) : availableRepos && availableRepos.length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {availableRepos.map((repo) => {
                          const isSupported = repo.isSupported !== false; // default to true if undefined
                          const isSelected = selectedRepoIds.includes(repo.githubRepoId);
                          
                          const cardContent = (
                            <div
                              key={repo.githubRepoId}
                              onClick={() => isSupported && toggleRepo(repo.githubRepoId)}
                              className={cn(
                                "flex items-start gap-3 p-4 rounded-lg border transition-colors relative",
                                isSupported ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                                isSelected 
                                  ? "border-[var(--teal)] bg-[var(--teal)]/10" 
                                  : "border-[var(--border)] bg-[var(--card)]",
                                isSupported && !isSelected && "hover:bg-[var(--muted)]"
                              )}
                              title={!isSupported ? "This repository is currently unsupported due to its primary languages." : undefined}
                            >
                              <div className={cn("mt-0.5", isSelected ? "text-[var(--teal)]" : "text-muted-foreground")}>
                                {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                              </div>
                              <div className="space-y-1 w-full">
                                <div className="flex items-center justify-between w-full">
                                  <p className="text-sm font-medium leading-none text-foreground truncate max-w-[200px]" title={repo.fullName}>
                                    {repo.fullName}
                                  </p>
                                  {!isSupported && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded ml-2 whitespace-nowrap">
                                      Unsupported
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Branch: {repo.defaultBranch}
                                  {repo.isPrivate ? " • Private" : " • Public"}
                                </p>
                              </div>
                            </div>
                          );
                          
                          return cardContent;
                        })}
                      </div>
                    ) : (
                      <div className="p-4 border border-[var(--border)] border-dashed rounded-lg bg-[var(--muted)]/30 text-center text-sm text-muted-foreground">
                        No unassigned repositories found for this installation.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 border border-[var(--border)] border-dashed rounded-lg bg-[var(--muted)]/30 text-center space-y-3">
                <p className="text-sm text-muted-foreground">You don't have any active GitHub App installations.</p>
              </div>
            )}
          </div>
        </CardContent>
        {!isInsideWizard && (
          <CardFooter className="bg-[var(--muted)]/20 border-t border-[var(--border)] p-6">
            <div className="flex justify-between w-full">
              {onCancel && (
                <Button variant="ghost" type="button" onClick={onCancel}>
                  Cancel
                </Button>
              )}
              <Button type="submit" disabled={isCreating || !name.trim()} className={cn("bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)]", !onCancel && "ml-auto")}>
                {isCreating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create Project
              </Button>
            </div>
          </CardFooter>
        )}
      </CardWrapper>

      {isInsideWizard && (
        <div className="flex justify-between items-center pt-4 border-t border-[var(--border)]/50">
           {onCancel && (
              <Button variant="ghost" type="button" onClick={onCancel}>
                Back
              </Button>
           )}
           <Button type="submit" disabled={isCreating || !name.trim()} className={cn("bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)]", !onCancel && "ml-auto")}>
              {isCreating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {onCollectData ? "Next" : "Create Project"}
            </Button>
        </div>
      )}
    </form>
  );
}
