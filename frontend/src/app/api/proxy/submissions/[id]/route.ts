import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ratelimit";
import { getClientIp } from "@/lib/apiGuard";

const BACKEND_URL =
  process.env.BACKEND_URL ??
  (process.env.NODE_ENV !== "production" ? "http://localhost:5000" : null);

/** Canonical RFC 4122 UUID — stricter than a bare 36-char hex/dash check. */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/proxy/submissions/[id]
 * Server-side proxy — keeps the backend URL out of client JS bundles.
 *
 * Rate-limited so the UUID space cannot be probed at speed.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { success, reset } = await checkRateLimit(getClientIp(req));
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again in a moment." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const { id } = await params;

  if (!BACKEND_URL) {
    return NextResponse.json({ success: false, error: "Service unavailable." }, { status: 503 });
  }

  if (!UUID_RE.test(id)) {
    return NextResponse.json({ success: false, error: "Invalid submission ID." }, { status: 400 });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/tool-finder/submissions/${encodeURIComponent(id)}`,
      { method: "GET", headers: { Accept: "application/json" }, signal: controller.signal }
    );
    clearTimeout(timeoutId);

    const data = await upstream.json().catch(() => null);
    return NextResponse.json(data ?? { success: false, error: "Upstream error." }, {
      status: upstream.status,
    });
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.name : "error";
    console.error(`[Proxy] Submission fetch error (${reason}).`);
    return NextResponse.json({ success: false, error: "Upstream error." }, { status: 502 });
  }
}
