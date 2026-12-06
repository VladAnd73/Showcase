# QA report (run 1)

Build under test: commit 3079071 on the unit branch. Production build served by `scripts/serve.mjs`; deployed copy at http://localhost:8080.
Results: `bash scripts/check.sh` pass (unit tests, privacy scan self-test + scan, `npm audit`); `bash scripts/e2e.sh` pass in all four projects (desktop 1440x900, tablet 768x1024, phone 390x844, phone 360x740). Security audit: `docs/qa/security.md`.

## Verdict: pass (one minor defect open)

## Test plan: traceability

Tests are in `test/e2e/site.spec.mjs` (build), `test/e2e/smoke.spec.mjs` (scaffold) and `test/e2e/qa.spec.mjs` (added by QA), plus `test/unit/content.test.mjs`.

| AC | Covered by |
|---|---|
| AC-1, AC-2 | Manual: research.md lists 8+ sites with links; user-panel.md has three personas + synthesis, referenced from spec.md |
| AC-3 | unit test (10 title/employer/date triples) + site.spec "all roles ... present"; manual diff of `/index.md` against the public CV: every role, date range, bullet and location matches |
| AC-4 | site.spec "all roles, skills, education and languages"; manual number review (see below) |
| AC-5 | site.spec "first viewport shows ..." at all 4 widths |
| AC-6 | site.spec first viewport + no-JS test; JSON-LD `sameAs` in qa.spec |
| AC-7 | site.spec content test; manual check of tile and card text against the CV |
| AC-8, AC-9 | qa.spec "ids, single h1, time elements ..." (role ids, `<time datetime>`, all `#` links resolve, no duplicate ids, no percentages in skills) |
| AC-10 | site.spec "filter chips, compact view and copy email"; qa.spec "Cypress filter" (3 of 10 announced, Show all restores, all 10 visible) |
| AC-11, AC-12 | site.spec "works without JavaScript"; smoke "content is present with JavaScript disabled" |
| AC-13, AC-14 | qa.spec "head metadata and JSON-LD" (title <= 70, description <= 160, lang, viewport, canonical, twitter card, og:image 200 image/png 1200x630, ProfilePage/Person, no forbidden fields, only the allowed email) |
| AC-15 | qa.spec "robots, sitemap, llms.txt, index.md" |
| AC-16 | qa.spec 404 test (status, noindex, CSP) |
| AC-17 | qa.spec "no horizontal scroll with filter active and compact view on" at 4 widths, site.spec overflow test; screenshots reviewed (below) |
| AC-18 | site.spec tap targets >= 44px (phones); qa.spec body text >= 16px (role bullets, cards, summary; secondary meta is 14px by design.md) |
| AC-19 | site.spec axe light + dark on all viewports; qa.spec axe on 404 |
| AC-20 | site.spec keyboard test (desktop) |
| AC-21 | site.spec reduced-motion test |
| AC-22 | qa.spec weight budgets (HTML <= 60 KB, CSS <= 25 KB, JS <= 8 KB), zero third-party requests, no cookies. Lighthouse/CLS/LCP not measured (not available); page is static, system fonts, 28 KB HTML |
| AC-23, AC-24 | check.sh privacy scan + self-test (9 rules); site.spec AC-24 scan of served files |
| AC-25, AC-26 | site.spec headers + safe links; qa.spec no inline script/handler/style attr/forms, no CSP console violations |
| AC-27 | check.sh `npm audit`; exact versions verified; docs/qa/security.md |
| AC-28 | check.sh + e2e.sh run clean by QA |
| AC-29 | Manual: `curl -I localhost:8080` 200 with headers; server pid 132766 has PPID 1 (detached), files under `~/deployments/showcase/` |
| AC-30 | qa.spec "footer last-updated matches JSON-LD dateModified and sitemap lastmod"; site.spec print test (desktop) |

## Mutation checks (tests can fail)

- Removed the `id` from one role, added `style=""` and `onclick` to the h1 in `dist/index.html`: qa.spec "ids ..." and "weight/inline" tests failed. Restored.
- Stripped `datetime` from `<time>`: the "ids ..." test failed. Restored and rebuilt; all pass.
- The 16px and filter tests were first run against wrong selectors and failed; fixed to the real DOM (`.role-bullets`, `.role[data-match]`).

## Manual review (screenshots in `docs/qa/screenshots/`)

- `first-360.png`, `first-390.png`, `first-768.png`, `first-1440.png`: first viewport shows name, title, Timisoara, EU permit, Email/LinkedIn/GitHub, summary and the headline tiles (360 shows the first two tiles starting at the fold). Sticky two-row nav on phones, sticky identity column on desktop. Looks as design.md describes, no overlap or clipping.
- `filter-360.png`: filter chips, "3 of 10 roles use Cypress", matching role highlighted; career strip bars readable at 360px (the narrow bars for the two Waterford stints and Elster are tiny but labelled).
- `experience-360.png`: role cards readable, bullets wrap well.
- Number review: every figure on the page (2 h, 111, 65/9 weeks, ~20 min, 56 bugs, over half fixed, 7 projects, 8 workers, 115 GB, ~171k events/day, 56 redundant tests, team of 6, 3x) is in the public CV. K6 appears only on Homekey.ai; the undated Cloud Innovations stint is stated as such. No testimonials, logos, photos or skill levels.
- Privacy: no phone, address, DOB or other email in `/`, `/index.md`, `/llms.txt`, JSON-LD, sitemap.

## Defects

| ID | Severity | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| D-1 | Minor | Load any page in Chromium, open the console | No console errors | `Error with Permissions-Policy header: Unrecognized feature: 'interest-cohort'` on every response, because `scripts/headers.mjs` sends `interest-cohort=()` | Open. Fix: drop `interest-cohort=()` from `scripts/headers.mjs`, spec section 9 and `docs/architecture.md`, then delete the `interest-cohort` exclusion in `test/e2e/qa.spec.mjs` (AC-22/25/26 test). Not blocking. |

Observations, not defects: secondary text (meta, tags, chips) is 14px as design.md allows; production caching of assets (security.md S-3).

No open critical or major defects.
