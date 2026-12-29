import { withUtm } from "../utm";

describe("withUtm", () => {
  it("adds scaliify's source, medium and campaign to a plain vendor link", () => {
    const url = new URL(withUtm("https://www.personio.com", "software_grid"));
    expect(url.searchParams.get("utm_source")).toBe("scaliify");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect(url.searchParams.get("utm_campaign")).toBe("software_grid");
    expect(url.searchParams.has("utm_content")).toBe(false);
  });

  it("uses a partner's own tracking link exactly as supplied", () => {
    const partnerLink = "https://partner.example/demo?ref=12345&utm_source=partnerstack&utm_medium=affiliate";
    expect(withUtm(partnerLink, "tool_finder", "personio")).toBe(partnerLink);
  });

  it("returns an unparseable URL unchanged", () => {
    expect(withUtm("not a url", "x")).toBe("not a url");
  });
});
