import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { recommendTools, toolFinderAssessmentSubmissionSchema } from "@scaliify/shared";
import { guardJsonRequest } from "@/lib/apiGuard";
import { sendToolFinderNotificationEmail } from "@/lib/toolFinderEmail";

/**
 * POST /api/proxy/assess — Tool Finder submission.
 *
 * 1. If an Express backend is configured (BACKEND_URL), forward to it.
 * 2. Otherwise (or if it is down) work out the recommendations here and
 *    email the full submission — contact, answers, results — to the team.
 *
 * The visitor only sees results once the lead has actually been captured by
 * one of the two. If neither works they get an error and can retry, instead
 * of results that silently dropped the lead.
 */

const BACKEND_URL =
  process.env.BACKEND_URL ??
  (process.env.NODE_ENV !== "production" ? "http://localhost:5000" : null);

const CAPTURE_FAILED =
  "We could not submit your assessment right now. Please try again in a moment or email info@scaliify.com.";

export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, toolFinderAssessmentSubmissionSchema, { limiter: "email" });
  if (!guarded.ok) return guarded.response;

  const { answers, lead } = guarded.data;

  if (BACKEND_URL) {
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
      // Success and validation errors are final; only 5xx falls through.
      if (data && upstream.status < 500) {
        return NextResponse.json(data, { status: upstream.status });
      }
      console.warn(`[Proxy] Backend returned HTTP ${upstream.status}; using serverless capture.`);
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.name : "error";
      console.warn(`[Proxy] Backend unreachable (${reason}); using serverless capture.`);
    }
  }

  // Goal-based, ranked by the client's table (shared/src/rankedRecommendations.ts).
  const result = recommendTools(answers);
  const sent = await sendToolFinderNotificationEmail(lead, answers, result.topRecommendations);

  if (!sent.success) {
    console.error("[Proxy] Tool Finder lead could not be captured:", sent.error);
    return NextResponse.json({ success: false, error: CAPTURE_FAILED }, { status: 503 });
  }

  return NextResponse.json({
    success: true,
    data: {
      // `local_` = no server-side copy to look up later; the browser keeps
      // its own cached result for reloads.
      submissionId: `local_${randomUUID()}`,
      leadId: "",
      assessmentSummary: result.assessmentSummary,
      answers,
      topRecommendations: result.topRecommendations,
      secondaryRecommendations: result.secondaryRecommendations,
      createdAt: new Date().toISOString(),
    },
  });
}
