# Spec: showcase v2

Status: spec run 1, 2026-12-06. Inputs: `research.md`, `user-panel.md`, the public CV, `.swary/flows/*.yaml` (main checkout), v1 docs (`docs/product/spec.md`, `docs/architecture.md`). Design: `design.md`. "v1 AC-n" means `docs/product/spec.md` section 11.

## 1. Problem

The live site is one page that restates the CV. It does not show how Vlad works: the case-study depth a hiring manager wants, the agent process a CTO wants to inspect, or a CV file a recruiter can forward. It has no CI, so nothing stops a regression from reaching `main`.

## 2. Users

Same three as v1 (`research.md` Personas, verbatim in `user-panel.md`): Hannah (recruiter, phone, 60 s, wants CV + contact + permit), Marcus (hiring manager, laptop, 5–10 min, wants honest depth per achievement), Priya (CEO/CTO, wants the agent mechanism, gates and limits, readable with JS off).

## 3. Scope

### In

1. **CI** (GitHub Actions) running `scripts/check.sh` and `scripts/e2e.sh` on every pull request.
2. **Multi-page site**: site header on every page, per-page SEO, sitemap, `llms.txt`, `index.md` covering all pages.
3. **Case studies**: `/work/` index plus six pages (section 5).
4. **AI agents page**: `/ai-agents/`, describing this repo's sliced agent process from the flow files (section 6).
5. **Polish and theme**: design upgrade, Auto/Light/Dark theme toggle that keeps the CSP, reduced-motion-safe interactions (section 8, `design.md`).
6. **CV download**: a PDF generated at build time from the site's content (section 7).

### Out (and why)

- The operator's original CV PDF, or any `.pdf` in `/home/ubuntu/inbox`: cancelled by the operator. No step reads, copies, converts, uploads or commits it.
- New facts: metrics, tools, causes, clients, quotes, testimonials, "what I'd bring" text (C2, C8 in `user-panel.md`).
- A product-knowledge-base case study: the brief names six case studies; the knowledge base stays a home-page card.
- Blog, contact form, analytics, web fonts, third-party scripts, CDNs.
- Publishing the flow files themselves or their spending-limit amounts.

## 4. Content rules (all pages, the PDF, `llms.txt`, `index.md`)

1. Facts only from the public CV, transcribed in `src/content.mjs` (v1). The AI agents page may also use the flow files, transcribed as in section 6. Nothing else.
2. Numbers appear exactly as on the CV, keeping "about", "~", "up to" and "over half". Never round, total or derive a new number.
3. When the CV is silent, say so in a "Not published" line; do not fill the gap.
4. Employers and titles exactly as on the CV. No other company, client or person is named.
5. Tone: plain, dry, short sentences. No exclamation marks, no "passionate", "game-changer", "revolutionary", "autonomous company".
6. No phone number, street or postal address, date of birth, or email other than `cv.vlad.a.causing407@passmail.net` anywhere (pages, metadata, JSON-LD, sitemap, `llms.txt`, PDF text and metadata, source, git history). No `/home/...` path, `~/.local/...` path, token or dollar amount on any served page.

## 5. Case studies

### 5.1 Pages

| URL | Title (h1) | Home card it replaces as a link |
|-----|-----------|-------------------------------|
| `/work/` | Case studies | — (index, linked from the header) |
| `/work/agent-fleet/` | Agent fleet | Agent fleet |
| `/work/ai-qa-loop/` | Multi-role AI QA loop | Multi-role AI QA loop |
| `/work/eval-suite/` | Eval suite for the agent harness | Eval suite for the agent harness |
| `/work/slack-assistant/` | Slack AI assistant | Slack AI assistant |
| `/work/heroku-to-eks/` | Heroku to AWS EKS migration | — (new card on `/work/` only) |
| `/work/playwright-framework/` | Playwright test framework | Test framework for people and agents |

`/work/` lists the six in this order, each as a card with title, one-line result (the "Result" row below, shortened only by cutting words, never by changing numbers) and a link. On the home page, the five matching AI work cards get a "Read the case study" link; the knowledge-base card stays without one.

### 5.2 Page structure (every case study)

1. `h1` title, then a context line: "Homekey.ai · Senior QA Engineer – AI Agent Systems · 03/2025 – present".
2. Fact strip (`dl`): the page's numbers from the table below, or none.
3. `h2` **Problem**, `h2` **Approach**, `h2` **Result**, in that order, one short paragraph or list each.
4. `h2` **Not published**: one line naming what the CV does not state.
5. Footer block: "Source: CV, Homekey.ai role. Figures as stated on the CV." with a link to `/#role-homekey`, links to the previous/next case study and to `/work/`.

