import { NextRequest, NextResponse } from "next/server";
import { directLeadBodySchema } from "@scaliify/shared";
import { sendLeadNotificationEmail } from "@/lib/email";
import { guardJsonRequest } from "@/lib/apiGuard";
import { leadFormFromSource, syncLeadToGhl } from "@/lib/ghl/sync";

const BACKEND_URL =
  process.env.BACKEND_URL ??
  (process.env.NODE_ENV !== "production" ? "http://localhost:5000" : null);

/**
 * POST /api/proxy/leads
 * Server-side proxy for lead form submissions (contact, lets-talk pages).
 * Keeps the real backend URL server-side only — never in client JS bundles.
 *
 * Every request is rate-limited, size-capped and schema-validated before it
 * reaches the upstream API or the email fallback. The handler never reports
 * success unless the lead actually reached the backend or the notification
 * inbox, so a visitor is never told "received" while the lead is dropped.
 */
export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, directLeadBodySchema, { limiter: "email" });
  if (!guarded.ok) return guarded.response;

  const lead = guarded.data;

  // GoHighLevel runs alongside the existing capture paths below; the lead
  // counts as captured when any of them succeeds.
  const ghlSync = syncLeadToGhl({ form: leadFormFromSource(lead.source), lead, origin: req.nextUrl.origin });
  const ghlCaptured = async () => {
    const ghl = await ghlSync;
    if (ghl.warnings.length) console.warn("[Leads] GHL follow-up steps incomplete:", ghl.warnings.join(" | "));
    return ghl.status === "synced";
  };

  if (BACKEND_URL) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const upstream = await fetch(`${BACKEND_URL}/api/v1/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await upstream.json().catch(() => null);

      if (upstream.ok) {
        await ghlSync;
        return NextResponse.json(
          data || { success: true, message: "Lead received successfully" },
          { status: upstream.status }
        );
      }

      // Pass 4xx straight back so the client gets actionable field-level feedback.
      if (upstream.status >= 400 && upstream.status < 500) {
        return NextResponse.json(
          data || { success: false, error: "Validation failed." },
          { status: upstream.status }
        );
      }

      console.warn(`[Proxy] Backend returned HTTP ${upstream.status}; trying email fallback.`);
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.name : "error";
      console.warn(`[Proxy] Upstream backend unreachable (${reason}); trying email fallback.`);
    }
  }

  // Fallback for serverless deployments with no external backend. This is only
  // a success if the notification actually goes out — otherwise the lead is
  // lost and the visitor must be told, not shown a false confirmation.
  const inGhl = await ghlCaptured();

  if (process.env.RESEND_API_KEY) {
    try {
      const sent = await sendLeadNotificationEmail(lead);
      if (sent.success || inGhl) {
        return NextResponse.json(
          { success: true, message: "Lead received successfully" },
          { status: 201 }
        );
      }
      console.error("[Proxy] Resend notification failed:", sent.error);
    } catch (emailErr) {
      console.error("[Proxy] Resend notification threw:", emailErr);
    }
  } else if (!inGhl) {
    console.error("[Proxy] No BACKEND_URL reachable and RESEND_API_KEY is unset — lead cannot be captured.");
  }

  if (inGhl) {
    return NextResponse.json({ success: true, message: "Lead received successfully" }, { status: 201 });
  }

  return NextResponse.json(
    {
      success: false,
      error:
        "We could not submit your request right now. Please try again shortly or email info@scaliify.com.",
    },
    { status: 503 }
  );
}
