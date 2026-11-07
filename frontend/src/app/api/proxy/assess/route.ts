import { NextRequest, NextResponse } from "next/server";
import { toolFinderAssessmentSubmissionSchema } from "@scaliify/shared";
import { guardJsonRequest } from "@/lib/apiGuard";

/**
 * Server-side API proxy for the tool-finder assessment.
 *
 * Why this exists:
 * By routing through this proxy, the real backend URL (BACKEND_URL)
 * stays server-side only — it is never bundled into client JS or
 * visible in browser DevTools. Only this Next.js server knows where
 * the backend lives.
 *
 * Requests are rate-limited, size-capped and validated against the same
 * schema the Express API enforces, so junk never reaches the upstream.
 */

const BACKEND_URL =
  process.env.BACKEND_URL ??
  (process.env.NODE_ENV !== "production" ? "http://localhost:5000" : null);

export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, toolFinderAssessmentSubmissionSchema);
  if (!guarded.ok) return guarded.response;

  if (!BACKEND_URL) {
    console.error("[Proxy] BACKEND_URL is not configured.");
    return NextResponse.json({ success: false, error: "Service unavailable." }, { status: 503 });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(`${BACKEND_URL}/api/v1/tool-finder/assess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(guarded.data),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await upstream.json().catch(() => null);
    return NextResponse.json(data ?? { success: false, error: "Upstream error." }, {
      status: upstream.status,
    });
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.name : "error";
    console.error(`[Proxy] Tool finder assess error (${reason}).`);
    return NextResponse.json({ success: false, error: "Upstream error." }, { status: 502 });
  }
}