### 5.3 Content (exact substance; the builder may adjust grammar, not facts)

| Slug | Problem | Approach | Result (fact strip in bold) | Not published |
|------|---------|----------|------------------------------|---------------|
| agent-fleet | Agent work had to run across several projects at once without workers getting in each other's way. | Designed, directed and reviewed a self-hosted fleet of Claude Code agents. Each worker runs isolated. Pointer: "The AI agents page shows the same kind of process on this site's own repository." | A fleet across **7 projects**, running **up to 8** isolated workers in parallel. | Fleet tooling, models, cost and failure rates are not stated on the CV. |
| ai-qa-loop | Taking a feature from start to tested, with a PR open and bugs filed. | Designed a multi-role AI QA loop: several agent roles work in sequence on one feature. | From start to tested in **about 2 hours**, with a PR open and bugs filed. | The roles, models and how the time was measured are not stated on the CV. |
| eval-suite | Agent output is non-deterministic, so a change to a prompt or a skill can cause a regression that a single run does not show. | Built an eval suite for the agent harness that checks prompt and skill changes for regressions. | Prompt and skill changes are checked for regressions before they are used. No figure on the CV. | Number of evals, pass thresholds and examples of caught regressions are not stated on the CV. |
| slack-assistant | Customer-success and business-operations questions needed answers checked against real code and production data. | Built an AI assistant that answers these questions in Slack against real code and production data. | **65** questions answered in **9 weeks**; **~20 min** median to a checked answer; **56** bugs filed, over half already fixed. | Models, data access controls and answer accuracy are not stated on the CV. |
| heroku-to-eks | Moving production from Heroku to AWS EKS. | Planned and executed the migration with Pulumi, Helm and GitHub Actions. Related on the CV: added the first unit tests and CI to the company's Pulumi infrastructure repo. | Production migrated: **115 GB** Postgres, **~171k** events/day. | Downtime, team size and the reason for the move are not stated on the CV. |
| playwright-framework | The team and the AI agents needed one test framework to work in. | Built the Playwright/TypeScript framework with the page object model (POM). Every test is proven able to fail. Related on the CV: maintained the legacy Cypress suite (56 redundant tests removed) and built the K6 performance suite. | **111** spec files, used by the team and the agents. | Test count, run time and flake rate are not stated on the CV. |

The Problem cells are restatements of the CV bullet's own purpose clause; they add no cause. If a reviewer reads one as new fact, cut it to the CV wording.

## 6. AI agents page (`/ai-agents/`)

Source: `.swary/flows/{plan,slice,slice-deep,milestone,sync-main}.yaml` in the main checkout as of 2026-12-06. The directory is git-ignored, so the page carries a transcription in the content data, dated, and says: "Transcribed from this repository's orchestrator configuration (Swary flow files), snapshot 2026-12-06. The files are not published." The values below are that transcription; the builder re-checks them against the files when the slice runs and records any difference in the slice log.

### 6.1 Summary (top of page)

Three to four sentences: this site was planned and built by AI agents in a sliced process; every step has one role and one model; every change passes automatic checks and a fresh-context review; a human merges every plan, slice and milestone; agents never merge their own work.

### 6.2 How a change reaches main (ordered list, also the desktop side panel)

1. **Plan** (one unit): research → three persona reviews → spec → architecture → slicing into a backlog → plan review → **operator merges the plan PR**. The backlog is then mirrored to GitHub issues and milestones.
2. **Slice** (one unit per backlog slice, several in parallel when their file areas do not overlap): implement → checks → fresh-context review → PR → CI → **operator merges**.
3. **Milestone** (when all slices of a milestone are merged): QA on fresh main at phone, tablet and desktop sizes → converge (defects and gaps become new slices) → **operator demos and merges** → local deploy.
4. **Sync** after every merge: the local main fast-forwards from GitHub. No agent runs; it refuses if main has diverged.

### 6.3 Steps, roles and models (table)

