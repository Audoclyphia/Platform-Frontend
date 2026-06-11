"use client";

import { useProject } from "@/hooks/use-projects";
import { useRepositories } from "@/hooks/use-repositories";
import { useRepoConfig, useUpdateRepoConfig } from "@/hooks/use-config";
import { useParams, useRouter } from "next/navigation";
import { 
  Loader2, 
  ArrowLeft, 
  Save, 
  FileText, 
  Share2, 
  MessageSquare, 
  History, 
  Database,
  Info,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DocumentationConfigPayload, mergeWithDefaults } from "@/lib/config-defaults";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { 
  ReadmeConfigPanel, 
  UmlConfigPanel, 
  CommentsConfigPanel, 
  ChangelogConfigPanel, 
  ApiConfigPanel 
} from "@/components/config/DocumentationPanels";
import { ProjectOwnerGuard } from "@/components/projects/project-owner-guard";

export default function RepoConfigPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const repoId = params.repoId as string;

  const { data: project } = useProject(projectId);
  const { data: repositories } = useRepositories(projectId);
  const { data: configData, isLoading: isLoadingConfig } = useRepoConfig(projectId, repoId);
  const { mutate: updateConfig, isPending: isSaving } = useUpdateRepoConfig(projectId, repoId);

  const [config, setConfig] = useState<DocumentationConfigPayload | null>(null);
  const [activeTab, setActiveTab] = useState("readme");

  const repository = repositories?.find(r => r.id === repoId);

  useEffect(() => {
    if (configData) {
      setConfig(mergeWithDefaults(configData.config as any));
    } else if (configData === null && !isLoadingConfig) {
      // If config doesn't exist yet, initialize with defaults
      setConfig(mergeWithDefaults({}));
    }
  }, [configData, isLoadingConfig]);

  const handleSave = () => {
    if (!config) return;

    // Map back to backend format
    const payloadToSave: any = { ...config };
    if (Array.isArray(payloadToSave.uml)) {
      payloadToSave.uml = payloadToSave.uml.map((u: any) => ({
        diagram_type: u.type,
        label: u.title,
        include_in_readme: u.include_in_readme
      }));
    }

    updateConfig(payloadToSave, {
      onSuccess: () => {
        toast.success("Configuration saved successfully");
      },
    });
  };

  if (isLoadingConfig || !config) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--teal)]" />
        <p className="text-sm text-muted-foreground italic">Loading configuration...</p>
      </div>
    );
  }

  return (
    <ProjectOwnerGuard
      projectId={projectId}
      fallbackHref={`/projects/${projectId}/repositories`}
    >
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Breadcrumbs & Header */}
      <div className="flex flex-col gap-4">
        <Link 
          href={`/projects/${projectId}/repositories`} 
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft size={14} />
          Back to Repositories
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-serif text-foreground">
              Repository Configuration
            </h1>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <span className="font-mono bg-[var(--muted)] px-2 py-0.5 rounded text-[var(--teal)]">
                {repository?.fullName}
              </span>
              <span>•</span>
              <span>Configure documentation parameters and AI generation rules.</span>
            </p>
          </div>
          
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] shadow-[0_10px_20px_rgba(10,190,180,0.15)]"
          >
            {isSaving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Global Prompt & Info */}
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
                  onChange={(e) => setConfig({ ...config, user_prompt: e.target.value })}
                />
                <div className="flex items-start gap-2 p-2 rounded bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-500/80 leading-relaxed">
                  <Info size={12} className="shrink-0 mt-0.5" />
                  <span>Use this for branding, social links, or specific style guides not covered in tabs.</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]/50 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Database size={12} /> Sync Status
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Last Synced</span>
                <span className="text-foreground font-mono">
                  {repository?.lastSyncedAt ? formatDistanceToNow(new Date(repository.lastSyncedAt), { addSuffix: true }) : 'Never'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Status</span>
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                  repository?.status === 'indexed' ? "text-emerald-500 bg-emerald-500/10" : "text-amber-500 bg-amber-500/10"
                )}>
                  {repository?.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Configuration Tabs */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="readme" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="bg-[var(--card)] border border-[var(--border)] p-1 h-auto grid grid-cols-2 md:grid-cols-5 gap-1 mb-6">
              <TabsTrigger value="readme" className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2">
                <FileText size={14} /> README
              </TabsTrigger>
              <TabsTrigger value="uml" className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2">
                <Share2 size={14} /> Diagrams
              </TabsTrigger>
              <TabsTrigger value="comments" className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2">
                <MessageSquare size={14} /> Comments
              </TabsTrigger>
              <TabsTrigger value="changelog" className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2">
                <History size={14} /> Changelog
              </TabsTrigger>
              <TabsTrigger value="api" className="data-[state=active]:bg-[var(--teal)] data-[state=active]:text-[var(--primary-foreground)] py-2 text-xs flex items-center gap-2">
                <Database size={14} /> API
              </TabsTrigger>
            </TabsList>

            <div className="min-h-[400px]">
              <TabsContent value="readme">
                <ReadmeConfigPanel 
                  value={config.readme || {}} 
                  onChange={(val) => setConfig({ ...config, readme: val })} 
                />
              </TabsContent>
              <TabsContent value="uml">
                <UmlConfigPanel 
                  value={config.uml ?? null} 
                  onChange={(val) => setConfig({ ...config, uml: val })} 
                />
              </TabsContent>
              <TabsContent value="comments">
                <CommentsConfigPanel 
                  value={config.comments || {}} 
                  onChange={(val) => setConfig({ ...config, comments: val })} 
                />
              </TabsContent>
              <TabsContent value="changelog">
                <ChangelogConfigPanel 
                  value={config.changelog || {}} 
                  onChange={(val) => setConfig({ ...config, changelog: val })} 
                />
              </TabsContent>
              <TabsContent value="api">
                <ApiConfigPanel 
                  value={config.api || {}} 
                  onChange={(val) => setConfig({ ...config, api: val })} 
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
    </ProjectOwnerGuard>
  );
}
