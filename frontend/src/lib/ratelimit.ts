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

if (!nextRatelimit && process.env.NODE_ENV === "production") {
  console.error(
    "[RateLimit] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set — " +
      "the /api/proxy/* route handlers are running WITHOUT rate limiting."
  );
}

/**
 * Helper to check rate limit in Next.js Route Handlers / Server Actions
 */
export async function checkRateLimit(identifier: string = "anonymous") {
  if (!nextRatelimit) {
    return { success: true, limit: 100, remaining: 100, reset: 0 };
  }

  try {
    return await nextRatelimit.limit(identifier);
  } catch (err) {
    // Upstash unreachable — fail open rather than taking the forms down,
    // but make the gap visible instead of silently losing protection.
    console.error("[RateLimit] Upstash check failed; allowing request:", err);
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}
