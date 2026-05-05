import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMe, useUpdateProfile } from "./use-auth";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));

describe("use-auth hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it("useMe should fetch auth profile", async () => {
    const mockUser = { id: "1", name: "User" };
    (apiFetch as any).mockResolvedValueOnce(mockUser);

    const { result } = renderHook(() => useMe(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockUser);
    expect(apiFetch).toHaveBeenCalledWith("/auth/me");
  });

  it("useUpdateProfile should call PATCH /auth/me and update cache", async () => {
    const updatedUser = { id: "1", name: "New Name" };
    (apiFetch as any).mockResolvedValueOnce(updatedUser);
    const setQueryDataSpy = vi.spyOn(queryClient, "setQueryData");

    const { result } = renderHook(() => useUpdateProfile(), { wrapper });
    result.current.mutate({ displayName: "New Name" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(apiFetch).toHaveBeenCalledWith("/auth/me", {
      method: "PATCH",
      body: JSON.stringify({ displayName: "New Name" }),
    });
    expect(setQueryDataSpy).toHaveBeenCalledWith(["auth", "me"], updatedUser);
  });
});
