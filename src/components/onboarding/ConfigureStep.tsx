"use client";

import { useState, useEffect } from "react";
import { useAvailableRepos } from "@/hooks/use-repositories";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ReadmeConfigPanel,
  UmlConfigPanel,
  CommentsConfigPanel,
  ChangelogConfigPanel,
  ApiConfigPanel,
} from "@/components/config/DocumentationPanels";
import {
  DocumentationConfigPayload,
  CONFIG_DEFAULTS,
} from "@/lib/config-defaults";
import {
  Sparkles,
  Settings2,
  Zap,
  Loader2,
  Save,
  FileText,
  Share2,
  MessageSquare,
  History,
  Database,
  Info,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { DocumentationConfig, Project, CreateProjectBody, AvailableRepo } from "@/types";

interface ConfigureStepProps {
  pendingProjectData: CreateProjectBody;
  installationId?: string;
  onComplete: (project: Project) => void;
  onBack: () => void;
}

type ConfigMode = "choice" | "auto-saving" | "manual" | "manual-saving";

export function ConfigureStep({ pendingProjectData, installationId, onComplete, onBack }: ConfigureStepProps) {
  const [mode, setMode] = useState<ConfigMode>("choice");
  const [localConfigs, setLocalConfigs] = useState<Record<number, DocumentationConfigPayload>>({});

  const { data: availableRepos, isLoading: isLoadingRepos } = useAvailableRepos(
    installationId ? parseInt(installationId, 10) : undefined
  );

  const selectedRepos = availableRepos?.filter((repo) =>
    pendingProjectData.repositoryIds?.includes(repo.githubRepoId)
  ) || [];

  const handleAutoConfig = async () => {
    setMode("auto-saving");
    try {
      // Strip installationId — it's only used for repo fetching, not the API
      const { installationId: _inst, ...projectPayload } = pendingProjectData as any;
      // 1. Create the project
      const project = await apiFetch<Project & { repositories: any[] }>("/projects", {
        method: "POST",
        body: JSON.stringify(projectPayload),
      });

      // 2. Apply defaults to all repos in the project
      if (project.repositories && project.repositories.length > 0) {
        const promises = project.repositories.map((repo) =>
          apiFetch<DocumentationConfig>(
            `/projects/${project.id}/repos/${repo.id}/config`,
            {
              method: "PUT",
              body: JSON.stringify(CONFIG_DEFAULTS),
            }
          )
        );
        await Promise.all(promises);
      }
      
      toast.success("Project created and configured with smart defaults");
      onComplete(project);
    } catch (e) {
      console.error("Auto-config failed", e);
      toast.error("Failed to auto-configure. Please try again.");
      setMode("choice");
    }
  };

  const handleManualSaveAndFinish = async (configs: Record<number, DocumentationConfigPayload>) => {
    setMode("manual-saving");
    try {
      // Strip installationId — it's only used for repo fetching, not the API
      const { installationId: _inst, ...projectPayload } = pendingProjectData as any;
      // 1. Create the project
      const project = await apiFetch<Project & { repositories: any[] }>("/projects", {
        method: "POST",
        body: JSON.stringify(projectPayload),
      });

      // 2. Apply local configs (or defaults if missing)
      if (project.repositories && project.repositories.length > 0) {
        const promises = project.repositories.map((repo) => {
          const configToApply = configs[repo.github_repo_id] || CONFIG_DEFAULTS;
          return apiFetch<DocumentationConfig>(
            `/projects/${project.id}/repos/${repo.id}/config`,
            {
              method: "PUT",
              body: JSON.stringify(configToApply),
            }
          );
        });
        await Promise.all(promises);
      }

      toast.success("Project created and configuration saved");
      onComplete(project);
    } catch (e) {
      console.error("Manual save failed", e);
      toast.error("Failed to save configuration and create project.");
      setMode("manual");
    }
  };

  if (mode === "choice" || mode === "auto-saving") {
    return (
      <ConfigChoiceScreen
        isSaving={mode === "auto-saving"}
        repositories={selectedRepos}
        isLoadingRepos={isLoadingRepos}
        onAutoConfig={handleAutoConfig}
        onManualSelect={() => setMode("manual")}
        onBack={onBack}
      />
    );
  }

  return (
    <ManualConfigScreen
      isSaving={mode === "manual-saving"}
      repositories={selectedRepos}
      localConfigs={localConfigs}
      setLocalConfigs={setLocalConfigs}
      onComplete={handleManualSaveAndFinish}
      onBack={() => setMode("choice")}
    />
  );
}

// ── Choice Screen ─────────────────────────────────────────────────────────────

function ConfigChoiceScreen({
  isSaving,
  repositories,
  isLoadingRepos,
  onAutoConfig,
  onManualSelect,
  onBack,
}: {
  isSaving: boolean;
  repositories: AvailableRepo[];
  isLoadingRepos: boolean;
  onAutoConfig: () => void;
  onManualSelect: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--teal)]/20 to-[var(--ember)]/10 border border-[var(--teal)]/30 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(45,212,191,0.15)]">
          <Settings2 className="w-8 h-8 text-[var(--teal)]" />
        </div>
        <h2 className="font-serif text-2xl text-foreground">
          Configure Documentation
        </h2>
        <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
          Set up how Audoclyphia generates documentation for your{" "}
          {isLoadingRepos ? "..." : repositories.length}{" "}
          {repositories.length === 1 ? "repository" : "repositories"}.
        </p>
      </div>

      {/* Option Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
        {/* Auto Configure Card */}
        <button
          onClick={onAutoConfig}
          disabled={isSaving || isLoadingRepos || repositories.length === 0}
          className={cn(
            "group relative flex flex-col items-center gap-4 p-6 rounded-xl border-2 transition-all duration-300 text-left",
            "hover:border-[var(--teal)]/60 hover:bg-[var(--teal)]/5 hover:shadow-[0_0_30px_rgba(45,212,191,0.1)]",
            "border-[var(--border)] bg-[var(--card)]",
            isSaving && "border-[var(--teal)] bg-[var(--teal)]/5",
            "disabled:opacity-60 disabled:cursor-not-allowed"
          )}
          id="btn-auto-configure"
        >
          {/* Recommended Badge */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--teal)] bg-[var(--teal)]/10 border border-[var(--teal)]/20 px-3 py-0.5 rounded-full whitespace-nowrap">
              Recommended
            </span>
          </div>

          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--teal)]/20 to-[var(--teal)]/5 border border-[var(--teal)]/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            {isSaving ? (
              <Loader2 className="w-6 h-6 text-[var(--teal)] animate-spin" />
            ) : (
              <Zap className="w-6 h-6 text-[var(--teal)]" />
            )}
          </div>

          <div className="space-y-1.5 text-center">
            <h3 className="font-medium text-foreground text-sm">
              {isSaving ? "Creating Project..." : "Auto-Configure"}
            </h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Use AI-powered smart defaults. Perfect for getting started quickly.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 justify-center">
            {["README", "Diagrams", "Comments", "Changelog", "API"].map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-mono text-[var(--teal)]/70 bg-[var(--teal)]/5 px-2 py-0.5 rounded-full border border-[var(--teal)]/10"
              >
                {tag}
              </span>
            ))}
          </div>
        </button>

        {/* Manual Configure Card */}
        <button
          onClick={onManualSelect}
          disabled={isSaving || isLoadingRepos || repositories.length === 0}
          className={cn(
            "group flex flex-col items-center gap-4 p-6 rounded-xl border-2 transition-all duration-300 text-left",
            "hover:border-[var(--ember)]/40 hover:bg-[var(--ember)]/5 hover:shadow-[0_0_30px_rgba(249,115,22,0.08)]",
            "border-[var(--border)] bg-[var(--card)]",
            "disabled:opacity-60 disabled:cursor-not-allowed"
          )}
          id="btn-manual-configure"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--ember)]/15 to-[var(--ember)]/5 border border-[var(--ember)]/15 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mt-2">
            <Settings2 className="w-6 h-6 text-[var(--ember)]" />
          </div>

          <div className="space-y-1.5 text-center">
            <h3 className="font-medium text-foreground text-sm">
              Manual Configure
            </h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Fine-tune every setting. Control audience, tone, sections, and more.
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
            <Settings2 size={10} />
            <span>Full control over all parameters</span>
          </div>
        </button>
      </div>

      {/* Back */}
      <button
        type="button"
        onClick={onBack}
        disabled={isSaving}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
      >
        <ArrowLeft size={14} />
        Back to project setup
      </button>
    </div>
  );
}

