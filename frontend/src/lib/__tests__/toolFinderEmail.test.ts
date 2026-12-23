import type { AssessmentAnswers, LeadContact, ToolRecommendation } from "@scaliify/shared";
import { buildToolFinderEmail, describeAnswers, sendToolFinderNotificationEmail } from "../toolFinderEmail";

const answers: AssessmentAnswers = {
  companySize: "size_1_100",
  regions: ["region_dach", "region_mena"],
  currentStatus: "status_dedicated_ats",
  coreHrNeeds: [],
  payrollModel: "payroll_datev",
  recruitingNeeds: ["ats_multiposting"],
  performanceNeeds: [],
  timeAttendanceNeeds: [],
  integrations: [],
};

const lead: LeadContact = {
  firstName: "Ada",
  lastName: "<script>",
  email: "ada@example.com",
  companyName: "Acme & Co",
  jobTitle: "",
};

const recs = [
  { name: "Ashby", categoryLabel: "Recruiting", matchPercentage: 91 },
  { name: "Greenhouse", categoryLabel: "Recruiting", matchPercentage: 84 },
] as ToolRecommendation[];

describe("describeAnswers", () => {
  it("lists only the questions the visitor's goal asked, in the wording they saw", () => {
    const lines = describeAnswers(answers); // ATS goal: size, regions, goal, recruiting, stack
    expect(lines).toHaveLength(5);
    expect(lines[0].answer).toBe("1 – 100 Employees");
    expect(lines[1].answer).toContain("DACH");
    expect(lines[1].answer).toContain("MENA");
    expect(lines[2].answer).not.toContain("status_");
  });

  it("marks empty multi-selects as not answered", () => {
    const perf = describeAnswers(answers).find((l) => l.answer === "Not answered");
    expect(perf).toBeDefined();
  });
});

describe("buildToolFinderEmail", () => {
  const email = buildToolFinderEmail(lead, answers, recs);

  it("names the lead, company and goal in the subject", () => {
    expect(email.subject).toContain("Ada <script>");
    expect(email.subject).toContain("Acme & Co");
  });

  it("escapes visitor input in the HTML body", () => {
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).toContain("Acme &amp; Co");
  });

  it("includes contact details, recommendations and every answer", () => {
    for (const part of ["ada@example.com", "Ashby (Recruiting) – 91% match", "Greenhouse (Recruiting) – 84% match", "1 – 100 Employees"]) {
      expect(email.text).toContain(part);
    }
    expect(email.text).toContain("Job title: Not specified");
  });
});

describe("sendToolFinderNotificationEmail", () => {
  it("reports failure instead of throwing when Resend is not configured", async () => {
    const saved = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    await expect(sendToolFinderNotificationEmail(lead, answers, recs)).resolves.toMatchObject({ success: false });
    if (saved !== undefined) process.env.RESEND_API_KEY = saved;
  });
});

describe("consent line", () => {
  it("records the vendor-sharing choice for Tool Finder leads", async () => {
    const { describeConsent } = await import("../email");
    expect(describeConsent({ privacyConsent: true, vendorSharingOptIn: true })).toContain("share with recommended vendors: YES");
    expect(describeConsent({ privacyConsent: true, vendorSharingOptIn: false })).toContain("share with vendors: no");
    expect(describeConsent({ privacyConsent: true })).not.toContain("vendors");
  });
});
