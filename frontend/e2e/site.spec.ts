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

  test("partnerships: example directory removed, three tracks kept", async ({ page }) => {
    await page.goto("/en/partnerships");
    await expect(page.getByText("Three Strategic Tracks")).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/ecosystem directory|hibob/i);
  });

  test("robots.txt lets crawlers fetch assets", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).not.toContain("Disallow: /_next/");
  });
});
