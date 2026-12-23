import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ratelimit";
import { getClientIp } from "@/lib/apiGuard";
import { verifyContactSignature } from "@/lib/ghl/newsletterToken";
import { confirmNewsletter } from "@/lib/ghl/sync";

/**
 * GET /api/newsletter/confirm?c=<contactId>&l=<locale>&s=<signature>
 *
 * The link in the double opt-in email. A valid signature tags the GHL contact
 * `newsletter-confirmed` (and removes `newsletter-pending`); every outcome
 * lands on the localized confirmation page.
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const locale = params.get("l") === "de" ? "de" : "en";
  const page = new URL(`/${locale}/newsletter/confirmed`, req.nextUrl.origin);

  const { success } = await checkRateLimit(getClientIp(req));
  const contactId = params.get("c") ?? "";
  const signature = params.get("s") ?? "";

  if (!success || !/^[A-Za-z0-9_-]{6,64}$/.test(contactId) || !verifyContactSignature(contactId, signature)) {
    page.searchParams.set("status", "invalid");
    return NextResponse.redirect(page, 303);
  }

  const confirmed = await confirmNewsletter(contactId);
  if (!confirmed) page.searchParams.set("status", "error");
  return NextResponse.redirect(page, 303);
}
