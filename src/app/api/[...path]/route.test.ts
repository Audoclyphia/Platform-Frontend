import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "./route";

// Mock the auth module
vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

import { auth } from "@/lib/auth";

describe("API Proxy Route", () => {
  const originalFetch = global.fetch;
  const originalEnv = process.env.BACKEND_URL;

  beforeEach(() => {
    global.fetch = vi.fn();
    process.env.BACKEND_URL = "http://mock-backend.com";
    vi.clearAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.BACKEND_URL = originalEnv;
  });

  const createMockRequest = (method: string, pathUrl: string, body?: string) => {
    const req = new NextRequest(pathUrl, {
      method,
      body: body ? body : undefined,
    });
    // For NextRequest, text() might not work cleanly in jsdom unless polyfilled,
    // so we mock it manually.
    req.text = vi.fn().mockResolvedValue(body || "");
    return req;
  };

  it("should return 401 if user is not authenticated", async () => {
    (auth as any).mockResolvedValueOnce(null);

    const req = createMockRequest("GET", "http://localhost:3000/api/projects");
    const response = await GET(req, { params: Promise.resolve({ path: ["projects"] }) });

    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.detail).toBe("Unauthorized");
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("should forward GET request with Authorization header", async () => {
    (auth as any).mockResolvedValueOnce({ accessToken: "test-token" });

    (global.fetch as any).mockResolvedValueOnce({
      status: 200,
      headers: new Headers({ "Content-Type": "application/json" }),
      text: async () => JSON.stringify({ success: true }),
    });

    const req = createMockRequest("GET", "http://localhost:3000/api/projects?limit=10");
    const response = await GET(req, { params: Promise.resolve({ path: ["projects"] }) });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-backend.com/projects?limit=10",
      expect.objectContaining({
        method: "GET",
        headers: expect.any(Headers),
        cache: "no-store",
      })
    );

    const fetchCallHeaders = (global.fetch as any).mock.calls[0][1].headers as Headers;
    expect(fetchCallHeaders.get("Authorization")).toBe("Bearer test-token");

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
  });

  it("should forward POST request with body", async () => {
    (auth as any).mockResolvedValueOnce({ accessToken: "test-token" });

    (global.fetch as any).mockResolvedValueOnce({
      status: 201,
      headers: new Headers({ "Content-Type": "application/json" }),
      text: async () => JSON.stringify({ id: 1 }),
    });

    const req = createMockRequest("POST", "http://localhost:3000/api/projects", '{"name":"New"}');
    const response = await POST(req, { params: Promise.resolve({ path: ["projects"] }) });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-backend.com/projects",
      expect.objectContaining({
        method: "POST",
        body: '{"name":"New"}',
      })
    );

    expect(response.status).toBe(201);
  });

  it("should handle backend 204 No Content correctly", async () => {
    (auth as any).mockResolvedValueOnce({ accessToken: "test-token" });

    (global.fetch as any).mockResolvedValueOnce({
      status: 204,
      headers: new Headers(),
      text: async () => "",
    });

    const req = createMockRequest("DELETE", "http://localhost:3000/api/projects/1");
    // Since POST exports handler, we can use GET/POST/etc interchangeably for tests
    const response = await POST(req, { params: Promise.resolve({ path: ["projects", "1"] }) });

    expect(response.status).toBe(204);
    // 204 shouldn't have a body
    const body = await response.text();
    expect(body).toBe("");
  });

  it("should return 503 if backend is unreachable", async () => {
    (auth as any).mockResolvedValueOnce({ accessToken: "test-token" });

    (global.fetch as any).mockRejectedValueOnce(new Error("Connection refused"));

    const req = createMockRequest("GET", "http://localhost:3000/api/projects");
    const response = await GET(req, { params: Promise.resolve({ path: ["projects"] }) });

    expect(response.status).toBe(503);
    const data = await response.json();
    expect(data.detail).toBe("Backend service unavailable");
  });
});
