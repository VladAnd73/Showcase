# M2 review: AI agents page and CV download

Converge run 1, 2026-12-07, on main at a06e08b plus the QA report commit (f4ecbd3; no product change).

## Delivered against the goal

| Goal part | Status | Evidence |
|-----------|--------|----------|
| /ai-agents/ explains the sliced agent process from a dated transcription of the flow files | Delivered (S05) | Page has summary, four stages with "Operator" gates, steps table, checks, limits, problems, evidence links; source note "snapshot 2026-12-06" (M2-qa.md). S05 log: flow files re-read, no difference from spec 6 |
| No private path, amount or profile string on that page | Delivered (S05) | dist-only `local-path` rule in `privacy-scan.mjs`; QA grep found only the prose "No amounts are published" |
| Header, hero and contact offer a CV PDF generated at build time from `src/content.mjs` | Delivered (S06) | `dist/cv/vlad-andrita-cv.pdf`, 7914 bytes, byte-identical across builds, served 200 `application/pdf` with security headers; "Download CV" link 3× on home, in the header of every page |
| check.sh fails on a phone number, date of birth or foreign email in the PDF's text, info or links | Delivered (S06) | `pdf-scan.mjs` scans all three fields; its self-test proves 21 generated bad PDFs fail; mutation check in the S06 log |
| Carried from M1: hero fact values on one line at 360/390 | Delivered (S08) | `home-facts.spec.mjs` failed before, passes after |

Fresh main: `bash scripts/check.sh` exit 0 (59 unit tests, privacy scan, pdf-scan, npm audit 0 high/critical); `bash scripts/e2e.sh` 524 passed, 240 skipped, 0 failed. Both GitHub evidence links on /ai-agents/ (PLAN.md, backlog.json) return 200 today (S05 follow-up closed).

**The M2 goal is met.**

## QA summary

One QA run, verdict pass, no defects (M2-qa.md). axe 0 serious/critical and no horizontal scroll on / and /ai-agents/ at 360, 390, 768, 1440 in light and dark. Not tested: `curl -I` on a deployed site (deploy runs after the merge; `deploy-local.sh` curls the PDF URL) and opening the PDF in a viewer.

## Gaps found in converge (not defects)

1. **CSS budget trap.** `test/e2e/qa.spec.mjs` (v1 QA test) caps CSS at 25 KB and JS at 8 KB; spec AC-23 says 30 KB and 10 KB. `main.css` is 25585 bytes, 15 bytes under the old cap. S08 already had to shorten comments to fit. Any CSS change now fails e2e.
2. **CV button style.** design.md: "CV is secondary with an accent border". S06 used plain `.btn` because `src/styles/` was outside its touches (S06 log follow-up). Blocked by gap 1.
3. **Growing timeout.** The AC-14 Light/Dark axe test in `theme.spec.mjs` loops over every sitemap page in one test; S05 and S08 both hit its timeout, and it is now `8_000 * PAGES.length`. Each new page makes it slower and more fragile.

Left as is: the header label says "Download CV (PDF, N KB)" instead of architecture 4.8's shorter "CV (PDF, N KB)" (it matches the acceptance criterion and fits at 360); the desktop sticky side panel on /ai-agents/ (nice-to-have, not in any AC).

## New slices

| ID | Milestone | Why |
|----|-----------|-----|
| S09 | M3 | Gaps 1 and 2. Align the v1 budget test with AC-23, then give the CV link the accent border from design.md, with an e2e assertion. One slice because the style change cannot land without the budget fix. |
| S10 | M3 | Gap 3. Split the AC-14 axe loop into one test per page and theme; same coverage, default timeout. Test-only, one file, disjoint from S09 so both run in one wave. |

None is blocking, so M2 can close. M3 is a small polish milestone; drop it if it is not worth two merges.

## What to look at in the demo

- `/ai-agents/` at phone and desktop width: does the explanation read well to a hiring manager, and is anything there you would rather not publish?
- Click "Download CV" in the header, hero and contact section; open the PDF and check the content and layout yourself (QA only checked its text by script).
- Compare the CV button with Email in the hero: plain border today, accent border after S09. Decide whether M3 is worth doing.

## Retro

- **Smooth run.** Three slices, one QA run, no defects, no escalations. The M1 changes held: qa handed to converge after one run, and the cross-slice locator problem did not recur.
- **Port contention.** S05 and S06 both lost an e2e run to port 4173 being held by a sibling worktree and switched to `E2E_PORT`. Playbook change: slice briefs should tell the agent to pick a free `E2E_PORT` when running in parallel worktrees.
- **Old tests as hidden limits.** The v1 `qa.spec.mjs` budget was stricter than the spec and no plan step compared them. Playbook change: when a spec sets a numeric limit, the slicing step should grep existing tests for the same limit and list conflicts in PLAN.md.
- **Touches too narrow for design.** S06 could not apply a design rule because the stylesheet was outside its touches. When a slice adds visible UI that design.md styles, include the stylesheet in its touches (and check the parallelism map for the conflict).
