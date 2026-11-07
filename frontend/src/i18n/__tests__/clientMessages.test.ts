import { clientMessages } from "../clientMessages";
import en from "../../../messages/en.json";

describe("clientMessages", () => {
  const filtered = clientMessages(en as never) as Record<string, unknown>;

  it("drops the server-only metadata namespace", () => {
    expect("metadata" in en).toBe(true);
    expect("metadata" in filtered).toBe(false);
  });

  it("drops namespaces no component reads", () => {
    for (const ns of ["about", "resources", "guides", "contact", "heroDashboard"]) {
      expect(ns in filtered).toBe(false);
    }
  });

  it("keeps the namespaces the browser renders", () => {
    for (const ns of ["navigation", "footer", "hero", "toolFinder", "errors"]) {
      expect(ns in filtered).toBe(true);
    }
  });

  it("measurably shrinks the payload", () => {
    const before = JSON.stringify(en).length;
    const after = JSON.stringify(filtered).length;
    expect(after).toBeLessThan(before * 0.7);
  });

  it("does not mutate the input", () => {
    const before = Object.keys(en).length;
    clientMessages(en as never);
    expect(Object.keys(en)).toHaveLength(before);
  });
});
