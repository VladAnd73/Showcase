# Product spec: showcase site for Vlad Andrita

Status: spec run 1, 2026-12-06. Inputs: `docs/product/research.md`, `docs/product/user-panel.md`, the unit goal, and the public CV at `/home/ubuntu/inbox/vlad-andrita-cv.public.md` (the only content source). Visual design is in `docs/product/design.md`.

Word use in this document: **must** is required and tested; **should** is expected unless there is a written reason not to; **may** is optional.

## 1. Problem

Vlad Andrita is a Senior QA Engineer who now designs and runs AI-agent QA. A PDF CV and a LinkedIn profile do not show that work well: the numbers are buried, the AI-agent systems read like buzzwords without context, and neither is easy for an AI assistant to quote. He needs one public page that a recruiter can screen in 10 seconds, a hiring manager can judge in 2 minutes, a startup CTO can trust in under a minute, and a search engine or AI agent can read in full without running JavaScript. The site itself is evidence: it must be fast, accessible, secure and correct, because it is the portfolio of someone who owns quality.

## 2. Users

Full personas are in `research.md` (Personas) and their own words in `user-panel.md`.

| Persona | Device and time | Primary need |
|---------|-----------------|--------------|
| P1 HR recruiter / talent sourcer | Phone or many tabs; 10 to 30 s | Who, what title, how senior, where, EU permit, contact, employers and dates |
| P2 Hiring manager (QA or engineering lead) | Desktop laptop; 2 to 5 min | Depth: what was built, outcomes, tools in context, leadership, progression |
| P3 CEO / CTO of a startup | Phone between meetings or desk; under 1 min | Real AI-agent work in production, measurable outcomes, end-to-end ownership incl. infra and CI |

Secondary readers: search engine crawlers and AI agents/assistants (must get every fact from plain HTML, `llms.txt` and JSON-LD).

## 3. Scope

### In scope

- One public, pre-rendered, single-page site (`/`) in English, plus `404.html`.
- Sections: header and nav, hero, AI agent work, experience (career strip, compact list, full roles), skills, education and languages, contact, footer.
- Light progressive-enhancement interactions (section 5.8).
- Light and dark colour schemes following the OS setting.
- Print stylesheet.
- SEO and AI-readiness files: `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md` (markdown twin of the page), JSON-LD, Open Graph and Twitter card, an Open Graph image, favicon.
- Security headers on the local server, documented for production.
- Forbidden-content scan in `scripts/check.sh`; Playwright e2e in `scripts/e2e.sh`; local deploy in `scripts/deploy-local.sh`.
- QA security audit in `docs/qa/security.md`.

### Out of scope (and why)

- Photo or avatar: none in the source; nothing invented.
- Downloadable CV/PDF: the original PDF holds private data. The print stylesheet covers the need.
- Contact form, comments, newsletter, any user input: no need, and it adds attack surface.
- Analytics, trackers, cookies, third-party embeds, web fonts, CDNs.
- Testimonials, client logos, employer logos: not in the source.
- Blog, CMS, multiple languages.
- Availability, start date, notice period, salary, rates: not in the source (see open questions).
- Case-study detail of the AI QA loop or a concrete eval example beyond the CV text: not in the source (see open questions). The content model must make adding one later a data change.
- Skill bars, self-rated levels, percentages.

## 4. Content rules

1. The public CV is the only source. Text may be rephrased for clarity, split, ordered and grouped. It must not add employers, titles, dates, numbers, tools, clients, outcomes or opinions that the CV does not state.
2. Titles, employer names and date ranges are copied **exactly** as in the CV, including the en dash and `MM/YYYY` format (for example `03/2025 – present`).
3. Numbers are copied exactly with their qualifier: `about 2 hours`, `~20 min median`, `~171k events/day`, `over half already fixed`. Never round up, never drop the `~` or `about`.
4. Keep the CV's verbs that say who did what: "Designed, directed and reviewed", "Built", "Planned and executed", "Worked with ... to deliver". A team result stays a team result (Endava 3x).
5. Tone: plain, short sentences, no hype words ("passionate", "rockstar", "revolutionary", "cutting-edge", "ninja", "guru"). The CV phrase "aiming to revolutionise international payments" describes Payset and may be kept as the company's aim.
6. Voice: the summary in first person; bullets start with a verb and no pronoun, like the CV. Meta description, JSON-LD and `llms.txt` use third person ("Vlad Andrita is ...").
7. All content lives in one data file (for example `content/cv.json` or `.ts`), separate from markup. The page, `llms.txt`, `index.md`, JSON-LD and meta tags are all generated from it, so they can never disagree.
8. `updated` in the content file is the "last updated" date (ISO `YYYY-MM-DD`), used in the footer, JSON-LD `dateModified` and sitemap `lastmod`.

## 5. Information architecture and section content

Single page, in this order. Every section is a `<section>` with an `id`, a heading (`h2`), and `aria-labelledby` pointing at that heading. Exactly one `h1` (the name).

