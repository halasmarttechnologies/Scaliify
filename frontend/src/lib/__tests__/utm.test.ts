import { withUtm } from "../utm";

describe("withUtm", () => {
  it("adds Scaliify's source, medium and campaign", () => {
    const url = new URL(withUtm("https://www.personio.com", "software_grid"));
    expect(url.searchParams.get("utm_source")).toBe("scaliify");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect(url.searchParams.get("utm_campaign")).toBe("software_grid");
    expect(url.searchParams.has("utm_content")).toBe(false);
  });

  it("keeps existing parameters and never overwrites a partner's own UTM values", () => {
    const url = new URL(withUtm("https://partner.example/demo?ref=abc&utm_source=partnerstack", "tool_finder", "personio"));
    expect(url.searchParams.get("ref")).toBe("abc");
    expect(url.searchParams.get("utm_source")).toBe("partnerstack");
    expect(url.searchParams.get("utm_content")).toBe("personio");
  });

  it("returns an unparseable URL unchanged", () => {
    expect(withUtm("not a url", "x")).toBe("not a url");
  });
});
