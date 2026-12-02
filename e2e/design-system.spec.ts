import { expect, test } from "@playwright/test";

test.describe("design system preview", () => {
  test("renders headings, components and uses Inter", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.getByRole("heading", { level: 1, name: "VIT Carpool design system" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Primary", exact: true })).toBeVisible();
    await expect(page.getByLabel("Destination")).toBeVisible();
    await expect(page.getByRole("searchbox").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "My Travel Plans" })).toHaveAttribute("aria-current", "page");
    const font = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font).toContain("Inter");
  });

  test("keyboard focus shows a visible outline on the first button", async ({ page }) => {
    await page.goto("/design-system");
    const button = page.getByRole("button", { name: "Primary", exact: true });
    for (let i = 0; i < 60 && !(await button.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(button).toBeFocused();
    const outline = await button.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: s.outlineWidth };
    });
    expect(outline.style).not.toBe("none");
    expect(parseFloat(outline.width)).toBeGreaterThanOrEqual(2);
  });

  test("disabled buttons expose the disabled state", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.getByRole("button", { name: "Primary disabled" })).toBeDisabled();
  });

  test("has no horizontal overflow on a 375px mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/design-system");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test("home placeholder is branded and has no horizontal overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("VIT Carpool")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
