# Architecture: showcase redesign

Status: architect run 1, 2026-12-07. Inputs: `spec.md`, `design.md`, `prototype/` (this folder), `docs/projects/showcase-v2/architecture.md` ("v2 §n"), the code on `main` at 91c478f. The spec says what the site must look like; this file says which code changes, the **contracts** slices build against, which tests move with which change, and the order the changes must land in. Terms are defined in `/GLOSSARY.md`.

## 1. What exists (relevant to the redesign)

The v2 generator is unchanged by this project: page modules in `src/pages/*.mjs`, the build registry, `layout()` in `src/render/layout.mjs`, one concatenated stylesheet, CSP, scans, CI (v2 §1-§7). What the redesign touches:

| Where | Today | Why it matters |
|-------|-------|----------------|
| `src/render/layout.mjs` | `<header class="site-header">` with name, `nav[aria-label=Site] ul` of every module's `nav()` item (the CV link is a plain item in that list), theme toggle. Then `<div class="layout[ layout-split]">` holding `before` (home's identity column), `main`, footer. | The side column (operator points 1, 2) comes from `before` + `.layout-split`. The footer sits inside `.layout`, so it is not frame-aligned. |
| `src/render/page.mjs` | `identity()` renders `div.identity#top > nav[aria-label="Sections"]` with 5 links (no About). Hero: `section.hero` without an id; Email is `.btn-primary`, CV is plain `.btn`; stats are `dl.tiles > div.tile`; hero facts `ul.facts` joined by middle dots. | Points 2, 3, 5 and the CV button style. |
| `src/pages/cv.mjs` | `nav()` returns `{ href, label: 'Download CV (PDF, N KB)', download, type }`. | The bar shows "Download CV" as a button next to the nav, not a list item. |
| `src/pages/work.mjs` | Case-study facts are `dl.facts-strip` (styled in `work.css`); context line uses middle dots (from `src/data/case-studies.mjs` `context`). | Point 3, design §5.7. |
| `src/client/main.js` | Scroll-spy selects `nav[aria-label="Sections"] a[href^="#"]`. | Selector moves with the section nav's new name. |
| `src/styles/main.css` (19.0 KB) | Tokens with the `--d-*` dark-twin mechanism, base, `.layout` 1200px, `.layout-split` grid, `.identity`, `.tiles` (mono values), a sample-only `.fact-strip` (v2 design), cards with a 2px hover lift, `--surface-raised`, `--shadow-2`, `--fs-fact`, `--fs-number`. | Most of the restyle. |
| `src/styles/work.css` (2.7 KB), `agents.css` (3.8 KB) | `.page-agents { max-width: 760px }` (its own width, left in the old frame); `.facts-strip` mono values. `/ai-agents/` as built is **already one column**: summary, then "How a change reaches main" (the stage list); the v2-design "Flow at a glance" aside was never built. | AC-12, AC-13; see §4.6. |
| Served CSS | `dist/assets/main.css` = 25.5 KB (main + agents + work). | `qa.spec.mjs` caps CSS at 25 KB and JS at 8 KB, so any CSS growth fails today (AC-20). `pages.spec.mjs` already asserts 30 KB / 10 KB. |
| `scripts/deploy-local.sh` | Starts `serve.mjs` without `--host`; `serve.mjs` defaults to `process.env.HOST \|\| '127.0.0.1'`. | AC-21. |

## 2. Stack

No change: Node ESM generator, no runtime dependency, Playwright 1.65.2 + axe 4.14.1, Node 22 in CI. No new package, font file or origin. The redesign is markup in four render files, one selector in `main.js`, and CSS.

## 3. Files that change