| Flow | Step | Role | Model | Writes files |
|------|------|------|-------|--------------|
| plan | research | Product researcher | Sonnet | yes |
| plan | panel | Three target users, in parallel | Haiku | no |
| plan | spec | Product owner and designer | Opus | yes |
| plan | architect | Software architect | Opus | yes |
| plan | slicing | Planner | Opus | yes |
| plan | plan_review | Fresh-context critic | Sonnet | no |
| plan | revise | Planner | Opus | yes |
| slice | implement | Developer | Sonnet (Opus in slice-deep) | yes |
| slice | review | Fresh-context reviewer | Sonnet | no |
| slice | fix | Developer | Sonnet (Opus in slice-deep) | yes |
| milestone | qa | QA engineer | Sonnet | yes (report and passing regression tests only) |
| milestone | converge | Product owner and planner | Opus | yes |

One line under it: "slice-deep is used for foundation and high-risk slices." Model reasoning, from the files: Opus for decisions later steps build on, Sonnet for long tool-heavy work and review, Haiku for short persona role-play.

### 6.4 Checks (what stops bad work)

- After every writing step in a slice: new commits exist; the slice did not edit the backlog or earlier slice logs; `scripts/check.sh` (lint, unit tests, build, privacy scan, dependency audit) passes; the slice's own verify command passes.
- A reviewer with fresh context, who did not write the code, runs the verify command and checks the diff against the acceptance criteria. It is told to report only what matters.
- CI must exist before a PR waits for it; CI runs check and browser tests on the PR.
- Plan: the backlog is validated by a tool (unique ids, known dependencies, no cycles).
- Milestone: QA runs both scripts and tests every criterion in a real browser; a regression on main is a blocking defect.

### 6.5 Human gates and limits on the agents

- The operator merges the plan PR, every slice PR and every milestone PR. Closing a PR without merging stops the unit.
- Every retry loop is capped (2 or 3 rounds); when a cap is hit the unit stops and goes to the operator.
- Every agent step has a model chosen per step, a spending limit and, for code steps, a time limit. No amounts on the page.
- Agents must not weaken a test to make it pass, and must not edit existing backlog slices.

### 6.6 Problems the process is designed around (honest limits)

Each from a comment in the flow files: agents left alone slice by technical layer, so slices must be vertical; a reviewer told to find problems always finds something, so reviewers report only what matters; slices are tested alone, so a milestone tests them together; the local main goes stale after merges on GitHub, so a deterministic sync runs after each merge; a missing CI would make a PR wait forever, so its absence stops the unit.

### 6.7 Evidence links

Links to this project's public plan on GitHub: `docs/projects/showcase-v2/PLAN.md` and `backlog.json` at `https://github.com/VladAnd73/Showcase/blob/main/…`. Link to the `agent-fleet` case study.

## 7. CV download

