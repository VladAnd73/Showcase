# Research: showcase site for Vlad Andrita (Senior QA Engineer, AI agent systems)

Method note: findings come from web search result summaries (Dec 2026). I did not open every site in a browser, so design observations are second-hand and marked as such. Anything marked **verify** is a point where sources disagreed or the primary page was not read; the architect or QA should check it against the primary source. Content source is only `/home/ubuntu/inbox/vlad-andrita-cv.public.md`. Privacy rules in the unit goal override everything below.

## 1. Comparable sites (10)

| # | Site | What to take | What to avoid |
|---|------|--------------|---------------|
| 1 | Brittany Chiang, senior frontend engineer (brittanychiang.com; described in [Elementor's list](https://elementor.com/blog/best-web-developer-portfolio-examples/)) | Sticky side navigation on desktop so a visitor can jump straight to experience, projects, writing. Dark theme. Experience as the core section. | A fixed left rail does not work on a phone. Needs a different mobile nav. |
| 2 | Paco Coursey, design engineer (same Elementor list) | Mostly text, no big animations or graphics competing for attention. Fast and credible. | Too sparse for a 10-job history. We need structure for scanning. |
| 3 | Tania Rascia (same list) | Homepage opens with a short career timeline (chef to junior dev to principal engineer). A career arc as the hook. | Narrative alone hides hard numbers. |
| 4 | Arpit Bhayani, backend/database engineer (same list) | Homepage reads as a short career story. Depth shown through substance. | Long prose. Recruiters will not read it. |
| 5 | Bruno Simon, creative developer (same list) | The benchmark for interactive work. | A 3D showcase would be wrong here. It fits a creative developer, not a QA lead, and costs performance and accessibility. Interactivity must stay light. |
| 6 | Josh Comeau ([about page](https://joshwcomeau.com/about-josh)) | Small, purposeful interactive touches ("sparkles") rather than a big gimmick. A personal, human intro. | Heavy illustration and animation effort. |
| 7 | Lee Robinson ([leerob/site repo summary](https://best-of-web.builder.io/library/leerob/site)) | Personal site as a working example of modern, fast web practice. Open source. | Blog-centric structure. We have no blog. |
| 8 | Shubham Motwani, QA automation/SDET ([site](https://shubhamm025.github.io/Portfolio)) | Hero states the role and a "View My Work" call to action. | Junior framing. Little proof of impact. |
| 9 | Alix Barreaux, QA automation/SDET ([site](https://alixbarreaux.github.io/)) | States availability and engagement type up front. | Generic wording, no metrics. |
| 10 | Ayoub's QA/SDET overview ([GitHub](https://github.com/Ayoub-DataScientist/qa-portfolio-overview)) | Maps each core skill to a concrete piece of evidence. A skill-to-proof structure. | A repository list is not an experience narrative. |

Also scanned for pattern-spotting: [ak79p's SDET page](https://ak79p.github.io/) (minimal, with an open-to-work note) and [Michael Ndueso's site](https://michaeljndueso.is-a.dev/) (titles plus years of experience in the intro).

## 2. Guides and best-practice sources (13)

| Source | Take-away |
|--------|-----------|
| [Hostinger: 25 web developer portfolio examples](https://www.hostinger.com/ng/tutorials/web-developer-portfolio/) | Curated example list, useful for layout patterns. Editorial taste, not measured outcomes. |
| [DEV: best developer portfolio websites and why they work](https://dev.to/jtrevdev/best-developer-portfolio-websites-and-why-they-work-3bdk) | For mid-to-senior people the portfolio is about engineering judgment, not aesthetics. Depth beats volume. Include what you would do differently. |
| [SlateGit: QA automation engineer portfolio website](https://slategit.com/blog/qa-test-automation-engineer-portfolio-website) | A site beats a bare GitHub repo because it carries the story and is easy for recruiters to scan. |
| [llmstxt.org: the /llms.txt file, v2](https://llmstxt.org/) | Markdown file at site root: short overview plus links to detail pages. Complements robots.txt, does not replace it. Suggests `rel="alternate" type="text/markdown"` and `rel="describedby"` links. Caveat: some sources report no confirmed use by major LLM providers and no measured citation benefit. Cheap to add, so do it, but do not depend on it. |
| [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) | Unique descriptive title and meta description per page. Canonical URL to avoid duplicates. Sitemap helps crawling. robots.txt controls crawling, not indexing (use noindex for that). Pages are found mainly by following links. |
| [Google ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page) | `mainEntity` is required and takes a Person. Recommended: `dateModified`, `alternateName`, `sameAs` (external profiles). Fits a one-person site better than a bare Person block. Verify the Person property list on the schema.org Person page. |
| [Open Graph protocol](https://ogp.me/) | `og:title`, `og:type`, `og:image`, `og:url` as `<meta property>` in head. Use absolute HTTPS URLs. Secondary sources suggest about 1200x630 or 1200x675 images. For the Twitter `summary_large_image` card, **verify** against X's card docs. |
| [web.dev: Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) | At the 75th percentile: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less. Same thresholds on mobile and desktop. INP replaced FID in 2024. Targets for the build. |
| [W3C: What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | Nine new criteria. 2.5.8 Target Size (Minimum) at AA means 24x24 CSS px, and aim for 44x44. Focus Not Obscured (2.4.11) and Focus Appearance (2.4.13): third-party sources disagree on levels, so **verify** on the W3C page. Treat visible, high-contrast focus as required regardless. |
| [MDN: prefers-reduced-motion](https://developer.mozilla.org/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | Baseline widely available since 2020. Wrap non-essential animation in a media query. |
| [DEV: accessible web testing with Playwright and axe-core](https://dev.to/vitalyskadorva/accessible-web-testing-with-playwright-and-axe-core-2kg1) | `@axe-core/playwright` provides `AxeBuilder`. axe cannot test focus management or reduced-motion. Test those with Playwright keyboard API and `page.emulateMedia({ reducedMotion: 'reduce' })`. Check against the official docs when implementing. |
| [OWASP CSP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) | Prefer the HTTP header. Nonce or hash for any inline script. `frame-ancestors 'none'` against clickjacking. Do not use legacy `X-Content-Security-Policy`. Test in report-only mode first. Meta-tag CSP is a fallback for hosts without header control, and cannot set `frame-ancestors`. |
| [Ministry of Testing: SDET portfolio launch](https://www.ministryoftesting.com/moments/launching-my-sdet-portfolio-sharing-my-qa-journey) | QA community context: peers publish portfolios to share projects and highlights. |

Not researched, only named: Search Console URL Inspection (Google suggests it for checking markup), Google CSP Evaluator, Lighthouse. Use them in QA if available.

## 3. Patterns that recur

- Hero with name, role, one-line value statement and a clear contact or "view work" action.
- Experience as the centrepiece for senior people, with outcomes and numbers over duty lists.
- Minimal, text-first design. The more senior the person, the less decoration.
- Interactivity is small and purposeful. Big 3D or video is for creative roles.
- Evidence mapped to claims (skill to proof).
- Availability or engagement type stated up front.
- Contact reduced to a few links (email, LinkedIn, GitHub).

## 4. What to avoid

- Hidden content: collapsed or tab-only content that crawlers, no-JS visitors and AI agents cannot read. Pre-render everything and use interactivity only as progressive enhancement.
- Heavy animation, parallax, autoplay video. They hurt INP, LCP, battery and accessibility.
- Skill-bar charts and self-rated percentages. Invented precision, and not credible to a hiring manager.
- Fabricated testimonials, logos or numbers. Only facts from the public CV.
- Contact forms and third-party widgets or trackers (privacy, security, CSP).
- Nav that works only with hover, or targets under 24px on mobile.
- Meta-tag-only CSP in production. Use headers set by the server.
- Any private data. Phone, address, date of birth, other emails, and the original PDF must not appear in the repo.

## 5. Recommendations for the spec

1. Single-page, semantic HTML (`header`, `nav`, `main`, `section`, `article`, `footer`), all content in the pre-rendered HTML. JS only enhances: filter/expand of experience, a sticky section nav, theme toggle if any.
2. Above the fold: name, "Senior QA Engineer, AI agent systems", the 3 strongest verifiable numbers from the CV, and an email button plus LinkedIn and GitHub.
3. Lead with the Homekey.ai AI-agent work, since it is the differentiator for the CTO persona. Keep the 12-year QA career visible as a compact timeline for the recruiter.
4. Separate "headline numbers" from detail. Every number shown must come from the CV text (for example 7 projects, 8 parallel workers, 111 spec files, 65 questions in 9 weeks, 56 bugs, 115 GB Postgres, about 171k events a day, 3x throughput at Endava).
5. SEO set: title, meta description, canonical, Open Graph, Twitter card, JSON-LD (Person, optionally wrapped in ProfilePage), robots.txt, sitemap.xml, llms.txt. Add `rel="alternate"` markdown only if cheap.
6. Performance: no web fonts or system fonts only, inline critical CSS only if CSP-hashed, otherwise one small external stylesheet. Targets from web.dev above. Images with explicit dimensions.
7. Accessibility: WCAG 2.2 AA, visible focus, 24px minimum targets (aim for 44px), reduced-motion respected, axe-core with no serious or critical violations.
8. Security headers from the local server: CSP (no inline scripts unless hashed), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`, HSTS documented for production. External links `rel="noopener noreferrer"`.
9. Privacy scan in `scripts/check.sh` by pattern only (phone-like digit runs, +40, date patterns, address keywords, emails other than the allowed one). Beware false positives on CV date ranges such as "03/2025 – present" and numbers like "115 GB". The architect should design the date and digit patterns with this in mind.
10. Test at 360, 390, 768 and 1440 px, plus a JS-disabled run.

## 6. Open questions

- Is a custom domain planned? Canonical, sitemap and JSON-LD URLs need an absolute base. Until known, use a single configurable site URL (defaulting to `http://localhost:8080`) and document it.
- Is a photo wanted? The CV gives none. Default: no photo, so nothing is invented.
- Is the site English only? Default: English (CV C2 level).
- Should the CV be downloadable? The PDF holds private data, so no. A print stylesheet or a generated public-safe PDF is a possible later option.
- The CV lists a 2018-2021 and an undated earlier stint at Cloud Innovations. Present as written, flag the undated one as "earlier engagement" without inventing dates.
- Work permit "EU (Romanian citizen)" is in the public CV. Showing "EU work permit" is allowed. Citizenship wording is optional.
- Email obfuscation versus plain `mailto:`. The email is explicitly public and allowed, so plain text keeps it readable to agents. A spam risk is accepted.
- Level of Focus Appearance (2.4.13) and the Twitter card type: verify against primary sources.

## Personas

The unit goal names the three target users, so these are the panel's personas.

### Persona 1: HR recruiter / talent sourcer

- **Role and context:** Screens many candidates a day for a Senior QA or AI-quality role. Arrives from a LinkedIn link, a search or a referral. Mostly on a phone or in many browser tabs.
- **Time budget:** About 10 to 30 seconds per candidate to decide whether to read further.
- **Goals:** Confirm title, seniority, location, EU work eligibility, availability and how to contact. Match keywords from the job description.
- **Questions to answer:** Who is this and what role? How many years? Where based, can they work in the EU? Which employers? Which tools? How do I reach them?
- **Deal-breakers:** Slow or broken page on mobile, a wall of text, no clear contact, buzzword claims with no substance, content visible only after JS or clicks, a mismatch with the CV or LinkedIn.

### Persona 2: Hiring manager (QA or engineering lead)

- **Role and context:** Has an open QA engineer or lead position and has been sent the link. Reads on desktop, usually with a few minutes to spare.
- **Time budget:** 2 to 5 minutes, longer if the first screen is convincing.
- **Goals:** Judge depth of skill: automation architecture, test strategy, performance work, CI/CD, team leadership. Check that claims are specific and verifiable.
- **Questions to answer:** What did they build and what was the result? Which frameworks and why? Have they led people (team of 6) and processes? How do they handle flaky or non-deterministic systems (evals)? Progression over time?
- **Deal-breakers:** Vague duties without outcomes, buzzwords without proof, inflated or implausible numbers, tools listed without context, no timeline, a gimmicky design that gets in the way of reading.

### Persona 3: CEO / CTO of a startup

- **Role and context:** Wants someone to lead quality for AI-agent systems, or build AI-assisted QA. Arrives by referral, search or an AI assistant's answer. Skims on phone or desktop.
- **Time budget:** Under a minute for a first pass, then a deeper read if the pitch lands.
- **Goals:** Find out whether this person has run AI agents in real engineering work and can turn that into measurable business results, and whether they can own quality end to end including infrastructure and CI.
- **Questions to answer:** What have they shipped with AI agents (fleet, QA loop, evals, Slack assistant)? What outcomes (time to tested, bugs filed, questions answered)? Do they cover infrastructure (EKS migration) as well as testing? Startup experience (Payset)? Can they lead and communicate with stakeholders?
- **Deal-breakers:** Generic "AI enthusiast" language, no concrete systems or numbers, no sign of production responsibility, a site that is itself slow, inaccessible or insecure, which undercuts a quality claim.
