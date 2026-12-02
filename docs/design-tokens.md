# Design tokens

**Status: provisional.** Source is the Figma file "VIT Carpool – UI Design"
(Design System page). These values were transcribed from the tokens reported
earlier in the project and have **not been freshly re-verified** against the
live Figma file because the Figma MCP hit its Starter-plan call limit. Re-check
against Figma when access is available.

## Layers (all in `src/app/globals.css`)

| Layer | Names | Notes |
|---|---|---|
| Primitives | `--color-vit-navy-*`, `--color-vit-teal-*`, `--color-vit-gray-*`, `--color-vit-{green,amber,red}-*` | Namespaced with `vit-`. Tailwind's own palette is **not** overridden. |
| Semantic | `--color-bg-*`, `--color-text-*`, `--color-border-*`, `--color-icon-*`, `--color-status-*` | Same names as the Figma variable code syntax, e.g. `var(--color-bg-primary)`. |
| Utilities | `bg-surface-*`, `text-content-*`, `border-line-*`, `text-icon-*`, `bg-status-*` | Friendly Tailwind names that alias the semantic layer. |
| Type | `text-display`, `text-h1..h3`, `text-body-lg/body/body-sm`, `text-label-lg/label/label-sm`, `text-caption` | Inter; size, line height and weight bundled per style. |
| Radius | `rounded-vit-{sm,md,lg,xl,full}` | 4 / 8 / 12 / 16 / 999 px. Tailwind's `rounded-*` unchanged. |
| Shadow | `shadow-vit-{card,raised,overlay}` | Figma Elevation 1 / 2 / 3. |
| Spacing | Tailwind defaults | Figma 4/8/12/16/24/32/48/64 = Tailwind `1/2/3/4/6/8/12/16`. |

Light theme only (no dark mode yet).

## Accessibility checks

`src/design/contrast.test.ts` reads the real tokens from `globals.css`, resolves
the `var()` chains and asserts WCAG AA for the combinations the components use:
4.5:1 for text and 3:1 for field borders, focus indicators and meaningful icons.
Disabled controls are exempt under WCAG. An axe-core e2e check
(`e2e/a11y.spec.ts`) verifies the rendered pages.

### Deviation from Figma

Figma's `color/border/strong` (gray-300) is only ~1.5:1 against white, which
fails WCAG 1.4.11 for text input and search field boundaries. The code uses a
new `--color-border-input` (gray-500, ~4.8:1, utility `border-line-input`) for
fields. **Update the Figma Input/Search Field stroke to match.**
