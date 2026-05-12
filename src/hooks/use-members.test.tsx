import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMembers, useInviteMember, useUpdateMemberRole, useRemoveMember } from "./use-members";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));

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
    result.current.mutate({ userId: "user-1", body: { role: "admin" } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/members/user-1", {
      method: "PATCH",
      body: JSON.stringify({ role: "admin" }),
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
});