// ── Manual Config Screen ──────────────────────────────────────────────────────

function ManualConfigScreen({
  isSaving,
  repositories,
  localConfigs,
  setLocalConfigs,
  onComplete,
  onBack,
}: {
  isSaving: boolean;
  repositories: AvailableRepo[];
  localConfigs: Record<number, DocumentationConfigPayload>;
  setLocalConfigs: React.Dispatch<React.SetStateAction<Record<number, DocumentationConfigPayload>>>;
  onComplete: (configs: Record<number, DocumentationConfigPayload>) => void;
  onBack: () => void;
}) {
  const [selectedRepoId, setSelectedRepoId] = useState<number>(
    repositories[0]?.githubRepoId || 0
  );
  
  // Current config we are editing. Falls back to defaults if not in localConfigs yet.
  const config = localConfigs[selectedRepoId] || { ...CONFIG_DEFAULTS };
  
  const [activeTab, setActiveTab] = useState("readme");
  const [showRepoDropdown, setShowRepoDropdown] = useState(false);
  
  // Track which repos have been explicitly "saved" locally by the user during this session
  const [savedRepoIds, setSavedRepoIds] = useState<Set<number>>(new Set());

  const selectedRepo = repositories.find((r) => r.githubRepoId === selectedRepoId);

  // Instead of hitting the API, we just save to our local state
  const handleLocalSave = () => {
    if (!selectedRepoId) return;
    
    setLocalConfigs((prev) => ({
      ...prev,
      [selectedRepoId]: config,
    }));
    
    setSavedRepoIds((prev) => new Set(prev).add(selectedRepoId));
    toast.success(`Configuration temporarily saved for ${selectedRepo?.fullName || "repository"}`);
  };

  const handleSaveAndFinish = () => {
    // Make sure the current tab's state is saved locally before finishing
    const updatedConfigs = {
      ...localConfigs,
      [selectedRepoId]: config,
    };
    onComplete(updatedConfigs);
  };

  if (!selectedRepo) return null;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl text-foreground">
            Configure Documentation
          </h2>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <span>Fine-tune how documentation is generated before creating the project.</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            disabled={isSaving}
            className="border-[var(--border)]"
          >
            <ArrowLeft size={14} className="mr-1.5" />
            Back
          </Button>

          <Button
            onClick={handleLocalSave}
            disabled={isSaving}
            variant="outline"
            size="sm"
            className="border-[var(--teal)]/30 text-[var(--teal)] hover:bg-[var(--teal)]/10"
          >
            <Save size={14} className="mr-1.5" />
            Save for this repo
          </Button>

          <Button
            onClick={handleSaveAndFinish}
            disabled={isSaving}
            className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] shadow-[0_10px_20px_rgba(10,190,180,0.15)]"
          >
            {isSaving ? (
              <Loader2 size={14} className="mr-1.5 animate-spin" />
            ) : (
              <CheckCircle2 size={14} className="mr-1.5" />
            )}
            {isSaving ? "Creating Project..." : "Save & Finish"}
          </Button>
        </div>
      </div>

      {/* Repo Selector (if multiple repos) */}
      {repositories.length > 1 && (
        <div className="relative">
          <button
            onClick={() => setShowRepoDropdown(!showRepoDropdown)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--teal)]/30 transition-all w-full sm:w-auto"
          >
            <Database size={14} className="text-[var(--teal)]" />
            <span className="text-sm font-medium text-foreground">
              {selectedRepo.fullName}
            </span>
            {savedRepoIds.has(selectedRepoId) && (
              <CheckCircle2 size={12} className="text-emerald-500" />
            )}
            <ChevronDown
              size={14}
              className={cn(
                "text-muted-foreground transition-transform ml-auto",
                showRepoDropdown && "rotate-180"
              )}
            />
          </button>

          {showRepoDropdown && (
            <div className="absolute top-full mt-1 z-50 w-full sm:w-80 rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
              {repositories.map((repo) => (
                <button
                  key={repo.githubRepoId}
                  onClick={() => {
                    // Save current before switching
                    setLocalConfigs((prev) => ({
                      ...prev,
                      [selectedRepoId]: config,
                    }));
                    setSelectedRepoId(repo.githubRepoId);
                    setShowRepoDropdown(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 text-left text-sm transition-colors",
                    repo.githubRepoId === selectedRepoId
                      ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                      : "hover:bg-[var(--muted)]/50 text-foreground"
                  )}
                >
                  <Database size={14} className="flex-shrink-0" />
                  <span className="truncate">{repo.fullName}</span>
                  {savedRepoIds.has(repo.githubRepoId) && (
                    <CheckCircle2
                      size={12}
                      className="text-emerald-500 ml-auto flex-shrink-0"
                    />
                  )}
                  {repo.githubRepoId === selectedRepoId && (
                    <span className="text-[9px] font-mono bg-[var(--teal)]/10 px-1.5 py-0.5 rounded ml-auto">
                      ACTIVE
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Config Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Custom AI Prompt */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles size={16} className="text-[var(--teal)]" />
                Custom AI Prompt
              </CardTitle>
              <CardDescription className="text-[11px]">
                Injected into every generation request for this repository.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder="e.g. Always include our company logo. Use a friendly tone. Link to our Discord: discord.gg/acme"
                  className="text-xs min-h-[120px] bg-[var(--muted)]/30 resize-none border-[var(--border)] focus:border-[var(--teal)]/50 transition-all"
                  value={config.user_prompt || ""}
                  onChange={(e) => {
                    const newConfig = { ...config, user_prompt: e.target.value };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
                <div className="flex items-start gap-2 p-2 rounded bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-500/80 leading-relaxed">
                  <Info size={12} className="shrink-0 mt-0.5" />
                  <span>
                    Use this for branding, social links, or specific style
                    guides not covered in tabs.
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Repo info */}
          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]/50 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Database size={12} /> Repository Info
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Name</span>
                <span className="text-foreground font-mono text-[11px] truncate max-w-[150px]">
                  {selectedRepo.fullName}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Branch</span>
                <span className="text-foreground font-mono text-[11px]">
                  {selectedRepo.defaultBranch}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Configuration Tabs */}
        <div className="lg:col-span-3">
          <Tabs
            defaultValue="readme"
            className="w-full"
            onValueChange={setActiveTab}
          >
            <TabsList className="bg-[var(--card)] border border-[var(--border)] p-1 h-auto grid grid-cols-2 md:grid-cols-5 gap-1 mb-6">
              <TabsTrigger
                value="readme"
                className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2"
              >
                <FileText size={14} /> README
              </TabsTrigger>
              <TabsTrigger
                value="uml"
                className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2"
              >
                <Share2 size={14} /> Diagrams
              </TabsTrigger>
              <TabsTrigger
                value="comments"
                className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2"
              >
                <MessageSquare size={14} /> Comments
              </TabsTrigger>
              <TabsTrigger
                value="changelog"
                className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2"
              >
                <History size={14} /> Changelog
              </TabsTrigger>
              <TabsTrigger
                value="api"
                className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2"
              >
                <Database size={14} /> API
              </TabsTrigger>
            </TabsList>

            <div className="min-h-[400px]">
              <TabsContent value="readme">
                <ReadmeConfigPanel
                  value={config.readme || {}}
                  onChange={(val) => {
                    const newConfig = { ...config, readme: val };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
              </TabsContent>
              <TabsContent value="uml">
                <UmlConfigPanel
                  value={config.uml ?? null}
                  onChange={(val) => {
                    const newConfig = { ...config, uml: val };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
              </TabsContent>
              <TabsContent value="comments">
                <CommentsConfigPanel
                  value={config.comments || {}}
                  onChange={(val) => {
                    const newConfig = { ...config, comments: val };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
              </TabsContent>
              <TabsContent value="changelog">
                <ChangelogConfigPanel
                  value={config.changelog || {}}
                  onChange={(val) => {
                    const newConfig = { ...config, changelog: val };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
              </TabsContent>
              <TabsContent value="api">
                <ApiConfigPanel
                  value={config.api || {}}
                  onChange={(val) => {
                    const newConfig = { ...config, api: val };
                    setLocalConfigs({ ...localConfigs, [selectedRepoId]: newConfig });
                  }}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
