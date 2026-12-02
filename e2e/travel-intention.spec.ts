import { expect, test, type Page } from "@playwright/test";

const PATH = "/travel-intentions/new";

/** YYYY-MM-DD in India time, `offsetDays` from now. Mirrors the app rule, computed independently. */
function istDate(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(Date.now() + offsetDays * 86_400_000),
  );
  return parts;
}

/** The form's own alert (Next also renders a global route-announcer with role=alert). */
const formAlert = (page: Page) => page.getByRole("form", { name: "Create travel intention" }).getByRole("alert");
const submit = (page: Page) => page.getByRole("button", { name: "Find Compatible Travellers" });
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function fillValid(page: Page, to = "Chennai Airport") {
  await page.getByLabel("Destination", { exact: true }).fill(to);
  await page.getByLabel("Travel date").fill(istDate(3));
  await page.getByLabel("Departure time").fill("06:30");
}

test.describe("desktop 1440x1000", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("shows the sidebar (not the tab bar) with the right item selected", async ({ page }) => {
    await page.goto(PATH);
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveText(["Dashboard", "Explore", "My Travel Plans", "Profile"]);
    await expect(nav.getByRole("link", { name: "My Travel Plans" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("navigation", { name: "Primary" })).toHaveCount(1); // tab bar is display:none
    const sidebarWidth = await nav.evaluate((el) => el.parentElement!.getBoundingClientRect().width);
    expect(sidebarWidth).toBe(256);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test("shows the heading, explanation, no-booking notice and defaults", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1, name: "Create travel intention" })).toBeVisible();
    await expect(page.getByRole("note")).toContainText("does not book transport");
    await expect(page.getByLabel("Starting location")).toHaveValue("VIT Vellore");
    await expect(page.getByText("Total students travelling (including you)")).toBeVisible();
    await expect(page.getByRole("switch", { name: "Flexible timing" })).toHaveAttribute("aria-checked", "false");
  });

  test("empty submit focuses the first invalid field and announces an error summary", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).click();
    await expect(formAlert(page)).toContainText("Enter a destination.");
    await expect(page.getByLabel("Destination", { exact: true })).toBeFocused();
    await expect(page.getByLabel("Destination", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await page.getByRole("link", { name: "Choose a travel date." }).click();
    await expect(page.getByLabel("Travel date")).toBeFocused();
  });

  test("rejects a past date (India time) and accepts tomorrow", async ({ page }) => {
    await page.goto(PATH);
    await fillValid(page);
    await page.getByLabel("Travel date").fill(istDate(-1));
    await submit(page).click();
    await expect(page.getByLabel("Travel date")).toHaveAccessibleDescription(/can't be in the past \(India time\)/);
    await page.getByLabel("Travel date").fill(istDate(1));
    await submit(page).click();
    await expect(page.getByRole("heading", { name: "Preview of your travel intention" })).toBeVisible();
  });

  test("completes the whole form with the keyboard for switch, chips, stepper and submit", async ({ page }) => {
    await page.goto(PATH);
    await fillValid(page);

    await page.getByRole("switch", { name: "Flexible timing" }).focus();
    await page.keyboard.press("Space");
    await expect(page.getByRole("switch", { name: "Flexible timing" })).toHaveAttribute("aria-checked", "true");

    await page.getByRole("radio", { name: "1 hour" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "2 hours" })).toBeChecked();

    await page.getByRole("button", { name: "Increase" }).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("group", { name: /Total students/ }).locator("output")).toHaveText("3");

    await page.getByLabel("Additional preferences or notes").focus();
    await page.keyboard.type("Two suitcases");

    await submit(page).focus();
    await page.keyboard.press("Enter");

    const panel = page.getByRole("region", { name: "Preview of your travel intention" });
    await expect(panel).toBeFocused();
    await expect(panel).toContainText("Flexible: ± 120 minutes");
    await expect(panel).toContainText("3 (including you)");
    await expect(panel).toContainText("Two suitcases");
  });

  test("a valid submission is a demonstration: nothing is sent or saved, no fake matches", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => requests.push(`${r.method()} ${new URL(r.url()).pathname}`));
    await page.goto(PATH);
    await page.waitForLoadState("networkidle");
    const before = requests.length;
    await fillValid(page);
    await submit(page).click();

    const panel = page.getByRole("region", { name: "Preview of your travel intention" });
    await expect(panel).toContainText("Demonstration only");
    await expect(panel).toContainText("nothing has been saved or submitted");
    await expect(panel).toContainText("no travellers have been matched");
    await expect(page.getByText(/booked!|confirmed|match(es)? found|successfully/i)).toHaveCount(0);
    await page.waitForTimeout(300);
    const after = requests.slice(before).filter((r) => !r.startsWith("GET "));
    expect(after, `unexpected writes: ${after.join(", ")}`).toEqual([]);

    await page.getByRole("button", { name: "Edit details" }).click();
    await expect(page.getByLabel("Destination", { exact: true })).toHaveValue("Chennai Airport");
  });

  test("supports both directions: swap, and a journey that ends at VIT", async ({ page }) => {
    await page.goto(PATH);
    await page.getByLabel("Destination", { exact: true }).fill("Chennai Airport");
    await page.getByRole("button", { name: "Swap locations" }).click();
    await expect(page.getByLabel("Starting location")).toHaveValue("Chennai Airport");
    await expect(page.getByLabel("Destination", { exact: true })).toHaveValue("VIT Vellore");
    await page.getByLabel("Travel date").fill(istDate(2));
    await page.getByLabel("Departure time").fill("09:15");
    await submit(page).click();
    await expect(page.getByText("Chennai Airport → VIT Vellore")).toBeVisible();
  });

  test("navigation links resolve (no 404) and My Travel Plans leads back to the form", async ({ page }) => {
    await page.goto(PATH);
    for (const [name, heading] of [["Dashboard", "Dashboard"], ["Explore", "Explore"], ["Profile", "Profile"]] as const) {
      await page.getByRole("link", { name, exact: true }).click();
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
    }
    await page.getByRole("link", { name: "My Travel Plans" }).click();
    await page.getByRole("link", { name: "Create travel intention" }).click();
    await expect(page).toHaveURL(new RegExp(`${PATH}$`));
  });
});

