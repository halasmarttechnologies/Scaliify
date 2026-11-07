/**
 * Tool Finder & Lead validation schemas.
 *
 * The definitions live in @scaliify/shared so that the Express API and the
 * Next.js /api/proxy/* route handlers validate against exactly the same rules.
 * This module stays as the backend's import path so existing call sites and
 * tests keep working.
 */
import type { z } from "zod";
import {
  assessmentAnswersSchema,
  leadContactSchema,
  toolFinderAssessmentSubmissionSchema,
  directLeadBodySchema,
} from "@scaliify/shared";

export {
  assessmentAnswersSchema,
  leadContactSchema,
  toolFinderAssessmentSubmissionSchema,
  directLeadBodySchema,
};

export type AssessmentAnswers = z.infer<typeof assessmentAnswersSchema>;
export type LeadContact = z.infer<typeof leadContactSchema>;
export type ToolFinderAssessmentSubmission = z.infer<typeof toolFinderAssessmentSubmissionSchema>;
