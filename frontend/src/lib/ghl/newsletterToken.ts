import { createHmac, timingSafeEqual } from "crypto";

/**
 * Signs newsletter confirmation links (double opt-in), so only the person who
 * received the email can confirm the subscription for their contact.
 */
function secret(): string | null {
  return process.env.NEWSLETTER_SIGNING_SECRET?.trim() || null;
}

export function canSignNewsletterLinks(): boolean {
  return secret() !== null;
}

export function signContactId(contactId: string): string {
  const key = secret();
  if (!key) throw new Error("NEWSLETTER_SIGNING_SECRET is not set");
  return createHmac("sha256", key).update(`newsletter:${contactId}`).digest("hex");
}

export function verifyContactSignature(contactId: string, signature: string): boolean {
  const key = secret();
  if (!key || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const expected = Buffer.from(signContactId(contactId), "hex");
  const given = Buffer.from(signature, "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}
