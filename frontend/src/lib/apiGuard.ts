import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "./ratelimit";

/**
 * Structural stand-in for a Zod schema.
 *
 * The workspace currently resolves zod 3 inside @scaliify/shared and zod 4 at
 * the repo root, so importing zod's own types here would bind this file to
 * whichever copy wins resolution. Matching on shape keeps it version-agnostic.
 */
export interface Validator<T> {
  safeParse(
    data: unknown
  ):
    | { success: true; data: T }
    | { success: false; error: { issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }> } };
}

/** Reject bodies larger than this before parsing them. */
export const MAX_BODY_BYTES = 32 * 1024;

/**
 * Resolves the client IP for rate-limit bucketing.
 *
 * Only the *rightmost* entry of x-forwarded-for is trustworthy on a single-hop
 * proxy such as Vercel — the leftmost values can be forged by the caller, which
 * would let an attacker pick a fresh bucket for every request. Vercel's own
 * x-real-ip is preferred when present because the platform sets it itself.
 */
export function getClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((h) => h.trim()).filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }

  return "unknown";
}

export type GuardFailure = { ok: false; response: NextResponse };
export type GuardSuccess<T> = { ok: true; data: T; ip: string };

/**
 * Rate-limits, size-caps and schema-validates an incoming JSON request.
 *
 * Returns either the parsed, trusted payload or a ready-to-send error response,
 * so route handlers never touch unvalidated input.
 */
export async function guardJsonRequest<T>(
  req: NextRequest,
  schema: Validator<T>,
  options: { limiter?: "default" | "email" } = {}
): Promise<GuardSuccess<T> | GuardFailure> {
  const ip = getClientIp(req);

  const { success, reset } = await checkRateLimit(ip, options.limiter);
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Too many requests. Please try again in a moment." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      ),
    };
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Content-Type: application/json is required." },
        { status: 415 }
      ),
    };
  }

  const declaredLength = Number(req.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Payload too large." },
        { status: 413 }
      ),
    };
  }

  // content-length can be absent or wrong, so measure the body we actually read.
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: "Unreadable request body." }, { status: 400 }),
    };
  }

  if (raw.length > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: "Payload too large." }, { status: 413 }),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: "Invalid JSON request body." }, { status: 400 }),
    };
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const fields: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
      (fields[key] ??= []).push(issue.message);
    }
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Validation failed. Please check your input.", fields },
        { status: 422 }
      ),
    };
  }

  return { ok: true, data: result.data, ip };
}
