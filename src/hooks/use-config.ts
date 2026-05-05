"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { type DocumentationConfig } from "@/types";
import { toast } from "sonner";

export const configKeys = {
  all: ["repoConfig"] as QueryKey,
  detail: (projectId: string, repoId: string) =>
    [...configKeys.all, projectId, repoId] as QueryKey,
};

export function useRepoConfig(projectId: string, repoId: string) {
  return useQuery({
    queryKey: configKeys.detail(projectId, repoId),
    queryFn: () =>
      apiFetch<DocumentationConfig>(
        `/projects/${projectId}/repos/${repoId}/config`
      ),
    enabled: !!projectId && !!repoId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateRepoConfig(projectId: string, repoId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: Record<string, unknown>) =>
      apiFetch<DocumentationConfig>(
        `/projects/${projectId}/repos/${repoId}/config`,
        {
          method: "PUT",
          body: JSON.stringify(config),
        }
      ),
    onSuccess: (updated) => {
      queryClient.setQueryData(configKeys.detail(projectId, repoId), updated);
      toast.success("Repository configuration updated");
    },
    onError: () => {
      toast.error("Failed to update configuration.");
    },
  });
}
