# M1 review: CI, multi-page site, theme and case studies

Converge run 2, 2026-12-06, on main at 644339f (plus QA report commits; no product or test change).

## Delivered against the goal

| Goal part | Status | Evidence |
|-----------|--------|----------|
| A PR runs check.sh and e2e.sh in GitHub Actions | Delivered (S01) | `.github/workflows/ci.yml`: both scripts on `pull_request` and push to main, SHA-pinned, `contents: read` (M1-qa.md run 1) |
| Every page has one site header | Delivered (S02) | one `header.site-header` on /, /work/, a case study at 360/390/768/1440 (M1-qa.md run 1) |
| Auto/Light/Dark without a flash and without a CSP change | Delivered (S03) | theme.spec no-flash and CSP tests pass; CSP stays `script-src 'self'; style-src 'self'` |
| /work/ plus six case studies from the public CV, linked from the home cards | Delivered (S04) | sitemap has / , /work/ and six studies; five home AI cards link to their study, the knowledge-base card has none (as specified); check.sh content tests pass |
| All pages pass the generic SEO, CSP, axe, overflow, budget and privacy e2e at 360/390/768/1440 | **Not met** | `bash scripts/e2e.sh`: 447 passed, **2 failed**, 211 skipped |

check.sh passes (49 unit tests, build, privacy scan with self-test, npm audit 0).

## QA summary

30 QA runs, all identical (runs 2-30 tested the same code as run 1).

- **Defect 1, blocking.** Two desktop-1440 tests in `test/e2e/theme.spec.mjs` (:239 AC-15 reduced motion, :309 design §1/§2.4 cards) fail with `locator('.card-link') resolved to 6 elements`. S03's tests inject a sample `a.card-link[href="#"]`; S04 then added five real `.card-link` links to home. Each slice was green alone; the merge of the two made the unscoped locator ambiguous. Product code is fine, but CI fails on every PR until this is fixed.
- **Defect 2, minor.** "about 2 h" wraps onto two lines in the first home hero fact tile at 390. Cosmetic.

## New slices

| ID | Milestone | Why |
|----|-----------|-----|
| S07 | M1 (blocking) | Defect 1. Scope every `.card-link` locator in theme.spec.mjs to the injected sample (`a.card-link[href="#"]`). Test-only, one file, no assertion weakened. Makes e2e.sh, and so CI, green. After S04; disjoint from S05. |
| S08 | M2 | Defect 2. Keep the hero fact value on one line at 360/390, with an e2e assertion. Polish, so it goes to the next milestone. Touches `main.css` and a new spec only. |

M1 stays open until S07 is merged; then another milestone unit re-runs QA.

## What to look at in the demo

- After S07: `bash scripts/e2e.sh` reports 0 failed, and the CI run on the S07 PR is green (the first green CI run with all M1 slices in).
- Theme toggle at 1440 with "reduce motion" on: cards do not lift, the case-study link arrow does not move.
- Home → each of the five "Read the case study" links → previous/next → /work/; heroku-to-eks is reachable from /work/ only, by design.
- Home at 390: the "about 2 h" wrap (defect 2), to decide if S08 is worth doing.

## Retro

- **Loop.** QA ran 30 times on the same code. The qa step's only check was `swary:new-commits`, which every QA report commit satisfies, so qa→converge kept routing back to qa without converge producing slices. Change: qa should hand to converge after one run whose verdict is fail (it does now, per the flow comment), and the coordinator should stop a qa loop whose diff outside `docs/` is empty for two runs in a row.
- **Cross-slice tests.** S03 ‖ S04 were disjoint by file (decision D4) but not by DOM: S03's tests assumed `.card-link` was unique on home. Playbook change: when two parallel slices share a CSS class contract, tests on either side must scope their locators to their own fixtures (e.g. an injected sample with a unique attribute), and the second slice to merge must run the full e2e on the merged result before merging.
- No escalations.
