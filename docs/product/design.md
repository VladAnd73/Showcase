# Design: showcase site for Vlad Andrita

Companion to `spec.md`. Section numbers like "spec 5.4" refer to it. Content is defined there; this file defines how it looks and behaves.

## 1. Visual direction: "the test report"

A calm, dense, text-first page that reads like a well-written engineering report: clear headings, aligned dates, numbers set in monospace, one accent colour used the way a test run uses green for "pass". No hero image, no illustration, no entrance animation.

Reasons, from research and the panel:

- Senior engineers' sites that work (Paco Coursey, Brittany Chiang, Lee Robinson in `research.md`) are text-first and fast; heavy visuals (Bruno Simon) suit creative roles, not QA (research §3, §4).
- All three personas asked for plain, factual, no-gimmick pages and treat a slow or inaccessible site as evidence against a quality claim (user-panel A6, A7).
- The hiring manager wants a dense but calm desktop page they can scan in about 2 minutes; the recruiter wants a readable first screen on a phone (user-panel C1, C2).
- Brittany Chiang's sticky identity column on desktop solves "contact visible without scrolling" for the hiring manager and CTO; on phones it becomes a normal top block with a sticky nav bar (research §1).
- Monospace for numbers and dates gives a QA/engineering feel cheaply (system fonts, no downloads) and makes dates align for the recruiter's LinkedIn comparison.

## 2. Design tokens

All tokens are CSS custom properties on `:root`, redefined for dark mode. No web fonts.

### 2.1 Colour

| Token | Light | Dark | Use | Contrast on `--bg` |
|-------|-------|------|-----|--------------------|
| `--bg` | `#FBFBF9` | `#0F1419` | Page background | — |
| `--surface` | `#FFFFFF` | `#161C23` | Cards, tiles | — |
| `--surface-2` | `#F1F2EE` | `#1D252E` | Chips, strip track, code-like spans | — |
| `--text` | `#1A1D21` | `#E6E9EE` | Body text, headings | ≈ 16:1 / ≈ 15:1 |
| `--text-muted` | `#4A5361` | `#A3ADBA` | Dates, meta lines, labels | ≈ 7.4:1 / ≈ 8:1 |
| `--accent` | `#0B6E4F` | `#4CC38A` | Links, numbers, active chip, focus ring, strip bars | ≈ 6:1 / ≈ 8.3:1 |
| `--accent-contrast` | `#FFFFFF` | `#0F1419` | Text on accent fill (primary button, active chip) | ≥ 6:1 on accent |
| `--accent-soft` | `#E3F1EA` | `#163428` | Matching-role highlight background, hover | text on it ≥ 4.5:1 |
| `--border` | `#7A8494` | `#5C6776` | Component boundaries (buttons, chips, inputs) | ≈ 3.6:1 / ≥ 3:1 |
| `--rule` | `#DDE0E4` | `#2A333D` | Decorative dividers only (not UI boundaries) | decorative |
| `--focus` | `= --accent` | `= --accent` | Focus outline | ≥ 3:1 |

Rules: text never uses `--rule` or `--border`. Contrast values above are computed from WCAG relative luminance; QA verifies with axe in both schemes (AC-19). If the builder changes a colour, it must keep these ratios.

### 2.2 Typography

```
--font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-mono: ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
```

| Token | Size | Line height | Weight | Use |
|-------|------|-------------|--------|-----|
| `--fs-h1` | `clamp(2rem, 1.4rem + 2.6vw, 2.75rem)` | 1.1 | 700 | Name |
| `--fs-h2` | `clamp(1.375rem, 1.2rem + 0.8vw, 1.75rem)` | 1.2 | 700 | Section headings |
| `--fs-h3` | `1.125rem` | 1.3 | 650 | Role titles, card titles, skill groups |
| `--fs-lead` | `1.125rem` | 1.5 | 400 | Title line, summary |
| `--fs-body` | `1rem` (16px) | 1.6 | 400 | Body, bullets |
| `--fs-small` | `0.875rem` | 1.5 | 400/500 | Meta, tags, footer (never below 14px) |
| `--fs-number` | `clamp(1.75rem, 1.4rem + 1.4vw, 2.25rem)` | 1 | 700, mono | Headline numbers |

Dates, date ranges and numbers in tiles use `--font-mono` with `font-variant-numeric: tabular-nums`. Text measure: max 70ch for paragraphs and bullets.

### 2.3 Spacing, size, radius

