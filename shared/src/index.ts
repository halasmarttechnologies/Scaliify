export type { AssessmentAnswers, LeadContact, ToolRecommendation, ToolFinderResponse } from "./types";
export type { ToolData } from "./toolData";
export { STATUS_LABELS, SIZE_LABELS } from "./constants";
export { TOOL_CATALOG } from "./toolCatalog";
export { calculateRecommendations } from "./recommendationEngine";
export type { RecommendationEngineOutput } from "./recommendationEngine";
export { SIZE_BANDS, sizeBandFor, getRanking, getDemoUrl, RANKING_ROWS, VENDOR_DEMO_URLS } from "./toolRankings";
export type { RankingRow, RankingCategory, RankingRegion, SizeBand } from "./toolRankings";

// Validation schemas — single source of truth for the backend API and the
// Next.js /api/proxy/* route handlers, so both reject the same payloads.
export {
  assessmentAnswersSchema,
  leadContactSchema,
  toolFinderAssessmentSubmissionSchema,
  directLeadBodySchema,
  newsletterSignupSchema,
} from "./leadSchemas";
