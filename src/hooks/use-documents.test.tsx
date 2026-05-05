import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useDocuments, useDocument } from "./use-documents";
import { apiFetch } from "@/lib/api-client";
import React from "react";

vi.mock("@/lib/api-client", () => ({ apiFetch: vi.fn() }));

describe("use-documents hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it("useDocuments should fetch paginated documents", async () => {
    const mockRes = { items: [{ id: "doc-1" }], total: 1 };
    (apiFetch as any).mockResolvedValueOnce(mockRes);

    const { result } = renderHook(() => useDocuments("proj-1", "repo-1", 10, 0), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockRes);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1/documents?limit=10&offset=0");
  });

  it("useDocument should fetch a single document", async () => {
    const mockDoc = { id: "doc-1", title: "Doc" };
    (apiFetch as any).mockResolvedValueOnce(mockDoc);

    const { result } = renderHook(() => useDocument("proj-1", "repo-1", "doc-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockDoc);
    expect(apiFetch).toHaveBeenCalledWith("/projects/proj-1/repos/repo-1/documents/doc-1");
  });
});
