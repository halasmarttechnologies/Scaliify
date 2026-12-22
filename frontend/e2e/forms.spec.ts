import { test, expect } from "@playwright/test";

/** Consent is enforced in the browser and by the API. No email is sent by these tests. */
test.describe("forms and consent", () => {
  test("newsletter cannot be submitted without the privacy tick", async ({ page }) => {
    await page.goto("/en");
    const form = page.locator("#newsletter-signup-form");
    await form.scrollIntoViewIfNeeded();
    await form.locator("#newsletter_first_name").fill("Ada");
    await form.locator("#newsletter_email").fill("ada@example.com");

    const privacy = form.locator("#newsletter-privacy-consent");
    await expect(privacy).not.toBeChecked();
    expect(await form.evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(false);

    await privacy.check();
    expect(await form.evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(true);
  });

  test("contact form: privacy tick is required, newsletter tick is optional", async ({ page }) => {
    await page.goto("/en/contact");
    await expect(page.locator("#contact-privacy-consent")).toHaveAttribute("required", "");
    await expect(page.locator("#contact-newsletter-opt-in")).not.toHaveAttribute("required", "");
  });

  for (const route of ["/api/proxy/leads", "/api/proxy/assess", "/api/proxy/newsletter"]) {
    test(`${route} rejects a request without consent or data`, async ({ request }) => {
      const res = await request.post(route, { data: {} });
      expect(res.status()).toBe(422);
    });
  }
});
