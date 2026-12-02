import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, hexOf } from "./contrast";

describe("contrast helper", () => {
  it("matches known WCAG values", () => {
    expect(contrast("--color-vit-gray-900", "--color-bg-page")).toBeGreaterThan(15);
    // slate-500 on white is 4.76:1
    expect(contrast("--color-vit-gray-500", "--color-bg-page")).toBeCloseTo(4.76, 1);
    expect(hexOf("--color-bg-page")).toBe("#ffffff");
    expect(hexOf("--color-text-brand")).toBe("#0f1f3d");
  });

  it("throws on unknown tokens instead of passing silently", () => {
    expect(() => contrast("--color-does-not-exist", "--color-bg-page")).toThrow("Unknown token");
  });
});

/** [foreground, background, where it is used] */
type Pair = [string, string, string];

// WCAG 1.4.3: normal text needs 4.5:1.
const textPairs: Pair[] = [
  ["--color-text-primary", "--color-bg-page", "body text"],
  ["--color-text-primary", "--color-bg-subtle", "body text on subtle surface"],
  ["--color-text-secondary", "--color-bg-page", "secondary text, helper text"],
  ["--color-text-secondary", "--color-bg-subtle", "secondary text on subtle surface"],
  ["--color-text-secondary", "--color-bg-muted", "nav hover, Completed badge"],
  ["--color-text-muted", "--color-bg-page", "placeholder, captions"],
  ["--color-text-muted", "--color-bg-subtle", "placeholder page note"],
  ["--color-text-brand", "--color-bg-page", "headings, secondary button"],
  ["--color-text-brand", "--color-bg-subtle", "headings on subtle surface"],
  ["--color-text-brand", "--color-bg-primary-subtle", "secondary button hover, avatar"],
  ["--color-text-accent", "--color-bg-page", "accent text"],
  ["--color-text-accent", "--color-bg-accent-subtle", "selected nav item, Open badge"],
  ["--color-text-on-primary", "--color-bg-primary", "primary button"],
  ["--color-text-on-primary", "--color-bg-primary-hover", "primary button hover"],
  ["--color-status-success-text", "--color-status-success-bg", "success status"],
  ["--color-status-warning-text", "--color-status-warning-bg", "Few Seats badge"],
  ["--color-status-danger-text", "--color-status-danger-bg", "Full badge"],
  ["--color-status-danger-text", "--color-bg-page", "field error message"],
];

// WCAG 1.4.11: UI component boundaries, focus indicators and meaningful icons need 3:1.
const uiPairs: Pair[] = [
  ["--color-border-input", "--color-bg-page", "text input and search field border"],
  ["--color-border-focus", "--color-bg-page", "focus ring / focused field border"],
  ["--color-border-focus", "--color-bg-subtle", "focus ring on subtle surface"],
  ["--color-border-danger", "--color-bg-page", "error field border"],
  ["--color-border-primary", "--color-bg-page", "secondary button border"],
  ["--color-bg-primary", "--color-bg-page", "primary button boundary"],
  ["--color-icon-default", "--color-bg-page", "nav and field icons"],
  ["--color-icon-muted", "--color-bg-page", "search icon"],
  ["--color-icon-accent", "--color-bg-accent-subtle", "selected nav icon"],
  ["--color-bg-control-off", "--color-bg-page", "switch track (off)"],
  ["--color-bg-accent", "--color-bg-page", "switch track (on)"],
  ["--color-bg-page", "--color-bg-control-off", "switch knob on off-track"],
  ["--color-bg-page", "--color-bg-accent", "switch knob on on-track"],
  ["--color-border-focus", "--color-bg-accent-subtle", "selected chip border"],
];

describe("components use the accessible field border token", () => {
  it.each(["TextInput", "SearchField", "Textarea", "Stepper", "ChipGroup"])("%s uses border-line-input, not border-line-strong", (name) => {
    const src = readFileSync(`src/components/ui/${name}.tsx`, "utf8");
    expect(src).toContain("border-line-input");
    expect(src).not.toContain("border-line-strong");
  });
});

describe("WCAG AA contrast of design tokens", () => {
  it.each(textPairs)("text %s on %s (%s) >= 4.5:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(uiPairs)("non-text %s on %s (%s) >= 3:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});
