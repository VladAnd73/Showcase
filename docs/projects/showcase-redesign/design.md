# Design: showcase redesign

Companion to `spec.md`. Replaces the layout parts of `docs/projects/showcase-v2/design.md` (§4 header, §5 layouts) and the stat and button styles; the v2 theme mechanism (§2.1), toggle behaviour (§3) and motion rules (§2.4) stay unless changed here.

**Reference build:** `prototype/` (static HTML + `proto.css`, same CSP rules as the site, no JS). Screenshots in `screenshots/` (`home-*`, `case-study-*`, 360 and 1440, light and dark) are what the operator approves. Re-shoot: `node docs/projects/showcase-redesign/prototype/shoot.mjs` (it also checks centring, no horizontal scroll, stat font and axe).

## 1. Direction: "the report, centred"

Keep what is true to the subject: a QA engineer's site that reads like a clear test report, text first, one green accent that means "pass". Drop what made it look dated: the side rail, the left-hugging column, monospace numbers, boxed tiles with shadows, small dense type.

- **One frame.** Every page sits in the same 880px centred frame; the bar, the content and the footer share its left edge. That alone answers operator points 1, 2 and 4.
- **The name is the hero.** The one bold move: the name set large and tight (up to 64px, weight 750, -0.03em), with the role line and three checked facts under it. No hero image, no gradient.
- **Results read like passed checks.** Each stat sits under a hairline with a short 3px accent bar at its start, value in the body font, label in muted text. The tick marks before the hero facts use the same accent. That is the only decoration on the page.
- **Quiet chrome.** Hairline borders, no shadows, two radii (8px controls, 12px containers). Hover changes a border colour, nothing moves.

Plan review against generic defaults (frontend-design pass): the first plan used four boxed stat tiles in a row with a big accent number; that is the stock "stats band" and it forces "65 in 9 weeks" to wrap, so it became the 2×2 hairline rows. A mono label style for dates and tags was kept only for dates, tags and the email (data, not words). Middle-dot meta strings were removed from the hero facts and the case-study context line.

## 2. Tokens

Theme mechanism unchanged (v2 §2.1: light value as the fallback of a `--d-*` dark twin). Values:

### 2.1 Colour

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--bg` | `#F7F8F6` | `#11161C` | Page |
| `--surface` | `#FFFFFF` | `#171E26` | Cards, contact box, buttons |
| `--surface-2` | `#EEF1EE` | `#1E2630` | Tags, "Not published" note, bar track |
| `--text` | `#15191E` | `#E7EAEE` | Body |
| `--text-muted` | `#4A5361` | `#A6B0BC` | Labels, meta (≥ 4.5:1 on `--bg` and `--surface`) |
| `--accent` | `#0B6E4F` | `#5CC896` | Links, primary button, stat bar, ticks |
| `--accent-contrast` | `#FFFFFF` | `#0E1A14` | Text on accent |
| `--accent-soft` | `#E2F0E8` | `#173326` | Outlined button hover, career bars |
| `--border` | `#7E8896` | `#66717F` | Control borders (≥ 3:1 on `--bg`) |
| `--rule` | `#DFE3E1` | `#27313B` | Hairlines, card edges (decorative) |
| `--gate`, `--gate-soft` | v2 values | v2 values | AI page operator badge |

`--surface-raised` and `--shadow-2` are removed. `theme-color` metas follow the new `--bg`.

### 2.2 Type

System stack only (`font-src 'none'`). `--font-mono` is kept for `time`, tags and the email only.

| Token | Value | Use |
|-------|-------|-----|
| `--fs-name` | `clamp(2.5rem, 1.6rem + 3.6vw, 4rem)`, 750, -0.03em, lh 1.02 | Home `h1` |
| `--fs-h1` | `clamp(2rem, 1.5rem + 2vw, 2.75rem)`, 750, -0.025em | Other page `h1` |
| `--fs-h2` | `clamp(1.5rem, 1.3rem + 0.8vw, 1.875rem)`, 700 | Section titles (case-study h2: 1.375rem) |
| `--fs-h3` | `1.125rem`, 650 | Card and group titles |
| `--fs-lead` | `clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)` | Role line, hero summary |
| `--fs-stat` | `clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem)`, 700, body font, `tabular-nums`, -0.02em, `word-spacing: normal` | Every stat value (replaces `--fs-number`, `--fs-fact`) |
| body | `1rem/1.6` | |
| `--fs-small` | `0.875rem` | Labels, footer, nav row |

### 2.3 Space, size, radius

- Spacing scale unchanged (4 … 96); section gap `72px` (`--sp-8` becomes 72).
- `--w-page: 880px`; `--w-prose: 68ch`; `--gutter: 16px`, `32px` from 768.
- `--tap: 44px`; `--bar-h: 56px`.
- `--r-sm: 8px` (buttons, tags are pill), `--r-md: 12px` (cards, contact box, note, pager).

### 2.4 Motion

v2 rules, minus the card lift: hover/focus changes `border-color` only (`--dur`). Smooth scroll only under `prefers-reduced-motion: no-preference`.