- Spacing scale (4px base): `--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-5: 24px`, `--sp-6: 32px`, `--sp-7: 48px`, `--sp-8: 64px`, `--sp-9: 96px`.
- Page gutter: 16px (< 768), 32px (768 to 1023), 48px (≥ 1024).
- Section spacing: `--sp-8` between sections on phone, `--sp-9` on desktop.
- Container max width: 1200px; desktop grid = 360px identity column + 64px gap + content column (max 720px).
- Min tap target: `--tap: 44px`.
- Radius: `--r-sm: 6px` (chips, tags, buttons), `--r-md: 10px` (cards, tiles), `--r-pill: 999px` (filter chips).
- Shadow: none in light mode except `--shadow-1: 0 1px 2px rgb(0 0 0 / .06)` on cards; none in dark mode (use `--surface` contrast instead).

### 2.4 Motion

- `--dur-fast: 120ms`, `--dur: 180ms`, `--ease: cubic-bezier(.2, 0, 0, 1)`.
- Used only for: hover/focus colour changes, chip pressed state, filter dimming (opacity and background), compact/detailed height change (no height animation needed; an instant change is fine), the "Copied" label fade.
- No entrance, scroll-triggered, parallax or looping animation. No autoplay.
- `@media (prefers-reduced-motion: reduce)`: `*, *::before, *::after { transition-duration: 0s !important; animation-duration: 0s !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }`.
- `scroll-behavior: smooth` is set only inside `@media (prefers-reduced-motion: no-preference)`.

## 3. Light and dark

- Follows `prefers-color-scheme`; no toggle (keeps JS small and avoids a flash of the wrong theme).
- `<meta name="color-scheme" content="light dark">` and two `theme-color` metas with `media` queries.
- Both schemes are tested with axe (AC-19) and screenshotted by QA.
- Print always uses light colours (section 7).

## 4. Components

Each component lists structure, states and accessibility notes.

**Skip link.** First element in `body`. Off-screen until focused, then a solid `--accent` pill top-left with `--accent-contrast` text, above the sticky header. Target `#content` (`main` with `tabindex="-1"`).

**Header / nav bar (phone, tablet).** Sticky, solid `--bg` (no translucency, so contrast never drops) with a 1px `--rule` bottom border. Each link is at least 44px tall with 8 to 12px horizontal padding, `--fs-small` 500. Active link (`aria-current="true"`): `--accent` text plus a 2px underline. Hover: underline.
- Phone (< 768px): the bar holds only the five nav links (the name is the h1 just below). They sit in a grid that wraps to two rows (for example 3 + 2) with no sideways scroll; bar height about 90px. If all five fit on one row at the current width, one row is fine.
- Tablet (768 to 1023px): one row, name on the left, links on the right; wraps if needed.
- `scroll-padding-top` on `html` equals the bar height + 8px (set per breakpoint).

**Identity column (desktop ≥ 1024px).** `position: sticky; top: 48px; height: calc(100vh - 96px)`; contains h1, title, summary, facts, contact buttons, vertical nav, and at the bottom "Last updated". No header bar on desktop.

**Buttons.**
- Primary (Email): `--accent` fill, `--accent-contrast` text, `--r-sm`, min 44×44, padding 10px 16px, icon optional (inline SVG, `aria-hidden`).
- Secondary (LinkedIn, GitHub, Copy email, Show all, view toggle): `--surface` fill, 1px `--border`, `--text`.
- Hover: background shifts to `--accent-soft`. Active: inset 1px. Disabled: not used.
- Pressed (`aria-pressed="true"`): `--accent` fill, `--accent-contrast` text, plus a check mark glyph so state is not colour-only.

**Facts list.** Inline list with `·` separators (CSS generated, not text), `--text-muted`, wraps on phones.

**Headline tile.** `--surface`, `--r-md`, 16px padding, 1px `--rule` border. Number in `--fs-number` mono `--accent`; label in `--fs-small` `--text` below; tiles in a 2×2 grid (phone and tablet), 4×1 at ≥ 1280px content width or 2×2 in the content column. Caption under the grid: "At Homekey.ai, 03/2025 – present" in `--text-muted`. Markup: `<dl>` with `<div>` groups, `dt` = label, `dd` = number, visually reordered with flex `order` so the number shows first while the DOM reads naturally.

**AI work card.** `article`, `--surface`, `--r-md`, 20px padding, `h3`, paragraph, then tag row. Grid: 1 column (phone), 2 columns (tablet and desktop content column). Numbers inside the text are wrapped in `<strong class="num">` (mono, `--accent`, 700).