test.describe("mobile 375x812", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test("shows the bottom tab bar (not the sidebar) with 44px+ targets", async ({ page }) => {
    await page.goto(PATH);
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveText(["Dashboard", "Explore", "My Travel Plans", "Profile"]);
    await expect(nav.getByRole("link", { name: "My Travel Plans" })).toHaveAttribute("aria-current", "page");
    const box = await nav.boundingBox();
    expect(box!.y + box!.height).toBeCloseTo(812, 0); // pinned to the bottom of the viewport
    for (const link of await nav.getByRole("link").all()) {
      const b = (await link.boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.width).toBeGreaterThanOrEqual(44);
    }
  });

  test("has no horizontal overflow in the initial, error, flexible and demonstration states", async ({ page }) => {
    await page.goto(PATH);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await submit(page).click();
    await expect(formAlert(page)).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole("switch", { name: "Flexible timing" }).click();
    await expect(page.getByRole("radio", { name: "2 hours" })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await fillValid(page, "A very long destination name that should wrap instead of overflowing the narrow screen width");
    await submit(page).click();
    await expect(page.getByRole("heading", { name: "Preview of your travel intention" })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test("keeps the primary action reachable above the tab bar and form controls at 44px+", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).scrollIntoViewIfNeeded();
    const action = (await submit(page).boundingBox())!;
    const bar = (await page.getByRole("navigation", { name: "Primary" }).boundingBox())!;
    expect(action.y + action.height).toBeLessThanOrEqual(bar.y); // not hidden behind the tab bar
    expect(action.width).toBeGreaterThan(280); // full width of the card
    for (const name of ["Increase", "Decrease", "Swap locations"]) {
      const b = (await page.getByRole("button", { name }).boundingBox())!;
      expect(b.height, name).toBeGreaterThanOrEqual(44);
    }
    await page.getByRole("switch", { name: "Flexible timing" }).click();
    for (const radio of await page.getByRole("radio").all()) {
      const b = (await radio.locator("xpath=following-sibling::span").boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("completes the workflow on mobile", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).tap();
    await expect(page.getByLabel("Destination", { exact: true })).toBeFocused();
    await fillValid(page);
    await submit(page).tap();
    await expect(page.getByRole("region", { name: "Preview of your travel intention" })).toContainText("Demonstration only");
  });
});

for (const timezoneId of ["America/Los_Angeles", "Pacific/Kiritimati", "UTC"]) {
  test.describe(`browser timezone ${timezoneId}`, () => {
    test.use({ timezoneId, viewport: { width: 1440, height: 1000 } });

    test("date rules follow India time, not the browser timezone", async ({ page }) => {
      await page.goto(PATH);
      await expect(page.getByLabel("Travel date")).toHaveAttribute("min", istDate(0));
      await fillValid(page);
      await page.getByLabel("Travel date").fill(istDate(-1));
      await submit(page).click();
      await expect(page.getByLabel("Travel date")).toHaveAccessibleDescription(/past \(India time\)/);
      await page.getByLabel("Travel date").fill(istDate(1));
      await submit(page).click();
      await expect(page.getByRole("heading", { name: "Preview of your travel intention" })).toBeVisible();
    });
  });
}

// ---- Regression tests for the visual-review fixes (#1-#9) ----

test.describe("visual fixes: desktop 1440x1000", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("#1 the primary action is fully inside the initial viewport", async ({ page }) => {
    await page.goto(PATH);
    const b = (await submit(page).boundingBox())!;
    expect(b.y).toBeGreaterThan(0);
    expect(b.y + b.height).toBeLessThanOrEqual(1000);
    await expect(submit(page)).toBeInViewport({ ratio: 1 });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test("#2 the how-it-works column is sticky and never overflows its sticky offset", async ({ page }) => {
    await page.goto(PATH);
    const column = page.getByRole("heading", { name: "How matching will work" }).locator("xpath=ancestor::section/..");
    expect(await column.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
    expect(await column.evaluate((el) => getComputedStyle(el).top)).toBe("32px");
    // With the error summary the page is taller, so the column pins at 32px while the form scrolls.
    await submit(page).click();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const top = await column.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    expect(top).toBeLessThanOrEqual(32);
    expect(top).toBeGreaterThanOrEqual(0);
  });

  test("#3 Route and When columns share the same left and right edges", async ({ page }) => {
    await page.goto(PATH);
    const edge = async (id: string) => page.locator(id).evaluate((el) => ({ l: Math.round(el.getBoundingClientRect().left), r: Math.round(el.getBoundingClientRect().right) }));
    const [from, dest, date, time] = [await edge("#ti-from"), await edge("#ti-to"), await edge("#ti-date"), await edge("#ti-time")];
    expect(date).toEqual(from);
    expect(time).toEqual(dest);
  });

  test("#4 date and time show their own icons above the field and muted empty text", async ({ page }) => {
    await page.goto(PATH);
    for (const id of ["#ti-date", "#ti-time"]) {
      const input = page.locator(id);
      expect(await input.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(100, 116, 139)"); // muted, like a placeholder
      const icon = input.locator("xpath=preceding-sibling::span[1]");
      expect(await icon.evaluate((el) => getComputedStyle(el).zIndex)).toBe("10"); // painted above the positioned input
      await expect(icon.locator("svg")).toBeVisible();
    }
    await page.getByLabel("Travel date").fill(istDate(2));
    await page.getByLabel("Departure time").fill("06:30");
    for (const id of ["#ti-date", "#ti-time"]) {
      expect(await page.locator(id).evaluate((el) => getComputedStyle(el).color)).toBe("rgb(15, 23, 42)"); // real value: primary text
    }
  });

  test("#5 a focused invalid field keeps red border and outline", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).click();
    const dest = page.getByLabel("Destination", { exact: true });
    await expect(dest).toBeFocused();
    const style = await dest.evaluate((el) => { const s = getComputedStyle(el); return { border: s.borderTopColor, outline: s.outlineColor, width: s.outlineWidth }; });
    expect(style.border).toBe("rgb(185, 28, 28)");
    expect(style.outline).toBe("rgb(185, 28, 28)");
    expect(parseFloat(style.width)).toBeGreaterThanOrEqual(2);
    // valid + focused still uses the teal focus color
    await page.getByLabel("Starting location").focus();
    expect(await page.getByLabel("Starting location").evaluate((el) => getComputedStyle(el).borderTopColor)).toBe("rgb(13, 148, 136)");
  });

  test("#6 inline errors are 14px while helper text stays 12px", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).click();
    expect(await page.locator("#ti-to-message").evaluate((el) => getComputedStyle(el).fontSize)).toBe("14px");
    expect(await page.locator("#ti-date-message").evaluate((el) => getComputedStyle(el).fontSize)).toBe("14px");
    const helper = page.getByText("Either end can be VIT Vellore.");
    expect(await helper.evaluate((el) => getComputedStyle(el).fontSize)).toBe("12px");
  });

  test("keyboard: every Tab stop on an input shows a visible focus ring (incl. the native picker buttons)", async ({ page }) => {
    await page.goto(PATH);
    await page.locator("#ti-from").focus();
    const stops: string[] = [];
    for (let i = 0; i < 12; i++) {
      const r = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        const s = getComputedStyle(a);
        return { id: a.id || a.tagName, isInput: a.tagName === "INPUT", style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
      });
      if (r.isInput) {
        expect(r.style, `no focus ring on tab stop #${i} (${r.id})`).not.toBe("none");
        expect(r.width, r.id).toBeGreaterThanOrEqual(2);
      }
      stops.push(r.id);
      await page.keyboard.press("Tab");
    }
    // date and time are each reached more than once (month/day/year + picker button); all of them are covered above
    expect(stops.filter((s) => s === "ti-date").length).toBeGreaterThan(1);
    expect(stops.filter((s) => s === "ti-time").length).toBeGreaterThan(1);
  });

  test("#9 desktop heading stays 32px", async ({ page }) => {
    await page.goto(PATH);
    expect(await page.getByRole("heading", { level: 1 }).evaluate((el) => getComputedStyle(el).fontSize)).toBe("32px");
  });
});

test.describe("visual fixes: mobile 375x812", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test("#7 tab bar icons and labels align across items; accessible names unchanged", async ({ page }) => {
    await page.goto(PATH);
    const nav = page.getByRole("navigation", { name: "Primary" });
    const items = await nav.getByRole("link").evaluateAll((links) =>
      links.map((a) => ({ name: a.textContent, iconY: Math.round(a.querySelector("svg")!.getBoundingClientRect().top), labelY: Math.round(a.querySelector("span")!.getBoundingClientRect().top) })),
    );
    expect(items.map((i) => i.name)).toEqual(["Dashboard", "Explore", "My Travel Plans", "Profile"]);
    expect(new Set(items.map((i) => i.iconY)).size).toBe(1);
    expect(new Set(items.map((i) => i.labelY)).size).toBe(1);
    await expect(nav.getByRole("link", { name: "My Travel Plans" })).toHaveAccessibleName("My Travel Plans");
  });

  test("#8 all three flexibility chips sit on one row, 44px+ tall, with no clipping", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("switch", { name: "Flexible timing" }).click();
    const chips = await page.getByRole("radio").evaluateAll((radios) =>
      radios.map((r) => { const el = r.nextElementSibling as HTMLElement; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), clipped: el.scrollWidth > el.clientWidth }; }),
    );
    expect(chips).toHaveLength(3);
    expect(new Set(chips.map((c) => c.top)).size).toBe(1); // one row
    for (const c of chips) { expect(c.h).toBeGreaterThanOrEqual(44); expect(c.w).toBeGreaterThanOrEqual(44); expect(c.clipped).toBe(false); expect(c.right).toBeLessThanOrEqual(375); }
    // selecting each chip (with its check icon) must still fit
    for (const name of ["30 min", "1 hour", "2 hours"]) {
      await page.getByRole("radio", { name }).check({ force: true });
      const sel = await page.getByRole("radio", { name }).evaluate((r) => { const el = r.nextElementSibling as HTMLElement; return { clipped: el.scrollWidth > el.clientWidth, top: Math.round(el.getBoundingClientRect().top) }; });
      expect(sel.clipped, name).toBe(false);
      expect(sel.top).toBe(chips[0].top);
    }
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test("#9 mobile heading is 24px and stays on one line", async ({ page }) => {
    await page.goto(PATH);
    const h1 = page.getByRole("heading", { level: 1 });
    expect(await h1.evaluate((el) => getComputedStyle(el).fontSize)).toBe("24px");
    expect(await h1.evaluate((el) => Math.round(el.getBoundingClientRect().height))).toBeLessThanOrEqual(32);
  });

  test("bottom of the page clears the tab bar, in the error state too", async ({ page }) => {
    await page.goto(PATH);
    await submit(page).tap();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const bar = (await page.getByRole("navigation", { name: "Primary" }).boundingBox())!;
    const last = (await page.getByText("Matching isn't live yet").boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(bar.y);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
