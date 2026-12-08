# Plan: showcase redesign

Status: slicing run 1, 2026-12-07. Closes #29. Inputs: `spec.md` (AC-1..AC-23), `design.md`, `architecture.md` (contracts 4.1-4.6, tests §6, order §7), ADR-0001, ADR-0002, the prototype screenshots in `screenshots/`. Machine-readable slice list: `backlog.json` (validated with `swary-backlog validate --all`).

Appetite: one milestone, 5 slices, critical path 4 merges.

**The operator approves the look by merging this plan.** The prototype (`prototype/index.html`, `prototype/case-study.html`) and its screenshots (`screenshots/{home,case-study}-{360,1440}-{light,dark}.png`) are the target that S05 compares the built site against.

## Superseded: showcase-v2 S09

showcase-v2 S09 (issue #26, on hold: "CV button accent border; v1 budget test aligned with AC-23") is **superseded by this project**. Its budget half is S01 here; its CV-button half is decided by `design.md` (D5: CV primary in hero and contact, outlined accent in the bar) and built in S04. S09 should be closed as superseded, not built.

## Story map

| Lane | Foundation | Reader-visible slices |
|------|-----------|-----------------------|
| **M1: centred, modern showcase with site-wide navigation** | S01 budget test 30 KB / 10 KB ‖ S02 deploy on 0.0.0.0 | S03 frame + navigation → S04 tokens + buttons + CV button → S05 stats + cards + case-study parts (after showcase-v2 S10) |

**M1 demo:** open the local deploy from the Docker host at 1440 and 360. Every page is centred in one 880px frame with the same site bar (name, Case studies, AI agents, Download CV, theme toggle) and a footer "Back to top"; home has a sticky "On this page" row starting with About; "65 in 9 weeks" reads with normal word gaps; colours, buttons, cards and stats match the approved screenshots in light and dark.

Operator points → slice:

| Operator point | Slice |
|----------------|-------|
| 1. page not centred | S03 |
| 2. empty block, menu too big | S03 |
| 3. wide gaps in fact-tile values (mono) | S05 |
| 4. other pages left-aligned, no menu | S03 |
| 5. no About/top link in the home menu | S03 |

## Slices

| ID | Title | Kind | Flow | After | Risk |
|----|-------|------|------|-------|------|
| S01 | Budget test aligned with AC-23: CSS 30 KB, JS 10 KB | foundation | slice | — | low |
| S02 | Local deploy serves on 0.0.0.0 | slice | slice | — | low |
| S03 | Centred frame and site-wide navigation (site bar, home "On this page" with About, footer Back to top) | slice | slice-deep | S01 | high |
| S04 | New colour and type tokens, buttons, CV button style in bar, hero and contact | slice | slice | S03 | medium |
| S05 | Stats in the body font, flat cards, case-study parts; built screenshots vs prototype | slice | slice | S04 (+ showcase-v2 S10 closed) | medium |

## Waves and critical path (from `swary-backlog validate --all`)

```
✓ docs/projects/showcase-redesign/backlog.json: 5 slices, 1 milestones
  critical path: 4 slices deep; widest wave: 2
  wave 1: S01, S02
  wave 2: S03
  wave 3: S04
  wave 4: S05
```

S01 and S02 run together: their touches are disjoint (`test/e2e/qa.spec.mjs` vs `scripts/deploy-local.sh`).

## Why this order

1. **S01 first** (spec 5.5, AC-20, ADR-0002). Served CSS is 25.5 KB and `qa.spec.mjs` caps it at 25 KB, so e2e is already one byte of growth from red; no CSS change can merge before the cap matches v2 AC-23. Test-only, one file.
2. **S02 beside S01.** One script, no shared file, no dependency. The operator gets a reachable deploy as early as possible, which they need to review S03-S05 from the Docker host.
3. **S03 next, high risk, slice-deep.** It fixes four of the five operator points, changes the shell of every page and the scroll-spy, and is not blocked by showcase-v2 S10 (it must leave `theme.spec.mjs` green without editing it). Its CSS keeps today's component styles, so after S03 the site is centred with the old colours: a valid intermediate state (ADR-0002).
4. **S04 after S03.** Both own `main.css` and `page.mjs`. S04 takes the parts of the look that `theme.spec.mjs` does not pin (colour and type tokens, buttons, the CV button decision), so it does not wait for S10 either.
5. **S05 last.** It changes what `theme.spec.mjs:224-270` and `310-338` assert (card lift, 10px radius, mono fact strip), so it starts only after showcase-v2 S10 (issue #27) is closed; its first step and its verify check `gh issue view 27`. It also shoots the built pages for the AC-11 comparison.

## Acceptance-criteria coverage

| Criterion | Slices |
|-----------|--------|
| AC-1 main centred, ≤ 880px, bar/footer aligned | S03 |
| AC-2 no side column; `.layout-split`/`.identity` gone | S03 |
| AC-3 site nav on every page, one row ≥ 640px | S03 |
| AC-4 site bar identical across pages | S03 |
| AC-5 home "On this page", About first, sticky, scroll-spy | S03 |
| AC-6 targets clear the sticky row; footer Back to top | S03 |
| AC-7 section row scrolls inside itself on phones | S03 |
| AC-8 stat values in body font, normal word spacing, 2/4 per row | S05 |
| AC-9 CV button styles, link, contrast | S04 |
| AC-10 phone first viewport | S04 (S03 keeps it green) |
| AC-11 look follows design.md; compared with approved screenshots | S04 (tokens, buttons), S05 (stats, cards, built screenshots vs prototype) |
| AC-12 `/ai-agents/` one column | S03 |
| AC-13 no page width in work.css/agents.css | S03 |
| AC-14 axe light/dark | every slice (generic `pages.spec.mjs` in verify); S04, S05 acceptance |
| AC-15 theme, no flash, phone icon-only toggle | S04; `theme.spec.mjs` green in every slice |
| AC-16 no horizontal scroll, 44px targets, 16px text | every slice (generic e2e); S03 (AC-7), S04, S05 acceptance |
| AC-17 CSP unchanged | every slice; S03, S04, S05 acceptance |
| AC-18 check.sh incl. privacy and PDF scans | every slice's verify; S05 acceptance |
| AC-19 reduced motion, no hover transform | S05 |
| AC-20 budgets 30 KB / 10 KB first, CSS stays ≤ 30 KB | S01; S03, S04, S05 log sizes |
| AC-21 deploy on 0.0.0.0 | S02 |
| AC-22 S09 superseded; theme.spec edits only after S10 | this PLAN (section above); S05 (gate on issue #27); S03, S04 verify that `theme.spec.mjs` is unedited |
| AC-23 e2e green, old assertions updated not deleted | S03, S04, S05 (each lists changed assertions in its log) |

## Verify commands

Every slice's verify ends in `bash scripts/check.sh && E2E_PORT=4174 bash scripts/e2e.sh` (architecture §8; the port is harmless after S10 merges), so the generic per-page checks (axe, overflow, CSP, budgets, privacy) run on every slice. Each starts with checks specific to the slice: S01 greps the new budgets; S02 checks the host default, that `serve.mjs` is untouched, and `ss -ltn` after a deploy; S03 requires `layout.spec.mjs`, no `layout-split`/`identity`, the new scroll-spy selector, and `theme.spec.mjs` unedited; S04 requires `look.spec.mjs`, removed tokens, and `theme.spec.mjs` unedited; S05 requires issue #27 closed and the old stat classes and tokens gone.

## Decision log

- **D1 Look split in two (S04, S05).** Architecture §7 allows it. S04 (tokens, buttons, CV button) is not pinned by `theme.spec.mjs`, so it can land while S10 is still running; S05 (stats, cards) is. Splitting keeps each PR reviewable in one sitting and lets the CV button decision land without waiting on another project. Cost: one more merge (critical path 4 instead of the architect's 3). Accepted.
- **D2 Operator point 3 lands last.** The stat font is pinned by `theme.spec.mjs:316` (`.fact-strip dd` mono), which S10 is editing. Moving it earlier would mean two projects editing that file at once (ADR-0002). S10 is a small test-only slice already running, so the wait is short.
- **D3 `--r-md` stays 10px until S05.** `theme.spec.mjs:333` asserts a 10px card radius; S04 changes `--r-sm` and colours only.
- **D4 S01 is the foundation slice.** The repo already meets the CONVENTIONS (check.sh, e2e.sh, deploy-local.sh, CI); the only thing between main and the first CSS change is the budget test, so that is S01.
- **D5 No slice for `/ai-agents/` content.** Architecture §4.6: the page is already one column and "Flow at a glance" maps to the existing stage list. S03 removes its width rule and tests the order; S05 drops the mono stage markers.
- **D6 Cross-project dependency as a gate, not an `after`.** The backlog cannot depend on showcase-v2 S10, so S05's acceptance and verify check that issue #27 is closed. The coordinator should not start S05 before #27 closes.
- **D7 Built screenshots in S05.** AC-11 is a QA comparison; S05 commits the built-page shots next to the prototype ones so the milestone QA and the operator compare like with like.

## Logs

Each slice adds `log/<SLICE-ID>.md` when merged (`log/.gitkeep` holds the folder).

## M1 converge (run 1, 2026-12-07)

QA passed with two minor defects; converge found AC-11 not met (bar, hero facts, case-study body, note box, footer differ from design.md and the approved screenshots). Three slices added to M1, see `milestones/M1-review.md`:

| ID | Title | After | Risk |
|----|-------|-------|------|
| S06 | Site bar and hero facts follow design.md (ticks, text-coloured links, ghost toggle) | — | low |
| S07 | Case-study body and footer follow design.md (68ch, h2, note box, two-sided footer) | S06 | medium |
| S08 | Scroll-spy marks Contact at the page bottom | — | low |

Story map, M1 lane after converge: … → S05 → **S06 ‖ S08 → S07**.

Waves (`swary-backlog validate --all`): wave 1 S01, S02, S06, S08; wave 2 S03, S07; wave 3 S04; wave 4 S05 (S01-S05 merged; remaining order S06 ‖ S08, then S07).

Coverage additions: AC-5 → S08; AC-11 → S06, S07; AC-3 → S06; AC-6 (footer) → S07.

### Decision log (converge)

- **D8 Unmet design.md parts are blocking.** AC-11 is an M1 criterion and the operator approves the look by the screenshots; the bar, hero facts, case-study body and footer do not match. So S06/S07 stay in M1 rather than a later milestone.
- **D9 Scroll-spy Contact miss is in M1.** AC-5 says the item of the visible section is current; at the page bottom Contact is visible but not marked. One small JS slice, parallel to S06.
- **D10 S07 after S06.** Both change `main.css`; S06 is the smaller one and fixes the QA-reported defect, so it goes first.
- **D11 S02 verified without `ss`.** `ss` is not installed on the host; converge confirmed the 0.0.0.0:8080 listener via `/proc/net/tcp` after `deploy-local.sh`. No new slice.
