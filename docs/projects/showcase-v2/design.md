# Design: showcase v2

Companion to `spec.md`. Extends `docs/product/design.md` (v1); everything there still holds unless changed here. "v1 §n" refers to that file.

## 1. Direction: "the test report", sharpened

Keep v1's text-first engineering-report look (system fonts, mono numbers, one green accent meaning "pass"). v2 makes it feel finished rather than plain, and adds pages without adding noise.

Why: all three personas asked for calm, fast, plain pages (user-panel A6) and read a slow or flashy site as evidence against a quality claim. What changes:

- A real **site header** on every page, because the site is now several pages.
- **Cards** get a clearer edge, a quiet hover lift and a "Read the case study →" affordance; the whole card is not a link (the title link is), so screen readers get one link per card.
- **Fact strips**: numbers in large mono accent type, so Marcus sees scale at a glance.
- **Case-study pages** read like a short report: context line, fact strip, Problem / Approach / Result, then a muted "Not published" box.
- **AI agents page**: a pipeline diagram drawn in HTML/CSS (an ordered list styled as connected steps), with gates marked by a distinct "human" badge.
- **Dark theme** tuned for long reading, and a manual toggle.

## 2. Tokens (changes to v1 §2)

### 2.1 Theme mechanism

```css
:root { /* light tokens */ color-scheme: light; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* dark tokens */ color-scheme: dark; }
}
:root[data-theme="dark"] { /* dark tokens */ color-scheme: dark; }
```

Dark tokens are written once (a shared block or a build-time duplicate), never hand-copied twice. `<meta name="color-scheme" content="light dark">` and the two `theme-color` metas stay.

### 2.2 Colour

v1 colours stay (ratios in v1 §2.1). Additions:

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--surface-raised` | `#FFFFFF` | `#1A2129` | Card background on hover, side panel |
| `--shadow-2` | `0 4px 14px rgb(0 0 0 / .08)` | `none` | Card hover (dark uses `--surface-raised` instead) |
| `--gate` | `#8A4B00` | `#F0B45C` | "Operator" badge text/border on the AI page (≥ 4.5:1 on `--bg` in both; verify with axe) |
| `--gate-soft` | `#FBF0E1` | `#2E2414` | Badge fill |
| `--note-bg` | `= --surface-2` | `= --surface-2` | "Not published" box |

State never relies on colour alone: gates carry the word "Operator", the theme toggle carries its state in text.

### 2.3 Type

Unchanged from v1. One addition: `--fs-fact: clamp(1.5rem, 1.2rem + 1.2vw, 2rem)` mono 700 for case-study fact strips.

### 2.4 Motion

- Card hover/focus-within: `transform: translateY(-2px)` + `--shadow-2`, `--dur` `--ease`. Link arrow nudges 2px on hover.
- Theme change: background/colour transition `--dur` on `body` only.
- No entrance, scroll-triggered or looping animation.
- `prefers-reduced-motion: reduce`: v1 global rule (durations 0s) **and** `transform: none` on hover states.

## 3. Theme toggle

- `<button type="button" class="theme-toggle" hidden data-js-only>` in the site header, text "Theme: Auto" / "Theme: Light" / "Theme: Dark", with a small inline SVG (sun / moon / half circle, `aria-hidden`). The visible text is the accessible name; no `aria-pressed` (three states).
- Secondary button style (v1 §4), ≥ 44×44 on phones.
- A polite live region announces "Theme set to Dark".
- Head script (external, classic, synchronous, tiny) reads storage and sets `data-theme` before CSS paints; the module script wires the button.

## 4. Site header (all pages)

```
Phone 360                                   Desktop 1440
┌──────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ Vlad Andrita      [Theme:Auto]│   │ Vlad Andrita    Case studies  AI agents  ⤓ CV (PDF)  [Theme: Auto] │
│ Case studies  AI agents  ⤓ CV │   └──────────────────────────────────────────────────────────────┘
└──────────────────────────────┘
```

- Not sticky (the home page keeps its v1 sticky section nav below it on phone/tablet, and its identity column on desktop). Solid `--bg`, 1px `--rule` bottom border.
- Order in DOM = visual order: home link, Case studies, AI agents, CV, theme toggle. On phones the links wrap to a second row; no horizontal scroll.
- On the home page at ≥ 1024 px the header spans the full width above the two-column layout; the identity column's sticky `top` accounts for it only when scrolled (it scrolls away).
- The CV link appears only once the CV slice ships.

## 5. Layouts

### 5.1 Home (changes only)

- Hero buttons: `[Email] [⤓ Download CV (PDF, N KB)] [LinkedIn] [GitHub]`. Email stays primary; CV is secondary with an accent border. At 360 they wrap to two rows; AC-17 budget: header ~100 px + section nav ~90 px + hero ~460 px < 740 px.
- AI work cards: add "Read the case study →" link at the bottom of the five cards that have one.
- A one-line teaser under the AI work grid: "How these agents are organised, gated and checked: AI agents page →".

### 5.2 Case study (`/work/<slug>/`)

