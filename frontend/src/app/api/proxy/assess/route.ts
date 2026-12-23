import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { recommendTools, toolFinderAssessmentSubmissionSchema } from "@scaliify/shared";
import { guardJsonRequest } from "@/lib/apiGuard";
import { sendToolFinderNotificationEmail } from "@/lib/toolFinderEmail";
import { syncLeadToGhl } from "@/lib/ghl/sync";

/**
 * POST /api/proxy/assess — Tool Finder submission.
 *
 * Works out the recommendations (goal-based, ranked by the client's table),
 * then captures the lead twice, in parallel:
 *   - GoHighLevel: contact + answers + note + task + opportunity, and the
 *     results email to the lead (lib/ghl/sync.ts), when GHL is configured;
 *   - the team inbox (Resend), which is also Sarah's instant alert.
 *
 * The visitor only sees results once at least one of the two captured the
 * lead. If both fail they get an error and can retry, instead of results
 * that silently dropped the lead.
 */

const CAPTURE_FAILED =
  "We could not submit your assessment right now. Please try again in a moment or email info@scaliify.com.";

export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, toolFinderAssessmentSubmissionSchema, { limiter: "email" });
  if (!guarded.ok) return guarded.response;

  const { answers, lead } = guarded.data;
  const result = recommendTools(answers);

  const [ghl, email] = await Promise.all([
    syncLeadToGhl({ form: "tool_finder", lead, toolFinder: { answers, result }, origin: req.nextUrl.origin }),
    sendToolFinderNotificationEmail(lead, answers, result.topRecommendations),
  ]);

  if (ghl.warnings.length) console.warn("[Tool Finder] GHL follow-up steps incomplete:", ghl.warnings.join(" | "));

  if (ghl.status !== "synced" && !email.success) {
    console.error("[Tool Finder] Lead not captured:", ghl.status, email.error);
    return NextResponse.json({ success: false, error: CAPTURE_FAILED }, { status: 503 });
  }

  return NextResponse.json({
    success: true,
    data: {
      // `local_` = no server-side copy to look up later; the browser keeps
      // its own cached result for reloads.
      submissionId: `local_${randomUUID()}`,
      leadId: ghl.contactId ?? "",
      assessmentSummary: result.assessmentSummary,
      answers,
      topRecommendations: result.topRecommendations,
      secondaryRecommendations: result.secondaryRecommendations,
      createdAt: new Date().toISOString(),
    },
  });
}
