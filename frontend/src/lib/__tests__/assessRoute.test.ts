import { NextRequest } from "next/server";
import { vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/toolFinderEmail", () => ({ sendToolFinderNotificationEmail: sendEmail }));

import { POST } from "@/app/api/proxy/assess/route";

const validBody = {
  answers: {
    companySize: "size_midmarket",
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

const fetchMock = vi.fn();

beforeEach(() => {
  sendEmail.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("POST /api/proxy/assess", () => {
  it("computes results and emails the lead when the backend is down", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    sendEmail.mockResolvedValue({ success: true, id: "email_1" });

    const res = await post(validBody);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.submissionId).toMatch(/^local_/);
    expect(body.data.topRecommendations.length).toBeGreaterThan(0);
    expect(body.data.answers.companySize).toBe("size_midmarket");

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const [lead, answers, recs] = sendEmail.mock.calls[0];
    expect(lead.email).toBe("ada@example.com");
    expect(answers.integrations).toEqual(["int_datev"]);
    expect(recs).toEqual(body.data.topRecommendations);
  });

  it("returns an error, not results, when the lead cannot be captured", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    sendEmail.mockResolvedValue({ success: false, error: "RESEND_API_KEY missing" });

    const res = await post(validBody);
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.success).toBe(false);
    expect(body.data).toBeUndefined();
    expect(body.error).toMatch(/try again/i);
  });

  it("falls back to email when the backend returns a 5xx", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: false }), { status: 500 }));
    sendEmail.mockResolvedValue({ success: true });

    const res = await post(validBody);
    expect(res.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("passes a successful backend response straight through without emailing", async () => {
    const upstream = { success: true, data: { submissionId: "11111111-1111-4111-8111-111111111111" } };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(upstream), { status: 200 }));

    const res = await post(validBody);
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(upstream);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects a lead that did not tick the privacy box", async () => {
    const res = await post({ ...validBody, lead: { ...validBody.lead, privacyConsent: undefined } });
    expect(res.status).toBe(422);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects an invalid payload before doing any work", async () => {
    const res = await post({ ...validBody, answers: { ...validBody.answers, companySize: "huge" } });
    expect(res.status).toBe(422);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
