import { test, expect } from "@playwright/test";

test.describe("navigation", () => {
  test("mobile menu opens and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/en");
    const open = page.getByRole("button", { name: "Open mobile menu" });
    await open.click();
    await expect(open).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(open).toHaveAttribute("aria-expanded", "false");
  });

  test("language switch keeps the page", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop switcher");
    await page.goto("/en/tool-finder");
    await page.getByRole("button", { name: "Switch to DE" }).first().click();
    await expect(page).toHaveURL(/\/de\/tool-finder/);
  });
});