```
src/render/layout.mjs     ~ frame (.wrap), site bar row, CV bar button, optional section nav, footer with Back to top; `before` removed
src/render/page.mjs       ~ identity() removed; sections list gains About; hero id="about"; buttons; dl.stats; hero facts unchanged markup
src/pages/home.mjs          (unchanged unless homePage options move here; today home.mjs wraps page.mjs)
src/pages/cv.mjs          ~ nav() returns { label: 'Download CV', detail: '(PDF, N KB)' }
src/pages/work.mjs        ~ dl.stats.stats-4; pager labels "Previous"/"Next"; card arrow dropped
src/pages/ai-agents.mjs     (unchanged: already one column, see §4.6)
src/data/case-studies.mjs ~ `context` joined with commas (separators only, spec §3 Out)
src/client/main.js        ~ scroll-spy selector nav[aria-label="On this page"]
src/styles/main.css       ~ tokens, base, frame, bar, section nav, footer, buttons, stats, cards, hero, experience, contact
src/styles/work.css       ~ case-study parts; no width rules
src/styles/agents.css     ~ one column; no width rules
scripts/deploy-local.sh   ~ --host "${HOST:-0.0.0.0}"
test/e2e/qa.spec.mjs      ~ budgets 30 KB / 10 KB
test/e2e/layout.spec.mjs  + frame, bar, section nav, Back to top (AC-1..AC-7, AC-13)
test/e2e/look.spec.mjs    + stat font, stat grid, CV button styles, no card transform (AC-8, AC-9, AC-19)
test/e2e/*.spec.mjs, test/unit/build.test.mjs  ~ selector and expectation updates listed in §6
```

Nothing under `scripts/build.mjs`, `serve.mjs`, `headers.mjs`, the scans, `seo.mjs`, `text.mjs`, `src/content.mjs` or `.github/` changes. If a slice finds it must change one of them, it stops and says why in its log.

## 4. Contracts

A slice may add an optional field; it may not change a field's meaning without saying so in its slice log (v2 §4 rule).

### 4.1 `layout()` options (owner: frame slice)

```js
layout(ctx, {
  path, title, description, body, jsonLd?, ogType?, scripts?, noindex?, mainClass?,   // v2 §4.2, unchanged
  sections?,   // NEW: [{ id: 'about', label: 'About' }, …] -> renders the section nav (home only today)
  // `before` is REMOVED. No page renders anything beside <main>.
}) -> string
```

### 4.2 Document skeleton (owner: frame slice)

Every HTML page, including 404:

```html
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="site-header" id="top">                         <!-- full-width hairline; position: static -->
    <div class="wrap bar">
      <a class="site-name" href="/"[ aria-current="page"]>Vlad Andrita</a>
      <nav class="site-nav" aria-label="Site"><ul>
        <li><a href="/work/"[ aria-current="page"]>Case studies</a></li>
        <li><a href="/ai-agents/"[ aria-current="page"]>AI agents</a></li>
      </ul></nav>
      <a class="btn btn-outline btn-cv" href="/cv/vlad-andrita-cv.pdf" download type="application/pdf">
        <svg class="dl-icon" aria-hidden="true" focusable="false">…</svg>Download CV<span class="sr-only"> (PDF, N KB)</span></a>
      <button type="button" class="btn theme-toggle" data-theme-toggle data-js-only hidden>
        <svg class="theme-icon">…</svg><span data-theme-label>Theme: Auto</span></button>
      <span class="sr-only" role="status" data-theme-status></span>
    </div>
  </header>
  <!-- only when `sections` is given -->
  <nav class="section-nav" aria-label="On this page"><div class="wrap"><ul>
    <li><a href="#about">About</a></li> … <li><a href="#contact">Contact</a></li>
  </ul></div></nav>
  <main id="content" tabindex="-1" class="wrap[ mainClass]">…body…</main>
  <footer class="site-footer"><div class="wrap">
    <p>privacy line</p><p>Last updated: <time …></time></p>
    <p><a href="#top">Back to top</a> · <a href="/llms.txt">llms.txt</a> · <a href="/index.md">Plain-text version</a></p>
    <p>© YYYY Vlad Andrita</p>
  </div></footer>
</body>
```

Rules:
- **Nav items**: `ctx.nav` items without `download` go in the `ul` (module order, v2 `aria-current` and `section` rules unchanged). An item with `download: true` is rendered as the bar's CV button outside the `nav`, after it. `NavItem` gains optional `detail`: rendered as ` <span class="sr-only">(detail)</span>`-style trailing text, so the visible label is short and the accessible name and `textContent` still carry the size. `cv.mjs` returns `{ href, label: 'Download CV', detail: '(PDF, N KB)', download: true, type: 'application/pdf' }`; `textContent` stays "Download CV (PDF, N KB)", so `cv.spec.mjs`'s header assertion keeps passing unchanged. `cvLabel()` stays the hero/contact label.
- **Theme toggle**: same element, same attributes and `data-*` hooks as v2 (theme.js and `theme.spec.mjs` select `header.site-header [data-theme-toggle]` and `[data-theme-status]`; both stay inside `header.site-header`). Below 640px the label span gets the `sr-only` treatment by CSS, not by markup, so the accessible name never changes (AC-15).
- **Back to top** targets `#top` = the site header, on every page. "About" in the section nav targets `#about` = the hero `section`.
- **One `header`, one `main`, one `footer`** per page; `nav[aria-label="Site"]` once; `nav[aria-label="On this page"]` only on home; the case-study pager keeps `nav[aria-label="Case studies"]` inside `main`.
- **No wrapper div** (`.layout`) between `body` and `main` any more; the frame is the `.wrap` class (4.4).

