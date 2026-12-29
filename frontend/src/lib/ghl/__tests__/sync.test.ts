import { vi } from "vitest";
import { recommendTools, type AssessmentAnswers } from "@scaliify/shared";
import { syncLeadToGhl, leadFormFromSource, resetGhlFieldCache, confirmNewsletter } from "../sync";
import { verifyContactSignature } from "../newsletterToken";

type Call = { method: string; path: string; body: Record<string, unknown> | undefined; headers: Record<string, string> };
let calls: Call[] = [];
let overrides: Record<string, { status: number; json: unknown }> = {};

const FIELDS = [
  { id: "f-goal", fieldKey: "contact.tool_finder_goal" },
  { id: "f-recs", fieldKey: "contact.tool_finder_recommendations" },
  { id: "f-privacy", fieldKey: "contact.consent_privacy_at" },
  { id: "f-news", fieldKey: "contact.consent_newsletter" },
  { id: "f-form", fieldKey: "contact.website_form" },
];

function respond(method: string, path: string) {
  const key = `${method} ${path.split("?")[0]}`;
  if (overrides[key]) return overrides[key];
  if (key === "GET /locations/loc1/customFields") return { status: 200, json: { customFields: FIELDS } };
  if (key === "POST /contacts/upsert") return { status: 201, json: { new: true, contact: { id: "contact123" } } };
  return { status: 201, json: { ok: true } };
}

