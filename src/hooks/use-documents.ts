"use client";

import { useQuery, type QueryKey } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { type GeneratedDocument, type PaginatedResponse, type Repository } from "@/types";

export const documentKeys = {
  all: ["documents"] as QueryKey,
  list: (projectId: string, repoId: string) =>
    [...documentKeys.all, "list", projectId, repoId] as QueryKey,
  detail: (projectId: string, repoId: string, docId: string) =>
    [...documentKeys.all, "detail", projectId, repoId, docId] as QueryKey,
};

export function useDocuments(projectId: string, repoId: string, limit = 100, offset = 0) {
  return useQuery({
    queryKey: [...documentKeys.list(projectId, repoId), { limit, offset }],
    queryFn: () =>
      apiFetch<GeneratedDocument[]>(
        `/projects/${projectId}/repos/${repoId}/documents?limit=${limit}&offset=${offset}`
      ),
    enabled: !!projectId && !!repoId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDocument(projectId: string, repoId: string, docId: string) {
  return useQuery({
    queryKey: documentKeys.detail(projectId, repoId, docId),
    queryFn: () =>
      apiFetch<GeneratedDocument>(
        `/projects/${projectId}/repos/${repoId}/documents/${docId}`
      ),
    enabled: !!projectId && !!repoId && !!docId,
    staleTime: 5 * 60 * 1000,
  });
}

// ── Project-level aggregated docs ──────────────────────────────────────────
// Fetch all documents for a project by querying all repos in one batched call.
// We use a single query that fires multiple sub-fetches and aggregates.

export interface RepoDocGroup {
  repo: Repository;
  documents: GeneratedDocument[];
  isLoading: boolean;
  isError: boolean;
}

/**
 * Aggregates documents across all repos in a project.
 * Uses a single useQuery per project to avoid hook-in-loop violations.
 */
export function useAllProjectDocuments(
  projectId: string,
  repos: Repository[]
): { groups: RepoDocGroup[]; isAnyLoading: boolean; totalCount: number } {
  const repoIds = repos.map((r) => r.id);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["documents", "project", projectId, repoIds],
    queryFn: async () => {
      if (repoIds.length === 0) return {} as Record<string, GeneratedDocument[]>;

      const results = await Promise.allSettled(
        repoIds.map((repoId) =>
          apiFetch<GeneratedDocument[]>(
            `/projects/${projectId}/repos/${repoId}/documents?limit=100&offset=0`
          )
        )
      );

      const map: Record<string, GeneratedDocument[]> = {};
      results.forEach((result, index) => {
        const repoId = repoIds[index];
        if (result.status === "fulfilled") {
          // apiFetch unwraps { data: [...] } to [...]
          map[repoId] = Array.isArray(result.value) ? result.value : ((result.value as any)?.data ?? []);
        } else {
          map[repoId] = [];
        }
      });

      return map;
    },
    enabled: !!projectId && repoIds.length > 0,
    staleTime: 5 * 60 * 1000,
  });

  const groups: RepoDocGroup[] = repos.map((repo) => ({
    repo,
    documents: data?.[repo.id] ?? [],
    isLoading: isLoading,
    isError: isError,
  }));

  const isAnyLoading = isLoading;
  const totalCount = groups.reduce((sum, g) => sum + g.documents.length, 0);

  return { groups, isAnyLoading, totalCount };
}
