import fs from "node:fs";
import path from "node:path";
import { integrationTools } from "../integrationTools";
import { allBrands, getBrand } from "../brands";

const PUBLIC_DIR = path.join(process.cwd(), "public");

describe("integrationTools", () => {
  it("ships a logo file for every integration", () => {
    for (const tool of integrationTools) {
      expect(tool.logo, tool.id).toMatch(/^\/logos\/integrations\/[a-z0-9-]+\.webp$/);
      expect(fs.existsSync(path.join(PUBLIC_DIR, tool.logo!)), tool.id).toBe(true);
    }
  });

  it("never reuses a logo file", () => {
    const logos = integrationTools.map((t) => t.logo);
    expect(new Set(logos).size).toBe(logos.length);
  });
});

describe("brands", () => {
  it("has no id shared between partners and integrations", () => {
    const ids = allBrands.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("looks up both partners and integrations", () => {
    expect(getBrand("personio")?.name).toBe("Personio");
    expect(getBrand("slack")?.name).toBe("Slack");
    expect(getBrand("not-a-brand")).toBeUndefined();
  });
});