### 4.3 Home sections (owner: frame slice)

`page.mjs` exports the section list it already has, with About first, and `homePage()` passes it as `sections`:

```js
export const SECTIONS = [
  { id: 'about', label: 'About' }, { id: 'ai-work', label: 'AI work' }, { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' }, { id: 'education', label: 'Education' }, { id: 'contact', label: 'Contact' },
];
```

Every `id` exists in the home body (`section.hero` gets `id="about"`). `main.js` scroll-spy selects `nav[aria-label="On this page"] a[href^="#"]`, keeps `aria-current="true"` and its `IntersectionObserver` rootMargin; About is current while the hero is in view (AC-5).

### 4.4 CSS structure (owner: frame slice adds 4.4a; look slice owns the rest)

**4.4a Frame (contract every page relies on):**

```css
:root { --w-page: 880px; --w-prose: 68ch; --gutter: 16px; --bar-h: 56px; --section-h: 44px; }
@media (min-width: 768px) { :root { --gutter: 32px; } }
.wrap { width: min(100% - 2 * var(--gutter), var(--w-page)); margin-inline: auto; }
html { scroll-padding-top: calc(var(--section-h) + 16px); }     /* AC-6, WCAG 2.4.11 */
```

- The frame is **only** `.wrap` (ADR-0001). `work.css` and `agents.css` never set `width`, `max-width` or horizontal `margin` on `main`, `.page-work` or `.page-agents` (AC-13). Inner blocks may set `max-width: var(--w-prose)` and stay left-aligned.
- `.section-nav`: `position: sticky; top: 0; z-index: 50; background: var(--bg)`, hairline below, height `--section-h`, `ul` scrolls sideways inside itself below 640px (`overflow-x: auto`), page `scrollWidth` unchanged (AC-7).
- `.site-header`: `position: static` (design D3, and `theme.spec.mjs` asserts it), `--bg` background, 1px `--rule` bottom border (also asserted there), bar grid per design §4.1.

**4.4b Tokens (look slice).** Names are the contract; values are design §2.

| Status | Tokens |
|--------|--------|
| kept, new values | `--bg`, `--surface`, `--surface-2`, `--text`, `--text-muted`, `--accent`, `--accent-contrast`, `--accent-soft`, `--border`, `--rule`, `--gate`, `--gate-soft`, `--r-sm` (8px), `--r-md` (12px), `--sp-8` (72px), type scale |
| new | `--fs-name`, `--fs-stat`, `--w-page`, `--w-prose`, `--gutter`, `--bar-h`, `--section-h` |
| removed | `--surface-raised`, `--shadow-2`, `--fs-fact`, `--fs-number` (and their `--d-*` twins) |

Dark values are written once through the existing `--d-*` twin block (v2 §4.5); the look slice changes values there, not the mechanism. `theme-color` metas in `seo.mjs` are **not** changed by CSS; if their values must follow the new `--bg`, that is a one-line `seo.mjs` edit in the look slice, listed in its log.

**4.4c Components (look slice).** One class per component, shared by every page:

| Component | Markup | Notes |
|-----------|--------|-------|
| Buttons | `.btn` default, `.btn-primary`, `.btn-outline`, `.theme-toggle` (ghost) | design §5.1. Hero: CV `.btn-primary` first, then Email `.btn-outline`, LinkedIn, GitHub. Contact: CV `.btn-primary`. Bar: CV `.btn-outline.btn-cv`. |
| Stats | `dl.stats > div > dt + dd` (value shown first by CSS `order: -1`); case studies add `.stats-4` | Replaces `.tiles`/`.tile` (home), `.facts-strip` (case studies) and the sample-only `.fact-strip`. Value font = `body` font, `word-spacing: normal`, `tabular-nums` (AC-8). Home: 1 col < 480, 2 from 480. `.stats-4`: 2 < 768, 4 from 768. |
| Cards | `.card`, `.card-link` | No transform on hover (design §2.4); border-colour change only. The `→` arrow span is removed from markup. |
| Hero facts | `ul.facts > li` | Class kept (`site.spec`, `pages.spec` select it); the middle-dot `::before` becomes a CSS tick. |

