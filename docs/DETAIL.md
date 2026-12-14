# Deep Contrast

A restrained, high-contrast light & dark theme for DeepSeek Harness. One
deliberate palette, two variants of the same design system, and a single
half-shaded circle in the sidebar foot to switch between them.

| Light | Dark |
| --- | --- |
| ![Deep Contrast light mode](../art/light.png) | ![Deep Contrast dark mode](../art/dark.png) |

## Design rules

- **Contrast with intent.** Primary text clears 15:1 against its surface in
  both modes; secondary clears 8:1; every color still used for reading text
  meets WCAG AA (4.5:1) or better. These commitments are executable tests
  (`pnpm test`), not aspirations.
- **One accent.** A single deep indigo carries interactivity — links, focus,
  selection, primary buttons. State colors (error, success, warn, idle)
  appear only as states.
- **Two variants, one system.** Light and dark are the same semantic palette
  re-tuned for their base: identical roles, identical hierarchy.
- **Nothing neon.** Muted-but-distinct syntax colors, hairline borders, no
  gradients, no glows.

## Switching

Click the half-shaded circle at the foot of the sidebar (next to Settings) to
flip to the opposite scheme. Until you use it, the UI follows your operating
system, and Settings → Appearance (Light / Dark / System) stays fully
functional — Deep Contrast layers its palette over whichever mode is active.
Choices persist in the Harness settings; switching never needs a reload, and
removing the bundle restores the stock palette.

## Scope

Deep Contrast recolors through the Harness's semantic token layer only
(`--dsw-*` aliases, `--dsw-specific-*` chrome tokens, and `--shiki-*` syntax
tokens), so every Harness component keeps behaving exactly as designed. There
is no configuration: to tune the theme, fork and edit `src/palette.ts`, where
every role carries its light and dark value side by side.
