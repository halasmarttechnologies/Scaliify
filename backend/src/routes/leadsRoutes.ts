import { Router } from "express";
import { LeadsController } from "../controllers/leadsController.js";
import { enforceJsonContentType } from "../middleware/security.middleware.js";
import { upstashSensitiveActionLimiterMiddleware } from "../middleware/upstashRateLimit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { directLeadBodySchema } from "../schemas/toolFinder.schema.js";

const router = Router();

/**
 * POST /api/v1/leads
 * Chain: rate limit → content-type → validate → controller (body is already
 * sanitised by the global sanitizeRequestBody in server.ts)
 */
router.post(
  "/",
  upstashSensitiveActionLimiterMiddleware,
  enforceJsonContentType,
  validate(directLeadBodySchema),
  LeadsController.createLead
);

export default router;
