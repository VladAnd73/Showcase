# Plan: showcase v2

Status: slicing run 1, 2026-12-06. Inputs: `spec.md` (AC-1..AC-25, U-1..U-6), `design.md`, `architecture.md` (contracts 4.1–4.9, parallelism map §11). Machine-readable slice list: `backlog.json` (validated with `swary-backlog validate --all`).

Appetite: small. 2 milestones, 6 slices, critical path 5 merges.

## Story map

Milestones are release lanes; each ends in a demo.

| Lane | Foundation | Reader-visible slices |
|------|-----------|-----------------------|
| **M1 — CI, multi-page site, theme, case studies** (MVP) | S01 CI on every PR → S02 multi-page shell (registry, layout, site header, generic per-page e2e) | S03 theme toggle + polish ‖ S04 `/work/` + six case studies |
| **M1 converge (run 2)** | — | S07 fix theme.spec `.card-link` locators (blocking, test-only) |
| **M2 — AI agents page, CV download** | — | S05 `/ai-agents/` → S06 CV PDF (last); S08 hero fact tile one line at 360/390 |
| **M3 — M2 polish** (from M2 converge) | — | S09 CV button accent border + budget test aligned with AC-23 ‖ S10 per-page theme axe tests |

**M1 demo:** open a PR and see CI run both scripts; every page has one header; Auto/Light/Dark switches without a flash and the CSP is unchanged; `/work/` and six case studies built only from the CV, linked from the home cards.
**M2 demo:** `/ai-agents/` explains how this site was planned and built, from a dated flow-file transcription; "Download CV (PDF, N KB)" in header, hero and contact section, with a build check that fails on a phone number, date of birth or foreign email in the PDF.
**M3 demo:** the CV button has the accent border in all three places; e2e has CSS budget headroom and no page-count timeout.

## Slices

| ID | Milestone | Title | Kind | Flow | After | Risk |
|----|-----------|-------|------|------|-------|------|
| S01 | M1 | CI: GitHub Actions runs check.sh and e2e.sh on every PR | foundation | slice-deep | — | medium |
| S02 | M1 | Multi-page shell: page registry, shared layout with one site header, generic per-page e2e | foundation | slice-deep | S01 | high |
| S03 | M1 | Theme toggle (Auto/Light/Dark, no flash, CSP unchanged) and visual polish | slice | slice-deep | S02 | high |
| S04 | M1 | Case studies: `/work/` + six pages from the CV, linked from home cards | slice | slice | S02 | medium |
| S05 | M2 | AI agents page from a dated flow-file transcription | slice | slice | S04 | medium |
| S06 | M2 | CV PDF generated at build time + PDF-text privacy check | slice | slice-deep | S05 | high |
| S07 | M1 | Fix theme e2e: scope `.card-link` locators to the injected sample (M1 QA defect 1) | slice | slice | S04 | low |
| S08 | M2 | Home hero fact tile stays on one line at 360/390 (M1 QA defect 2) | slice | slice | S07 | low |
| S09 | M3 | CV button accent border; v1 budget test aligned with AC-23 (M2 converge gaps 1, 2) | slice | slice | S08 | low |
| S10 | M3 | Theme axe check once per page, no page-count timeout (M2 converge gap 3) | slice | slice | S08 | low |

## Waves and critical path (from `swary-backlog validate --all`)

```
✓ docs/projects/showcase-v2/backlog.json: 6 slices, 2 milestones
  critical path: 5 slices deep; widest wave: 2
  wave 1: S01
  wave 2: S02
  wave 3: S03, S04
  wave 4: S05
  wave 5: S06
```

S03 and S04 run in parallel. Their touches are disjoint (S03: `src/render/layout.mjs`, `src/render/seo.mjs`, `src/client/theme*.js`, `src/styles/main.css`, `test/e2e/theme.spec.mjs`; S04: `src/data/case-studies.mjs`, `src/pages/work.mjs`, `src/styles/work.css`, `src/content.mjs`, `src/render/page.mjs`, `test/unit/{case-studies,content}.test.mjs`, `test/e2e/work.spec.mjs`). They meet only through contracts in `architecture.md` (4.1 page modules, 4.2 layout, 4.3 CSS concat, 4.4 tokens) and the `.card-link` class (decision D4).

