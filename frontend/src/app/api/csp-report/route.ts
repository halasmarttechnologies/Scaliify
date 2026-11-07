import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ratelimit";
import { getClientIp, MAX_BODY_BYTES } from "@/lib/apiGuard";

/**
 * POST /api/csp-report
 *
 * Collects Content-Security-Policy violation reports so that a blocked script
 * is visible instead of silent. Browsers send these as `application/csp-report`
 * (report-uri) or `application/reports+json` (Reporting API), never as a normal
 * JSON request, so this does not use guardJsonRequest.
 *
 * Reports are attacker-supplied: anyone can POST anything here. The body is
 * only ever logged — never stored, echoed back, or acted on — and the response
 * is always 204 so the endpoint reveals nothing.
 */
export async function POST(req: NextRequest) {
  const { success } = await checkRateLimit(`csp:${getClientIp(req)}`);
  if (!success) {
    return new NextResponse(null, { status: 429 });
  }

  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return new NextResponse(null, { status: 413 });
    }

    const parsed: unknown = JSON.parse(raw);

    // report-uri sends { "csp-report": {...} }; the Reporting API sends an array.
    const reports = Array.isArray(parsed)
      ? parsed.map((r) => (r as { body?: unknown })?.body ?? r)
      : [(parsed as { "csp-report"?: unknown })?.["csp-report"] ?? parsed];

    for (const report of reports) {
      const r = (report ?? {}) as Record<string, unknown>;
      // Log only the fields needed to identify the breakage, not the whole body.
      console.warn("[CSP] violation", {
        directive: r["effective-directive"] ?? r.effectiveDirective ?? r["violated-directive"],
        blocked: r["blocked-uri"] ?? r.blockedURL,
        document: r["document-uri"] ?? r.documentURL,
        disposition: r.disposition,
      });
    }
  } catch {
    // A malformed report is not worth a response code that tells the sender so.
  }

  return new NextResponse(null, { status: 204 });
}
