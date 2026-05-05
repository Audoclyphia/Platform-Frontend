import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useProjects, useProject, useCreateProject } from "./use-projects";
import { apiFetch } from "@/lib/api-client";
import React from "react";

// Mock the API client
vi.mock("@/lib/api-client", () => ({
  apiFetch: vi.fn(),
}));

describe("use-projects hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  describe("useProjects", () => {
    it("should fetch and return a list of projects", async () => {
      const mockProjects = [{ id: "1", name: "Test Project" }];
      (apiFetch as any).mockResolvedValueOnce(mockProjects);

      const { result } = renderHook(() => useProjects(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockProjects);
      expect(apiFetch).toHaveBeenCalledWith("/projects");
    });
  });

  describe("useProject", () => {
    it("should fetch a single project by id", async () => {
      const mockProject = { id: "123", name: "Single Project" };
      (apiFetch as any).mockResolvedValueOnce(mockProject);

      const { result } = renderHook(() => useProject("123"), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockProject);
      expect(apiFetch).toHaveBeenCalledWith("/projects/123");
    });

    it("should not fetch if projectId is empty", async () => {
      const { result } = renderHook(() => useProject(""), { wrapper });

      expect(result.current.isPending).toBe(true);
      expect(result.current.fetchStatus).toBe("idle");
      expect(apiFetch).not.toHaveBeenCalled();
    });
  });

  describe("useCreateProject", () => {
    it("should call POST /projects and invalidate list query on success", async () => {
      const mockNewProject = { id: "2", name: "New Project" };
      (apiFetch as any).mockResolvedValueOnce(mockNewProject);

      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      const { result } = renderHook(() => useCreateProject(), { wrapper });

      result.current.mutate({ name: "New Project" });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(apiFetch).toHaveBeenCalledWith("/projects", {
        method: "POST",
        body: JSON.stringify({ name: "New Project" }),
      });

      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ["projects", "list"],
      });
    });
  });
});
