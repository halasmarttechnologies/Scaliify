/**
 * Adds scaliify's UTM parameters to a plain outbound vendor link so the vendor
 * can see the visit came from scaliify.
 *
 * A link that already carries its own query parameters is a tracking link the
 * partner supplied (referral ID, partner UTM tags). It is returned exactly as
 * given: scaliify is credited through the partner's own parameters, and adding
 * ours could break their attribution.
 */
export function withUtm(url: string, campaign: string, content?: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.search) return url;

  const params: Record<string, string | undefined> = {
    utm_source: "scaliify",
    utm_medium: "referral",
    utm_campaign: campaign,
    utm_content: content,
  };
  for (const [key, value] of Object.entries(params)) {
    if (value) parsed.searchParams.set(key, value);
  }
  return parsed.toString();
}
