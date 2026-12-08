# M1 QA report, run 1

Verdict: **pass** (no blocking defects; 2 minor).

## Tested
- `bash scripts/check.sh`: all checks passed (build, privacy scan, PDF scan, npm audit 0).
- `bash scripts/e2e.sh`: 597 passed, 0 failed (311 skipped by project config).
- Built `dist/` served on :4199, Playwright at 360, 390, 768, 1440, light and dark, on `/`, `/work/`, `/work/agent-fleet/`, `/ai-agents/`, a 404 URL.
  - axe (wcag2a/aa, 21a/aa, 22aa): 0 serious/critical on all 40 combinations.
  - `scrollWidth == innerWidth` everywhere. `main` margins equal (1440: 280/280, width 880; 768: 32/32).
  - Site bar: 57px one row at 768/1440, 97px (two rows) at 360/390; identical on all five pages at 1440. Bar items at 360/390 are all >= 44x44. Footer "Back to top" present on every page.
  - Home "On this page": About, AI work, Experience, Skills, Education, Contact; sticky top 0, 45px; `#about` exists. Section links land below the row at 360 and 1440 except the last sections, where the page cannot scroll further.
  - Stats: font-family equals body, word-spacing 0px; "65 in 9 weeks" renders with normal gaps.
  - CSP header unchanged (`scripts/headers.mjs` last touched in S06, before this project). Served sizes: CSS 25238 B (<= 30 KB), JS 5846 B total (<= 10 KB).
- Screenshots: `milestones/M1/{home,case}-{360,1440}-{light,dark}.png`. Home 1440 light compared with `screenshots/home-1440-light.png`: palette, buttons, cards, stats match.

## Defects
1. minor: the built hero meta line uses "·" separators; the approved screenshot shows check-mark icons. Steps: open `/` at 1440. Expected: check marks as in `screenshots/home-1440-*.png`. Actual: dots. Check design.md before deciding whether to fix.
2. minor: at 1440, clicking Contact (page bottom) leaves "Education" as `aria-current` in the section row, because Contact cannot reach the top. Expected: Contact marked current. Cosmetic.

Not covered: `deploy-local.sh` / `ss -ltn` (S02) was not run, which needs a Docker deploy.
