# M1 review: centred, modern showcase with site-wide navigation

Converge run 1, 2026-12-07. Inputs: spec.md (AC-1..AC-23), design.md, PLAN.md, `log/S01..S05.md`, `milestones/M1-qa.md` (verdict pass).

## Delivered against the goal

| Goal point | State on main | Evidence |
|------------|---------------|----------|
| One centred 880px frame on every page, no side column | Met | QA: main 880px, margins 280/280 at 1440; layout.spec.mjs (S03) |
| Same site bar (name, Case studies, AI agents, Download CV, theme toggle) | Met (structure); look differs, see S06 | QA: identical on 5 pages at 1440 |
| Footer "Back to top" | Met | QA, every page |
| Home sticky "On this page" starting with About | Met; Contact never marked current, see S08 | QA: sticky top 0, 45px |
| "65 in 9 weeks" with normal word gaps | Met | QA: body font, word-spacing 0px |
| Colours, buttons, cards, stats match the approved screenshots | Met | QA compare of home 1440 light; S05 log |
| Rest of design.md (AC-11): hero ticks, bar link style, case-study body, note box, footer | **Not met** | QA defect 1; differences listed in log/S05.md; my compare of `screenshots/built/case-study-1440-light.png` with `screenshots/case-study-1440-light.png` |
| CSP, privacy/PDF scans, axe, no horizontal scroll, budgets | Met | check.sh pass; e2e 597 passed / 0 failed; axe 0 on 40 combos; CSS 25238 B, JS 5846 B |
| Local deploy reachable from the Docker host (AC-21) | Met | I ran `bash scripts/deploy-local.sh` in converge: all curl checks ok; `/proc/net/tcp` shows the listener on `00000000:1F90` (0.0.0.0:8080). `ss` is not installed on this host, so S02's verify command (`ss -ltn`) cannot run here; use `/proc/net/tcp` or install iproute2 |

## QA summary

Pass, no blocking defects found by QA, two minor: (1) hero facts use "·" not ticks; (2) Contact click leaves Education current. Not run by QA: the S02 deploy check (done above).

## New slices (all M1, so the milestone stays open)

AC-11 says tokens, components and layouts follow design.md and the built pages match the approved screenshots. QA compared palette, buttons, cards and stats, which match; it did not compare the bar, hero facts, case-study body or footer, and S05's log already listed those as "left for other slices", but no slice owned them. They are an unmet milestone AC, so they are blocking and go in M1. The scroll-spy miss contradicts AC-5 ("the item of the visible section"), so it is M1 too; it is small.

| ID | What | Why | After |
|----|------|-----|-------|
| S06 | Bar links in `--text` (not accent), name not underlined, ghost toggle small text; hero facts with CSS ticks, no dots | QA defect 1; design.md 4.1, 5.4; AC-3, AC-11 | none |
| S07 | Case-study prose 68ch and smaller h2, plain "Not published" box, two-sided footer without dots | S05 log differences; design.md 4.3, 5.7; AC-11 | S06 (both edit main.css) |
| S08 | Scroll-spy marks Contact at the page bottom | QA defect 2; AC-5 | none |

Waves: S06 and S08 in parallel (disjoint touches), then S07. Two merges deep.

## What to look at in the demo

Open `http://<docker-host>:8080/` at 1440 and 360, light and dark.
- Now: centred frame, bar and footer on every page, sticky "On this page" with About, stats in the body font ("65 in 9 weeks"), buttons and cards.
- Known differences until S06-S08 merge: bar links are green, hero facts use dots, case-study text runs the full 880px with big h2s, the "Not published" box has a left rule and an uppercase label, the footer is stacked, and Contact is not highlighted after clicking it.
- Merging this PR approves S06-S08 as the rest of M1.

## Retro

- No escalations or loops in M1; five slices merged in order.
- A gap fell between slices: S05's log listed differences "for other slices" that no slice owned. Playbook change: a slice that finds a difference outside its touches should say so in its PR description so converge (or the operator) sees it before QA, and the AC-11 compare in QA should cover every component in design.md, not just the ones the last slice changed.
- QA compared one screenshot (home 1440 light) closely; the case-study comparison was the one that showed the gaps. QA should compare both pages the spec names.
- Verify commands should not depend on tools missing on the host: `ss` is absent here (S02).
