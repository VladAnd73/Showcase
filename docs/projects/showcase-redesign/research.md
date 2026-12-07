# Research: showcase redesign (centered modern layout, site-wide navigation)

Method note: web findings come from search-result summaries (Dec 2026) plus a read of this repo. I did not open every comparable in a browser. Items marked **verify** were not read at the primary source. Content facts stay in `src/content.mjs`; this document adds none. Privacy rules in the brief override everything here. It extends `docs/projects/showcase-v2/research.md`; it does not repeat it.

## 1. What exists today (summary)

- Static site, hand-written Node generator, no framework. `src/content.mjs` is the only content file. Pages: `src/pages/{home,work,ai-agents,cv}.mjs`; shared header/footer in `src/render/layout.mjs`. Three stylesheets: `src/styles/main.css` (19.0 KB), `work.css` (2.7 KB), `agents.css` (3.8 KB) = 25.5 KB total. Client JS: `src/client/{main,theme,theme-init,filter-core}.js`.
- Tokens are in `:root` (light and dark twin `--d-*` trick, `data-theme` plus `prefers-color-scheme`). System font stack for text; `--font-mono` for numbers, dates, tags and the email.
- **Layout as built (the operator's five complaints, traced to CSS):**
  1. `.layout { max-width: 1200px; margin: 0 auto }` but `main { max-width: 760px }` and `main`/`.site-footer` have no auto margins, so on every page the text hugs the left edge of the frame. On desktop, `.layout-split` is `296px | 64px (96px at 1280+) | content`.
  2. The 296px column holds only a 5-link `.identity` nav (sticky at `top: 48px`), so the column is mostly empty. At 1440 the content starts about 360px into a 1200px frame.
  3. Fact tiles: `.tile dd` and `.fact-strip dd` use `font: 700 ... var(--font-mono)`. Monospace gives every space the width of a digit, hence "65 in 9 weeks" looks gapped. `.num`, `time`, `.mono` share the same rule.
  4. `work.css` and `agents.css` add no layout wrapper. The two-column grid is only on the home page. Case studies and the AI agents page show the site header (name, nav, theme toggle) and no section nav.
  5. `src/pages/home.mjs` `nav()` returns no item for home; the in-page nav (`.identity`) lists sections but not About/top. The only way up is the site name.
- **Headline numbers** (`content.headlines`): "about 2 h", "111", "65 in 9 weeks", "8". Multi-word values are the ones that break.
- **Budgets:** `test/e2e/qa.spec.mjs:129-130` caps CSS at 25 KB and JS at 8 KB, HTML at 60 KB. Spec AC-23 of showcase-v2 allows CSS 30 KB, JS 10 KB. CSS is already over the v1 cap by ~0.5 KB, so the cap must be aligned before any CSS change lands.
- **Deploy:** `scripts/serve.mjs:16` reads `--host` or `HOST`, default `127.0.0.1`; `scripts/deploy-local.sh` starts it without `--host`, so the server is loopback only. Fix is small: pass `--host "${HOST:-0.0.0.0}"` in deploy only. The verify loop uses `localhost`, which still works with 0.0.0.0.
- **Constraints that stay:** strict CSP (`default-src 'none'; script-src 'self'; style-src 'self'`; no inline), privacy and PDF scans in `check.sh`, axe 0 serious/critical in light and dark, no horizontal scroll at 360/390/768/1440, Auto/Light/Dark theme with no flash (external `theme-init.js` in `<head>`), CV download in header, hero and contact.

## 2. Comparables (9)

| # | Source | What to take | What to avoid |
|---|--------|--------------|---------------|
| 1 | [paco.me](https://paco.me) (Paco Coursey; described as mostly text with no large animation, per a [Hostinger roundup](https://www.hostinger.com/in/tutorials/?p=91924)) | One centered narrow column, very light chrome, text does the work. Closest to the target: calm and un-crowded. **verify** layout at the source. | Too sparse for us: we need the CV button, facts and case-study cards visible. |
| 2 | [brittanychiang.com](https://brittanychiang.com) (listed in [Colorlib developer portfolios](https://colorlib.com/wp/developer-portfolios/)) | The best-known developer one-pager; a side nav that highlights the current section. | This is the pattern the operator rejected (side column + empty gap). Take the scrollspy idea, not the two-column frame. |
| 3 | [leerob.com](https://leerob.com) **verify** (search found no coverage) | Single narrow centered column, text-first, top bar with a few links. | Unread; use only as a reference to look at. |
| 4 | [rauno.me](https://rauno.me) **verify** (search found no coverage) | Restrained typography, generous whitespace. | Unread; experimental interactions are out of scope. |
| 5 | [Josh Comeau](https://www.joshwcomeau.com) (carried from v1 research) | Fluid type, small purposeful motion, a clear top bar with theme toggle. | Heavy interactivity. |
| 6 | [Linear](https://linear.app) and [Stripe](https://stripe.com) marketing pages **verify** | Centered container with a max width, compact sticky top bar, generous section spacing, calm dark theme. Standard "modern SaaS" look that readers recognise as current. | Gradients, animated hero backgrounds, large JS bundles. |
| 7 | [GitHub Primer: Page layout / container sizes](https://primer.style/product/components/page-layout/) **verify** | Named content widths (narrow ~ 768, default ~ 1012, wide ~ 1280), auto-centered, gutters shrink on small screens. A model for a width token and one centered `.container`. | Primer's full component weight. |
| 8 | [U.S. Web Design System: in-page navigation](https://designsystem.digital.gov/components/in-page-navigation) | A labelled in-page nav ("On this page") distinct from site nav; sticky; marks the current section. | Its tall left rail on desktop: the very thing to avoid here. |
| 9 | [Tailwind UI / shadcn-style blocks](https://tailwindcss.com/plus) **verify** | Common vocabulary for "modern": 1 container, 8 px spacing steps, hairline borders, one accent, rounded 8-12 px cards, big readable stats in the body font. | Utility-class framework; we keep hand-written CSS. |

All visual claims are from convention and search summaries, not from a screenshot review. The spec author should look at 2-3 of #1, #3, #4, #6 in a browser before fixing tokens.

## 3. Best-practice sources (7)

| Source | Take-away |
|--------|-----------|
| [Baymard: line length](https://baymard.com/blog/line-length-readability) and the [Oregon State note](https://blogs.oregonstate.edu/calverta/line-width-in-digital-typography-for-accessibility-and-comprehension/) | 50-75 characters per line for body text, 66 as a target; set the measure in `ch` (`max-width: 66ch` on prose) and keep the container wider for cards. The 30-50 figure for phones is from vendor blogs, not a primary study. |
| [MDN: font-variant-numeric](https://developer.mozilla.org/docs/Web/CSS/Font-variant-numeric) and [Microsoft: figures](https://learn.microsoft.com/en-ca/typography/develop/character-design-standards/figures) | `tabular-nums` gives equal-width digits without a monospace face; `proportional-nums` is the normal text setting. For multi-word stat values ("65 in 9 weeks"), use the body font with normal word spacing; use `tabular-nums` only where digits must align. Support depends on the font; system UI fonts mostly offer it **verify**. |
| [Chrome: build a scrollspy navigation](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/scrollspy) | Mirror the active section with `aria-current` (not only CSS) on the in-page nav; the CSS-only `:target-current` route has open accessibility issues ([Sara Soueidan](https://www.sarasoueidan.com/blog/css-scrollspy/)), so keep the existing small JS. |
| [W3C: Focus Not Obscured (WCAG 2.2, 2.4.11)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | A sticky bar must not hide a focused element. Use `scroll-padding-top` on `html` equal to the bar height (already done today at 104/72/32 px; it must be recalculated for the new bar). Test in Firefox too: one report says it once did not honour it **verify**. |
| [W3C: What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | Target size minimum 24x24 px (we keep 44 px taps); focus appearance; 3:1 contrast for UI components in both themes. |
| [web.dev: website navigation](https://web.dev/articles/website-navigation) | Keep the landmark count low: one `<nav aria-label="Site">` is enough; a second in-page nav needs a distinct label. Fewer, shorter top-level links on phones (wrap or compact, not a hamburger that needs more JS). |
| [OWASP CSP cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) and [Chrome dark mode guides](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode) | Carried from v2: no inline script or style; keep the theme override in an external `theme-init.js`. The redesign must not add a font file from another origin. A self-hosted font would be allowed by `font-src 'self'` **verify** against `scripts/headers.mjs`, but a system stack costs nothing and is the default choice. |

## 4. Findings that change the plan

1. **Everything in the operator's list is a layout and token problem, not content.** One shared page shell, one centered container, one font rule for stat values fix points 1, 3 and 4. No generator or content-model change is required beyond the nav.
2. **One container for every page.** Today only home has a frame; the case-study pages are left-aligned because `main` has a max width and no auto margin. A single `.container { max-width: <token>; margin-inline: auto; padding-inline: gutter }` wrapping header, main and footer on all pages (with a narrower `.prose` measure inside) gives centered pages without per-page CSS.
3. **Side menu to a top bar.** Comparables 1, 3, 4 and 6 use a compact top bar; comparable 2 and USWDS show the side rail the operator disliked. Recommend: site bar on every page (name, Work, AI agents, CV, theme toggle) and, on home only, an in-page row of section links under or inside it with scrollspy. Both may share one sticky bar so the page has a single chrome strip. The spec/design author decides; a second sticky strip on phones eats viewport height.
4. **"About" / top link.** The in-page nav must include a first item for the top of the page (About), and the site name can keep going to `/`. On other pages the site nav shows the home link, so the top-of-page need arises only on the long home page. A "Back to top" link in the footer is a cheap addition (**decision** for the spec).
5. **Stat values: use the body font.** Replace `var(--font-mono)` on `.tile dd`, `.fact-strip dd` and related stat rules with the sans stack, keeping `font-variant-numeric: tabular-nums` only if it does not widen spaces. Mono stays for the email, tags and dates, where it carries meaning. Add a Playwright or unit check that the computed `font-family` of the stat values is not monospace.
6. **CSS budget.** The redesign may rewrite `main.css`; removing the `.layout-split`, `.identity` rail, and sticky offsets should make it shorter, but the cap must be aligned first (CSS 30 KB, JS 10 KB per AC-23) so the first slice can land. `theme.spec.mjs` is owned by showcase-v2 S10 (issue #27) running in parallel: do not plan edits to it before a slice that is scheduled after S10 merges.
7. **S09 is superseded.** showcase-v2 S09 (CV button style, issue #26, on hold) is replaced: the redesign decides the CV button style as part of the new header/hero. PLAN.md must say so.
8. **Deploy slice is tiny and independent.** `deploy-local.sh` passes `--host` from `HOST` defaulting to `0.0.0.0`; `serve.mjs` default stays `127.0.0.1` (the dev server and Playwright config are unchanged). Verify: `ss -ltn` shows `0.0.0.0:8080`, and the existing per-URL 200 + CSP checks still pass.
9. **Prototype needs no build.** The prototype can be static HTML plus one CSS file under `docs/projects/showcase-redesign/prototype/`, with real copy lifted from `content.mjs`, screenshots taken with the repo's Playwright at 360 and 1440, light and dark. It must obey the same CSP (no inline style) so the look is honest about what the site can do.

## 5. Recurring patterns

- One centered container (about 960-1100 px wide, prose measure about 66 ch), the same on every page; gutters of 16 px on phones and 24-32 px above.
- A compact top bar (name left, 3-5 links and theme toggle right) instead of a side rail; sticky only if it stays under about 56 px.
- Section rhythm from spacing tokens (e.g. 8 px scale; 64-96 px between sections), hairline borders instead of boxes and shadows, one accent colour, 8-12 px radii.
- Stats as large body-font numerals with a small label under each, in a 2-4 column grid that collapses to one or two on phones.
- Dark mode with soft contrast (no pure white on pure black), toggle in the top bar with a text label for the state.

## 6. What to avoid

- A fixed side rail or any second column on desktop (point 2).
- A max width on `main` without `margin-inline: auto` (point 1 and 4).
- Monospace for words and mixed values; use it for code-like data only (point 3).
- A hamburger menu that needs new JS: five links wrap fine on a phone.
- Page-specific layout CSS (`work.css`, `agents.css` redefining widths); shared tokens only.
- New external origins, web-font CDNs, icon fonts, inline styles or scripts (CSP).
- Raising the CSS budget again. The 30 KB cap is already generous for a 3-page site.
- Hiding focus behind the sticky bar; skipping the `scroll-padding-top` recalculation.
- Visual tricks (large gradients, parallax, scroll-jacking) that reduce legibility or break reduced-motion.

## 7. Open questions (for the spec and architect)

1. One sticky bar holding site links and home section links, or two strips (site, then sections)? Recommendation: one bar on desktop; on phones the section links drop to a horizontal scroll row under the bar, home only. Check that the row does not create horizontal page scroll at 360.
2. Container width token: 1040 px? 960 px? The prototype should show one value; the operator's 1440 screenshot is the test.
3. Does the footer get a "Back to top" link as well as the About item in the home nav?
4. Do case-study pages get the in-page section nav too (the brief asks for "a compact site navigation on every page", which the site bar already satisfies)? Recommendation: site bar only; in-page rows only where a page is long (home).
5. Keep the system font stack, or self-host one variable font (`font-src 'self'`, +~30-60 KB, against the 30 KB CSS / `public/` budgets)? Recommendation: system stack.
6. CV button style (replaces S09): primary in the header on every page, primary in hero and contact; the spec must pick the exact style and its contrast in both themes.
7. Which existing e2e assertions pin the old layout (class names such as `.identity`, `.layout-split`)? The architect should grep `test/e2e/` and list them per slice. Edits to `theme.spec.mjs` wait for S10.

## Personas

Same personas as `docs/projects/showcase-v2/user-panel.md`, restated for the redesign.

### Persona 1
**Hannah, HR recruiter / talent partner.** Screens many QA and AI candidates; not technical.
- Role and context: arrives from a LinkedIn message or CV email, on a phone or a work laptop.
- Time budget: 30-60 seconds first pass.
- Goals: confirm role, level, location and EU work permit; get the CV to forward.
- Questions: Who is this and what level? Where based, can they work in the EU? Where is the CV download? How do I contact them?
- Deal-breakers: no obvious CV download; broken or cramped phone layout; jargon with no plain summary; contact hard to find; sloppy-looking site ("made in the 2000s" reads as careless); any personal data beyond the public CV.

### Persona 2
**Marcus, hiring manager (QA lead or engineering lead).** Needs a senior test engineer who owns automation and quality strategy.
- Role and context: reads on a laptop at 1440 or 1920 wide after a recruiter forwards the link.
- Time budget: 5-10 minutes; skims case studies.
- Goals: judge depth, scale and whether the claims are real.
- Questions: How big was the Playwright framework? What did the evals catch? What exactly was Vlad's role? Which numbers are measured?
- Deal-breakers: crowded or off-center layout that signals weak taste; numbers that are hard to read ("65 in 9 weeks" with gaps); case-study pages that look different from home; no way to get back to the top or to other pages quickly.

### Persona 3
**Priya, CEO/CTO hiring for AI-agent QA leadership.** Wants someone who can run agent systems safely.
- Role and context: desktop, reads the AI agents page first, may also read `llms.txt`.
- Time budget: 5 minutes, more if convinced.
- Goals: see how agents are organised: roles, models, checks, human gates.
- Questions: Is this a real process? What stops an agent shipping bad work? Who approves what?
- Deal-breakers: hype with no mechanism; internal paths or secrets leaking; the AI agents page missing site navigation; a page that needs JavaScript to be read; poor contrast in dark mode.
