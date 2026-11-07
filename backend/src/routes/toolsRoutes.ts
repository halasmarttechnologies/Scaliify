import { Router } from "express";
import { ToolsController } from "../controllers/toolsController.js";
import { cacheResponse } from "../middleware/cache.middleware.js";

const router = Router();

// GET /api/v1/tools (Cached in Upstash Redis for 10 minutes)
// Only `category` and `region` vary the response, so only they vary the key.
router.get("/", cacheResponse(600, ["category", "region"]), ToolsController.getAllTools);

// GET /api/v1/tools/:slug (Cached in Upstash Redis for 10 minutes)
// The slug is part of the path, so no query parameters vary this response.
router.get("/:slug", cacheResponse(600), ToolsController.getToolBySlug);

export default router;