`.mono` stays only for `time`, tags and the email.

### 4.5 Deploy host (owner: deploy slice)

`scripts/deploy-local.sh` passes `--host "${HOST:-0.0.0.0}"` to `serve.mjs`. `serve.mjs` is not edited, so `npm run serve`, Playwright's `webServer` and CI keep `127.0.0.1`. The verify loop keeps curling `http://localhost:$PORT`, which reaches a `0.0.0.0` listener. The slice's verify adds `ss -ltn | grep -q "0.0.0.0:${PORT}"`.

### 4.6 `/ai-agents/` (AC-12)

The page is already one column, and its sequence block ("How a change reaches main", `ol.stages`) directly follows the summary at every width; there is no aside to move. AC-12 is met by the frame slice deleting `.page-agents { max-width: 760px }` and any horizontal margin so `.wrap` frames it (AC-13), plus a `layout.spec.mjs` check that `ol.stages`' section follows the last summary paragraph and the table never scrolls sideways. A separate "Flow at a glance" box would be new content (spec §3 Out), so no slice adds one; design §6.4's "Flow at a glance" maps to the existing stage list. Stage markers keep their numbers but drop `--font-mono` (look slice).

## 5. CSS budget

`dist/assets/main.css` must stay ≤ 30 KB (AC-20). Today 25.5 KB; the prototype's full stylesheet is 12.6 KB. The look slice **rewrites** rules rather than appending overrides: it deletes `.layout*`, `.identity`, `.tiles`, `.fact-strip`, `.facts-strip`, the card lift, removed tokens and their dark twins, and the old `scroll-padding-top` media steps. Each CSS slice states the served size before and after in its log. The `qa.spec.mjs` budget change lands first (AC-20, ADR-0002).

## 6. Tests that move with the change

Existing assertions about the old layout are **updated, not deleted** (AC-23); each slice log lists what changed and why (v2 AC-25).

| File:line (on main) | Asserts today | Changes in | New assertion |
|---------------------|---------------|-----------|---------------|
| `qa.spec.mjs:129-130` | CSS ≤ 25 KB, JS ≤ 8 KB | budget slice | ≤ 30 KB, ≤ 10 KB |
| `build.test.mjs:47` | `div.identity#top > nav[aria-label="Sections"]` | frame slice | `nav.section-nav[aria-label="On this page"]` whose first link is `#about`; no `layout-split`, no `identity` |
| `build.test.mjs:118-160` | layout header/nav/mainClass | frame slice | plus: `main.wrap`, CV item outside `ul` with `sr-only` detail, footer `#top` link, `sections` option |
| `site.spec.mjs:178-184` | scroll-spy on `nav[aria-label="Sections"]` | frame slice | same test, `nav[aria-label="On this page"]`; About current at top |
| `site.spec.mjs:15-25`, `pages.spec.mjs:235` | `.facts`, `.hero .btn-primary` hasText Email | look slice | `.facts` kept; primary is the CV link; Email is `.btn-outline` |
| `cv.spec.mjs:36,56` | hero `.btn-primary` is Email; CV is its next sibling | look slice | CV is `.btn-primary`, Email follows it |
| `cv.spec.mjs:41` | header link `toHaveText('Download CV (PDF, N KB)')` | — | unchanged (sr-only detail keeps `textContent`) |
| `home-facts.spec.mjs:10` | `.tile dd` one line at 360/390 | look slice | `.stats dd` (same assertion) |
| `pages.spec.mjs:174` | secondary-text class list `.facts, .tiles, .tiles-caption, .strip …` | look slice | `.tiles`→`.stats`, `.tiles-caption`→`.stats-caption` |
| `theme.spec.mjs:224-236, 240-270` | sample `a.card-link .arrow`, card lifts 2px and arrow nudges 2px on hover | look slice, **after showcase-v2 S10** | no transform with or without reduced motion; border-colour transition still 0s under reduce |
| `theme.spec.mjs:310-338` | card radius 10px; `.fact-strip dd` = `--fs-fact` mono; 2/4 tiles | look slice, **after showcase-v2 S10** | radius 12px; `.stats.stats-4 dd` font-family = body, size = `--fs-stat`; 2/4 per row kept |
| `theme.spec.mjs:274-308` | header `--bg`, 1px `--rule`, static, toggle ≥ 44 | — | unchanged; the frame slice must keep it green **without editing it** |
| `work.spec.mjs`, `ai-agents.spec.mjs` | page content, `header.site-header a[href=…]` current | — | unchanged; must stay green |

