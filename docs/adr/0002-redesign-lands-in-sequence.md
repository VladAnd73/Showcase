# ADR-0002: The redesign lands in sequence on the existing stylesheet

Status: accepted (showcase-redesign architect, 2026-12-07)

## Context

The redesign changes the page shell (frame, navigation) and the look (tokens, buttons, stats, cards). Both live in `src/styles/main.css` and `src/render/page.mjs`. The swary slicing rules prefer parallel slices with disjoint files. `test/e2e/qa.spec.mjs` caps served CSS at 25 KB while the site already serves 25.5 KB, and `test/e2e/theme.spec.mjs`, which pins the old card and stat styles, is being edited by showcase-v2 S10 (issue #27) at the same time.

## Decision

Land the redesign as a short chain on the existing files: budget alignment (CSS 30 KB, JS 10 KB) first, then frame and navigation, then the look, which starts only after S10 has merged. The deploy-host change runs beside the budget slice. No new stylesheet split and no feature flag.

## Consequences

- Critical path of three merges; between frame and look the site is centred but keeps the old colours and mono stats, a valid state to ship.
- One slice at a time owns `main.css`, so the look slice can delete old rules instead of overriding them, which keeps the CSS under 30 KB.
- Test edits for the old style happen once, in the look slice, after S10, so the two projects never edit `theme.spec.mjs` at the same time.

## Rejected

- **Split `main.css` into per-component files** so frame and look run in parallel: more files and a new concatenation order to maintain, for one saved merge; the two slices would still collide in `page.mjs` and in the tests.
- **A new stylesheet behind a switch, swapped in at the end**: two full stylesheets in the repo during the milestone, the budget counted twice, and nothing visible to the operator until the last slice.
- **Restyle first, frame later**: the stat and card restyle is blocked by S10, while the frame (four of the five operator points) is not.
