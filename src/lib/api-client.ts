// ─────────────────────────────────────────────
//  API Client — typed fetch wrapper
//  • Client-side:  calls /api/* (Next.js proxy)
//  • Server-side:  calls BACKEND_URL directly
// ─────────────────────────────────────────────

const BACKEND_URL = process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";

// ── Typed error ───────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly data: unknown,
    message?: string
  ) {
    super(message ?? `API error ${status}`);
    this.name = "ApiError";
  }

  /** True when the server returned a structured { detail } error body */
  get detail(): string | null {
    if (typeof this.data === "object" && this.data !== null && "detail" in this.data) {
      return String((this.data as { detail: unknown }).detail);
    }
    return null;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isRateLimit() {
    return this.status === 429;
  }

  get isNotFound() {
    return this.status === 404;
  }
}

// ── Core fetch ────────────────────────────────

interface FetchOptions extends RequestInit {
  /** Auth token to inject as Bearer (server-side only). */
  token?: string;
  /** If true, returns null on 404 instead of throwing. */
  nullOn404?: boolean;
}

/**
 * apiFetch<T>
 *
 * Universal API fetch. Works in Server Components (direct to backend)
 * and Client Components (via /api proxy).
 *
 * @example
 *   const projects = await apiFetch<Project[]>("/projects");
 */
export async function apiFetch<T>(
  path: string,
  { token, nullOn404, ...init }: FetchOptions = {}
): Promise<T> {
  // Server-side: hit backend directly; Client-side: use the proxy
  const isServer = typeof window === "undefined";
  const base = isServer ? BACKEND_URL : "/api";
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
    // Next.js cache: revalidate every 30s for server fetches (configurable per-call)
    next: isServer ? { revalidate: 30 } : undefined,
  });

  if (nullOn404 && response.status === 404) {
    return null as T;
  }

  if (!response.ok) {
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      data = { detail: response.statusText };
    }
    
    // Automatically sign out if 401 Unauthorized and running on the client
    if (response.status === 401 && !isServer) {
      import("next-auth/react").then(({ signOut }) => {
        signOut({ callbackUrl: "/login" });
      });
    }
    
    throw new ApiError(response.status, data);
  }

  // 204 No Content — return undefined cast to T
  if (response.status === 204) {
    return undefined as T;
  }

  const json = await response.json();

  // If the backend uses the standard successResponse wrapper { success: true, data: ... }
  if (json && typeof json === "object" && "success" in json && "data" in json) {
    return json.data as T;
  }

  return json as T;
}