const answers: AssessmentAnswers = {
  companySize: "size_1_100",
  regions: ["region_dach"],
  currentStatus: "status_scratch",
  coreHrNeeds: ["core_onboarding"],
  payrollModel: "payroll_datev",
  recruitingNeeds: [],
  performanceNeeds: [],
  timeAttendanceNeeds: [],
  integrations: [],
};
const lead = { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", companyName: "Acme", phone: "+49 30 123", privacyConsent: true, locale: "de" as const };

beforeEach(() => {
  calls = [];
  overrides = {};
  resetGhlFieldCache();
  vi.stubEnv("GHL_PRIVATE_TOKEN", "pit-test");
  vi.stubEnv("GHL_LOCATION_ID", "loc1");
  vi.stubEnv("GHL_ASSIGNEE_USER_ID", "user-sarah");
  vi.stubEnv("GHL_PIPELINE_ID", "pipe1");
  vi.stubEnv("GHL_PIPELINE_STAGE_ID", "stage1");
  vi.stubEnv("NEWSLETTER_SIGNING_SECRET", "s3cret");
  vi.stubEnv("GHL_EMAIL_FROM", "sarah@scaliify.com");
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    const path = url.replace("https://services.leadconnectorhq.com", "");
    const method = init.method ?? "GET";
    calls.push({ method, path, body: init.body ? JSON.parse(String(init.body)) : undefined, headers: init.headers as Record<string, string> });
    const { status, json } = respond(method, path);
    return new Response(JSON.stringify(json), { status });
  }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const find = (method: string, path: string) => calls.find((c) => c.method === method && c.path.startsWith(path));

describe("syncLeadToGhl", () => {
  it("does nothing when GHL is not configured", async () => {
    vi.stubEnv("GHL_PRIVATE_TOKEN", "");
    const res = await syncLeadToGhl({ form: "contact", lead, origin: "http://localhost:3000" });
    expect(res.status).toBe("skipped");
    expect(calls).toHaveLength(0);
  });

  it("captures a Tool Finder lead: contact, tags, note, task, opportunity and results email", async () => {
    const result = recommendTools(answers);
    const res = await syncLeadToGhl({ form: "tool_finder", lead, toolFinder: { answers, result }, origin: "http://localhost:3000" });

    expect(res).toEqual({ status: "synced", contactId: "contact123", warnings: [] });

    const upsert = find("POST", "/contacts/upsert")!;
    expect(upsert.headers.Authorization).toBe("Bearer pit-test");
    expect(upsert.headers.Version).toBe("2021-07-28");
    expect(upsert.body).toMatchObject({ locationId: "loc1", email: "ada@example.com", source: "Website – Tool Finder" });
    expect(upsert.body).not.toHaveProperty("tags"); // tags on upsert would wipe a returning contact's tags
    const fieldIds = (upsert.body!.customFields as { id: string }[]).map((f) => f.id);
    expect(fieldIds).toEqual(expect.arrayContaining(["f-goal", "f-recs", "f-privacy", "f-form"]));

    expect(find("POST", "/contacts/contact123/tags")!.body!.tags).toEqual(["website-lead", "tool-finder", "tool-finder-hris"]);
    expect(String(find("POST", "/contacts/contact123/notes")!.body!.body)).toMatch(/^HR Tool Finder assessment/);
    expect(find("POST", "/contacts/contact123/tasks")!.body).toMatchObject({ assignedTo: "user-sarah", completed: false });
    expect(find("POST", "/opportunities/")!.body).toMatchObject({ locationId: "loc1", pipelineId: "pipe1", pipelineStageId: "stage1", contactId: "contact123" });

    const email = find("POST", "/conversations/messages")!.body!;
    expect(email).toMatchObject({ type: "Email", contactId: "contact123", emailFrom: "sarah@scaliify.com" });
    expect(email.subject).toBe("Ihre Ergebnisse aus dem HR Tool Finder"); // German page → German email
  });

  it("retries without the phone number when GHL rejects its format", async () => {
    let first = true;
    overrides = {};
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      const path = url.replace("https://services.leadconnectorhq.com", "");
      const body = init.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ method: init.method ?? "GET", path, body, headers: init.headers as Record<string, string> });
      if (path === "/contacts/upsert" && first) {
        first = false;
        return new Response(JSON.stringify({ message: "phone must be a valid phone number" }), { status: 422 });
      }
      const { status, json } = respond(init.method ?? "GET", path);
      return new Response(JSON.stringify(json), { status });
    }));
    const res = await syncLeadToGhl({ form: "contact", lead, origin: "http://localhost:3000" });
    const upserts = calls.filter((c) => c.path === "/contacts/upsert");
    expect(upserts).toHaveLength(2);
    expect(upserts[1].body).not.toHaveProperty("phone");
    expect(res.status).toBe("synced");
  });

  it("reports failure when the contact cannot be created", async () => {
    overrides["POST /contacts/upsert"] = { status: 401, json: { message: "The token is not authorized for this scope." } };
    const res = await syncLeadToGhl({ form: "contact", lead: { ...lead, phone: undefined }, origin: "http://localhost:3000" });
    expect(res.status).toBe("failed");
    expect(find("POST", "/contacts/contact123/tags")).toBeUndefined();
  });

  it("keeps the lead when a later step fails, and says which one", async () => {
    overrides["POST /contacts/contact123/notes"] = { status: 500, json: { message: "boom" } };
    const res = await syncLeadToGhl({ form: "contact", lead: { ...lead, comments: "Hello" }, origin: "http://localhost:3000" });
    expect(res.status).toBe("synced");
    expect(res.warnings).toEqual(["note: boom"]);
  });

  it("treats an existing opportunity for a returning lead as fine", async () => {
    overrides["POST /opportunities/"] = { status: 400, json: { code: "OPPORTUNITY_NO_DUPLICATE", meta: { existingId: "o1" } } };
    const result = recommendTools(answers);
    const res = await syncLeadToGhl({ form: "tool_finder", lead, toolFinder: { answers, result }, origin: "http://localhost:3000" });
    expect(res.warnings).toEqual([]);
  });

  it("sends a signed double opt-in email for the newsletter, without a follow-up task", async () => {
    const res = await syncLeadToGhl({ form: "newsletter", lead: { firstName: "Ada", email: "ada@example.com", privacyConsent: true, newsletterOptIn: true }, origin: "https://www.scaliify.com" });
    expect(res.status).toBe("synced");
    expect(find("POST", "/contacts/contact123/tasks")).toBeUndefined();
    expect(find("POST", "/contacts/contact123/tags")!.body!.tags).toContain("newsletter-pending");
    const html = String(find("POST", "/conversations/messages")!.body!.html);
    const link = html.match(/https:\/\/www\.scaliify\.com\/api\/newsletter\/confirm\?c=contact123&amp;l=en&amp;s=([a-f0-9]{64})/);
    expect(link).not.toBeNull();
    expect(verifyContactSignature("contact123", link![1])).toBe(true);
  });

  it("answers a partnership application automatically and gives Sarah a task", async () => {
    const res = await syncLeadToGhl({
      form: "partnership",
      lead: { ...lead, locale: "en", jobTitle: "HR / Interim Freelancer", comments: "[PARTNERSHIP APPLICATION]" },
      origin: "http://localhost:3000",
    });
    expect(res).toEqual({ status: "synced", contactId: "contact123", warnings: [] });
    expect(find("POST", "/contacts/contact123/tags")!.body!.tags).toEqual(["website-lead", "partnership-application"]);

    const task = find("POST", "/contacts/contact123/tasks")!.body!;
    expect(task).toMatchObject({ assignedTo: "user-sarah", title: "Follow up: Partnership application – Ada Lovelace (Acme)" });
    expect(task.body).toContain("HR / Interim Freelancer");

    const email = find("POST", "/conversations/messages")!.body!;
    expect(email).toMatchObject({ type: "Email", contactId: "contact123", subject: "Thank you for applying to the scaliify partner network" });
    expect(String(email.html)).toContain("respond within 48 hours");
  });

  it("sends from info@ when no sender is configured, never a private address", async () => {
    vi.stubEnv("GHL_EMAIL_FROM", "");
    await syncLeadToGhl({ form: "partnership", lead, origin: "http://localhost:3000" });
    expect(find("POST", "/conversations/messages")!.body!.emailFrom).toBe("info@scaliify.com");
  });

  it("sends no automatic reply for a plain contact message", async () => {
    await syncLeadToGhl({ form: "contact", lead: { ...lead, comments: "Hello" }, origin: "http://localhost:3000" });
    expect(find("POST", "/conversations/messages")).toBeUndefined();
  });
});

