import fs from "node:fs";
import path from "node:path";
import { softwareTools, getSoftwareTool } from "../softwareTools";

const PUBLIC_DIR = path.join(process.cwd(), "public");

describe("softwareTools", () => {
  it("has no duplicate ids", () => {
    const ids = softwareTools.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every tool a non-empty name", () => {
    for (const tool of softwareTools) {
      expect(tool.name.trim().length).toBeGreaterThan(0);
    }
  });

  it("points every logo at a file that exists in public/", () => {
    // Guards the failure this data shape invites: a typo in a logo path fails
    // silently in the browser as a broken image rather than at build time.
    for (const tool of softwareTools) {
      if (!tool.logo) continue;
      const file = path.join(PUBLIC_DIR, tool.logo);
      expect(fs.existsSync(file), `${tool.id} -> ${tool.logo}`).toBe(true);
    }
  });

  it("ships a logo for every listed tool", () => {
    // The four tools without brand assets were dropped; anything added later
    // without a logo should be a deliberate choice, not an oversight.
    const missing = softwareTools.filter((t) => !t.logo).map((t) => t.id);
    expect(missing).toEqual([]);
  });

  it("serves logos from the shared directory as webp", () => {
    for (const tool of softwareTools) {
      if (!tool.logo) continue;
      expect(tool.logo).toMatch(/^\/logos\/software\/[a-z0-9-]+\.webp$/);
    }
  });

  it("looks tools up by id", () => {
    expect(getSoftwareTool("deel")?.name).toBe("Deel");
    expect(getSoftwareTool("not-a-tool")).toBeUndefined();
  });

  it("marks only symbol-only logos as such", () => {
    // Greenhouse supplies a bare "g"; the card has to add the name for it.
    const symbolOnly = softwareTools.filter((t) => t.symbolOnly).map((t) => t.id);
    expect(symbolOnly).toEqual(["greenhouse"]);
  });

  it("shows each logo file once, so no brand appears twice in the grid", () => {
    const logos = softwareTools.map((t) => t.logo).filter(Boolean);
    expect(new Set(logos).size).toBe(logos.length);
  });

  it("leads with Personio, the main partner", () => {
    expect(softwareTools[0].id).toBe("personio");
  });

  it("only links to https vendor sites", () => {
    for (const tool of softwareTools) {
      if (tool.websiteUrl) expect(tool.websiteUrl, tool.id).toMatch(/^https:\/\/[^\s]+$/);
    }
  });
});
