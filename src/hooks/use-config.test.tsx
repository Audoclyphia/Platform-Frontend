import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRepoConfig, useUpdateRepoConfig } from "./use-config";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));

describe("use-config hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it("useRepoConfig should fetch repo config", async () => {
    const mockConfig = { format: "md" };
    (apiFetch as any).mockResolvedValueOnce(mockConfig);

    const { result } = renderHook(() => useRepoConfig("proj-1", "repo-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockConfig);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1/config");
  });

  it("useUpdateRepoConfig should call PUT and update cache", async () => {
    const newConfig = { format: "pdf" };
    (apiFetch as any).mockResolvedValueOnce(newConfig);
    const setQueryDataSpy = vi.spyOn(queryClient, "setQueryData");

    const { result } = renderHook(() => useUpdateRepoConfig("proj-1", "repo-1"), { wrapper });
    result.current.mutate(newConfig);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1/config", {
      method: "PUT",
      body: JSON.stringify(newConfig),
    });
    expect(setQueryDataSpy).toHaveBeenCalledWith(["repoConfig", "proj-1", "repo-1"], newConfig);
  });
});
