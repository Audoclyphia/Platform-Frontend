"use client";

import { useQuery, type QueryKey } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { type GeneratedDocument, type PaginatedResponse } from "@/types";

export const documentKeys = {
  all: ["documents"] as QueryKey,
  list: (projectId: string, repoId: string) =>
    [...documentKeys.all, "list", projectId, repoId] as QueryKey,
  detail: (projectId: string, repoId: string, docId: string) =>
    [...documentKeys.all, "detail", projectId, repoId, docId] as QueryKey,
};

export function useDocuments(projectId: string, repoId: string, limit = 50, offset = 0) {
  return useQuery({
    queryKey: [...documentKeys.list(projectId, repoId), { limit, offset }],
    queryFn: () =>
      apiFetch<PaginatedResponse<GeneratedDocument>>(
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
