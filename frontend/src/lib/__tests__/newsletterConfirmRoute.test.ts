import { NextRequest } from "next/server";
import { vi } from "vitest";

const confirm = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ghl/sync", () => ({ confirmNewsletter: confirm }));

import { GET } from "@/app/api/newsletter/confirm/route";
import { signContactId } from "@/lib/ghl/newsletterToken";

const get = (query: string) => GET(new NextRequest(`https://www.scaliify.com/api/newsletter/confirm?${query}`));

beforeEach(() => {
  confirm.mockReset();
  vi.stubEnv("NEWSLETTER_SIGNING_SECRET", "s3cret");
});
afterEach(() => vi.unstubAllEnvs());

describe("GET /api/newsletter/confirm", () => {
  it("confirms a correctly signed link and shows the confirmation page", async () => {
    confirm.mockResolvedValue(true);
    const res = await get(`c=contact123&l=de&s=${signContactId("contact123")}`);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://www.scaliify.com/de/newsletter/confirmed");
    expect(confirm).toHaveBeenCalledWith("contact123");
  });

  it("rejects a tampered link without touching GHL", async () => {
    const res = await get(`c=someone-else&l=en&s=${signContactId("contact123")}`);
    expect(res.headers.get("location")).toBe("https://www.scaliify.com/en/newsletter/confirmed?status=invalid");
    expect(confirm).not.toHaveBeenCalled();
  });

  it("shows an error when GHL could not be updated", async () => {
    confirm.mockResolvedValue(false);
    const res = await get(`c=contact123&s=${signContactId("contact123")}`);
    expect(res.headers.get("location")).toBe("https://www.scaliify.com/en/newsletter/confirmed?status=error");
  });
});
