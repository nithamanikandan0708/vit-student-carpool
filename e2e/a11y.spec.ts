import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/", "/design-system", "/dashboard", "/explore", "/travel-intentions", "/profile"];

for (const path of pages) {
  test(`axe: no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.any[0]?.message ?? n.failureSummary)),
    }));
    expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
  });
}

test("axe: mobile viewport has no WCAG A/AA violations on the design system preview", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/design-system");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

const NEW = "/travel-intentions/new";
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function violations(page: import("@playwright/test").Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return r.violations.map((v) => ({ id: v.id, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.any[0]?.message ?? n.failureSummary)) }));
}

for (const [label, viewport] of [["desktop", { width: 1440, height: 1000 }], ["mobile", { width: 375, height: 812 }]] as const) {
  test.describe(`axe: create travel intention (${label})`, () => {
    test.use({ viewport });

    test("initial state", async ({ page }) => {
      await page.goto(NEW);
      expect(await violations(page)).toEqual([]);
    });

    test("validation error state", async ({ page }) => {
      await page.goto(NEW);
      await page.getByRole("button", { name: "Find Compatible Travellers" }).click();
      await expect(page.getByRole("form", { name: "Create travel intention" }).getByRole("alert")).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });

    test("flexible timing on, stepper at maximum", async ({ page }) => {
      await page.goto(NEW);
      await page.getByRole("switch", { name: "Flexible timing" }).click();
      for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Increase" }).click(); // 1 -> 6
      await expect(page.getByRole("button", { name: "Increase" })).toHaveAttribute("aria-disabled", "true");
      expect(await violations(page)).toEqual([]);
    });

    test("demonstration state", async ({ page }) => {
      await page.goto(NEW);
      await page.getByLabel("Destination", { exact: true }).fill("Chennai Airport");
      await page.getByLabel("Travel date").fill("2099-01-05");
      await page.getByLabel("Departure time").fill("06:30");
      await page.getByRole("button", { name: "Find Compatible Travellers" }).click();
      await expect(page.getByRole("heading", { name: "Preview of your travel intention" })).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });
  });
}
