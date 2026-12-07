# Spec: showcase redesign

Status: spec run 1, 2026-12-07. Closes #29. Inputs: `research.md`, `user-panel.md`, the operator's feedback in the brief (2026-12-07), `docs/projects/showcase-v2/{spec,design}.md`. Design: `design.md`. Prototype and screenshots: `prototype/`, `screenshots/`. "v2 AC-n" means `docs/projects/showcase-v2/spec.md` section 9.

## 1. Problem

The site works but looks dated. At 1440 the home page puts a 296px side column (only a 5-link nav in it) and a 64px gap before text capped at 760px, inside a 1200px frame, so the page is off-centre with an empty block beside the text. Case studies and `/ai-agents/` are left-aligned in the frame and have no section navigation. Fact-tile values ("65 in 9 weeks", "about 2 h") are set in monospace, so word gaps look broken. The home section nav has no About/top item. All three personas read this as carelessness, which is the wrong signal for a QA engineer (user-panel A8).

## 2. Users

Same three personas: Hannah (recruiter, phone, 30-60 s), Marcus (hiring manager, 1440 laptop, 5-10 min), Priya (CTO, AI agents page first). See `user-panel.md`.

## 3. Scope

**In**
- One centred page frame (880px, body text 68ch) on every page: `/`, `/work/`, the six case studies, `/ai-agents/`, `/404.html`.
- New site bar on every page: name, Case studies, AI agents, Download CV, theme toggle. One row from 640px, two short rows below.
- Home only: a sticky "On this page" row (About, AI work, Experience, Skills, Education, Contact) replacing the `.identity` side column; existing scrollspy JS kept.
- Footer in the same frame with a "Back to top" link.
- Stat values (home tiles, case-study fact strips) in the body font with normal word spacing.
- New tokens and component styles per `design.md` (colour refresh, type scale, buttons, cards, stats). CV button style decided here (supersedes showcase-v2 S09, issue #26).
- `/ai-agents/` becomes one column in the frame; "Flow at a glance" moves under the summary.
- Test budget alignment: `test/e2e/qa.spec.mjs` CSS 30 KB, JS 10 KB (v2 AC-23).
- `scripts/deploy-local.sh` serves on `0.0.0.0` so the operator can reach it from the Docker host.

**Out**
- Any content change: copy stays as generated from `src/content.mjs` and `src/data/*`. Only separators in the case-study context line may change (design §6.3).
- New pages, new JS features, hamburger menus, web fonts, images, animation beyond what exists.
- Framework or build changes.
- CSP, headers, privacy and PDF scans: unchanged.

## 4. Content

No new content. Labels added by this design are UI words only: "On this page" (nav `aria-label`), "About", "Back to top", "Previous", "Next", "Download CV". The privacy rules of the brief apply: no phone, address, date of birth, or any email other than `cv.vlad.a.causing407@passmail.net`; the original CV PDF in `/home/ubuntu/inbox` is never used.

## 5. Constraints (from the brief)

1. CSP byte-identical (v2 AC-13): no new origin, no inline style or script, `font-src 'none'` stays, so system fonts only.
2. `check.sh` privacy and PDF scans keep passing.
3. axe 0 serious/critical in light and dark; no horizontal scroll at 360/390/768/1440; Auto/Light/Dark with no flash; CV download in header, hero and contact.
4. `test/e2e/theme.spec.mjs` belongs to showcase-v2 S10 (issue #27, running now). It pins the old fact-strip style (mono font, 10px radius). Any slice that edits it, or that changes what it asserts, is scheduled after S10 merges. Run e2e with `E2E_PORT=4174` while S10 runs.
5. The budget alignment lands first; no CSS change can merge before it.
6. Appetite: one milestone, 3-6 slices.

## 6. Acceptance criteria

### Frame and centring (operator points 1, 2, 4)

- **AC-1** On every page at 1440 and 1024 wide, the `main` element's left and right margins to the viewport differ by ≤ 1px, and its width is ≤ 880px. The site bar's inner row and the footer's inner row have the same left edge as `main` (± 1px).
- **AC-2** On no page at ≥ 1024 wide is there a column beside `main` (no element wider than 200px whose box is left or right of `main` and overlaps it vertically). `.layout-split` and the `.identity` side column are gone from CSS and markup.

### Navigation (operator points 2, 4, 5)

- **AC-3** Every page has one `<nav aria-label="Site">` inside the site bar with: the name link to `/`, "Case studies" (`/work/`), "AI agents" (`/ai-agents/`), and, next to it in the bar, the "Download CV" link and the theme toggle. The current page's link has `aria-current="page"` (v2 AC-2 kept). At ≥ 640px the bar is one row ≤ 64px tall; below 640px at most two rows.
- **AC-4** The site bar looks the same on every page: at 1440 its height, left edge and link positions are identical (± 1px) on `/`, `/work/`, one case study, `/ai-agents/` and 404.
- **AC-5** The home page has one `<nav aria-label="On this page">` whose first link is "About" to `#about` (the hero section), followed by AI work, Experience, Skills, Education, Contact. It is sticky at `top: 0`, ≤ 48px tall, and the existing scrollspy sets `aria-current="true"` on the item of the visible section, About while the hero is in view.
- **AC-6** Clicking "About" from the bottom of the home page scrolls so the hero `h1` is in the viewport and not covered by the sticky row; the same holds for every section link (`scroll-padding-top` matches the row height, WCAG 2.4.11). Every page footer has a "Back to top" link to the page's top target.
- **AC-7** Below 640px the section row scrolls sideways inside itself if it overflows; the page's `scrollWidth` stays ≤ `innerWidth`.

### Stat values (operator point 3)

- **AC-8** The computed `font-family` of every home stat value and case-study fact value equals that of `body` (not monospace); `word-spacing` is `normal`. At 360 and 390, each home stat value is on one line (existing `home-facts.spec.mjs` keeps passing). Case-study fact strips are 2 per row below 768px and 4 per row from 768px.

### CV button and hero (supersedes showcase-v2 S09)

- **AC-9** The CV download is a button-styled link in the site bar (outlined accent), the hero (primary, filled) and contact (primary, filled) on every page where those exist; all three show the real size in the hero/contact label, link to `/cv/vlad-andrita-cv.pdf` with `download` and `type="application/pdf"`, and have ≥ 3:1 border/fill contrast against `--bg` in light and dark.
- **AC-10** At 360×740 and 390×844, the first viewport shows the `h1`, the role line, "Timisoara, Romania", the EU permit line, the header "Download CV" and the hero "Download CV" button (v2 AC-17 kept).

### Look (all pages)

- **AC-11** Tokens, components and layouts follow `design.md`: colours, type scale, radii, button and card styles, stat style. QA compares the built pages at 360 and 1440, light and dark, with the approved screenshots in `screenshots/` and records the result in the milestone QA report.
- **AC-12** `/ai-agents/` is one column in the frame; its "Flow at a glance" block follows the summary at every width; the table never scrolls sideways (v2 behaviour kept).
- **AC-13** `work.css` and `agents.css` set no page width, max-width or horizontal margin on `main` or a page wrapper; the frame comes from one shared rule.

### Guarantees kept

- **AC-14** axe (WCAG 2.0/2.1/2.2 A and AA) reports 0 serious or critical violations on `/`, `/work/`, one case study, `/ai-agents/` and 404, light and dark (emulated and toggled), at 390 and 1440 (v2 AC-14).
- **AC-15** Theme: Auto/Light/Dark toggle as in v2 AC-11/AC-12, including no flash on reload with stored Dark. On phones the toggle may show only its icon; its accessible name still names the state ("Theme: Auto").
- **AC-16** On every page at 360, 390, 768 and 1440: `scrollWidth ≤ innerWidth`; every bar link, button and toggle is ≥ 44×44 CSS px on phone widths; body text ≥ 16px (v2 AC-16).
- **AC-17** CSP header byte-identical; no inline script other than JSON-LD; no `style=""`; zero CSP violations in the e2e run (v2 AC-13). No request to another origin; no web font.
- **AC-18** `bash scripts/check.sh` exits 0, including the privacy scan and the CV PDF scan (v2 AC-19, AC-21).
- **AC-19** Reduced motion: transitions and animations 0s, no hover transform, `scroll-behavior: auto` (v2 AC-15).

### Process slices

- **AC-20** `test/e2e/qa.spec.mjs` asserts CSS ≤ 30 KB and JS ≤ 10 KB (HTML ≤ 60 KB unchanged), matching v2 AC-23; this lands before any CSS change, and the CSS stays ≤ 30 KB after the redesign.
- **AC-21** `scripts/deploy-local.sh` starts the server with `--host "${HOST:-0.0.0.0}"`; `ss -ltn` shows the port bound on `0.0.0.0`; `scripts/serve.mjs` keeps its `127.0.0.1` default, so dev and Playwright are unchanged; the existing curl checks (200 + security headers for `/`, `/work/`, `/ai-agents/`, the CV PDF) still pass.
- **AC-22** PLAN.md states that showcase-v2 S09 (issue #26) is superseded by this project; any edit to `theme.spec.mjs` is in a slice scheduled after showcase-v2 S10 (issue #27) merges, and its slice log says which assertions changed and why (v2 AC-25).
- **AC-23** `bash scripts/e2e.sh` exits 0 at the end of the milestone, and the old-layout assertions it contained are updated, not deleted, so each still tests the behaviour it named.

## 7. Decisions

| # | Decision | Why |
|---|----------|-----|
| D1 | Frame 880px, body text 68ch | Marcus asked 760-900; 880 fits two card columns and four short stats; 68ch is the Baymard target. |
| D2 | Top bar + home-only section row; no side rail anywhere | Operator points 1, 2; all personas. One section row only where the page is long. |
| D3 | Section row sticky, site bar not sticky | One thin sticky strip (≤ 48px) costs less height on phones than two; site links are one scroll away and repeated in the footer flow. |
| D4 | Stat values in the body font, home tiles 2 per row from 480px | Mono caused point 3; four columns at 880px force "65 in 9 weeks" onto two lines. |
| D5 | CV primary in hero and contact, outlined in the bar; Email outlined accent | Hannah's first task is the CV; supersedes S09. |
| D6 | `/ai-agents/` one column | Same frame on every page beats a sticky aside; phones already use this order. |
| D7 | System fonts, no web font | CSP `font-src 'none'`; zero bytes. |
| D8 | "Back to top" in the footer as well as About in the section row | Cheap; case studies have no section row. |
