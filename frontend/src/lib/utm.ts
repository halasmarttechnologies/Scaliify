/**
 * Adds Scaliify's UTM parameters to an outbound partner link so the vendor
 * can attribute the visit. Existing query parameters are kept, and UTM values
 * already on the URL (e.g. a partner referral link) are never overwritten.
 */
export function withUtm(url: string, campaign: string, content?: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  const params: Record<string, string | undefined> = {
    utm_source: "scaliify",
    utm_medium: "referral",
    utm_campaign: campaign,
    utm_content: content,
  };
  for (const [key, value] of Object.entries(params)) {
    if (value && !parsed.searchParams.has(key)) parsed.searchParams.set(key, value);
  }
  return parsed.toString();
}
