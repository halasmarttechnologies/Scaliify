import { NextRequest } from "next/server";
import { vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn());
const syncGhl = vi.hoisted(() => vi.fn());
vi.mock("@/lib/toolFinderEmail", () => ({ sendToolFinderNotificationEmail: sendEmail }));
vi.mock("@/lib/ghl/sync", () => ({ syncLeadToGhl: syncGhl }));

import { POST } from "@/app/api/proxy/assess/route";

const validBody = {
  answers: {
    companySize: "size_101_999",
    regions: ["region_dach"],
    currentStatus: "status_scratch",
    coreHrNeeds: ["core_onboarding"],
    payrollModel: "payroll_datev",
    recruitingNeeds: [],
    performanceNeeds: [],
    timeAttendanceNeeds: [],
    integrations: ["int_datev"],
  },
  lead: {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    companyName: "Acme GmbH",
    jobTitle: "Head of People",
    privacyConsent: true,
  },
};

function post(body: unknown) {
  return POST(
    new NextRequest("https://scaliify.com/api/proxy/assess", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  );
}

beforeEach(() => {
  sendEmail.mockReset().mockResolvedValue({ success: true });
  syncGhl.mockReset().mockResolvedValue({ status: "skipped", warnings: [] });
});

describe("POST /api/proxy/assess", () => {
  it("returns ranked results and emails the team when GHL is not configured", async () => {
    const res = await post(validBody);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.submissionId).toMatch(/^local_/);
    expect(body.data.topRecommendations.length).toBeGreaterThan(0);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(syncGhl).toHaveBeenCalledWith(
      expect.objectContaining({ form: "tool_finder", lead: expect.objectContaining({ email: "ada@example.com" }), origin: "https://scaliify.com" })
    );
    const [, , recs] = sendEmail.mock.calls[0];
    expect(recs).toEqual(body.data.topRecommendations);
  });

  it("counts the lead as captured when GHL has it, even if the team email fails", async () => {
    sendEmail.mockResolvedValue({ success: false, error: "RESEND_API_KEY missing" });
    syncGhl.mockResolvedValue({ status: "synced", contactId: "contact123", warnings: [] });
    const res = await post(validBody);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.data.leadId).toBe("contact123");
  });

  it("returns an error, not results, when neither GHL nor email captured the lead", async () => {
    sendEmail.mockResolvedValue({ success: false, error: "RESEND_API_KEY missing" });
    syncGhl.mockResolvedValue({ status: "failed", warnings: ["contact: HTTP 401"] });
    const res = await post(validBody);
    const body = await res.json();
    expect(res.status).toBe(503);
    expect(body.data).toBeUndefined();
    expect(body.error).toMatch(/try again/i);
  });

  it("rejects a lead that did not tick the privacy box", async () => {
    const res = await post({ ...validBody, lead: { ...validBody.lead, privacyConsent: undefined } });
    expect(res.status).toBe(422);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(syncGhl).not.toHaveBeenCalled();
  });

  it("rejects an invalid payload before doing any work", async () => {
    const res = await post({ ...validBody, answers: { ...validBody.answers, companySize: "huge" } });
    expect(res.status).toBe(422);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(syncGhl).not.toHaveBeenCalled();
  });
});
