import type { AssessmentAnswers, ToolRecommendation } from "./types";
import type { ToolData } from "./toolData";
import { TOOL_CATALOG } from "./toolCatalog";
import { generateRationale, scoreTools, summarise, SCORE_FLOOR, type RecommendationEngineOutput } from "./recommendationEngine";
import { getRanking, sizeBandFor, type RankingCategory, type RankingRegion, type SizeBand } from "./toolRankings";
import { goalCategory, pruneAnswers } from "./toolFinderFlow";

const TOP_COUNT = 3;
const SECONDARY_COUNT = 4;
/** Gap kept between neighbouring scores so the shown order and the percentages agree. */
const RANK_STEP = 2;

/** Region whose ranking is used when several are selected (MENA is handled separately). */
const REGION_PRIORITY: RankingRegion[] = ["region_dach", "region_uk_europe", "region_global"];

/** The region whose ranking applies: the first of DACH, UK & Europe, Global; MENA only when it is the sole region. */
export function primaryRegion(regions: string[]): RankingRegion {
  const picked = REGION_PRIORITY.find((r) => regions.includes(r));
  if (picked) return picked;
  if (regions.includes("region_north_america")) return "region_global";
  if (regions.includes("region_mena")) return "region_mena";
  return "region_global";
}

/** The client's ranking for a combination, falling back to the Global row when that row is empty. */
function rankedIds(category: RankingCategory, region: RankingRegion, band: SizeBand): string[] {
  const own = getRanking(category, region, band);
  return own.length || region === "region_global" ? own : getRanking(category, "region_global", band);
}

/**
 * Tool Finder results.
 *
 * 1. The goal decides the category (HRIS, recruiting or performance), so an
 *    ATS seeker only ever sees ATS tools.
 * 2. Region and size band pick the row in the client's ranking table; its
 *    order is the order shown. An empty row falls back to Global, and any
 *    remaining places go to the best-fitting tools of the same category.
 * 3. The feature-fit score explains each pick. It is capped so it never
 *    contradicts the client's order (rank 1 always shows the highest score).
 * 4. "Also consider": Bayzat for a MENA entity when MENA is one of several
 *    regions (HRIS), EOR tools when payroll is global/EOR (HRIS), then the
 *    other tools of the category.
 */
export function recommendTools(input: AssessmentAnswers, toolList: ToolData[] = TOOL_CATALOG): RecommendationEngineOutput {
  const answers = pruneAnswers(input);
  const category = goalCategory(answers.currentStatus);
  const band = sizeBandFor(answers.companySize);
  const region = primaryRegion(answers.regions);

  const scored = scoreTools(answers, toolList);
  const byId = new Map(scored.map((rec) => [rec.toolId, rec]));
  const inCategory = scored.filter((rec) => rec.category === category);

  const picked = new Set<string>();
  const top: ToolRecommendation[] = [];
  const take = (id: string, into: ToolRecommendation[], badge?: string) => {
    const rec = byId.get(id);
    if (!rec || picked.has(id)) return;
    picked.add(id);
    into.push(badge ? { ...rec, badge } : { ...rec });
  };

  for (const id of rankedIds(category, region, band)) take(id, top);
  for (const rec of inCategory) if (top.length < TOP_COUNT) take(rec.toolId, top);
  top.splice(TOP_COUNT);

  // Keep the percentages in the client's order: each pick at least RANK_STEP below the one above.
  let ceiling = Infinity;
  for (const rec of top) {
    rec.matchPercentage = Math.max(SCORE_FLOOR, Math.min(rec.matchPercentage, ceiling));
    rec.whyRecommended = generateRationale(toolList.find((t) => t.id === rec.toolId)!, answers, rec.matchPercentage);
    ceiling = rec.matchPercentage - RANK_STEP;
  }

  const secondary: ToolRecommendation[] = [];
  if (category === "hris") {
    if (answers.regions.includes("region_mena") && region !== "region_mena") {
      for (const id of getRanking("hris", "region_mena", band)) take(id, secondary, "For your MENA entity");
    }
    if (answers.payrollModel === "payroll_global_eor") {
      for (const id of rankedIds("payroll_eor", region, band)) take(id, secondary, "Global payroll / EOR add-on");
    }
  }
  for (const rec of inCategory) take(rec.toolId, secondary);

  return {
    assessmentSummary: summarise(answers),
    topRecommendations: top,
    secondaryRecommendations: secondary.slice(0, SECONDARY_COUNT),
  };
}
