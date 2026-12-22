export type { AssessmentAnswers, LeadContact, ToolRecommendation, ToolFinderResponse } from "./types";
export type { ToolData } from "./toolData";
export { STATUS_LABELS, SIZE_LABELS } from "./constants";
export { TOOL_CATALOG } from "./toolCatalog";
export { calculateRecommendations } from "./recommendationEngine";
export type { RecommendationEngineOutput } from "./recommendationEngine";

// Validation schemas — single source of truth for the backend API and the
// Next.js /api/proxy/* route handlers, so both reject the same payloads.
export {
  assessmentAnswersSchema,
  leadContactSchema,
  toolFinderAssessmentSubmissionSchema,
  directLeadBodySchema,
  newsletterSignupSchema,
} from "./leadSchemas";
