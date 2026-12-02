import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

/** First declaration of each custom property wins (later @theme inline aliases only re-export names). */
const declarations = new Map<string, string>();
for (const [, name, value] of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
  if (!declarations.has(name)) declarations.set(name, value.trim());
}

/** Resolves a custom property through var() chains to a 6-digit hex color. */
export function resolveColor(name: string, seen = new Set<string>()): string {
  if (seen.has(name)) throw new Error(`Circular token reference: ${name}`);
  const value = declarations.get(name);
  if (value === undefined) throw new Error(`Unknown token: ${name}`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolveColor(ref[1], new Set(seen).add(name));
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hex) throw new Error(`Token ${name} is not a hex color: ${value}`);
  const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
  return `#${h.toLowerCase()}`;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two token names. */
export function contrast(fgToken: string, bgToken: string) {
  const a = luminance(resolveColor(fgToken));
  const b = luminance(resolveColor(bgToken));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export const hexOf = resolveColor;