```
/ (index.html)
├── skip link "Skip to content"
├── header: name (link to top) + nav
├── main#content
│   ├── #top        Hero (h1 name, title, summary, location/permit, contact, headline numbers)
│   ├── #ai-work    AI agent work (Homekey.ai highlight cards)
│   ├── #experience Experience (career strip, filter + view toggle, roles)
│   ├── #skills     Skills (grouped, with "used at")
│   ├── #education  Education and languages
│   └── #contact    Contact
└── footer: last updated, privacy note, llms.txt link
```

Nav links: `AI work`, `Experience`, `Skills`, `Education`, `Contact`. On phones all five must fit or wrap onto two rows inside the bar; the page must never scroll sideways (design.md has the layout).

### 5.1 Header and nav

- Name "Vlad Andrita" (links to `#top`).
- Nav as above, `<nav aria-label="Sections">`. Current section marked with `aria-current="true"` when JS runs.
- Sticky at the top on phone and tablet. On desktop (≥ 1024px) the nav lives in the sticky left identity column (design.md).

### 5.2 Hero (`#top`)

Content (display order on every size: 1, 2, 4, 5, 3, 6; the summary follows the contact buttons so the call to action is in the first phone viewport, see design.md 6.1):

1. `h1`: **Vlad Andrita**
2. Title line: **Senior QA Engineer – AI Agent Systems** (exact CV title, en dash).
3. Summary (first person, built only from CV facts; wording may be tuned by the builder without adding facts):
   > Hands-on QA engineer since 2012, including QA lead and team lead roles. Since 03/2025 at Homekey.ai I design, direct and review a self-hosted fleet of Claude Code agents. I designed a multi-role AI QA loop, built an eval suite that checks prompt and skill changes for regressions, and built the team's Playwright/TypeScript test framework.

   Every clause maps to a CV line (lead titles at Softvision, Cloud Innovations and Payset; Homekey.ai bullets 1 to 4).
4. Facts line (each item a separate list item): `Timisoara, Romania` · `EU work permit (Romanian citizen)` · `QA since 2012`. A computed `14+ years in QA` may be added only if computed at build time as `floor((build date − 09/2012) in years)`.
5. Contact buttons, all visible without JS:
   - **Email** → `mailto:cv.vlad.a.causing407@passmail.net` (the address is also shown as text in the contact section).
   - **LinkedIn** → `https://www.linkedin.com/in/vlad-andrita-73a6947a`
   - **GitHub** → `https://github.com/VladAnd73`
   - **Copy email** button (JS only; hidden without JS).
6. Headline numbers (four tiles, each a number plus a one-line label and its context; from the Homekey.ai role):

   | Number | Label |
   |--------|-------|
   | about 2 h | from feature start to tested, with a PR open and bugs filed, by the multi-role AI QA loop |
   | 111 | Playwright/TypeScript spec files, every test proven able to fail |
   | 65 in 9 weeks | questions answered by the Slack AI assistant; ~20 min median to a checked answer; 56 bugs filed |
   | 8 | isolated Claude Code workers in parallel, across 7 projects |

   Tiles are `<dl>` or list markup, not images. A caption says "At Homekey.ai, 03/2025 – present".

The hero must fit the requirements in AC-5 (above the fold).

### 5.3 AI agent work (`#ai-work`)

Heading: "AI agent work at Homekey.ai". Intro line: "What I built and run as Senior QA Engineer – AI Agent Systems, 03/2025 – present."

Cards (one `article` each, `h3` title, CV text, tool tags). Text is the CV bullet, lightly restructured:

1. **Agent fleet** — Designed, directed and reviewed a self-hosted fleet of Claude Code agents across 7 projects, running up to 8 isolated workers in parallel. Tags: Claude Code.
2. **Multi-role AI QA loop** — Designed a multi-role AI QA loop that takes a feature from start to tested in about 2 hours, with a PR open and bugs filed.
3. **Eval suite for the agent harness** — Built an eval suite for the agent harness, so prompt and skill changes are checked for regressions even though agent output is non-deterministic. Tags: evals.
4. **Slack AI assistant** — Built an AI assistant that answers customer-success and business-operations questions in Slack against real code and production data. 65 questions answered in 9 weeks, ~20 min median to a checked answer, 56 bugs filed, over half already fixed. Tags: Slack.
5. **Product knowledge base** — Created and maintain the company's product knowledge base, the shared source of truth for the business and the AI agents (QA, dev and support), updated by agents after every release.
6. **Test framework for people and agents** — Built the Playwright/TypeScript test framework (POM) used by the team and the agents; 111 spec files, every test proven able to fail. Tags: Playwright, TypeScript.

Optional closing line linking to `#experience` for the full Homekey.ai role (infrastructure migration, CI, Cypress, K6).

### 5.4 Experience (`#experience`)

Heading: "Experience". Three parts.

