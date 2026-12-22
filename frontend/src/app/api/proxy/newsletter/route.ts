import { NextRequest, NextResponse } from "next/server";
import { newsletterSignupSchema } from "@scaliify/shared";
import { guardJsonRequest } from "@/lib/apiGuard";
import { sendLeadNotificationEmail } from "@/lib/email";

/**
 * POST /api/proxy/newsletter — monthly HR insights signup.
 *
 * Rate-limited and validated like every other lead route. The signup is
 * emailed to the team inbox so it can be added to the newsletter list (with
 * a double opt-in confirmation, as required for German subscribers). The
 * visitor is only told "subscribed" once that email has actually gone out.
 */
export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, newsletterSignupSchema, { limiter: "email" });
  if (!guarded.ok) return guarded.response;

  const { firstName, email, privacyConsent, source } = guarded.data;

  const sent = await sendLeadNotificationEmail({
    firstName,
    email,
    companyName: "Newsletter subscriber",
    comments: "Monthly HR insights newsletter signup. Add to the newsletter list and send the double opt-in confirmation.",
    source: source || "newsletter",
    privacyConsent,
    newsletterOptIn: true,
  });

  if (!sent.success) {
    console.error("[Proxy] Newsletter signup could not be captured:", sent.error);
    return NextResponse.json(
      {
        success: false,
        error: "We could not complete your signup right now. Please try again in a moment.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
