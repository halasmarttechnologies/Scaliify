import { NextRequest, NextResponse } from "next/server";
import { newsletterSignupSchema } from "@scaliify/shared";
import { guardJsonRequest } from "@/lib/apiGuard";
import { sendLeadNotificationEmail } from "@/lib/email";
import { syncLeadToGhl } from "@/lib/ghl/sync";

/**
 * POST /api/proxy/newsletter — monthly HR insights signup.
 *
 * With GHL configured, the subscriber becomes a GHL contact tagged
 * `newsletter-pending` and receives a double opt-in email from GHL; the
 * confirmation link (/api/newsletter/confirm) tags them `newsletter-confirmed`.
 * The team inbox is told as well. The visitor is only told "subscribed" once
 * at least one of the two captured the signup.
 */
export async function POST(req: NextRequest) {
  const guarded = await guardJsonRequest(req, newsletterSignupSchema, { limiter: "email" });
  if (!guarded.ok) return guarded.response;

  const { firstName, email, privacyConsent, source, locale } = guarded.data;

  const [ghl, sent] = await Promise.all([
    syncLeadToGhl({
      form: "newsletter",
      lead: { firstName, email, privacyConsent, newsletterOptIn: true, locale },
      origin: req.nextUrl.origin,
    }),
    sendLeadNotificationEmail({
      firstName,
      email,
      companyName: "Newsletter subscriber",
      comments: "Monthly HR insights newsletter signup. The double opt-in confirmation email is sent from GHL; only confirmed contacts are tagged newsletter-confirmed.",
      source: source || "newsletter",
      privacyConsent,
      newsletterOptIn: true,
    }),
  ]);

  if (ghl.warnings.length) console.warn("[Newsletter] GHL follow-up steps incomplete:", ghl.warnings.join(" | "));

  if (ghl.status !== "synced" && !sent.success) {
    console.error("[Proxy] Newsletter signup could not be captured:", ghl.status, sent.error);
    return NextResponse.json(
      { success: false, error: "We could not complete your signup right now. Please try again in a moment." },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
