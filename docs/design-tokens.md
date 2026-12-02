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
