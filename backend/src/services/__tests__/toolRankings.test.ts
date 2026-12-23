import { describe, it, expect } from "vitest";
import {
  RANKING_ROWS,
  VENDOR_DEMO_URLS,
  SIZE_BANDS,
  TOOL_CATALOG,
  getRanking,
  getDemoUrl,
  sizeBandFor,
  calculateRecommendations,
} from "@scaliify/shared";

const catalog = new Map(TOOL_CATALOG.map((t) => [t.id, t]));
const CATEGORIES = ["hris", "recruiting", "performance", "payroll_eor"] as const;
const REGIONS = ["region_dach", "region_uk_europe", "region_mena", "region_global"] as const;

describe("tool rankings (from docs/tool-finder-rankings.xlsx)", () => {
  it("has exactly one row for every category, region and size band", () => {
    const keys = RANKING_ROWS.map((r) => `${r.category}|${r.region}|${r.sizeBand}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBe(CATEGORIES.length * REGIONS.length * SIZE_BANDS.length);
  });

  it("ranks only catalog tools of the row's category, at most three, no repeats", () => {
    for (const row of RANKING_ROWS) {
      expect(row.tools.length).toBeLessThanOrEqual(3);
      expect(new Set(row.tools).size).toBe(row.tools.length);
      for (const id of row.tools) {
        expect(catalog.get(id)?.category, `${id} in ${row.category}/${row.region}/${row.sizeBand}`).toBe(row.category);
      }
    }
  });

  it("always puts Bayzat first for an HRIS in MENA", () => {
    for (const band of SIZE_BANDS) {
      expect(getRanking("hris", "region_mena", band.id)[0]).toBe("bayzat");
    }
  });

  it("returns an empty list for a combination with nothing ranked", () => {
    expect(getRanking("recruiting", "region_mena", "1-100")).toEqual([]);
  });

  it("only stores https demo links for catalog tools", () => {
    for (const [id, url] of Object.entries(VENDOR_DEMO_URLS)) {
      expect(catalog.has(id), id).toBe(true);
      expect(url).toMatch(/^https:\/\/\S+$/);
    }
  });
});

describe("size bands", () => {
  it("maps the wizard's size answers onto the agreed bands", () => {
    expect(sizeBandFor("size_startup")).toBe("1-100");
    expect(sizeBandFor("size_sme")).toBe("1-100");
    expect(sizeBandFor("size_midmarket")).toBe("101-999");
    expect(sizeBandFor("size_enterprise")).toBe("1000+");
  });
});

describe("demo links in recommendations", () => {
  it("carries the vendor's demo link, or none when only the website is known", () => {
    const result = calculateRecommendations({
      companySize: "size_sme",
      regions: ["region_dach"],
      currentStatus: "status_scratch",
      coreHrNeeds: [],
      payrollModel: "payroll_datev",
      recruitingNeeds: [],
      performanceNeeds: [],
      timeAttendanceNeeds: [],
      integrations: [],
    });
    for (const rec of [...result.topRecommendations, ...result.secondaryRecommendations]) {
      expect(rec.demoUrl ?? undefined).toBe(getDemoUrl(rec.toolId));
    }
  });
});
