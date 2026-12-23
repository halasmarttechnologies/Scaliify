import { AssessmentAnswers } from "../schemas/toolFinder.schema.js";
import { calculateRecommendations, recommendTools, TOOL_CATALOG } from "@scaliify/shared";
import type { RecommendationEngineOutput, ToolData } from "@scaliify/shared";

export type { RecommendationEngineOutput };

export type ToolRecommendationResult = RecommendationEngineOutput["topRecommendations"][number];

export class RecommendationEngine {
  /** Tool Finder results: goal-based and ordered by the client's ranking table. */
  public static recommend(answers: AssessmentAnswers, toolList: ToolData[] = TOOL_CATALOG): RecommendationEngineOutput {
    return recommendTools(answers, toolList);
  }

  /** Pure feature scoring across all categories (kept for comparison and tests). */
  public static calculate(answers: AssessmentAnswers, toolList: ToolData[] = TOOL_CATALOG): RecommendationEngineOutput {
    return calculateRecommendations(answers, toolList);
  }
}