describe("confirmNewsletter", () => {
  it("tags the contact confirmed, removes pending and records the date", async () => {
    expect(await confirmNewsletter("contact123")).toBe(true);
    expect(find("POST", "/contacts/contact123/tags")!.body!.tags).toEqual(["newsletter-confirmed"]);
    expect(find("DELETE", "/contacts/contact123/tags")!.body!.tags).toEqual(["newsletter-pending"]);
    expect(find("PUT", "/contacts/contact123")!.body!.customFields).toEqual([{ id: "f-news", fieldValue: expect.stringMatching(/^Confirmed /) }]);
  });
});

describe("leadFormFromSource", () => {
  it.each([
    ["contact_page", "contact"],
    ["lets_talk", "lets_talk"],
    ["consultation_call", "consultation"],
    ["home-48h-guide-request", "guide_request"],
    ["template_request", "template_request"],
    ["partnerships_page_application", "partnership"],
    ["newsletter_card", "newsletter"],
    [undefined, "other"],
  ])("maps %s to %s", (source, form) => {
    expect(leadFormFromSource(source)).toBe(form);
  });
});

describe("ghlRequest errors", () => {
  it("reads the message from GHL's nested error format", async () => {
    overrides["POST /contacts/upsert"] = { status: 422, json: { error: { code: "INVALID_FIELD_VALUE", message: "property x should not exist" } } };
    const res = await syncLeadToGhl({ form: "contact", lead: { ...lead, phone: undefined }, origin: "http://localhost:3000" });
    expect(res).toEqual({ status: "failed", warnings: ["contact: property x should not exist"] });
  });
});