```
Phone 390                                Desktop 1440 (content max 760px, centred)
┌──────────────────────────────┐        ┌──────────── site header ──────────────────────┐
│ site header                  │        │                                               │
├──────────────────────────────┤        │  ← All case studies                           │
│ ← All case studies           │        │  Slack AI assistant                     (h1)  │
│ Slack AI assistant      (h1) │        │  Homekey.ai · Senior QA Engineer – AI Agent   │
│ Homekey.ai · Senior QA …     │        │  Systems · 03/2025 – present                  │
│ 03/2025 – present            │        │  ┌────────┐┌────────┐┌────────┐┌────────┐      │
│ ┌──────────┐┌──────────┐     │        │  │ 65     ││ 9 weeks││ ~20 min││ 56     │      │
│ │ 65       ││ 9 weeks  │     │        │  │question││        ││ median ││ bugs   │      │
│ └──────────┘└──────────┘     │        │  └────────┘└────────┘└────────┘└────────┘      │
│ ┌──────────┐┌──────────┐     │        │  Problem                                (h2)  │
│ │ ~20 min  ││ 56 bugs  │     │        │  …                                            │
│ └──────────┘└──────────┘     │        │  Approach                               (h2)  │
│ Problem                      │        │  …                                            │
│ …                            │        │  Result                                 (h2)  │
│ Approach                     │        │  …                                            │
│ Result                       │        │  ┌ Not published ──────────────────────────┐  │
│ ┌ Not published ──────────┐  │        │  │ Models, data access controls … not on CV│  │
│ │ … not stated on the CV  │  │        │  └─────────────────────────────────────────┘  │
│ └─────────────────────────┘  │        │  Source: CV, Homekey.ai role. Figures as      │
│ Source: CV … (link)          │        │  stated on the CV.                            │
│ ← Eval suite   Heroku → EKS →│        │  ← Eval suite              Heroku to EKS →    │
│ footer                       │        │  footer                                       │
└──────────────────────────────┘        └───────────────────────────────────────────────┘
```

Fact strip: `dl` tiles, 2 per row < 768, up to 4 per row ≥ 768. Pages with no figure (eval suite) omit the strip; nothing replaces it. "Not published" box: `--note-bg`, 1px `--border` left rule 3px, `--text-muted` label.

`/work/` index: `h1` "Case studies", one intro line ("Six pieces of work from my current role. Each page says what the CV states and what it does not."), then cards in 1 column (phone), 2 columns (≥ 768). Card = title (link), one-line result, "Read →".

### 5.3 AI agents (`/ai-agents/`)

```
Desktop 1440: two columns (text max 680px + 320px sticky aside, gap 48px)
┌──────────────────────────── site header ─────────────────────────────────────┐
│ How I run AI agent systems                    (h1) │ ┌ Flow at a glance ─────┐ │
│ Summary paragraph (spec 6.1)                       │ │ 1 Plan                 │ │
│                                                    │ │   ↓  [Operator merges] │ │
│ How a change reaches main                     (h2) │ │ 2 Slice × N            │ │
│ ① Plan  research → panel → spec → architect →      │ │   ↓  [Operator merges] │ │
│         slicing → review   ▣ Operator merges plan  │ │ 3 Milestone            │ │
│ ② Slice implement → checks → review → PR → CI      │ │   ↓  [Operator merges] │ │
│         ▣ Operator merges each slice               │ │ 4 Sync main (no agent) │ │
│ ③ Milestone QA → converge  ▣ Operator demos+merges │ └───────────────────────┘ │
│ ④ Sync main                                        │   (sticky top: 24px)     │
│                                                    │                          │
│ Steps, roles and models                       (h2) │                          │
│ ┌ table: Flow | Step | Role | Model | Writes ───┐  │                          │
│ Checks · Human gates and limits · Problems the     │                          │
│ process is designed around · Evidence        (h2s) │                          │
│ Source note (snapshot 2026-12-06, files not published)                        │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Phone/tablet: one column; the "Flow at a glance" aside renders after the summary as a normal block (not sticky), so the diagram comes second, as Priya asked.
- Pipeline: `<ol>` with numbered step markers, a 2px `--rule` connector line drawn with a pseudo-element, and gate items as a badge `▣ Operator` in `--gate` on `--gate-soft` with the word, not only the colour.
- Table: on < 768 px it becomes a stacked list per row (each cell labelled via `data-label` + `::before`, or a `dl` per row), never a sideways-scrolling table. Model names in mono.
- The page is text; no image of a diagram is needed.

### 5.4 Footer (all pages)

v1 footer plus one line: "Personal data here is limited to the public CV: city, work permit, a public email and profile links. No cookies, no tracking."

### 5.5 404

v1 §6.4 plus the site header.

## 6. Accessibility notes (additions to v1 §8)

- Landmarks per page: one `header` (site header, contains the `nav aria-label="Site"`), `main`, `footer`. On home the section nav keeps `aria-label="Sections"`.
- Skip link first on every page.
- Case-study prev/next inside `nav aria-label="Case studies"`.
- AI page aside is a `complementary` landmark with a heading; its content duplicates the main list in short form, so mark it `aria-label="Flow at a glance"` (it is fine for both to be read).
- Contrast verified by axe in both themes and in toggled states (AC-14). Focus ring v1 §4 in both themes.
- The CV link says "PDF" and the size in its visible text.

## 7. Print

v1 §7 applies to all pages; the site header, theme toggle and aside are hidden; case-study "Not published" box prints with a 1px border.
