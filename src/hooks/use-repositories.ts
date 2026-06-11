"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import {
  type Repository,
  type AvailableRepo,
  type AddRepositoryBody,
} from "@/types";
import { toast } from "sonner";

export const repositoryKeys = {
  all: ["repositories"] as QueryKey,
  list: (projectId: string) => [...repositoryKeys.all, "list", projectId] as QueryKey,
  detail: (projectId: string, repoId: string) =>
    [...repositoryKeys.all, "detail", projectId, repoId] as QueryKey,
  available: (installationId?: number) =>
    [...repositoryKeys.all, "available", installationId] as QueryKey,
};

export function useRepositories(projectId: string) {
  return useQuery({
    queryKey: repositoryKeys.list(projectId),
    queryFn: () => apiFetch<Repository[]>(`/projects/${projectId}/repos`),
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useRepository(projectId: string, repoId: string) {
  return useQuery({
    queryKey: repositoryKeys.detail(projectId, repoId),
    queryFn: () => apiFetch<Repository>(`/projects/${projectId}/repos/${repoId}`),
    enabled: !!projectId && !!repoId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAvailableRepos(installationId?: number) {
  return useQuery({
    queryKey: repositoryKeys.available(installationId),
    queryFn: () =>
      apiFetch<AvailableRepo[]>(
        installationId
          ? `/repositories/available?installationId=${installationId}`
          : `/repositories/available`
      ),
    enabled: true, // might need adjustment depending on how installations are fetched
    staleTime: 5 * 60 * 1000,
  });
}

export function useAddRepository(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AddRepositoryBody) =>
      apiFetch<Repository>(`/projects/${projectId}/repos`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: repositoryKeys.list(projectId) });
      toast.success("Repository added successfully");
    },
    onError: () => {
      toast.error("Failed to add repository.");
    },
  });
}

export function useRemoveRepository(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (repoId: string) =>
      apiFetch<void>(`/projects/${projectId}/repos/${repoId}`, {
        method: "DELETE",
      }),
    onSuccess: (_, repoId) => {
      queryClient.removeQueries({ queryKey: repositoryKeys.detail(projectId, repoId) });
      queryClient.invalidateQueries({ queryKey: repositoryKeys.list(projectId) });
      toast.success("Repository removed");
    },
    onError: () => {
      toast.error("Failed to remove repository.");
    },
  });
}

export function useAllRepos(installationId?: number) {
  return useQuery({
    queryKey: [...repositoryKeys.all, "all-repos", installationId] as QueryKey,
    queryFn: () =>
      apiFetch<AvailableRepo[]>(
        installationId
          ? `/repositories/all?installationId=${installationId}`
          : `/repositories/all`
      ),
    enabled: !!installationId,
    staleTime: 5 * 60 * 1000,
  });
}