**(a) Career at a glance strip.** A horizontal year axis 2012 to present with one bar per dated stint, labelled with the employer. Bars are pre-rendered (HTML/CSS or inline SVG with text, no canvas), each bar is a link to its role (`#role-<slug>`). Overlaps are shown on separate rows (Softvision 03/2014 – 05/2015 overlaps Auximus 01/2013 – 05/2014; Waterford has two stints). The strip must have an accessible text equivalent (the compact list in (b) is that equivalent; the strip itself may be `aria-hidden="true"` if every bar's link is duplicated in (b)). On phones the strip must fit the width (no sideways scroll); design.md shows how (vertical on narrow screens is allowed).

**(b) Controls (JS only, hidden without JS).**
- "Filter by tool" chips: Playwright, Cypress, Selenium, K6, Postman/API, CI/CD, AWS EKS, AI agents (data-driven from role tags). Selecting one shows matching roles and dims or hides the rest; an `aria-live="polite"` line says "3 of 10 roles use Cypress". A "Show all" button clears it. Only one chip active at a time. Chips are `<button aria-pressed>`.
- View toggle "Detailed / Compact": `<button aria-pressed>`. Compact hides bullets and leaves title, employer, dates and tags.

**(c) Roles**, reverse chronological, one `<article id="role-<slug>">` each, with: `h3` title, employer, dates (`<time>` with `datetime` in `YYYY-MM`), location, bullets, and tool tags (only tools named in that role's CV text). Default: all bullets visible.

Exact content (titles, employers, dates as in the CV; bullets rephrased only lightly):

1. **Senior QA Engineer – AI Agent Systems** · Homekey.ai · 03/2025 – present · Timisoara
   - Designed, directed and reviewed a self-hosted fleet of Claude Code agents across 7 projects, running up to 8 isolated workers in parallel
   - Designed a multi-role AI QA loop that takes a feature from start to tested in about 2 hours, with a PR open and bugs filed
   - Built an eval suite for the agent harness, so prompt and skill changes are checked for regressions even though agent output is non-deterministic
   - Built the Playwright/TypeScript test framework (POM) used by the team and the agents; 111 spec files, every test proven able to fail
   - Built an AI assistant answering customer-success and business operations questions in Slack against real code and production data: 65 questions answered in 9 weeks, ~20 min median to a checked answer, 56 bugs filed, over half already fixed
   - Created and maintain the company's product knowledge base, the shared source of truth for both the business and the AI agents (QA, dev and support), updated by agents after every release
   - Planned and executed a production migration from Heroku to AWS EKS (Pulumi, Helm, GitHub Actions): 115 GB Postgres, ~171k events/day
   - Added the first unit tests and CI to the company's Pulumi infrastructure repo; improved developer CI pipelines and trained developers on the harness
   - Maintained the legacy Cypress suite (56 redundant tests removed) and built the K6 performance suite
   - Tags: Claude Code, AI agents, evals, Playwright, TypeScript, Cypress, K6, AWS EKS, Pulumi, Helm, GitHub Actions, Heroku, Postgres, Slack
2. **Principal Quality Assurance Engineer** · Brightgrove · 09/2024 – 03/2025 · Timisoara
   - Worked with a diverse team of QA engineers to ensure automation and testing coverage over multiple projects in the real-estate development field
   - Used Playwright and Cypress for automation
   - Provided assistance and guidance on developing test suites
   - Created test plans and managed team workloads
   - Tags: Playwright, Cypress
3. **Quality Assurance Team Lead** · Payset Limited · 03/2022 – 08/2024 · Timisoara
   - On the ground floor of a start-up aiming to revolutionise international payments
   - Main challenge: setting up processes and automation that improved time to delivery while keeping product quality high
   - Built and led a QA team of 6
   - Created and maintained automation for UI, API and integration testing
   - Balanced team workload; contributed to high-level requirements definition and clarification
   - Set up and improved the Software Testing Life Cycle; reports for stakeholders; risk assessment
   - Created and maintained CI/CD pipelines
   - Tags: UI automation, API testing, integration testing, CI/CD
4. **Test Consultant** · Endava · 03/2021 – 03/2022 · Timisoara
   - Client: a major UK payments company reorganising its systems, with performance a known customer pain point
   - In the QA performance team: worked across every level of the application with a globally distributed, multicultural team to deliver a 3x improvement in throughput
   - Created and maintained the performance test script suite; planned, executed and reported performance testing to stakeholders
   - Worked with developers to diagnose issues; coached team members
   - Tags: performance testing
5. **Software Quality Assurance Lead** · Cloud Innovations · 01/2018 – 03/2021 · Timisoara
   - Overall quality on multiple eCommerce and cryptocurrency projects
   - Set up UI test automation frameworks using Selenium (C#), Cypress and RestSharp
   - Set up CI with Jenkins; clarified requirements and improved workflow; managed team workload; stakeholder reports
   - Note line (not a bullet, visually muted): "An earlier stint at Cloud Innovations (eCommerce projects, Selenium C# and Jenkins) is also listed on the CV without dates."
   - Tags: Selenium, C#, Cypress, RestSharp, Jenkins
6. **Quality Assurance Engineer** · Waterford Research Romania · 10/2017 – 01/2018 and 08/2016 – 10/2016 · Timisoara
   - Learning platform project: UI automation with Selenium and Java
   - Tags: Selenium, Java
7. **Quality Assurance Engineer** · 3Pillar Global · 05/2015 – 08/2016 · Timisoara
   - Two web application projects; black-box testing
   - Cucumber with Ruby to automate integration tests between several micro-services
   - Tags: Cucumber, Ruby, BDD
8. **Quality Assurance Lead** · Softvision · 03/2014 – 05/2015 · Timisoara
   - Test lead on a web application project; black-box and grey-box testing
   - C# Selenium automation; Agile Scrum; performance testing; task prioritisation
   - Tags: Selenium, C#, performance testing, Agile Scrum
9. **Software Quality Assurance Engineer** · Auximus · 01/2013 – 05/2014 · Timisoara
   - Black-box testing of web applications; Java Selenium WebDriver automation; Agile Scrum
   - Tags: Selenium, Java, Agile Scrum
10. **Junior Quality Engineer** · Elster Rometrics · 09/2012 – 12/2012 · Timisoara
    - Black-box testing of a desktop application for remote reading of electricity meters

Filter chip mapping (which roles each chip matches): Playwright → 1, 2. Cypress → 1, 2, 5. Selenium → 5, 6, 8, 9. K6 → 1. Performance → 1, 4, 8 (if a "Performance" chip is used instead of K6). Postman/API → 3, 5 (CV: API testing at Payset, RestSharp at Cloud Innovations; Postman itself is listed in skills only, so label the chip "API testing"). CI/CD → 1, 3, 5. AWS EKS → 1. AI agents → 1. The mapping must be derived from role tags in the data, not hard-coded in markup.

### 5.5 Skills (`#skills`)

Heading: "Skills". Grouped; each group is an `h3` plus a list. Each skill shows "Used at" with links to roles, where the CV supports it. Skills that appear only in the CV skills list (no role context) are listed in their group without "Used at". No levels or bars.

| Group | Skills → used at (role numbers from 5.4) |
|-------|-----------------------------------------|
| AI agent systems | AI agent harnesses (Claude Code fleets, evals) → 1 |
| Test automation | Playwright → 1, 2 · Cypress → 1, 2, 5 · Selenium/WebDriver → 5, 6, 8, 9 · BDD/Cucumber → 7 · UI automation → 1, 2, 3, 5, 6 · TestNG · Maven |
| API and functional testing | API testing → 3, 5 (RestSharp) · UAT/functional testing · Postman |
| Performance | K6 / performance testing → 1 (K6), 4, 8 |
| CI/CD and infrastructure | CI/CD: GitHub Actions → 1, Jenkins → 5 · CI/CD pipelines → 3 · AWS EKS / Pulumi / Helm → 1 |
| Languages | TypeScript → 1 · C# → 5, 8 · Java → 6, 9 · Ruby → 7 · SQL |
| Tools and process | Git · Jira · Agile Scrum → 8, 9 |

Java and Ruby are named in role text but not in the CV skills list; listing them under Languages with their roles is allowed (rule 4.1: grouping, not invention).

### 5.6 Education and languages (`#education`)

- **Applied Electronics Engineer** — Politehnica University of Timisoara, 2007 – 2012. Electronics and automation, EQF level 6.
- Languages:
  - Romanian: native
  - English: listening C2, reading C2, spoken production C1, spoken interaction C1, writing C2 (render as a small table or definition list; may add "CEFR" as the scale name).

### 5.7 Contact (`#contact`)

- Heading "Contact". One line: "Email is the fastest way to reach me." (no availability claim).
- Email shown as visible text and `mailto:` link: `cv.vlad.a.causing407@passmail.net`.
- LinkedIn and GitHub links with visible text labels.
- Location: Timisoara, Romania. EU work permit (Romanian citizen).
- Copy-email button (JS only).

### 5.8 Interactions (all progressive enhancement)

Without JS, every word is present and visible, every link works, and no control that needs JS is shown (controls carry the `hidden` attribute in HTML and JS removes it).

| Interaction | Behaviour with JS | Without JS |
|-------------|-------------------|-----------|
| Sticky nav, current section | `IntersectionObserver` sets `aria-current` on the active link | Plain anchor links |
| Filter roles by tool | Section 5.4(b) | Controls hidden; all roles shown |
| Detailed / Compact view | Section 5.4(b) | Controls hidden; detailed |
| Career strip | Bars link to roles; on hover/focus the role's dates show as a visible label | Same links, labels always visible |
| Copy email | Copies the address, shows "Copied" in an `aria-live` region for 2 s; falls back silently to the mailto link if the Clipboard API is unavailable | Hidden |
| Smooth scrolling | CSS `scroll-behavior: smooth` only under `prefers-reduced-motion: no-preference` | Same (CSS) |

Total JS: one external, `defer`-loaded file, no framework, under 8 KB minified. No inline scripts (JSON-LD is a data block, not a script; see 9).

### 5.9 Footer

- "Last updated: <Month YYYY>" from `updated` (with `<time datetime>`).
- "No cookies, no tracking." (true statement about the site).
- Links: `llms.txt`, `index.md` ("Plain-text version").
- © year Vlad Andrita.

### 5.10 404 page

Same header and footer, `h1` "Page not found", link back to `/`. `noindex`. Same CSP.

## 6. SEO and discoverability

Base URL: one config value `SITE_URL`, default `http://localhost:8080`, used for every absolute URL (canonical, OG, JSON-LD, sitemap, `llms.txt`). Changing it for production is a one-line change, documented in the README or architecture doc.

Required in `<head>` of `/`:

- `<html lang="en">`, `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- `<title>`: `Vlad Andrita – Senior QA Engineer, AI Agent Systems | Timisoara, Romania` (≤ 70 chars).
- `<meta name="description">` (≤ 160 chars), third person, for example: `Vlad Andrita is a Senior QA Engineer in Timisoara, Romania, who builds AI-agent QA: Claude Code agent fleets, evals and Playwright test frameworks.`
- `<link rel="canonical" href="{SITE_URL}/">`.
- `<meta name="robots" content="index, follow">`.
- Open Graph: `og:type` = `profile`, `og:title`, `og:description`, `og:url`, `og:image` (absolute URL, 1200×630 PNG), `og:image:width`, `og:image:height`, `og:image:alt`, `og:site_name`, `og:locale` = `en_US`, `profile:first_name` = `Vlad`, `profile:last_name` = `Andrita`.
- Twitter: `twitter:card` = `summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- `<link rel="alternate" type="text/markdown" href="/index.md">`.
- `<link rel="icon" href="/favicon.svg" type="image/svg+xml">` (and optionally a PNG fallback).
- `<meta name="theme-color">` for light and dark.
- JSON-LD in a single `<script type="application/ld+json">`: a `ProfilePage` with `dateModified` (from `updated`) and `mainEntity` a `Person` with: `@id` `{SITE_URL}/#person`, `name`, `jobTitle` ("Senior QA Engineer – AI Agent Systems"), `worksFor` (`Organization` "Homekey.ai"), `address` as `PostalAddress` with **only** `addressLocality` "Timisoara" and `addressCountry` "RO" (no street, no postal code), `email` `mailto:cv.vlad.a.causing407@passmail.net`, `url`, `sameAs` [GitHub, LinkedIn], `knowsAbout` (skill names from 5.5), `knowsLanguage` (`ro`, `en`), `alumniOf` (`CollegeOrUniversity` "Politehnica University of Timisoara"), `hasOccupation` optional. **Forbidden in JSON-LD:** `telephone`, `birthDate`, `streetAddress`, `postalCode`, `faxNumber`, any other email, `image` (no photo exists).

Required files at the site root:

- `robots.txt`: allow all; `Sitemap: {SITE_URL}/sitemap.xml`. Do not block AI crawlers (the goal is to be read by them).
- `sitemap.xml`: one `<url>` for `/` with `lastmod` = `updated`. Valid against the sitemap 0.9 schema shape.
- `llms.txt` (per llmstxt.org): `# Vlad Andrita`, a `>` one-paragraph summary (third person), then sections: Profile (title, location, permit, contact links), Experience (one line per role: title, employer, dates), Highlights (the four headline numbers and the EKS migration), Skills (grouped), Education, Languages, and `## Optional` linking to `/index.md`. Generated from the content file.
- `index.md`: the full page content as markdown, generated from the content file.
- `og-image.png`: 1200×630, text only (name, title, "Timisoara, Romania"), built from the same design tokens; no photo, no private data.
- `favicon.svg`: "VA" monogram.

Content must be readable in full from the raw HTML response (no client-side rendering).

Core Web Vitals targets (lab, mobile, Lighthouse or Playwright trace): LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms as an INP proxy. Budgets: HTML ≤ 60 KB, CSS ≤ 25 KB, JS ≤ 8 KB (all uncompressed), no web fonts, no images on the page except inline SVG.

## 7. Accessibility

Target WCAG 2.2 AA.

- Landmarks: `header`, `nav`, `main`, `footer`; one `h1`; headings in order with no skipped levels.
- Skip link as the first focusable element, visible on focus.
- All interactive elements reachable and operable by keyboard in DOM order; no keyboard traps.
- Visible focus indicator on every focusable element: at least 2px, contrast ≥ 3:1 against adjacent colours, never removed (`:focus-visible`), and not hidden behind the sticky header (`scroll-padding-top`).
- Text contrast ≥ 4.5:1 (≥ 3:1 for large text); UI component boundaries ≥ 3:1. Both colour schemes.
- Tap targets ≥ 44×44 CSS px for nav links, buttons, chips and contact links on phones (WCAG minimum is 24×24; we aim higher).
- `prefers-reduced-motion: reduce` removes all transitions, animations and smooth scrolling.
- Toggle and filter buttons use `aria-pressed`; result counts use `aria-live="polite"`.
- External links have visible text; if they open in a new tab they say so (`(opens in new tab)` visually hidden). Default: same tab.
- Language parts are plain text; no information by colour alone (filter dimming also changes text, e.g. "Not matching").
- Content reflows at 320 CSS px width and 200% zoom without loss.

## 8. Privacy and forbidden content (hard constraints)

These override every other requirement.

### 8.1 Forbidden anywhere

Anywhere means: tracked source files, every commit in git history (contents and messages), the served pages and assets, `<head>` metadata, JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md`, the OG image text, and the build output directory.

1. Any phone number (including any number with the Romanian country prefix, `+40` or `0040`, and any phone-like run of digits).
2. Any street or postal address (street names with numbers, building, flat, postal codes). City and country ("Timisoara, Romania") are allowed.
3. Any date of birth or age.
4. Any email address other than `cv.vlad.a.causing407@passmail.net`.
5. Anything read from the original PDF in `/home/ubuntu/inbox`. No step may open, copy, convert or commit it.

Allowed contact data: the email above, `https://github.com/VladAnd73`, `https://www.linkedin.com/in/vlad-andrita-73a6947a`.

### 8.2 The scan (`scripts/check.sh`)

- The scan detects forbidden content by **pattern**. It must never contain the private values themselves (no phone number, address or date of birth written into the repo, not even as a test fixture or a hash). Test fixtures for the scanner must use obviously fake values generated at test time (for example built by string concatenation inside a temp dir), never committed as literal phone-like strings in the scanned tree.
- Patterns (the architect writes the exact regexes and documents them):
  - Phone: `+40` or `0040` followed by digits; `+<country code>` followed by 7 or more digits with optional separators; any run of 9 or more digits allowing single spaces, dots or dashes between groups. Must not fire on CV content such as `03/2025 – present`, `115 GB`, `~171k`, `111`, `2007 – 2012`, nor on lockfile integrity hashes or git SHAs (scope or exclude those deliberately, and document the exclusion).
  - Date of birth: three-part dates (`DD.MM.YYYY`, `DD/MM/YYYY`, `DD-MM-YYYY`, `YYYY-MM-DD` outside known metadata fields such as `updated`/`lastmod`/`dateModified`), and keywords `date of birth`, `birth date`, `birthDate`, `DOB`, `born on`, `data nasterii`. The CV's `MM/YYYY` two-part dates are allowed.
  - Address: Romanian and English address keywords in an address-like context (a keyword followed by a name and/or a number), e.g. street, strada/str., bulevardul/bd., calea, aleea, nr., bloc/bl., scara/sc., apartament/ap., cod postal, postal code, zip; JSON-LD `streetAddress`/`postalCode`. Matching keyword-plus-number context rather than the bare word avoids flagging docs that describe this rule.
  - Email: any email-shaped string other than the allowed address. Allowlist, documented: commit-metadata noreply addresses (GitHub `users.noreply.github.com` author emails and the Anthropic noreply address in `Co-Authored-By` trailers) in commit metadata only.
- Scope: all tracked files, all built output, and `git log --all -p` (diff contents and commit messages). Lockfiles may be scanned with the email and address rules only (document why).
- Exit non-zero with file and line on any hit. Each pattern must be proven able to fail (a self-test that feeds a synthetic sample, created at runtime in a temp dir, and expects a hit).

## 9. Security

- Dependencies: as few as possible, exact versions (no `^`/`~`), lockfile committed, `npm audit --audit-level=high` clean. Runtime JS has zero dependencies.
- No secrets, tokens or keys in the repo. No third-party requests from the page (no CDN, fonts, analytics, embeds).
- Headers set by the local server on every response (and documented for production hosts, e.g. Netlify `_headers`, Cloudflare Pages, nginx):
  - `Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` (production adds `upgrade-insecure-requests`). No `'unsafe-inline'`, no `'unsafe-eval'`. Inline styles are not allowed, so no `style=""` attributes. The JSON-LD `<script type="application/ld+json">` is a non-executed data block; if a check flags it, hash it.
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin` (or `no-referrer`)
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
  - `X-Frame-Options: DENY` (legacy backup to `frame-ancestors`)
  - `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` documented for production HTTPS only (not sent on localhost HTTP).
  - Correct `Content-Type` with `charset=utf-8` for HTML, `text/plain` for `robots.txt`/`llms.txt`, `text/markdown` for `index.md`, `application/xml` for `sitemap.xml`.
- External links: `rel="noopener noreferrer"` on every link to another origin.
- No forms, no user input.
- QA writes `docs/qa/security.md`: dependency audit, header check (with the actual response headers), CSP evaluation, link check, secrets scan, privacy scan results, findings and their status.

## 10. Local deploy

`scripts/deploy-local.sh` builds, copies the build to `$HOME/deployments/showcase/`, (re)starts a detached static server (with the security headers) on `http://localhost:8080`, verifies it with curl, prints the URL and exits 0. It must survive the unit ending (`setsid nohup ... &`), and be idempotent (stop the previous server on 8080 first).

## 11. Acceptance criteria

Unit acceptance criteria are U-1 to U-10 (verbatim from the goal); product criteria AC-1 onward refine and test them. QA must trace every AC to a test or a manual check.

### Unit criteria (verbatim)

- **U-1** Research of at least 8 comparable portfolio/CV sites and current best practices (SEO, AI-agent readability, accessibility, mobile) is documented in docs/product/research.md with links.
- **U-2** Three persona perspectives (HR recruiter, hiring manager, CEO/CTO) are recorded in docs/product/user-panel.md and reflected in the spec.
- **U-3** All work experience, skills, education and languages from the public CV are presented accurately; nothing is invented.
- **U-4** No phone number, street address, date of birth, or email other than cv.vlad.a.causing407@passmail.net appears anywhere in source, git history, served pages, metadata or build output; a pattern-based scan in scripts/check.sh enforces this without containing the private values.
- **U-5** Fully responsive: no horizontal scroll and a usable layout at 360px, 390px, 768px and 1440px widths, verified by Playwright tests in a real browser with screenshots reviewed.
- **U-6** SEO and AI readiness: valid title, meta description, canonical, Open Graph, Person JSON-LD, robots.txt, sitemap.xml and llms.txt; all content readable with JavaScript disabled.
- **U-7** Accessibility: no serious or critical axe-core violations; keyboard navigable with visible focus; respects prefers-reduced-motion.
- **U-8** Security audit passes: npm audit has no high or critical issues, a strict CSP and security headers are set, there are no trackers or secrets, external links are safe, and findings are documented in docs/qa/security.md.
- **U-9** bash scripts/check.sh and bash scripts/e2e.sh pass.
- **U-10** The site is deployed locally and reachable at http://localhost:8080 after the unit ends.

### Product criteria

Content and accuracy

- **AC-1** `docs/product/research.md` lists at least 8 comparable sites with links and best-practice sources (SEO, AI readability, accessibility, mobile). (U-1)
- **AC-2** `docs/product/user-panel.md` contains all three personas verbatim and a synthesis; this spec references it. (U-2)
- **AC-3** The page contains all 10 roles of section 5.4 with exact titles, employers and date ranges as in the CV (MM/YYYY, en dash, "present"), every bullet of the CV for that role, and location "Timisoara". A unit test compares the content file against an expected list of the 10 (title, employer, dates) triples, and an e2e test checks they all appear in the served HTML. (U-3)
- **AC-4** The page contains every skill in the CV skills list, the education entry (title, university, 2007 – 2012, Electronics and automation, EQF level 6) and both languages with all five English levels. The note about the undated earlier Cloud Innovations stint is present. No number appears on the page that is not in the CV (manual review by QA against the CV, recorded in the QA report), and there are no testimonials, logos, photos or skill levels. (U-3)

Hero and contact

- **AC-5** At 360×740, 390×844, 768×1024 and 1440×900, without scrolling, the viewport shows: the `h1` "Vlad Andrita", the title "Senior QA Engineer – AI Agent Systems", "Timisoara, Romania", the EU work permit line, and the Email button. At 1440×900 and 768×1024 the LinkedIn and GitHub links and at least two headline numbers are also in the first viewport. (Playwright: element bounding boxes within the viewport.)
- **AC-6** Contact links exist and are correct: `mailto:cv.vlad.a.causing407@passmail.net`, `https://www.linkedin.com/in/vlad-andrita-73a6947a`, `https://github.com/VladAnd73`, in the hero and the contact section, all visible with JS disabled; the email address is visible as text in the contact section.
- **AC-7** The four headline numbers of 5.2 (about 2 h; 111; 65 in 9 weeks with ~20 min median and 56 bugs; 8 workers across 7 projects) and the six AI agent work cards of 5.3 are present with their qualifiers.

Experience and skills

- **AC-8** Roles appear in reverse chronological order, each as an `article` with an `id`, `h3` and `<time datetime>` values. The career strip is present in the static HTML, each bar links to an existing role id, it causes no horizontal scroll at 360px, and the compact role list is present as its text equivalent.
- **AC-9** Skills are grouped under at least five `h3` groups as in 5.5; each "Used at" link points to an existing role id; no skill shows a level, bar or percentage.
- **AC-10** With JS: choosing the "Cypress" filter leaves exactly roles 1, 2 and 5 marked as matching and announces "3 of 10 roles" in a live region; "Show all" restores all 10; the Compact toggle hides bullets and sets `aria-pressed="true"`, and toggling back shows them; Copy email puts the address on the clipboard (Playwright with clipboard permission) and announces "Copied". Filter matches come from data tags (unit test on the matching function).
- **AC-11** With JS disabled: no filter, toggle or copy controls are visible, all 10 roles and all bullets are visible, and nav links scroll to their sections.

SEO and AI readiness

- **AC-12** With JavaScript disabled, the served HTML contains all text of sections 5.2 to 5.7 (e2e with `javaScriptEnabled: false` and a raw HTTP fetch, checking every role title, every headline number and every skill). (U-6)
- **AC-13** `<head>` contains: the title of section 6 (≤ 70 chars), a meta description ≤ 160 chars, a canonical URL equal to `{SITE_URL}/`, `og:type`, `og:title`, `og:description`, `og:url`, `og:image` (absolute, responds 200 with `image/png`, 1200×630), `twitter:card` = `summary_large_image`, `lang="en"`, viewport meta, one `h1`. (U-6)
- **AC-14** JSON-LD parses as JSON, has `@type` `ProfilePage` with `mainEntity.@type` `Person`, `name` "Vlad Andrita", `jobTitle`, `sameAs` containing both profile URLs, `address.addressLocality` "Timisoara", and contains none of `telephone`, `birthDate`, `streetAddress`, `postalCode`, `faxNumber`, and no email other than the allowed one. (U-6, U-4)
- **AC-15** `/robots.txt` (200, text/plain) allows all and references the sitemap; `/sitemap.xml` (200, XML) is well-formed and lists `{SITE_URL}/` with `lastmod`; `/llms.txt` (200, text/plain) starts with `# Vlad Andrita`, has a `>` summary, lists all 10 roles and the contact links; `/index.md` (200) contains every role title. (U-6)
- **AC-16** Unknown paths return HTTP 404 with the 404 page, which has `noindex`.

Responsive and visual

- **AC-17** At 360, 390, 768 and 1440 px widths, `document.documentElement.scrollWidth <= window.innerWidth` on the full page, with filters in both states and the view in both modes; no text is clipped or overlapping; full-page screenshots for each width are saved by the e2e run and reviewed by QA (key ones committed under `docs/qa/screenshots/`). (U-5)
- **AC-18** On phone widths (360, 390), nav links, buttons, chips and contact links have a box of at least 44×44 CSS px; body text is at least 16px.

Accessibility

- **AC-19** axe-core (`@axe-core/playwright`, WCAG 2.0/2.1/2.2 A and AA tags) reports no serious or critical violations on `/` and the 404 page, in light and dark colour schemes, at 390 and 1440 px. (U-7)
- **AC-20** Keyboard: Tab from the top first focuses the skip link, which moves focus to `main`; every nav link, contact link and control is reachable by Tab in visual order; each focused element shows a visible outline (computed `outline-style` not `none` or a non-empty `box-shadow`) and is not covered by the sticky header. (U-7)
- **AC-21** With `reducedMotion: 'reduce'` emulated, computed `transition-duration` and `animation-duration` are 0s (or effectively 0) on interactive elements and `scroll-behavior` is `auto`. (U-7)

Performance

- **AC-22** Page weight within the budgets of section 6 (HTML ≤ 60 KB, CSS ≤ 25 KB, JS ≤ 8 KB), no requests to other origins (Playwright request log), no web fonts; Lighthouse mobile performance ≥ 90 if Lighthouse is available, otherwise a Playwright trace with CLS ≤ 0.1 and LCP ≤ 2.5 s on the local server.

Privacy and security

- **AC-23** `bash scripts/check.sh` runs the forbidden-content scan over tracked files, git history (`git log --all -p` plus messages) and the build output, using patterns only; the scan file contains no private value; each pattern has a self-test proving it can fail. (U-4)
- **AC-24** An e2e test fetches every served file (HTML, CSS, JS, txt, xml, md, svg, and the OG image file's text chunks, if any) and asserts no phone-like pattern, `+40`, three-part date, address pattern or foreign email appears. (U-4)
- **AC-25** Every response from the local server (`/`, an asset, `/robots.txt`, a 404) carries the headers of section 9 with the exact CSP; the page has no inline `<script>` other than the JSON-LD data block, no inline event handlers and no `style=""` attributes; there are zero CSP violations in the browser console during the e2e run. (U-8)
- **AC-26** Every external link has `rel` containing `noopener` and `noreferrer`; there are no third-party requests, cookies, trackers or forms. (U-8)
- **AC-27** `npm audit --audit-level=high` exits 0; all dependency versions in `package.json` are exact; `docs/qa/security.md` documents the audit, headers, CSP, links, secrets and privacy scan with findings and status. (U-8)

Pipeline and deploy

- **AC-28** `bash scripts/check.sh` and `bash scripts/e2e.sh` exit 0 from a clean checkout; e2e covers desktop and phone viewports. (U-9)
- **AC-29** After `bash scripts/deploy-local.sh`, `curl -sI http://localhost:8080/` returns 200 with the security headers, the files are served from `$HOME/deployments/showcase/`, and the server keeps running after the script and the unit end; rerunning the script is safe. (U-10)
- **AC-30** The footer shows "Last updated" from the content file, matching JSON-LD `dateModified` and sitemap `lastmod`; the print stylesheet hides nav and controls and prints all roles (Playwright `emulateMedia({ media: 'print' })` check).

## 12. Open questions for Vlad (do not block the build)

1. Production domain: set `SITE_URL` when known (default `http://localhost:8080`).
2. Availability, start date, preferred engagement (employee, contract, remote): not in the CV, so not shown.
3. A concrete AI QA loop walkthrough or an eval regression example: would answer the hiring manager and CTO; needs Vlad's own text.
4. Dates for the earlier Cloud Innovations stint, if he wants them shown.
5. Whether to show citizenship ("Romanian citizen") or only "EU work permit". Default: show both, as in the public CV.
6. Whether he wants a photo. Default: none.
