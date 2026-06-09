"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ProjectCreateForm } from "@/components/projects/ProjectCreateForm";
import { SelectMainRepoStep } from "@/components/onboarding/SelectMainRepoStep";
import { ConfigureStep } from "@/components/onboarding/ConfigureStep";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import type { Project, CreateProjectBody } from "@/types";
import { useUIStore } from "@/stores/ui-store";
import { useGitHubInstallations } from "@/hooks";

type Step = "form" | "main-repo" | "configure";

export default function NewProjectPage() {
  const router = useRouter();
  const { showGlobalLoader } = useUIStore();
  const { data: installations, isLoading: isLoadingInstallations } = useGitHubInstallations();

  // Enforce GitHub App installation before creating a project
  useEffect(() => {
    if (!isLoadingInstallations && installations && installations.length === 0) {
      router.push("/onboarding");
    }
  }, [installations, isLoadingInstallations, router]);

  const [step, setStep] = useState<Step>("form");
  const [pendingProjectData, setPendingProjectData] = useState<CreateProjectBody | null>(null);
  const [selectedInstallationId, setSelectedInstallationId] = useState<string | undefined>(undefined);

  const handleProjectCollected = (data: CreateProjectBody & { installationId?: string }) => {
    // Capture whichever installation was selected in the form
    const instId = data.installationId ?? installations?.[0]?.installationId?.toString();
    setSelectedInstallationId(instId);

    if (data.repositoryIds && data.repositoryIds.length === 1) {
      // Only one repo — auto-set it as main, skip straight to configure
      setPendingProjectData({ ...data, mainRepositoryId: data.repositoryIds[0] });
      setStep("configure");
    } else if (data.repositoryIds && data.repositoryIds.length > 1) {
      // Multiple repos — let user pick the main one
      setPendingProjectData(data);
      setStep("main-repo");
    } else {
      // No repos selected — go straight to configure
      setPendingProjectData(data);
      setStep("configure");
    }
  };

  const handleMainRepoSelected = (mainRepoId: number) => {
    setPendingProjectData((prev) =>
      prev ? { ...prev, mainRepositoryId: mainRepoId } : prev
    );
    setStep("configure");
  };

  const handleConfigComplete = (project: Project) => {
    showGlobalLoader("Setting up your dashboard...");
    router.push(`/projects/${project.id}`);
  };

  if (isLoadingInstallations) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link
          href="/projects"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        <div>
          <h1 className="text-3xl font-serif text-foreground">Create Project</h1>
          <p className="text-muted-foreground mt-2">
            Create a new documentation project and link your GitHub repositories.
          </p>
        </div>
      </div>

      {/* Step: Project details form */}
      {step === "form" && (
        <ProjectCreateForm
          onSuccess={() => {}}
          onCollectData={handleProjectCollected}
          onCancel={() => router.back()}
          isInsideWizard={true}
        />
      )}

      {/* Step: Select main repo (only shown when >1 repo selected) */}
      {step === "main-repo" && pendingProjectData && (
        <SelectMainRepoStep
          pendingProjectData={pendingProjectData}
          installationId={selectedInstallationId}
          onProceed={handleMainRepoSelected}
          onBack={() => setStep("form")}
        />
      )}

      {/* Step: Auto vs manual configure */}
      {step === "configure" && pendingProjectData && (
        <ConfigureStep
          pendingProjectData={pendingProjectData}
          installationId={selectedInstallationId}
          onComplete={handleConfigComplete}
          onBack={() => {
            if (
              pendingProjectData.repositoryIds &&
              pendingProjectData.repositoryIds.length > 1
            ) {
              setStep("main-repo");
            } else {
              setStep("form");
            }
          }}
        />
      )}
    </div>
  );
}
