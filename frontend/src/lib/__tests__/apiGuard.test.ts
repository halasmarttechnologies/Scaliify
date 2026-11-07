import { NextRequest } from "next/server";
import { getClientIp, guardJsonRequest, MAX_BODY_BYTES, type Validator } from "../apiGuard";

const schema: Validator<{ name: string }> = {
  safeParse(data: unknown) {
    if (typeof data === "object" && data !== null && typeof (data as { name?: unknown }).name === "string") {
      return { success: true as const, data: data as { name: string } };
    }
    return {
      success: false as const,
      error: { issues: [{ path: ["name"], message: "name is required" }] },
    };
  },
};

function makeRequest(body: string, headers: Record<string, string> = {}) {
  return new NextRequest("https://scaliify.com/api/proxy/leads", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

describe("getClientIp", () => {
  it("prefers x-real-ip", () => {
    const req = makeRequest("{}", { "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4" });
    expect(getClientIp(req)).toBe("203.0.113.9");
  });

  it("takes the rightmost x-forwarded-for hop, not the spoofable leftmost one", () => {
    const req = makeRequest("{}", { "x-forwarded-for": "6.6.6.6, 203.0.113.9" });
    expect(getClientIp(req)).toBe("203.0.113.9");
  });

  it("falls back to 'unknown' when no proxy headers are present", () => {
    expect(getClientIp(makeRequest("{}"))).toBe("unknown");
  });
});

describe("guardJsonRequest", () => {
  it("accepts a valid payload and returns parsed data", async () => {
    const result = await guardJsonRequest(makeRequest(JSON.stringify({ name: "Ada" })), schema);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.name).toBe("Ada");
  });

  it("rejects a non-JSON content type with 415", async () => {
    const req = makeRequest("name=Ada", { "content-type": "application/x-www-form-urlencoded" });
    const result = await guardJsonRequest(req, schema);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(415);
  });

  it("rejects malformed JSON with 400", async () => {
    const result = await guardJsonRequest(makeRequest("{not json"), schema);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(400);
  });

  it("rejects a payload that fails the schema with 422 and field errors", async () => {
    const result = await guardJsonRequest(makeRequest(JSON.stringify({ nope: 1 })), schema);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(422);
      await expect(result.response.json()).resolves.toMatchObject({
        success: false,
        fields: { name: ["name is required"] },
      });
    }
  });

  it("rejects an oversized body with 413 even when content-length lies", async () => {
    const huge = JSON.stringify({ name: "x".repeat(MAX_BODY_BYTES + 10) });
    const result = await guardJsonRequest(makeRequest(huge, { "content-length": "10" }), schema);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(413);
  });
});