**Tag.** `--surface-2` background, `--fs-small`, mono, `--r-sm`, 2px 8px padding, `--text` colour. Not interactive (tags are not the filter).

**Career strip.**
- Desktop and tablet (≥ 768px): horizontal. A year axis from 2012 to the current year, ticks every 2 years labelled in mono `--fs-small`. Each dated stint is a bar on one of 2 rows (row 2 for overlaps: Auximus vs Softvision, Waterford stint 2 vs others if needed), bar fill `--accent` at full opacity for the current role, `--accent` with a 1px `--accent` outline and `--accent-soft` fill for past roles, employer label above or inside the bar when it fits, otherwise in a list under the strip. Bars are `<a href="#role-…">` with `aria-label="Homekey.ai, 03/2025 – present"`. Widths computed at build time from dates (percentages in a generated CSS class or SVG `x/width` attributes, not inline styles, because of the CSP).
- Phone (< 768px): vertical list rendering of the same data: each row = year range in mono + employer + thin proportional bar (width class) — fits any width, no sideways scroll.
- The compact role list (spec 5.4(b)) doubles as the text equivalent.

**Filter chips and view toggle.** Toolbar `role="group" aria-label="Filter roles by tool"`. Chips are pill buttons, ≥ 44px tall on phones (36px visual height with padding to 44px hit area is allowed on desktop only), wrap to multiple rows. Live result line below in `--text-muted`. View toggle is a two-state button "Compact view" with `aria-pressed`. All hidden (`hidden` attribute) until JS runs.

**Role article.**
```
┌──────────────────────────────────────────────┐
│ 03/2025 – present            Timisoara       │  mono --text-muted, small
│ Senior QA Engineer – AI Agent Systems        │  h3
│ Homekey.ai                                   │  600, --text
│ • Designed, directed and reviewed …          │  bullets, 70ch
│ • …                                          │
│ [Playwright] [TypeScript] [K6] …             │  tags
└──────────────────────────────────────────────┘
```
On desktop the date sits in a 9rem left gutter column next to the role (timeline feel) with a 2px `--rule` vertical line and an 8px `--accent` dot per role. States: matching (filter on) gets a 3px left `--accent` bar and "Matches Cypress" label for screen readers via the live summary; non-matching gets `opacity: .55` and a visible "Not matching" tag (not colour-only), and stays in the DOM and tab order. Compact view hides the `ul` of bullets and the note line via a class on the section.

**Skill group.** `h3` + `ul`. Each item: skill name (600) then "Used at" + comma-separated employer links in `--fs-small`. Two columns of groups on tablet/desktop, one on phone.

**Languages table.** Small two-column definition list: "Romanian — native"; "English —" then a 5-cell row: Listening C2 · Reading C2 · Spoken production C1 · Spoken interaction C1 · Writing C2 (wraps on phone as a list). Caption "CEFR levels".

**Contact block.** Heading, one line, email as large mono text link (wraps with `overflow-wrap: anywhere` so it never forces sideways scroll at 360px), copy button next to it, LinkedIn and GitHub buttons, location and permit line.

**Footer.** `--fs-small`, `--text-muted`, 1px `--rule` top border. Last updated, "No cookies, no tracking.", links to `llms.txt` and the plain-text version, ©.

**Focus style (global).** `:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; border-radius: inherit; }`. On accent-filled buttons use `outline-offset: 3px` so the ring sits on `--bg`. Never `outline: none` without a replacement.

**Links.** `--accent`, underlined (`text-underline-offset: 3px`); nav links underline only on hover/active. External links get a small inline SVG arrow (`aria-hidden`) and `rel="noopener noreferrer"`.

## 5. Interaction details

| Interaction | Detail |
|-------------|--------|
| Scroll-spy | `IntersectionObserver` with `rootMargin` that treats a section as current when its top passes 30% of the viewport. Updates `aria-current` only, no layout changes. |
| Filter | Click chip → set `aria-pressed`, mark roles with `data-match="true|false"`, update live line "3 of 10 roles use Cypress". Click the active chip again or "Show all" → clear. The career strip bars of non-matching roles also dim. Filter state is not stored. |
| Compact view | Toggles `data-view="compact"` on `#experience`. No animation needed. Persists only for the page view. |
| Copy email | `navigator.clipboard.writeText`. Success → button label changes to "Copied" for 2 s and the live region says "Email address copied". Failure → nothing breaks; the mailto link remains. |
| Career strip hover/focus | Bar shows its date label (already present in the DOM, revealed via `:hover`/`:focus-visible` on ≥ 768px; always visible on phones). |
| Hover on cards | None (cards are not links). |

