import type { AssessmentAnswers } from "./types";
import { RANKING_ROWS, VENDOR_DEMO_URLS } from "./generated/toolRankings";

/**
 * The client's own ranking of tools, by category, region and company size.
 *
 * Source of truth: docs/tool-finder-rankings.xlsx, converted by
 * `npm run rankings:import` into ./generated/toolRankings.ts. Feature
 * matches only explain why a tool fits; this table decides the order.
 */
export type RankingCategory = "hris" | "recruiting" | "performance" | "payroll_eor";
export type RankingRegion = "region_dach" | "region_uk_europe" | "region_mena" | "region_global";
export type SizeBand = "1-100" | "101-999" | "1000+";

export interface RankingRow {
  category: RankingCategory;
  region: RankingRegion;
  sizeBand: SizeBand;
  /** Tool ids, rank 1 first (at most 3). */
  tools: string[];
}

/** Company size bands agreed with the client. */
export const SIZE_BANDS: { id: SizeBand; label: string; min: number; max: number | null }[] = [
  { id: "1-100", label: "1–100 employees", min: 1, max: 100 },
  { id: "101-999", label: "101–999 employees", min: 101, max: 999 },
  { id: "1000+", label: "1,000+ employees", min: 1000, max: null },
];

/** Size band for a size answer. The wizard asks the three bands; the four
 *  earlier values (1–25, 26–100, 101–500, 500+) are mapped for saved results. */
export function sizeBandFor(companySize: AssessmentAnswers["companySize"]): SizeBand {
  switch (companySize) {
    case "size_1_100":
    case "size_startup":
    case "size_sme":
      return "1-100";
    case "size_101_999":
    case "size_midmarket":
      return "101-999";
    case "size_1000_plus":
    case "size_enterprise":
      return "1000+";
  }
}

/** Ranked tool ids for one category, region and size band (empty when none are ranked). */
export function getRanking(category: RankingCategory, region: RankingRegion, sizeBand: SizeBand): string[] {
  return RANKING_ROWS.find((r) => r.category === category && r.region === region && r.sizeBand === sizeBand)?.tools ?? [];
}

/** The client's demo or referral link for a tool, if one is set. */
export function getDemoUrl(toolId: string): string | undefined {
  return VENDOR_DEMO_URLS[toolId];
}

export { RANKING_ROWS, VENDOR_DEMO_URLS };
