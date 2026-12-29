import { test, expect } from "@playwright/test";

/** Key pages render, in both languages, with the client's review changes in place. */
test.describe("site smoke", () => {
  for (const path of ["/en", "/de", "/en/tool-finder", "/de/tool-finder", "/en/contact", "/en/lets-talk", "/en/partnerships", "/en/privacy"]) {
    test(`${path} renders`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    });
  }

  test("home: title-case heading, newsletter instead of community, partner logos with UTM", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("h1")).toContainText("For Every Business");
    await expect(page.locator("#newsletter-signup-form")).toBeAttached();
    await expect(page.locator("main")).not.toContainText(/community/i);

    const personio = page.locator('#software a[href*="personio.com"]');
    await expect(personio).toHaveAttribute("href", /utm_source=scaliify/);
  });

  test("German pages are served in German", async ({ page }) => {
    await page.goto("/de");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("h1")).toContainText("Alles rund um HR");
  });

  test("partnerships: minimal page (top section, form, FAQs) with the renamed freelancer track", async ({ page }) => {
    await page.goto("/en/partnerships");
    const main = page.locator("main");
    await expect(page.locator("#apply-form")).toBeVisible();
    await expect(page.getByText("Partnership FAQs")).toBeVisible();
    await expect(page.locator("#apply-form").getByRole("button", { name: "HR / Interim Freelancer" })).toBeVisible();
    await expect(main).not.toContainText(/ecosystem directory|hibob|Three Strategic Tracks|How it works|vendor-neutral|vendor neutrality|kickbacks|100% Neutral/i);
  });

  test("brand name is lowercase", async ({ page }) => {
    await page.goto("/en/about");
    await expect(page).toHaveTitle(/\| scaliify$/);
    await expect(page.locator("body")).not.toContainText(/Scaliify|SCALIIFY/);
  });

  test("robots.txt lets crawlers fetch assets", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).not.toContain("Disallow: /_next/");
  });
});
