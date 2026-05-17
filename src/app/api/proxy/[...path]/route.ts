// ─────────────────────────────────────────────
//  Next.js API proxy route
//  Route: /api/[...path]
//
//  Forwards all dashboard API requests to the
//  backend, injecting the Auth.js JWT token.
//  This keeps credentials out of the browser.
// ─────────────────────────────────────────────

import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";


async function handler(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join("/");

  // 1. Check authentication (skip for public backend auth routes)
  const isPublicRoute =
    pathStr.startsWith("auth/login") ||
    pathStr.startsWith("auth/signup") ||
    pathStr.startsWith("auth/register");
  const session = await auth();

  if (!isPublicRoute && !session?.accessToken) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const backendUrl = process.env.BACKEND_URL ?? "";
  if (!backendUrl) {
    console.warn("[api-proxy] BACKEND_URL is not set — requests will fail");
  }
  const search = req.nextUrl.search;
  const targetUrl = `${backendUrl}/${pathStr}${search}`;

  // 3. Forward request — strip Next.js internal headers
  const forwardHeaders = new Headers();
  if (session?.accessToken) {
    forwardHeaders.set("Authorization", `Bearer ${session.accessToken}`);
  }
  forwardHeaders.set("Content-Type", req.headers.get("Content-Type") ?? "application/json");
  forwardHeaders.set("Accept", "application/json");

  // 4. Read body for non-GET requests
  let body: BodyInit | null = null;
  if (req.method !== "GET" && req.method !== "HEAD") {
    body = await req.text();
  }

  try {
    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
      // Disable Next.js data cache for proxy — backend controls caching
      cache: "no-store",
    });

    // 5. Stream response back
    const resBody = backendRes.status === 204 ? null : await backendRes.text();

    return new NextResponse(resBody, {
      status: backendRes.status,
      headers: {
        "Content-Type": backendRes.headers.get("Content-Type") ?? "application/json",
        // Pass through rate-limit headers if present
        ...(backendRes.headers.get("Retry-After")
          ? { "Retry-After": backendRes.headers.get("Retry-After")! }
          : {}),
      },
    });
  } catch (error) {
    console.error("[api-proxy] Backend unreachable:", error);
    return NextResponse.json(
      { detail: "Backend service unavailable" },
      { status: 503 }
    );
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