1. URL `/cv/vlad-andrita-cv.pdf`. Generated by the build from `src/content.mjs` (the site's transcription of `vlad-andrita-cv.public.md`), so it always matches the pages. Not committed to git.
2. Contains: name, CV title, city and country, EU work permit line, the allowed email, LinkedIn and GitHub URLs, summary, all 10 roles (title, employer, dates as `MM/YYYY – MM/YYYY`, bullets, the undated Cloud Innovations note), education, languages with the five English levels, skills. A4, one text column, real (selectable, extractable) text, no images.
3. PDF metadata: Title "Vlad Andrita – CV", Author "Vlad Andrita". No other info fields with personal data; no creation path.
4. Link text "Download CV (PDF, N KB)" with the real size, in the site header, the home hero (next to Email) and the contact section; `download` attribute; `type="application/pdf"`.
5. A build check extracts the PDF's text, info dictionary and link annotations with a pinned dev dependency and runs the privacy rules on them; it fails on a phone number, a date of birth or any email other than the allowed one. It has a self-test that generates a bad PDF at runtime and proves the check fails.
6. This slice is last in M2.

## 8. Theme, polish, motion

1. Default theme follows `prefers-color-scheme` in CSS alone (correct with JS off).
2. A header button labelled in words, "Theme: Auto" → "Theme: Light" → "Theme: Dark" → Auto, sets `data-theme` on `<html>`, persists in `localStorage` (wrapped in try/catch; works with storage blocked, for the page view only). Hidden when JS is off.
3. No flash of the wrong theme: a small external classic script in `<head>` applies the stored choice before first paint. The CSP does not change.
4. Visual upgrade and interactions per `design.md`. All motion is off under `prefers-reduced-motion: reduce`.

## 9. Constraints carried from v1 (unchanged)

Privacy scan over tracked files, git history and `dist/`, extended to every new page and the PDF (section 7.5); strict CSP and security headers (v1 section 9) with zero inline script or style; `npm audit --audit-level=high` clean; exact dependency versions; WCAG 2.2 AA; responsive at 360/390/768/1440; pre-rendered HTML; JSON-LD; sitemap; `llms.txt`; no third-party requests.

## 10. Acceptance criteria

### Unit criteria (verbatim from the plan unit)

- **U-1** docs/projects/showcase-v2/ contains research.md, user-panel.md, spec.md, design.md, architecture.md, PLAN.md and a backlog.json that passes swary-backlog validate
- **U-2** The backlog has about 2 milestones and roughly 6–10 vertical slices; S01 is a foundation slice adding GitHub Actions CI that runs scripts/check.sh and scripts/e2e.sh on pull requests
- **U-3** Every kickoff area is covered by slices: case studies, AI agent showcase, polish with dark/light theme, and download of the operator-provided original CV PDF (its own slice, last in its milestone, with a PDF-text privacy check)
- **U-4** Every slice has disjoint-enough touches for parallel work where it is claimed, a real verify command, and testable acceptance criteria; skeleton/foundation/high-risk slices use flow slice-deep
- **U-5** The plan keeps every hard constraint of the existing site (privacy, CSP, SEO, accessibility, responsiveness) and invents no facts beyond the public CV
- **U-6** The operator's original CV PDF (any .pdf in /home/ubuntu/inbox) is never read, copied, downloaded or published; the downloadable CV is generated at build time from /home/ubuntu/inbox/vlad-andrita-cv.public.md content, and goal item 4 (original PDF download) is cancelled by the operator

U-3's "operator-provided original CV PDF" is superseded by U-6: the CV slice ships the generated PDF of section 7, with the PDF-text privacy check.

### Product criteria

**CI**

- **AC-1** `.github/workflows/ci.yml` runs on `pull_request` (and `push` to `main`): checkout with full history (`fetch-depth: 0`), Node from `engines`, npm cache, `npx playwright install --with-deps chromium`, then `bash scripts/check.sh` and `bash scripts/e2e.sh`; top-level `permissions: contents: read`; no `pull_request_target`; every action pinned to a full commit SHA; the Playwright report is uploaded as an artifact when e2e fails. The PR that adds it shows the check passing.

**Multi-page foundation**

- **AC-2** Every page (`/`, `/work/`, six case studies, `/ai-agents/`, 404) has the same site header: home link with the name, "Case studies", "AI agents", the theme toggle (from AC-12) and, once section 7 ships, the CV link. The current page's link has `aria-current="page"`. Header links work with JS off.
- **AC-3** Every indexable page has a unique `<title>` ≤ 70 chars, meta description ≤ 160 chars, canonical `{SITE_URL}{path}`, `og:title/description/url/image`, one `h1`, `lang="en"`, and one JSON-LD block that parses, references the `Person` by `@id` (`{SITE_URL}/#person`), and has none of `telephone`, `birthDate`, `streetAddress`, `postalCode`, or a foreign email. Case studies use `@type` `Article` (author = the Person); `/work/` and `/ai-agents/` use `WebPage`/`CollectionPage`.
- **AC-4** `/sitemap.xml` lists every indexable URL with `lastmod`; `/llms.txt` has a link and one-line description for every page and (after section 7) the CV PDF; `/index.md` contains the full text of every case study and the AI agents page. 404 stays `noindex` and out of the sitemap.
- **AC-5** A raw HTTP fetch and a JS-disabled browser show the full text of every page (every case-study section, every row of the 6.3 table).

**Case studies**

- **AC-6** `/work/` lists the six case studies of 5.1 in order, each linking to its page; five home AI work cards link to their case study; all links return 200.
- **AC-7** Each case-study page has, in DOM order, `h1`, context line, `h2` Problem, Approach, Result, Not published, and the source line with a working link to `/#role-homekey`, plus previous/next links.
- **AC-8** A unit test asserts, per case study, that every number in its Problem, Approach, Result and Not published sections (digit runs, ignoring tool names such as K6) is in that page's allowed list: the bold figures of 5.3 plus the related CV figure quoted in its Approach cell (56 on the Playwright page); and that the text contains no company name other than the CV employers and named tools. QA compares each page with the CV bullet and records it in the milestone QA report.

**AI agents page**

- **AC-9** `/ai-agents/` has the summary, the ordered "How a change reaches main" list, the 6.3 table, and h2 sections for checks, human gates and limits, problems designed around, and evidence links (6.7, both returning 200 on GitHub once merged), plus the snapshot source note. The home page links to it from the header and from the agent-fleet card's case study.
- **AC-10** A unit test asserts the 6.3 table data equals the expected rows in this spec. The served page contains no `/home/`, `.local/share`, `$`-amount, `spending_limit`, token prefix at a word start (`\bsk-`, `\bghp_`, `\bgithub_pat_`; "high-risk" is fine) or agent profile string (`main/opus`, `main/sonnet`, `main/haiku`); the privacy scan gets a rule for `/home/` and `.local/share` paths applied to `dist/` (with a self-test).

**Theme, polish, motion**

- **AC-11** With JS off, the theme follows `prefers-color-scheme` (Playwright `colorScheme: 'dark'` gives the dark `--bg`), and the toggle is not visible.
- **AC-12** With JS: the toggle cycles Auto → Light → Dark → Auto, its visible label names the state, `data-theme` on `<html>` changes, the choice survives a reload and a navigation to another page, and with `localStorage` throwing the toggle still works for the page view without console errors. On reload with a stored "Dark" under a light system scheme, the first screenshot after `domcontentloaded` already has the dark background (no flash).
- **AC-13** The CSP string is byte-identical to v1; no inline script other than JSON-LD, no `style=""`, no inline handlers on any page; zero CSP violations in the console across the e2e run.
- **AC-14** axe (WCAG 2.0/2.1/2.2 A and AA tags) reports no serious or critical violations on `/`, `/work/`, one case study, `/ai-agents/` and 404, in light and dark (both emulated and set by the toggle), at 390 and 1440.
- **AC-15** With `reducedMotion: 'reduce'`, computed `transition-duration` and `animation-duration` are 0s on cards, buttons and links, hover produces no transform, and `scroll-behavior` is `auto`.
- **AC-16** On every page at 360, 390, 768 and 1440: `scrollWidth <= innerWidth`; on phone widths every header link, button and toggle is ≥ 44×44 CSS px and body text ≥ 16px; full-page screenshots in both themes are saved by e2e.
- **AC-17** The home page at 360×740 still shows in the first viewport the `h1`, title, "Timisoara, Romania", the EU permit line and the Email button (v1 AC-5), and after section 7 also the Download CV button; components and tokens follow `design.md` (QA screenshot review).

**CV download**

- **AC-18** `/cv/vlad-andrita-cv.pdf` returns 200 `application/pdf` with the security headers; the file starts with `%PDF-`; its extracted text contains the name, the 10 role titles, employers and date ranges, every skill, the education entry, both languages and the allowed email; info Title/Author are as in 7.3; the link of 7.4 shows the real size and appears in header, hero and contact section; size ≤ 150 KB.
- **AC-19** `check.sh` runs the PDF privacy check on `dist/cv/vlad-andrita-cv.pdf` (text, info dictionary and link annotations; phone, DOB, foreign-email rules; digits also checked with spaces, dots, dashes and brackets removed) and its self-test; the self-test generates its failing PDF at runtime and commits no fixture with forbidden content. The extraction library is a dev dependency at an exact version.
- **AC-20** No file in the repo references a `.pdf` path under `/home/ubuntu/inbox`; no `.pdf` is tracked in git; the build reads no file outside the repo.

**Carried constraints**

- **AC-21** The privacy scan (tracked files, history, `dist/`) and the e2e served-file scan cover every new page, `llms.txt`, `index.md`, sitemap and the PDF's extracted text, and pass.
- **AC-22** `npm audit --audit-level=high` exits 0; every version in `package.json` is exact; no runtime dependencies.
- **AC-23** Budgets: each HTML page ≤ 60 KB, CSS ≤ 30 KB, all JS ≤ 10 KB (uncompressed); no request to another origin; no web fonts.
- **AC-24** `bash scripts/check.sh` and `bash scripts/e2e.sh` exit 0 from a clean checkout, locally and in CI; after `bash scripts/deploy-local.sh`, `curl` gets 200 with security headers for `/`, `/work/`, `/ai-agents/` (and `/cv/vlad-andrita-cv.pdf` after section 7).
- **AC-25** v1 behaviour stays: v1 e2e suites keep passing; a v1 test is changed only where v2 changes the behaviour on purpose, and the slice log says which and why.