## 3. Frame

```css
.wrap { width: min(100% - 2 * var(--gutter), var(--w-page)); margin-inline: auto; }
```

Applied to the site bar's inner row, the home section row's inner list, `main`, and the footer's inner row, on every page. Long text blocks (hero summary, role bullets, case-study sections) add `max-width: var(--w-prose)`; they stay left-aligned inside the frame, so all left edges line up. Nothing is text-centred.

## 4. Navigation

### 4.1 Site bar (every page, not sticky)

```
Phone 360                                   Desktop 1440 (frame 880, centred)
┌──────────────────────────────────┐        ┌──────────────────────────────────────────────────────┐
│ Vlad Andrita   [Download CV] [◐] │        │ Vlad Andrita      Case studies  AI agents  [⤓ Download CV] [◐ Theme: Auto] │
│ Case studies   AI agents         │        └──────────────────────────────────────────────────────┘
└──────────────────────────────────┘
```

- Grid: phone `"name cv theme" / "nav nav nav"`; ≥ 640 one row `name | nav | cv | theme`, min height 56px. Bottom hairline `--rule`, full width; the row inside is `.wrap`.
- Name: 700, `--text`, no underline; hover `--accent`. Links: 500, `--text`; current page underlined 2px `--accent`, offset 8px.
- CV: outlined accent button (§5.1), label "Download CV"; download icon from 640.
- Theme toggle: v2 behaviour; ghost button with icon + "Theme: Auto"; below 640 icon only, 44×44, the text kept as a visually hidden span so the accessible name still states the theme.

### 4.2 Home section row ("On this page")

```
1440:  About   AI work   Experience   Skills   Education   Contact        (sticky, 44px, hairline below)
        ‾‾‾‾‾  ← 2px accent under the current item
360:   About   AI work   Experience   Skills   Educ… ▸  (scrolls inside itself)
```

- Directly under the site bar, `position: sticky; top: 0`, `--bg` background, hairline below. Items `--fs-small`, 500, `--text-muted`; current item `--text` with a 2px `--accent` bottom border.
- "About" targets `#about` = the hero section. Scrollspy is the existing JS.
- `html { scroll-padding-top: 60px }` (row 44 + 16).

### 4.3 Footer (every page)

Frame-aligned, hairline above. Left: the privacy line + "Last updated". Right: "Back to top", llms.txt, Plain-text version, ©. On phones they stack.

## 5. Components

### 5.1 Buttons (decides showcase-v2 S09)

| Style | Look | Used for |
|-------|------|----------|
| Primary | `--accent` fill, `--accent-contrast` text, 600 | Hero and contact "Download CV (PDF, N KB)", with download icon |
| Outlined accent | `--surface` fill, `--accent` border and text | Header "Download CV", hero "Email" |
| Default | `--surface`, `--border` border, `--text` | LinkedIn, GitHub, Copy email, filter controls |
| Ghost | transparent, `--border` border, small text | Theme toggle |

All: min 44px tall, `--r-sm`, padding 0 16px, `white-space: nowrap`. Hover: primary brightens 8%, others take `--accent` border (outlined also `--accent-soft` fill). Focus: v2 outline.

### 5.2 Stats (home tiles and case-study fact strips)

- `dl > div > dt + dd`, value shown first (`order: -1`). No box: `border-top: 1px --rule` plus a 32×3px `--accent` bar at the top-left (`::before`).
- Value: `--fs-stat`, label: `--fs-small`, `--text-muted`, lh 1.45.
- Home: 1 per row < 480, 2 per row from 480 (gap 24/48). Case study: 2 per row < 768, 4 from 768.

### 5.3 Cards (home AI work, `/work/` index)

`--surface`, 1px `--rule`, `--r-md`, padding 24, no shadow; hover/focus-within border `--accent`. Column flex: title, text, tags, then "Read the case study" pushed to the bottom (`margin-top: auto`), 600, no underline until hover, ≥ 44px tall. The `→` arrow on card links is dropped (the link text says what happens).

### 5.4 Hero facts

List items with a small accent tick drawn in CSS (rotated L of two 2px borders) before each, gap 24px; wraps to a column on phones. Replaces the middle-dot separators.

### 5.5 Experience

Career strip rows: name | bar | dates (12rem / 1fr / 9.5rem from 768; on phones name and dates on one line, bar under). Bars 6px, `--surface-2` track. Role rows: dates and place in a 10rem left column from 768. Bullets use a short muted dash drawn in CSS. Filter chips and "Compact view" keep v2 behaviour with default/pill styles.

### 5.6 Contact

A `--surface` box with `--r-md` and 32px padding: h2, one line, the email (mono), then the button row (CV primary, Copy email, LinkedIn, GitHub).

### 5.7 Case-study parts

Back link (small, 500), `h1`, context line in `--text-muted` as plain text joined with commas ("Homekey.ai, Senior QA Engineer – AI Agent Systems, 03/2025 – present"), fact strip, Problem/Approach/Result in a 68ch column, "Not published" as a `--surface-2` note box, source line, then a two-card pager ("Previous" / "Next" small label above the title).

