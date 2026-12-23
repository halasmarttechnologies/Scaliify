import { test, expect, type Page } from "@playwright/test";

const RESULTS = {
  success: true,
  data: {
    submissionId: "local_e2e",
    leadId: "",
    assessmentSummary: { primaryFocus: "STARTING FROM SCRATCH", teamSize: "MIDMARKET", regionsCount: 1 },
    topRecommendations: [
      {
        toolId: "personio",
        name: "Personio",
        slug: "personio",
        category: "hris",
        categoryLabel: "HRIS",
        matchPercentage: 92,
        badge: "Best for DACH",
        shortDescription: "All-in-one HR software.",
        whyRecommended: "Fits a mid-sized DACH team.",
        matchedFeatures: ["Tax advisor & payroll system synchronization"],
        strengths: ["DATEV export"],
        websiteUrl: "https://www.personio.com",
        demoUrl: "https://www.personio.com/demo/",
      },
    ],
    secondaryRecommendations: [],
  },
};

/** Walks the wizard from the intro to the lead form using the pre-filled default answers. */
async function reachLeadForm(page: Page) {
  await page.goto("/en/tool-finder");
  const wizard = page.locator("#tool-finder-tool");
  await wizard.getByRole("button", { name: "Start Assessment" }).click();
  for (let step = 1; step <= 8; step++) {
    await wizard.getByRole("button", { name: "Continue" }).click();
  }
  await wizard.getByRole("button", { name: "Calculate Recommendations" }).click();
  await expect(page.locator("#tool-finder-lead-form")).toBeVisible({ timeout: 15_000 });
}

test.describe("Tool Finder", () => {
  test("recommended HR IT setup diagram shows HR Core and every module", async ({ page }) => {
    await page.goto("/en/tool-finder");
    const diagram = page.locator("figure[aria-label^='Recommended HR IT setup']");
    await expect(diagram).toBeAttached();
    for (const name of ["HR Core", "Recruiting", "Performance", "Time Management", "Payroll", "Workforce Planning", "Analytics", "Learning & Development"]) {
      await expect(diagram).toContainText(name);
    }
    await expect(page.locator("main")).not.toContainText(/try the demo|strictly confidential/i);
  });

  test("lead form needs the privacy tick, then shows results with UTM demo links", async ({ page }) => {
    // The API is stubbed so the test never sends a lead email.
    await page.route("**/api/proxy/assess", (route) => route.fulfill({ status: 200, json: RESULTS }));
    await reachLeadForm(page);

    const form = page.locator("#tool-finder-lead-form");
    await form.locator("#wizard_first_name").fill("Ada");
    await form.locator("#wizard_last_name").fill("Lovelace");
    await form.locator("#wizard_email").fill("ada@example.com");
    await form.locator("#wizard_company").fill("Acme GmbH");

    const submit = page.locator('button[form="tool-finder-lead-form"]');
    await submit.click();
    await expect(form).toBeVisible(); // blocked: privacy box not ticked

    await form.locator("#tool-finder-privacy-consent").check();
    await submit.click();

    const demo = page.getByRole("link", { name: /Book a demo on the official Personio website/ });
    await expect(demo).toBeVisible({ timeout: 15_000 });
    // The vendor's demo page (not just its homepage), with Scaliify UTM tags.
    await expect(demo).toHaveAttribute("href", /^https:\/\/www\.personio\.com\/demo\/\?utm_source=scaliify.*utm_campaign=tool_finder_results/);
  });

  test("size question offers the three agreed bands", async ({ page }) => {
    await page.goto("/en/tool-finder");
    const wizard = page.locator("#tool-finder-tool");
    await wizard.getByRole("button", { name: "Start Assessment" }).click();
    for (const band of ["1 – 100 Employees", "101 – 999 Employees", "1,000+ Employees"]) {
      await expect(wizard.getByRole("button", { name: band })).toBeVisible();
    }
    await expect(wizard.getByText(/1 – 25 Employees|500\+ Employees/)).toHaveCount(0);
  });

  test("an ATS seeker answers five questions: recruiting and stack, no core HR or payroll", async ({ page }) => {
    await page.goto("/en/tool-finder");
    const wizard = page.locator("#tool-finder-tool");
    await wizard.getByRole("button", { name: "Start Assessment" }).click();
    await wizard.getByRole("button", { name: "Continue" }).click(); // size → region
    await wizard.getByRole("button", { name: "Continue" }).click(); // region → goal
    await wizard.getByRole("button", { name: /Specialist ATS \/ Recruiting/ }).click();

    await expect(wizard.getByText("3 of 5")).toBeVisible();
    await wizard.getByRole("button", { name: "Continue" }).click();
    await expect(wizard.getByText("4 of 5")).toBeVisible();
    await expect(wizard.getByRole("heading", { name: /Recruiting \(ATS\) priorities/ })).toBeVisible();

    await wizard.getByRole("button", { name: "Continue" }).click();
    await expect(wizard.getByText("5 of 5")).toBeVisible();
    await expect(wizard.getByRole("button", { name: "Calculate Recommendations" })).toBeVisible();

    // Back goes straight to recruiting, then to the goal: core HR and payroll never appear.
    await wizard.getByRole("button", { name: "Previous question" }).click();
    await expect(wizard.getByText("4 of 5")).toBeVisible();
    await wizard.getByRole("button", { name: "Previous question" }).click();
    await expect(wizard.getByText("3 of 5")).toBeVisible();
  });
});

