/**
 * Minimal GoHighLevel API v2 client (Private Integration token).
 *
 * Every call resolves to a result object instead of throwing, so a GHL outage
 * can never break a form: callers decide whether the lead was captured some
 * other way. Logs never contain personal data, only the endpoint and status.
 */
const BASE_URL = "https://services.leadconnectorhq.com";
/**
 * HighLevel API version header. "2021-07-28" is the version the contacts,
 * tags, notes, tasks, opportunities and location custom-field endpoints are
 * documented against; with "v4" the contact upsert rejects `locationId` (422).
 */
const API_VERSION = "2021-07-28";
const TIMEOUT_MS = 8000;

export interface GhlResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export interface GhlConfig {
  token: string;
  locationId: string;
}

/** The GHL connection, or null when it is not configured (the site then works without GHL). */
export function getGhlConfig(): GhlConfig | null {
  const token = process.env.GHL_PRIVATE_TOKEN?.trim();
  const locationId = process.env.GHL_LOCATION_ID?.trim();
  return token && locationId ? { token, locationId } : null;
}

export async function ghlRequest<T = unknown>(
  config: GhlConfig,
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown
): Promise<GhlResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${config.token}`,
        Version: API_VERSION,
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await response.json().catch(() => undefined)) as T | undefined;
    if (!response.ok) {
      // GHL errors come as { message } or { error: { code, message } }.
      const payload = data as { message?: string | string[]; error?: { message?: string } } | undefined;
      const message = payload?.message ?? payload?.error?.message;
      const error = Array.isArray(message) ? message.join("; ") : message || `HTTP ${response.status}`;
      console.error(`[GHL] ${method} ${path.split("?")[0]} failed: ${response.status}`);
      return { ok: false, status: response.status, data, error };
    }
    return { ok: true, status: response.status, data };
  } catch (err) {
    const reason = err instanceof Error ? err.name : "error";
    console.error(`[GHL] ${method} ${path.split("?")[0]} unreachable (${reason})`);
    return { ok: false, status: 0, error: reason };
  } finally {
    clearTimeout(timer);
  }
}
