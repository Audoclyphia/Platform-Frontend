"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { StepProgressBar } from "@/components/onboarding/StepIndicator";
import { ConnectGitHubStep } from "@/components/onboarding/ConnectGitHubStep";
import { ReviewReposStep } from "@/components/onboarding/ReviewReposStep";
import { ProjectCreateForm } from "@/components/projects/ProjectCreateForm";
import { SelectMainRepoStep } from "@/components/onboarding/SelectMainRepoStep";
import { ConfigureStep } from "@/components/onboarding/ConfigureStep";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import type { GitHubInstallation, Project, CreateProjectBody } from "@/types";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { UserAccountDropdown } from "@/components/dashboard/UserAccountDropdown";
import { useUIStore } from "@/stores/ui-store";

type Step = 1 | 2 | 3 | 4 | 5;

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [installation, setInstallation] = useState<GitHubInstallation | null>(null);
  const [pendingProjectData, setPendingProjectData] = useState<CreateProjectBody | null>(null);

  const handleInstallationFound = (inst: GitHubInstallation) => {
    setInstallation(inst);
    setCurrentStep(2);
  };

  const handleReviewProceed = () => {
    setCurrentStep(3);
  };

  const { showGlobalLoader } = useUIStore();

  const handleProjectCollected = (data: CreateProjectBody) => {
    setPendingProjectData(data);
    
    // Auto-skip logic
    if (data.repositoryIds && data.repositoryIds.length === 1) {
      setPendingProjectData({ ...data, mainRepositoryId: data.repositoryIds[0] });
      setCurrentStep(5);
    } else if (data.repositoryIds && data.repositoryIds.length > 1) {
      setCurrentStep(4);
    } else {
      // No repos selected, skip to config
      setCurrentStep(5);
    }
  };

  const handleMainRepoSelected = (mainRepoId: number) => {
    setPendingProjectData((prev) => prev ? { ...prev, mainRepositoryId: mainRepoId } : prev);
    setCurrentStep(5);
  };

  const handleConfigComplete = (project: Project) => {
    if (project) {
      showGlobalLoader("Setting up your dashboard...");
      router.push(`/projects/${project.id}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      {/* ── Top Header: Logo + User ── */}
      <header className="h-16 border-b border-[var(--border)]/60 bg-[var(--card)]/80 backdrop-blur-xl sticky top-0 z-50 grid grid-cols-[1fr_auto_1fr] items-center px-4 md:px-10">
        <div className="flex justify-start">
          <Link href="/" aria-label="Audoclyphia home">
            <AnimatedLogo size="sm" showIcon={true} className="hidden sm:inline-flex" />
            <AnimatedLogo size="sm" showIcon={true} className="sm:hidden" />
          </Link>
        </div>
        
        {/* Center: Progress Indicator - Hidden on extra small screens */}
        <div className="flex justify-center px-4">
          <div className="sm:hidden text-[10px] font-mono font-bold text-[var(--teal)] bg-[var(--teal)]/10 px-2 py-0.5 rounded-full border border-[var(--teal)]/20">
            STEP {currentStep}/5
          </div>
          <div className="hidden sm:block">
            <StepProgressBar currentStep={currentStep} />
          </div>
        </div>
        
        {/* Right: User Info Dropdown */}
        <div className="flex items-center justify-end min-w-0">
          <UserAccountDropdown showLabel={false} className="sm:hidden" />
          <UserAccountDropdown showLabel={true} className="hidden sm:flex" />
        </div>
      </header>


      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <div className={currentStep === 4 ? "w-full max-w-6xl" : "w-full max-w-2xl"}>
          {currentStep === 1 && (
            <Suspense fallback={<div className="p-12 text-center text-muted-foreground">Loading connection step...</div>}>
              <ConnectGitHubStep onInstallationFound={handleInstallationFound} />
            </Suspense>
          )}

          {currentStep === 2 && installation && (
            <ReviewReposStep
              installation={installation}
              onProceed={handleReviewProceed}
            />
          )}

          {currentStep === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <ProjectCreateForm
                onSuccess={() => {}}
                onCollectData={handleProjectCollected}
                onCancel={() => setCurrentStep(2)}
                preselectedInstallationId={installation?.installationId.toString()}
                isInsideWizard={true}
              />
            </div>
          )}

          {currentStep === 4 && pendingProjectData && (
            <SelectMainRepoStep
              pendingProjectData={pendingProjectData}
              installationId={installation?.installationId.toString()}
              onProceed={handleMainRepoSelected}
              onBack={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && pendingProjectData && (
            <ConfigureStep
              pendingProjectData={pendingProjectData}
              installationId={installation?.installationId.toString()}
              onComplete={handleConfigComplete}
              onBack={() => {
                if (pendingProjectData.repositoryIds && pendingProjectData.repositoryIds.length > 1) {
                  setCurrentStep(4);
                } else {
                  setCurrentStep(3);
                }
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}