## Why this order

1. **S01 CI first, alone.** The slice flow waits for CI on every PR and stops if it is missing, so CI must be on `main` before any other slice opens a PR. Kept tiny so its PR is easy to review and CI problems (runner libs, history scan) are not mixed with a refactor.
2. **S02 shell next, high risk, deep flow.** Every later slice builds on its contracts (page registry, `layout()`, CSS concat, tokens) and on `pages.spec.mjs`, which gives every new page SEO/CSP/axe/overflow/budget/privacy coverage for free. It is the riskiest change to v1 (home markup and selectors move), so it goes early in M1.
3. **S03 ‖ S04.** Theme touches the shell and `main.css`; case studies touch content and their own page module. Disjoint, so one wave. S03 is high risk (no-flash + CSP byte-identity), so it uses slice-deep.
4. **S05 after S04.** Both edit `src/data/case-studies.mjs` (agent-fleet pointer link) and `src/render/page.mjs`; the AI agents slice adds the inbound links to its page (ADR-v2-8), so the case study must exist first. M2 also starts only after M1 is merged.
5. **S06 last in M2** (brief and spec 7.6). It also edits `page.mjs` (hero and contact buttons) and `deploy-local.sh`, and adds the only new dependencies.

The brief's milestone split is kept: the dependencies agree with it (architecture §11).

## Acceptance-criteria coverage

| Criterion | Slices |
|-----------|--------|
| AC-1 CI workflow | S01 |
| AC-2 site header on every page | S02 (header, nav, aria-current), S03 (toggle), S04 ("Case studies"), S05 ("AI agents"), S06 (CV link) |
| AC-3 per-page head + JSON-LD | S02 (layout, `pageLd`, generic e2e), S04 (Article / CollectionPage), S05 (WebPage) |
| AC-4 sitemap, llms.txt, index.md | S02 (mechanism), S04, S05, S06 (PDF in llms.txt) |
| AC-5 full text without JS | S02 (generic), S04, S05 |
| AC-6, AC-7, AC-8 case studies | S04 |
| AC-9, AC-10 AI agents page | S05 |
| AC-11, AC-12 theme | S03 |
| AC-13 CSP byte-identical, no inline code | S02 (generic guard + e2e), S03 (head script) |
| AC-14 axe light/dark | S02 (emulated, every page), S03 (set by toggle) |
| AC-15 reduced motion | S03 |
| AC-16 overflow, targets, screenshots | S02 (generic, both themes), S03 (toggle target size) |
| AC-17 home first viewport | S02 (kept with new header), S06 (Download CV button) |
| AC-18, AC-19, AC-20 CV PDF | S06 |
| AC-21 privacy scan covers new output | S02 (served-file scan over sitemap + text files), S05 (`local-path` rule), S06 (PDF scan) |
| AC-22 audit, exact versions, no runtime deps | S01 (CI runs audit via check.sh), S06 (new dev deps) |
| AC-23 budgets | S02 |
| AC-24 scripts pass locally and in CI; deploy-local curls | S01 (CI), S02 (curl every sitemap URL), S06 (PDF URL) |
| AC-25 v1 behaviour kept | every slice; S02 lists changed v1 selectors |
| U-1 plan files + valid backlog | this plan run (all six docs + `backlog.json`, validated) |
| U-2 ~2 milestones, 6–10 slices, S01 = CI foundation | 2 milestones, 6 slices, S01 |
| U-3 every kickoff area sliced | case studies S04, AI agents S05, polish + theme S03, CV download S06 (own slice, last in M2, PDF-text privacy check) |
| U-4 disjoint touches, real verify, testable AC, deep flow where needed | backlog; S01, S02, S03, S06 use slice-deep |
| U-5 hard constraints, no invented facts | S02 generic e2e; content rules in S04/S05/S06 acceptance |
| U-6 original PDF never used; generated CV | S06 (and nothing in this plan names the original file) |

