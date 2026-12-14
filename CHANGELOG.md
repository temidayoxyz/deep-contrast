# Changelog

## 0.2.0 — 2026-12-14

Ecosystem quality overhaul (branch `ecosystem-overhaul`).

### Fixed

- Dark-mode text on the accent measured 2.07:1 (white on the lifted light
  blue) — primary buttons, links on accent fills, and brand-inverted text now
  use ink (`#010409`), clearing WCAG AA on accent and hover fills in both
  modes.
- The theme-change bridge subscription is now owned by a `ctx.effect`, so
  plugin disposal unsubscribes it with the rest of the plugin lifetime
  (previously registered bare despite the comment claiming otherwise).
- The `state-idle-primary` token is now covered by the palette instead of
  leaking the stock color into the custom theme.

### Changed

- Theme snapshots are cached in the store bridge, giving
  `useSyncExternalStore` a stable reference between changes.
- Toggle gains an active state and a `prefers-reduced-motion` guard.
- Source imports normalized to `.ts` extensions so the pure modules run
  under Node's type stripping in tests.
- `engines.dsh` declared (`^0.3.0-rc.2`); bundle `meta` title/description
  added (`locale/en.json`) with a Plugins-page detail document
  (`docs/DETAIL.md`).
- README install flow corrected (no unverifiable CLI claims) and a testing
  section documenting the encoded contrast commitments.

### Tests

- New suites pin the documented contrast ratios (primary ≥ 15:1, secondary
  ≥ 8:1, reading text and syntax ≥ 4.5:1), token-override integrity, locale
  parity, and manifest wiring. 20 tests, all passing.