## 6. Layouts

### 6.1 Home

```
Desktop 1440                                            Phone 360
┌─────────────────── site bar (frame 880) ───────────┐  ┌──────────────────────────────┐
├─────────────────── section row (sticky) ───────────┤  │ site bar (2 rows)            │
│                                                    │  │ section row (sticky, scrolls)│
│  Vlad Andrita                          (h1, 64px)  │  │ Vlad Andrita       (h1, 40px)│
│  Senior QA Engineer – AI Agent Systems             │  │ Senior QA Engineer – AI …    │
│  ✓ Timisoara  ✓ EU work permit  ✓ QA since 2012   │  │ ✓ Timisoara, Romania         │
│  [⤓ Download CV (PDF, 8 KB)] [Email] [LinkedIn] [GitHub] │ ✓ EU work permit …     │
│  Summary paragraph (68ch)                          │  │ ✓ QA since 2012              │
│  ▔▔─────────────────────  ▔▔─────────────────────  │  │ [⤓ Download CV (PDF, 8 KB)] │
│  about 2 h                111                      │  │ [Email] [LinkedIn] [GitHub]  │
│  label                    label                    │  │ Summary                      │
│  ▔▔─────────────────────  ▔▔─────────────────────  │  │ ▔▔──────── about 2 h / label │
│  65 in 9 weeks            8                        │  │ ▔▔──────── 111 / label       │
│  label                    label                    │  │ ▔▔──────── 65 in 9 weeks …   │
│                                                    │  │ ▔▔──────── 8 / label         │
│  AI agent work at Homekey.ai                 (h2)  │  │ AI agent work (cards, 1 col) │
│  ┌ card ────────────┐ ┌ card ────────────┐         │  │ Experience                   │
│  └──────────────────┘ └──────────────────┘ × 3     │  │ Skills, Education (1 col)    │
│  Experience · Skills (2 col) · Education (2 col)   │  │ ┌ Contact box ─────────────┐ │
│  ┌ Contact box ─────────────────────────────────┐  │  │ └──────────────────────────┘ │
│  └──────────────────────────────────────────────┘  │  │ footer                       │
├─────────────────── footer (frame 880) ─────────────┤  └──────────────────────────────┘
```

Tablet 768: as desktop with 32px gutters; frame fills the width; stats 2 per row, cards 2 per row.

### 6.2 `/work/` index

Site bar (Case studies current), `h1`, intro line, cards 1 column on phones, 2 from 768, footer. No section row.

### 6.3 Case study

```
Desktop 1440                                           Phone 360
┌────────────── site bar (Case studies current) ───┐   ┌────────────────────────────┐
│  ← All case studies                               │   │ site bar                   │
│  Slack AI assistant                         (h1)  │   │ ← All case studies         │
│  Homekey.ai, Senior QA Engineer – …, 03/2025 – …  │   │ Slack AI assistant   (h1)  │
│  ▔▔──────── ▔▔──────── ▔▔──────── ▔▔────────     │   │ context line               │
│  65         9 weeks    ~20 min    56              │   │ ▔▔──── 65     ▔▔──── 9 weeks│
│  label      label      label      label           │   │ ▔▔──── ~20 min ▔▔──── 56   │
│  Problem / Approach / Result (68ch)               │   │ Problem / Approach / Result│
│  ┌ Not published (note) ───────────┐              │   │ ┌ Not published ─────────┐ │
│  Source line                                      │   │ Source line                │
│  ┌ Previous: Eval suite ┐ ┌ Next: Heroku to EKS ┐ │   │ ┌ Previous ┐ (stacked)     │
├────────────── footer (Back to top) ───────────────┤   │ ┌ Next     ┐               │
                                                        │ footer                     │
                                                        └────────────────────────────┘
```

### 6.4 `/ai-agents/`

One column in the frame at every width: `h1`, summary, "Flow at a glance" block (the v2 aside, now a `--surface` box with `--r-md`, not sticky), then "How a change reaches main", the roles table (stacked rows below 768, v2 rule), checks, gates, problems, evidence, source note. Pipeline stage markers keep their numbers (the content is a sequence) but use the body font.

### 6.5 404

Site bar, `h1`, the existing text and links in the frame, footer.

## 7. Accessibility

- Landmarks: one `header`, `nav[aria-label="Site"]`, on home `nav[aria-label="On this page"]`, one `main`, one `footer`; the case-study pager keeps `nav[aria-label="Case studies"]`.
- Contrast: text tokens ≥ 4.5:1 on `--bg` and `--surface` in both themes; `--border` and the accent ≥ 3:1 for control edges; `--rule` is decorative only. The prototype passes axe in both themes at 360 and 1440.
- Targets ≥ 44×44 on phones (bar links, CV, icon-only toggle, section links).
- Sticky row never hides focus: `scroll-padding-top` = row height + 16px.
- State never by colour alone: current links are underlined; current section has a bar and a colour change; gates keep the word "Operator".
- Skip link stays first in the body.
