import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMembers, useInviteMember, useUpdateMemberRole, useRemoveMember, useIsProjectOwner } from "./use-members";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));
vi.mock("next-auth/react", () => ({
  useSession: vi.fn(() => ({
    data: { user: { id: "user-1", email: "owner@test.com" } },
  })),
}));
vi.mock("./use-projects", () => ({
  useProject: vi.fn(() => ({
    data: { ownerId: "user-1" },
    isLoading: false,
  })),
}));

describe("use-members hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it("useMembers should fetch project members", async () => {
    const mockMembers = [{ id: "mem-1" }];
    (apiFetch as any).mockResolvedValueOnce(mockMembers);

    const { result } = renderHook(() => useMembers("proj-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockMembers);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/members");
  });

  it("useInviteMember should call POST and invalidate list", async () => {
    const newMember = { user: { email: "test@test.com" } };
    (apiFetch as any).mockResolvedValueOnce(newMember);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useInviteMember("proj-1"), { wrapper });
    result.current.mutate({ email: "test@test.com", role: "member" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/members", {
      method: "POST",
      body: JSON.stringify({ email: "test@test.com", role: "member" }),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["members", "list", "proj-1"] });
  });

  it("useUpdateMemberRole should call PATCH and invalidate list", async () => {
    (apiFetch as any).mockResolvedValueOnce({});
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useUpdateMemberRole("proj-1"), { wrapper });
    result.current.mutate({ userId: "user-1", body: { role: "member" } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/members/user-1", {
      method: "PATCH",
      body: JSON.stringify({ role: "member" }),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["members", "list", "proj-1"] });
  });

  it("useRemoveMember should call DELETE and invalidate list", async () => {
    (apiFetch as any).mockResolvedValueOnce({});
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useRemoveMember("proj-1"), { wrapper });
    result.current.mutate("user-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/members/user-1", {
      method: "DELETE",
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["members", "list", "proj-1"] });
  });

  it("useIsProjectOwner returns true for project owners", async () => {
    (apiFetch as any).mockResolvedValueOnce([
      { userId: "user-1", role: "owner", user: { email: "owner@test.com" } },
    ]);

    const { result } = renderHook(() => useIsProjectOwner("proj-1"), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isOwner).toBe(true);
  });

  it("useIsProjectOwner returns false for project members", async () => {
    const { useSession } = await import("next-auth/react");
    vi.mocked(useSession).mockReturnValue({
      data: { user: { id: "user-2", email: "member@test.com" } },
    } as any);
    (apiFetch as any).mockResolvedValueOnce([
      { userId: "user-2", role: "member", user: { email: "member@test.com" } },
    ]);

    const { result } = renderHook(() => useIsProjectOwner("proj-1"), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isOwner).toBe(false);

    vi.mocked(useSession).mockReturnValue({
      data: { user: { id: "user-1", email: "owner@test.com" } },
    } as any);
  });
});
