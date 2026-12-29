import { recommendTools } from "@scaliify/shared";
import { buildResultsEmail, buildNewsletterConfirmEmail, buildPartnerApplicationEmail } from "../emails";

const result = recommendTools({
  companySize: "size_1_100",
  regions: ["region_dach"],
  currentStatus: "status_dedicated_ats",
  coreHrNeeds: [],
  recruitingNeeds: ["ats_multiposting"],
  performanceNeeds: [],
  timeAttendanceNeeds: [],
  integrations: [],
});

describe("results email", () => {
  it("lists the ranked tools with UTM demo links and the consultation link", () => {
    const { subject, html } = buildResultsEmail({
      firstName: "<Ada>",
      locale: "en",
      top: result.topRecommendations,
      secondary: result.secondaryRecommendations,
      consultationUrl: "https://example.com/book",
    });
    expect(subject).toBe("Your HR Tool Finder results");
    expect(html).toContain("&lt;Ada&gt;");
    expect(html).not.toContain("<Ada>");
    expect(html).toContain(result.topRecommendations[0].name);
    expect(html).toContain("utm_campaign=tool_finder_results_email");
    expect(html).toContain("https://example.com/book");
  });

  it("is German for German visitors", () => {
    const { subject, html } = buildResultsEmail({ firstName: "Ada", locale: "de", top: result.topRecommendations, secondary: [], consultationUrl: "https://x.test" });
    expect(subject).toBe("Ihre Ergebnisse aus dem HR Tool Finder");
    expect(html).toContain("Demo buchen");
  });
});

describe("newsletter confirmation email", () => {
  it("contains the confirmation link", () => {
    const { html } = buildNewsletterConfirmEmail({ firstName: "Ada", locale: "en", confirmUrl: "https://www.scaliify.com/api/newsletter/confirm?c=1&s=2" });
    expect(html).toContain("https://www.scaliify.com/api/newsletter/confirm?c=1&amp;s=2");
    expect(html).toContain("Confirm my subscription");
  });
});

describe("partnership application reply", () => {
  it("thanks the applicant and promises an answer within 48 hours", () => {
    const { subject, html } = buildPartnerApplicationEmail({ firstName: "<Ada>", locale: "en" });
    expect(subject).toBe("Thank you for applying to the scaliify partner network");
    expect(html).toContain("&lt;Ada&gt;");
    expect(html).toContain("respond within 48 hours");
  });

  it("is German for German visitors", () => {
    const { subject, html } = buildPartnerApplicationEmail({ firstName: "Ada", locale: "de" });
    expect(subject).toBe("Vielen Dank für Ihre Bewerbung im scaliify-Partnernetzwerk");
    expect(html).toContain("innerhalb von 48 Stunden");
  });
});