No interaction moves focus unexpectedly, opens a modal, or changes layout below the pointer.

## 6. Layouts

### 6.1 Phone (360 to 414px), single column

First screen at 360×740 must show h1, title, location, permit and the Email button (AC-5). Rough budget: nav bar ~90px, h1 44px, title 54px (2 lines), facts ~72px, buttons ~52px (or ~104px if they wrap), plus spacing: about 400 to 450px, well inside 740px. The summary comes after the buttons so it never pushes the call to action down.

```
┌──────────── 360px ────────────┐
│ AI work  Experience  Skills   │  sticky nav, row 1
│ Education  Contact            │  sticky nav, row 2
├───────────────────────────────┤
│ Vlad Andrita                  │  h1
│ Senior QA Engineer –          │  title (lead)
│ AI Agent Systems              │
│ Timisoara, Romania ·          │  facts
│ EU work permit (Romanian      │
│ citizen) · QA since 2012      │
│ [ Email ] [LinkedIn] [GitHub] │  buttons, wrap to 2 rows if needed
│                               │  ← first viewport ends about here
│ Hands-on QA engineer since    │  summary
│ 2012, including …             │
│ ┌──────────┐ ┌──────────┐     │  headline tiles 2×2
│ │ about 2 h│ │ 111      │     │
│ │ feature… │ │ spec …   │     │
│ └──────────┘ └──────────┘     │
│ ┌──────────┐ ┌──────────┐     │
│ │65 in 9 wk│ │ 8        │     │
│ └──────────┘ └──────────┘     │
│ At Homekey.ai, 03/2025 – pres.│
├───────────────────────────────┤
│ AI agent work at Homekey.ai   │  h2
│ ┌───────────────────────────┐ │  6 cards, stacked
│ │ Agent fleet               │ │
│ │ Designed, directed …      │ │
│ │ [Claude Code]             │ │
│ └───────────────────────────┘ │
│ …                             │
├───────────────────────────────┤
│ Experience                    │
│ 2025–now  Homekey.ai   ▬▬     │  vertical career strip
│ 2024–2025 Brightgrove  ▬      │
│ …                             │
│ (Filter by tool)              │  JS only
│ [Playwright][Cypress][Sel…]   │  chips wrap
│ 3 of 10 roles use Cypress     │
│ [Compact view]                │
│ 03/2025 – present · Timisoara │  role article
│ Senior QA Engineer – AI …     │
│ Homekey.ai                    │
│ • …                           │
│ [tags]                        │
│ …                             │
├───────────────────────────────┤
│ Skills  (groups stacked)      │
│ Education and languages       │
│ Contact                       │
│ cv.vlad.a.causing407@         │  email wraps
│ passmail.net   [Copy]         │
│ [LinkedIn] [GitHub]           │
├───────────────────────────────┤
│ footer                        │
└───────────────────────────────┘
```

Hero order on every size (DOM order = visual order): h1, title, facts, contact buttons, summary, then tiles (on desktop the tiles move to the top of the content column). The desktop wireframe below shows the summary near the top for brevity; follow this order.

### 6.2 Tablet (768 to 1023px), single column, wider

```
┌──────────────────── 768px ─────────────────────┐
│ Vlad Andrita    AI work Experience Skills      │ sticky bar, one row
│                 Education Contact              │ (wraps if needed)
├────────────────────────────────────────────────┤
│ Vlad Andrita                                   │
│ Senior QA Engineer – AI Agent Systems          │
│ Timisoara, Romania · EU work permit … · QA …   │
│ [ Email ] [ LinkedIn ] [ GitHub ]              │
│ Hands-on QA engineer since 2012, including …   │
│ ┌─────────┐┌─────────┐┌─────────┐┌─────────┐   │ tiles 4×1 if ≥ 150px each,
│ │about 2 h││ 111     ││65 in 9wk││ 8       │   │ else 2×2
│ └─────────┘└─────────┘└─────────┘└─────────┘   │
├────────────────────────────────────────────────┤
│ AI agent work         cards 2 columns          │
├────────────────────────────────────────────────┤
│ Experience                                     │
│ 2012 ─┬────┬────┬────┬────┬────┬────┬── 2026   │ horizontal strip, 2 rows
│ ▬ ▬▬ ▬▬▬ ▬ ▬ ▬▬▬▬▬▬ ▬▬▬ ▬▬▬▬▬ ▬▬ ▬▬            │
│ [chips…]                       [Compact view]  │
│ roles (date above title)                       │
├────────────────────────────────────────────────┤
│ Skills: groups in 2 columns                    │
│ Education | Languages side by side             │
│ Contact                                        │
└────────────────────────────────────────────────┘
```