New files: `test/e2e/layout.spec.mjs` (frame slice: AC-1..AC-7, AC-12, AC-13, at 1024 and 1440 via `page.setViewportSize`, plus 360/390 for AC-7) and `test/e2e/look.spec.mjs` (look slice: AC-8, AC-9, AC-19 card no-transform). Generic checks (axe light/dark, no horizontal scroll, 44px targets, CSP, budgets, privacy) stay in `pages.spec.mjs` and cover every page already (v2 ADR-7), so AC-14..AC-18 need no new test, only a green run.

**S10 coordination.** showcase-v2 S10 (issue #27) is editing `theme.spec.mjs` now. The backlog cannot express a dependency on another project's slice, so the look slice's acceptance says "starts only after issue #27 is closed" and its first step checks `gh issue view 27 --json state`. Until S10 merges, slices running e2e use `E2E_PORT=4174`.

## 7. Order and parallelism (input for slicing)

| Area | Touches | Needs first |
|------|---------|-------------|
| Budget alignment | `test/e2e/qa.spec.mjs` | — (root) |
| Deploy host | `scripts/deploy-local.sh` | — (parallel with budget) |
| Frame + navigation (operator points 1, 2, 4, 5) | `src/render/layout.mjs`, `src/render/page.mjs`, `src/pages/cv.mjs`, `src/client/main.js`, `src/styles/main.css` (frame, bar, section nav, footer; delete `.layout*`/`.identity`), `src/styles/agents.css` (one column, no width), `src/styles/work.css` (no width), `test/unit/build.test.mjs`, `test/e2e/site.spec.mjs`, `test/e2e/layout.spec.mjs` | budget |
| Look (point 3, tokens, buttons, stats, cards, case-study parts) | `src/styles/*.css`, `src/render/page.mjs`, `src/pages/work.mjs`, `src/data/case-studies.mjs` (`context` separators), `src/render/seo.mjs` (theme-color only), `test/e2e/{theme,cv,pages,home-facts,site}.spec.mjs`, `test/e2e/look.spec.mjs` | frame; showcase-v2 S10 merged |

Frame and look both own `main.css` and `page.mjs`, so they run in sequence (ADR-0002). If slicing splits the look further (e.g. tokens + buttons, then stats + cards), the parts still run in sequence for the same reason; the stat/card part carries the `theme.spec.mjs` edits. Critical path: budget → frame → look (3 merges); deploy runs beside budget.

The frame slice is `slice-deep` (it changes the shell of every page and the scroll-spy). Its CSS keeps the current component styles; between frame and look the site is centred with the old colours and mono stats, which is a valid intermediate state.

## 8. Conventions

`scripts/check.sh`, `scripts/e2e.sh`, `scripts/deploy-local.sh` and `.github/workflows/ci.yml` exist and pass on main; no foundation work is needed beyond the budget alignment. Every slice's verify: `bash scripts/check.sh && E2E_PORT=4174 bash scripts/e2e.sh` (the port is harmless after S10 merges). The deploy slice adds `bash scripts/deploy-local.sh && ss -ltn | grep -q '0.0.0.0:8080'`.

## 9. Security and privacy

Unchanged from v2 §10. The redesign adds no script, origin, font, image, inline style or handler; the build's CSP guard and `pages.spec.mjs` keep enforcing that. New UI words ("On this page", "About", "Back to top", "Previous", "Next", "Download CV") contain no personal data. The SVG download icon uses comma-separated path numbers, like the theme icon, so digit runs do not trip the privacy scan's phone rules. `0.0.0.0` binding applies to the local deploy only; the served headers are the same.

## 10. Decisions

- [ADR-0001](../../adr/0001-one-centred-frame-owned-by-layout.md): one `.wrap` frame owned by `layout()`; pages never set width.
- [ADR-0002](../../adr/0002-redesign-lands-in-sequence.md): the redesign lands as sequential slices on the existing stylesheet, not as a parallel stylesheet split.
- Not ADRs (small, reversible): CV bar label "Download CV" with the size as `sr-only` text (keeps the accessible name and `cv.spec.mjs`); `Back to top` → `#top` on the site header; site bar not sticky, section nav sticky (design D3).
