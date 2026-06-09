"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProject, useDeleteProject } from "@/hooks";
import { ProjectSettingsForm } from "@/components/projects/ProjectSettingsForm";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUIStore } from "@/stores/ui-store";
import { ProjectOwnerGuard } from "@/components/projects/project-owner-guard";

export default function ProjectSettingsPage({ params }: { params: Promise<{ projectId: string }> }) {
  // Unwrap params using React.use() to avoid Next.js sync access warning
  const resolvedParams = use(params);
  const router = useRouter();
  
  const { data: project, isLoading, error } = useProject(resolvedParams.projectId);
  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();
  const { showGlobalLoader } = useUIStore();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
        <Skeleton className="h-[150px] w-full rounded-xl" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-8 text-center text-red-500 bg-red-500/10 rounded-lg border border-red-500/20">
        <p>Failed to load project settings. Please try again later.</p>
      </div>
    );
  }

  const handleDelete = () => {
    showGlobalLoader("Deleting project...");
    deleteProject(project.id, {
      onSuccess: () => {
        router.push("/projects");
      },
    });
  };

  return (
    <ProjectOwnerGuard projectId={resolvedParams.projectId}>
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-serif text-foreground">Project Settings</h1>
        <p className="text-muted-foreground">
          Manage your project's configuration and visibility.
        </p>
      </div>

      <ProjectSettingsForm project={project} />

      <Card className="border-red-500/20 bg-red-500/5">
        <CardHeader>
          <CardTitle className="text-red-500">Danger Zone</CardTitle>
          <CardDescription className="text-muted-foreground">
            Irreversible and destructive actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-red-500/20 rounded-md bg-[var(--card)]">
            <div className="space-y-1">
              <h4 className="font-medium">Delete Project</h4>
              <p className="text-sm text-muted-foreground">
                Permanently remove this project and all of its data.
              </p>
            </div>
            <DeleteProjectDialog 
              projectName={project.name}
              isDeleting={isDeleting}
              onDelete={handleDelete}
            />
          </div>
        </CardContent>
      </Card>
    </div>
    </ProjectOwnerGuard>
  );
}
