import { Request, Response, NextFunction } from "express";
import { CacheService } from "../services/cacheService.js";

/** Request-derived text for a log line: quoted, newlines escaped, length capped. */
const logSafe = (value: unknown): string => JSON.stringify(String(value)).slice(0, 200);

/**
 * Route Caching Middleware using Upstash Redis
 * Caches JSON responses for GET endpoints by request URL.
 */
/**
 * Builds a cache key from the route path plus only the query parameters the
 * route understands, each normalised.
 *
 * Keying on the raw URL let anyone mint unlimited distinct Redis entries for
 * the same response — `/tools?x=1`, `/tools?x=2`, … — because unknown params
 * are not stripped until the controller validates them, which happens after
 * this middleware has already stored a copy under the full URL.
 */
function buildCacheKey(req: Request, allowedParams: readonly string[]): string {
  const parts = allowedParams
    .map((name) => {
      const raw = req.query[name];
      const value = Array.isArray(raw) ? raw[0] : raw;
      return typeof value === "string" && value.length > 0
        ? `${name}=${value.toLowerCase().slice(0, 50)}`
        : null;
    })
    .filter((part): part is string => part !== null)
    .sort();

  const path = req.baseUrl + req.path;
  return `@scaliify/cache:${path}${parts.length ? `?${parts.join("&")}` : ""}`;
}

export function cacheResponse(
  ttlSeconds: number = 300,
  allowedParams: readonly string[] = []
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET") {
      return next();
    }

    const cacheKey = buildCacheKey(req, allowedParams);

    try {
      const cachedBody = await CacheService.get(cacheKey);
      if (cachedBody) {
        res.setHeader("X-Cache", "HIT");
        return res.json(cachedBody);
      }

      res.setHeader("X-Cache", "MISS");
      const originalJson = res.json.bind(res);

      res.json = (body: any) => {
        // Only cache successful status codes
        if (res.statusCode >= 200 && res.statusCode < 300) {
          CacheService.set(cacheKey, body, ttlSeconds).catch((err) => {
            console.warn("[Cache Middleware] Async set error for key %s:", logSafe(cacheKey), err);
          });
        }
        return originalJson(body);
      };

      next();
    } catch (err) {
      console.warn("[Cache Middleware] Error accessing cache for %s:", logSafe(cacheKey), err);
      next();
    }
  };
}
