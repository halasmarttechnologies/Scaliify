import { Ratelimit } from "@upstash/ratelimit";
import { redis, isUpstashConfigured } from "./redis";

/**
 * Next.js Edge & API Route Sliding Window Ratelimiter
 */
export const nextRatelimit = isUpstashConfigured && redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, "10 s"),
      analytics: true,
      prefix: "@scaliify/next-ratelimit",
    })
  : null;

/**
 * Stricter limit for routes that send an email per request (leads, Tool
 * Finder, newsletter), so one client cannot flood the inbox or burn the
 * Resend quota. Generous for real visitors: 5 submissions per 10 minutes.
 */
export const emailRatelimit = isUpstashConfigured && redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "10 m"),
      analytics: true,
      prefix: "@scaliify/email-ratelimit",
    })
  : null;

if (!nextRatelimit && process.env.NODE_ENV === "production") {
  console.error(
    "[RateLimit] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set — " +
      "the /api/proxy/* route handlers are running WITHOUT rate limiting."
  );
}

/**
 * Checks a client against a limiter. "email" is the strict limiter for
 * routes that send mail; "default" covers everything else.
 */
export async function checkRateLimit(identifier: string = "anonymous", kind: "default" | "email" = "default") {
  const limiter = kind === "email" ? emailRatelimit : nextRatelimit;
  if (!limiter) {
    return { success: true, limit: 100, remaining: 100, reset: 0 };
  }

  try {
    return await limiter.limit(identifier);
  } catch (err) {
    // Upstash unreachable — fail open rather than taking the forms down,
    // but make the gap visible instead of silently losing protection.
    console.error("[RateLimit] Upstash check failed; allowing request:", err);
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}
