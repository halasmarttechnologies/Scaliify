import { describe, it, expect } from "vitest";
import {
  recommendTools,
  getRanking,
  primaryRegion,
  questionStepsFor,
  nextStep,
  previousStep,
  snapToPath,
  pruneAnswers,
  TOOL_CATALOG,
  type AssessmentAnswers,
} from "@scaliify/shared";

const category = new Map(TOOL_CATALOG.map((t) => [t.id, t.category]));

function answers(overrides: Partial<AssessmentAnswers> = {}): AssessmentAnswers {
  return {
    companySize: "size_1_100",
    regions: ["region_dach"],
    currentStatus: "status_scratch",
    coreHrNeeds: ["core_onboarding"],
    payrollModel: "payroll_datev",
    recruitingNeeds: ["ats_multiposting"],
    performanceNeeds: ["perf_okrs"],
    timeAttendanceNeeds: ["time_absence"],
    integrations: ["int_slack_teams"],
    ...overrides,
  };
}

const ids = (recs: { toolId: string }[]) => recs.map((r) => r.toolId);

describe("question path per goal", () => {
  it("asks everything for a new or replacement HRIS, and only the relevant questions otherwise", () => {
    expect(questionStepsFor("status_scratch")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(questionStepsFor("status_replace_hris")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(questionStepsFor("status_dedicated_ats")).toEqual([1, 2, 3, 6, 9]);
    expect(questionStepsFor("status_dedicated_perf")).toEqual([1, 2, 3, 7, 9]);
  });

  it("moves next and back along the path, skipping questions the goal does not ask", () => {
    expect(nextStep(3, "status_dedicated_ats")).toBe(6);
    expect(nextStep(6, "status_dedicated_ats")).toBe(9);
    expect(nextStep(9, "status_dedicated_ats")).toBe(10);
    expect(previousStep(9, "status_dedicated_perf")).toBe(7);
    expect(previousStep(7, "status_dedicated_perf")).toBe(3);
    expect(previousStep(1, "status_scratch")).toBe(0);
  });

  it("moves a saved step that the goal skips onto the path", () => {
    expect(snapToPath(5, "status_dedicated_ats")).toBe(6);
    expect(snapToPath(4, "status_scratch")).toBe(4);
  });

  it("clears the pre-filled answers of skipped questions", () => {
    const pruned = pruneAnswers(answers({ currentStatus: "status_dedicated_ats" }));
    expect(pruned.coreHrNeeds).toEqual([]);
    expect(pruned.payrollModel).toBeUndefined();
    expect(pruned.performanceNeeds).toEqual([]);
    expect(pruned.timeAttendanceNeeds).toEqual([]);
    expect(pruned.recruitingNeeds).toEqual(["ats_multiposting"]);
    expect(pruned.integrations).toEqual(["int_slack_teams"]);
  });
});

describe("ranked recommendations", () => {
  it("shows an ATS seeker only recruiting tools, in the client's order", () => {
    const result = recommendTools(answers({ currentStatus: "status_dedicated_ats" }));
    const expected = getRanking("recruiting", "region_dach", "1-100");
    expect(ids(result.topRecommendations).slice(0, expected.length)).toEqual(expected);
    for (const rec of [...result.topRecommendations, ...result.secondaryRecommendations]) {
      expect(category.get(rec.toolId)).toBe("recruiting");
    }
  });

  it("shows a performance seeker only performance tools", () => {
    const result = recommendTools(answers({ currentStatus: "status_dedicated_perf" }));
    expect(result.topRecommendations.length).toBeGreaterThan(0);
    for (const rec of result.topRecommendations) expect(category.get(rec.toolId)).toBe("performance");
  });

  it("follows the HRIS ranking for the region and size band", () => {
    const result = recommendTools(answers({ companySize: "size_1000_plus", regions: ["region_uk_europe"] }));
    expect(ids(result.topRecommendations)).toEqual(getRanking("hris", "region_uk_europe", "1000+"));
  });

  it("puts Bayzat first for an HRIS in MENA", () => {
    const result = recommendTools(answers({ regions: ["region_mena"] }));
    expect(result.topRecommendations[0].toolId).toBe("bayzat");
  });

  it("keeps the DACH ranking when MENA is one of several regions, and adds Bayzat for the MENA entity", () => {
    const result = recommendTools(answers({ regions: ["region_dach", "region_mena"] }));
    expect(ids(result.topRecommendations)).toEqual(getRanking("hris", "region_dach", "1-100"));
    expect(result.secondaryRecommendations[0]).toMatchObject({ toolId: "bayzat", badge: "For your MENA entity" });
  });

  it("falls back to the Global ranking when the region's row is empty", () => {
    expect(getRanking("recruiting", "region_mena", "1-100")).toEqual([]);
    const result = recommendTools(answers({ currentStatus: "status_dedicated_ats", regions: ["region_mena"] }));
    const global = getRanking("recruiting", "region_global", "1-100");
    expect(ids(result.topRecommendations).slice(0, global.length)).toEqual(global);
  });

  it("never shows a lower-ranked tool with a higher score", () => {
    for (const goal of ["status_scratch", "status_dedicated_ats", "status_dedicated_perf"] as const) {
      const scores = recommendTools(answers({ currentStatus: goal })).topRecommendations.map((r) => r.matchPercentage);
      expect([...scores].sort((a, b) => b - a)).toEqual(scores);
      expect(new Set(scores).size).toBe(scores.length);
    }
  });

  it("adds an EOR tool for global payroll on the HRIS path", () => {
    const result = recommendTools(answers({ payrollModel: "payroll_global_eor", regions: ["region_global"] }));
    const eor = result.secondaryRecommendations.find((r) => category.get(r.toolId) === "payroll_eor");
    expect(eor?.badge).toBe("Global payroll / EOR add-on");
  });

  it("still accepts the earlier size answers from saved results", () => {
    const result = recommendTools(answers({ companySize: "size_enterprise", regions: ["region_uk_europe"] }));
    expect(ids(result.topRecommendations)).toEqual(getRanking("hris", "region_uk_europe", "1000+"));
  });

  it("uses DACH, then UK & Europe, then Global as the main region", () => {
    expect(primaryRegion(["region_global", "region_dach"])).toBe("region_dach");
    expect(primaryRegion(["region_mena", "region_uk_europe"])).toBe("region_uk_europe");
    expect(primaryRegion(["region_mena"])).toBe("region_mena");
    expect(primaryRegion(["region_north_america"])).toBe("region_global");
  });
});
