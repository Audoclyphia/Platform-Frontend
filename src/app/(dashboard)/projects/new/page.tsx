"use client";

import { useRouter } from "next/navigation";
import { ProjectCreateForm } from "@/components/projects/ProjectCreateForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types";
import { useUIStore } from "@/stores/ui-store";

export default function NewProjectPage() {
  const router = useRouter();

  const { showGlobalLoader } = useUIStore();

  const handleSuccess = (project: Project) => {
    showGlobalLoader("Setting up your dashboard...");
    router.push(`/projects/${project.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4">
        <Link href="/projects" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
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

      <ProjectCreateForm onSuccess={handleSuccess} onCancel={() => router.back()} />
    </div>
  );
}

