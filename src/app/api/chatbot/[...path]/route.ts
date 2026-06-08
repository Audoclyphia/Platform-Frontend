// ─────────────────────────────────────────────
//  Chatbot API proxy route
//  Route: /api/chatbot/[...path]
//
//  Forwards chatbot requests to CHATBOT_URL,
//  injecting the Auth.js JWT token.
//  Handles NDJSON streaming for /chat/stream.
// ─────────────────────────────────────────────

import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

async function handler(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = (path ?? []).join("/");

  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const chatbotUrl = process.env.CHATBOT_URL ?? "";
  if (!chatbotUrl) {
    console.warn("[chatbot-proxy] CHATBOT_URL is not set — requests will fail");
  }

  const search = req.nextUrl.search;
  const targetUrl = `${chatbotUrl}/${pathStr}${search}`;

  const forwardHeaders = new Headers();
  forwardHeaders.set("Authorization", `Bearer ${session.accessToken}`);
  forwardHeaders.set(
    "Content-Type",
    req.headers.get("Content-Type") ?? "application/json"
  );
  forwardHeaders.set("Accept", req.headers.get("Accept") ?? "application/json");

  let body: BodyInit | null = null;
  if (req.method !== "GET" && req.method !== "HEAD") {
    body = await req.text();
  }

  try {
    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
      cache: "no-store",
    });

    // For streaming NDJSON responses (chat/stream) — pipe the body directly
    const contentType = backendRes.headers.get("Content-Type") ?? "";
    if (contentType.includes("x-ndjson") || contentType.includes("stream")) {
      return new NextResponse(backendRes.body, {
        status: backendRes.status,
        headers: {
          "Content-Type": contentType,
          "Transfer-Encoding": "chunked",
          "Cache-Control": "no-cache",
          "X-Accel-Buffering": "no",
        },
      });
    }

    const resBody =
      backendRes.status === 204 ? null : await backendRes.text();

    return new NextResponse(resBody, {
      status: backendRes.status,
      headers: {
        "Content-Type": contentType || "application/json",
      },
    });
  } catch (error) {
    console.error("[chatbot-proxy] Chatbot service unreachable:", error);
    return NextResponse.json(
      { detail: "Chatbot service unavailable" },
      { status: 503 }
    );
  }
}

export const GET = handler;
export const POST = handler;
export const DELETE = handler;