### 6.3 Desktop (≥ 1024px; designed at 1440×900)

```
┌──────────────────────────────── 1440px ─────────────────────────────────┐
│   ┌─ identity (360px, sticky) ─┐   ┌─ content (max 720px) ────────────┐ │
│   │ Vlad Andrita          (h1) │   │ ┌────────┐┌────────┐┌────────┐┌───┐│ │
│   │ Senior QA Engineer –       │   │ │about 2h││ 111    ││65 in 9w││ 8 ││ │
│   │ AI Agent Systems           │   │ └────────┘└────────┘└────────┘└───┘│ │
│   │                            │   │ At Homekey.ai, 03/2025 – present   │ │
│   │ Hands-on QA engineer since │   │                                    │ │
│   │ 2012, including QA lead …  │   │ AI agent work at Homekey.ai   (h2) │ │
│   │                            │   │ ┌──────────────┐┌──────────────┐   │ │
│   │ Timisoara, Romania         │   │ │ Agent fleet  ││ AI QA loop   │   │ │
│   │ EU work permit (Romanian … │   │ └──────────────┘└──────────────┘   │ │
│   │ QA since 2012              │   │ ┌──────────────┐┌──────────────┐   │ │
│   │                            │   │ │ Eval suite   ││ Slack assist.│   │ │
│   │ [Email] [LinkedIn] [GitHub]│   │ └──────────────┘└──────────────┘   │ │
│   │                            │   │ ┌──────────────┐┌──────────────┐   │ │
│   │ ── AI work                 │   │ │ Knowledge b. ││ Test framew. │   │ │
│   │ ── Experience   ◀ current  │   │ └──────────────┘└──────────────┘   │ │
│   │ ── Skills                  │   │                                    │ │
│   │ ── Education               │   │ Experience                    (h2) │ │
│   │ ── Contact                 │   │ 2012 ──┬────┬────┬────┬──── now    │ │
│   │                            │   │ ▬ ▬▬ ▬▬▬ ▬ ▬▬▬▬▬▬ ▬▬▬ ▬▬▬▬▬ ▬▬      │ │
│   │ Last updated: Dec 2026     │   │ [chips …]          [Compact view]  │ │
│   └────────────────────────────┘   │ 03/2025 –  │ Senior QA Engineer –  │ │
│                                    │ present    ● AI Agent Systems      │ │
│                                    │            │ Homekey.ai · Timis.   │ │
│                                    │            │ • …                   │ │
│                                    │ 09/2024 –  ● Principal QA Engineer │ │
│                                    │ …          │ …                     │ │
│                                    │ Skills (groups in 2 columns)       │ │
│                                    │ Education and languages            │ │
│                                    │ Contact                            │ │
│                                    │ footer                             │ │
│                                    └────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

At 1440×900 the first viewport shows everything in AC-5 plus all four tiles and the first AI cards. The vertical nav in the identity column is the desktop nav (the top bar is not rendered at ≥ 1024px; one `nav` element restyled by media query, not two navs).

### 6.4 404

Same header/identity, one centred block: `h1` "Page not found", one line, primary button "Back to the profile".

## 7. Print

`@media print`: light tokens, black text on white, no sticky elements, identity column becomes a normal top block, nav, chips, toggles, copy buttons and the career strip hidden, all bullets shown regardless of view mode, cards and roles avoid page breaks inside (`break-inside: avoid`), links print their URL after the text (`a[href^="http"]::after { content: " (" attr(href) ")" }`, and the mailto shows the address), font size 11pt, margins 16mm.

## 8. Accessibility checklist for the builder

- Contrast per 2.1 in both schemes; do not place `--text-muted` on `--surface-2` below 4.5:1 (it is ≈ 6.7:1 light; verify dark).
- Focus per section 4, always visible, not obscured by the sticky bar (`scroll-padding-top`).
- Targets ≥ 44px on phones (nav, buttons, chips, strip bars on the phone list, contact links).
- Reduced motion per 2.4.
- State is never colour-only: pressed buttons get a check glyph, non-matching roles get a "Not matching" tag.
- Headings: h1 name → h2 per section → h3 cards/roles/groups.
- Lists are real `ul`/`ol`/`dl`; dates use `<time>`.
- Icons are inline SVG with `aria-hidden="true"`; link names come from text.
- Zoom to 200% and 320px reflow: no loss, no sideways scroll.