## Verify commands

Every slice's verify ends in `bash scripts/check.sh && bash scripts/e2e.sh` (S02 and S06 also run `deploy-local.sh`), because the generic `pages.spec.mjs` checks every page in the sitemap and a slice must not break another area. Each starts with `test -f` on the slice's own test files and entry module, so an area cannot pass verify without its tests. S01 adds greps on `ci.yml` (both scripts, `fetch-depth: 0`, no `pull_request_target`, every `uses:` pinned to a 40-hex SHA). S06 adds `git ls-files '*.pdf'` empty, no inbox `.pdf` reference in the repo, and a direct `pdf-scan.mjs` run on the built PDF.

## Decision log

- **D1 CI split from the shell (S01 ≠ S02).** Architecture §11 bundles them. Split because CI must exist before any slice PR can pass the CI wait, and the shell refactor is the largest review in the project; one PR with both would mix runner problems with a markup refactor. Cost: one extra merge on the critical path. Accepted.
- **D2 Theme and polish in one slice (S03).** Both own `src/styles/main.css` (architecture §11); splitting them would serialise two slices on one file for little review gain.
- **D3 Six slices, low end of the 6–10 range.** Calibration run; fewer, well-cut slices. Candidates considered and rejected as separate slices: case studies in two halves (same files, no parallelism gain), the `local-path` scan rule alone (not reader-visible; belongs to the first page that needs it, S05), PDF writer and PDF check apart (the brief wants the check in the CV slice).
- **D4 `.card-link` as a cross-slice contract.** The "Read the case study →" link is markup in S04 (`page.mjs`, `work.mjs`) and styling in S03 (`main.css`). Each slice works alone: before S03 lands the link is a plain link; before S04 lands the style matches nothing. This keeps S03 ‖ S04 disjoint.
- **D5 S05 depends on S04 only.** S03 is not a real dependency (no shared file); M2 cannot start before M1 is merged anyway.
- **D6 CV slice ships the generated PDF.** U-3 says "operator-provided original CV PDF"; U-6 (operator decision) cancels that and requires a PDF generated at build time from the public CV content. S06 follows U-6; if anything in the slice would need the original file, the slice stops and asks.
- **D7 S06 may touch `ci.yml`.** Only to keep Node 22 if `engines.node >=22.13` needs it; S01 is long merged by then, so no overlap.
- **D8 Spec tables are the fact oracle.** S04 and S05 content comes only from spec 5.3 and 6.x; S05 re-reads the flow files when it runs and records differences in its slice log, updating page, test and spec table together.
- **D9 M1 converge: S07 blocking in M1, S08 in M2.** M1 QA found e2e.sh red on main (two theme.spec tests, ambiguous `.card-link` after S03 ‖ S04 merged) and a cosmetic wrap at 390. The test fix is the only thing between M1 and its goal, so it is its own one-file slice in M1; the wrap is polish and goes to M2. Waves after converge: 1 S01, 2 S02, 3 S03 S04, 4 S05 S07, 5 S06 S08; critical path still 5. See `milestones/M1-review.md`.

- **D10 M2 converge: M2 met, M3 polish.** QA passed with no defects; the goal is met on fresh main. Converge found three non-blocking gaps: the v1 `qa.spec.mjs` CSS budget (25 KB) is stricter than AC-23 (30 KB) and leaves 15 bytes of headroom; the CV button lacks design.md's accent border; the AC-14 axe test timeout grows with the page count. S09 (budget + accent, one slice because the style needs the headroom) and S10 (test-only) go to a new M3 and run in one wave. Waves: … 5 S06 S08, 6 S09 S10; critical path 6. See `milestones/M2-review.md`.

## Logs

Each slice adds `log/<SLICE-ID>.md` when merged (`log/.gitkeep` holds the folder).
