import { NextRequest } from "next/server";
import { vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn());
const syncGhl = vi.hoisted(() => vi.fn());
vi.mock("@/lib/email", () => ({ sendLeadNotificationEmail: sendEmail }));
vi.mock("@/lib/ghl/sync", () => ({ syncLeadToGhl: syncGhl }));

import { POST } from "@/app/api/proxy/newsletter/route";

function post(body: unknown) {
  return POST(
    new NextRequest("https://scaliify.com/api/proxy/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  );
}

const valid = { firstName: "Ada", email: "ada@example.com", privacyConsent: true };

beforeEach(() => {
  sendEmail.mockReset();
  syncGhl.mockReset().mockResolvedValue({ status: "skipped", warnings: [] });
});

describe("POST /api/proxy/newsletter", () => {
  it("emails the signup to the team with newsletter consent recorded", async () => {
    sendEmail.mockResolvedValue({ success: true });
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "ada@example.com", privacyConsent: true, newsletterOptIn: true })
    );
  });

  it("tells the visitor when the signup could not be captured", async () => {
    sendEmail.mockResolvedValue({ success: false, error: "RESEND_API_KEY missing" });
    const res = await post(valid);
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toMatchObject({ success: false });
  });

  it("requires the privacy tick", async () => {
    const res = await post({ ...valid, privacyConsent: false });
    expect(res.status).toBe(422);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("captures the signup through GHL (with double opt-in) even if the team email fails", async () => {
    sendEmail.mockResolvedValue({ success: false, error: "down" });
    syncGhl.mockResolvedValue({ status: "synced", contactId: "c1", warnings: [] });
    const res = await post({ ...valid, locale: "de" });
    expect(res.status).toBe(201);
    expect(syncGhl).toHaveBeenCalledWith(
      expect.objectContaining({ form: "newsletter", lead: expect.objectContaining({ newsletterOptIn: true, locale: "de" }) })
    );
  });
});
