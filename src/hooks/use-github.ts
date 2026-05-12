"use client";

import { useQuery, type QueryKey } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { type GitHubInstallation, type AvailableRepo } from "@/types";

export const githubKeys = {
  all: ["github"] as QueryKey,
  installations: () => [...githubKeys.all, "installations"] as QueryKey,
  availableRepos: (installationId: number) =>
    [...githubKeys.all, "availableRepos", installationId] as QueryKey,
};

export function useGitHubInstallations(includeSuspended = false) {
  return useQuery({
    queryKey: [...githubKeys.installations(), includeSuspended],
    queryFn: async () => {
      // Note: Endpoint from openapi.yaml returns { success, message, data: { installations: [...] } }
      // apiFetch automatically unwraps the "data" field from ApiResponse<T>
      const response = await apiFetch<{ installations: GitHubInstallation[] }>(
        `/github/installations?includeSuspended=${includeSuspended}`
      );
      return response.installations;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useAvailableRepositories(installationId?: number) {
  return useQuery({
    queryKey: githubKeys.availableRepos(installationId as number),
    queryFn: () =>
      apiFetch<AvailableRepo[]>(
        `/repositories/available?installationId=${installationId}`
      ),
    enabled: !!installationId,
    staleTime: 5 * 60 * 1000,
  });
}
