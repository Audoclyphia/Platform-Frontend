import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRepositories, useRepository, useAvailableRepos, useAddRepository, useRemoveRepository } from "./use-repositories";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));

describe("use-repositories hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it("useRepositories should fetch project repositories", async () => {
    const mockRepos = [{ id: "repo-1" }];
    (apiFetch as any).mockResolvedValueOnce(mockRepos);

    const { result } = renderHook(() => useRepositories("proj-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockRepos);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos");
  });

  it("useRepository should fetch a single repository", async () => {
    const mockRepo = { id: "repo-1" };
    (apiFetch as any).mockResolvedValueOnce(mockRepo);

    const { result } = renderHook(() => useRepository("proj-1", "repo-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockRepo);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1");
  });

  it("useAvailableRepos should fetch available repositories", async () => {
    const mockAvailable = [{ id: "avail-1" }];
    (apiFetch as any).mockResolvedValueOnce(mockAvailable);

    const { result } = renderHook(() => useAvailableRepos(123), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockAvailable);
    expect(apiFetch).toHaveBeenCalledWith("/repositories/available?installationId=123");
  });

  it("useAddRepository should call POST and invalidate list", async () => {
    (apiFetch as any).mockResolvedValueOnce({});
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useAddRepository("proj-1"), { wrapper });
    result.current.mutate({ githubRepoId: 1, installationId: 123, fullName: "owner/repo" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos", {
      method: "POST",
      body: JSON.stringify({ githubRepoId: 1, installationId: 123, fullName: "owner/repo" }),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["repositories", "list", "proj-1"] });
  });

  it("useRemoveRepository should call DELETE and clean up cache", async () => {
    (apiFetch as any).mockResolvedValueOnce({});
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const removeSpy = vi.spyOn(queryClient, "removeQueries");

    const { result } = renderHook(() => useRemoveRepository("proj-1"), { wrapper });
    result.current.mutate("repo-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1", {
      method: "DELETE",
    });
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: ["repositories", "detail", "proj-1", "repo-1"] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["repositories", "list", "proj-1"] });
  });
});
