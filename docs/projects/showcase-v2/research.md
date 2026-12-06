# Research: showcase v2 (case studies, AI agent showcase, theme, CV download)

Method note: findings come from web search result summaries (Dec 2026) plus a read of the existing repo. I did not open every page in a browser. Items marked **verify** were not read at the primary source. Content facts come only from `/home/ubuntu/inbox/vlad-andrita-cv.public.md`. Privacy rules in the brief override everything here. This extends `docs/product/research.md` (v1); it does not repeat it.

## 1. What exists today (summary)

- Static site, hand-written Node generator, no framework. `src/content.mjs` is the single content file; `src/render/{page,seo,text}.mjs` render `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md`. One CSS file (`src/styles/main.css`), two ES-module scripts (`src/client/`), `public/` copied verbatim.
- Strict CSP set by `scripts/headers.mjs` (`default-src 'none'; script-src 'self'; style-src 'self'; ...`), no inline script or style. Server: `scripts/serve.mjs`.
- Scripts: `scripts/check.sh` (npm ci, lint, unit tests, build, privacy-scan self-test, privacy scan of tracked files + git history + `dist/`, `npm audit --audit-level=high`), `scripts/e2e.sh` (build + Playwright, 4 viewport projects, axe). `deploy-local.sh` exists.
- Dev dependencies only, pinned exactly: `@playwright/test` 1.65.2, `@axe-core/playwright` 4.14.1.
- No `.github/workflows/`: no CI. `e2e.sh` runs `npx playwright install chromium` without `--with-deps` (no root locally); CI needs `--with-deps`.
- Docs: `docs/architecture.md`, `docs/product/*`, `docs/qa/*`.
- Existing content is one page. v2 adds pages, so the content model, sitemap, llms.txt, JSON-LD, privacy scan scope and nav all need to grow from one page to many.
- CV facts available for case studies are the bullets under "Senior QA Engineer – AI Agent Systems" (Homekey.ai). Several are one line with a number (fleet: 7 projects, up to 8 workers; QA loop: ~2 hours; evals; 111 spec files; Slack assistant: 65 questions / 9 weeks / ~20 min median / 56 bugs; Heroku-to-EKS: 115 GB Postgres, ~171k events/day). **Problem and approach are thin in the CV.** Pages must stay short and must not invent causes, tools, costs or quotes.

## 2. Comparables (10)

| # | Source | What to take | What to avoid |
|---|--------|--------------|---------------|
| 1 | [Anthropic: how we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | Orchestrator-worker with parallel subagents; says what it cost and where it works badly; reports an eval-based result. Model for an honest "how an agent system is built" page. | Third-party summaries quote cost multiples; **verify** on the original before citing anything. We cite no Anthropic numbers. |
| 2 | [Anthropic: building effective agents](https://www.anthropic.com/research/building-effective-agents) | Vocabulary: workflow vs agent, simple composable patterns, add complexity only when needed. Useful framing for our flows. | Do not claim our setup implements a named pattern unless the flow files show it. |
| 3 | [Claude blog: building multi-agent systems, when and how](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them) | Says when not to use multi-agent. A "trade-offs" paragraph builds trust. | Generic advice with no first-hand evidence; ours must be first-hand. |
| 4 | [Hamel Husain: your AI product needs evals](https://hamel.dev/blog/posts/evals/) | Eval write-up that starts from reading logs, with a concrete product (a real-estate assistant). Shows the shape for our eval-suite case study: what failed, what check was added. | Long tutorial form. We have one CV line, so the page stays short. |
| 5 | [LangChain: how and when to build multi-agent systems](https://www.langchain.com/blog/how-and-when-to-build-multi-agent-systems) | Balanced view, discusses single-agent vs multi-agent trade-offs. | Vendor framing. |
| 6 | [Simon Willison's weblog on multi-agent research](https://simonwillison.net/2025/Jun/14/multi-agent-research-system/) | Short, link-first commentary format: quote the claim, add one practical note. Good tone for a "what I'd say about this" box. | Blog cadence. We have no blog. |
| 7 | [adredes-weslee.github.io/projects](https://adredes-weslee.github.io/projects/) | Public AI portfolio with one short page per project. | Unread beyond search snippet; **verify** layout before borrowing anything. |
| 8 | [Institute PM: AI PM portfolio guide](https://www.institutepm.com/knowledge-hub/ai-pm-portfolio-guide) | Case-study sections for AI work including evaluation and trade-offs. | PM-oriented; mostly generic. |
| 9 | [SlateGit: developer portfolio case study, AI projects](https://slategit.com/blog/developer-portfolio-case-study-ai-projects) | Per-project page: business problem, outcome, key decisions, system design. Warns that vague, language-heavy pages read as generated. | Self-published guide; treat section counts as suggestions. |
| 10 | Brittany Chiang, Josh Comeau (carried over from v1 research) | Dark theme done calmly; small purposeful interactions. | Anything heavier than that. |

## 3. Best-practice sources (8)

| Source | Take-away for this project |
|--------|---------------------------|
| [Chrome: dark mode toggles](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dark-mode-toggle) | Three states: system (default), light, dark. Keep the override in localStorage. A `<meta name="color-scheme">` hint loses to author CSS `color-scheme`, so a toggle must switch a class or attribute that CSS reads. |
| [Chrome: dark mode guide](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode) | If JS reads `matchMedia('(prefers-color-scheme: dark)')`, it must listen for `change`. Better: let CSS do the system case and use JS only for the override. |
| [web.dev: theming / color-scheme](https://web.dev/learn/design/theming) | `color-scheme` property so form controls and scrollbars match. `theme-color` meta can carry separate light/dark values via `media`. Avoid frequent JS changes to it. |
| [MDN: prefers-reduced-motion](https://developer.mozilla.org/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | Wrap non-essential motion in the media query; test with `emulateMedia({ reducedMotion: 'reduce' })`. |
| [OWASP CSP cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) | Keep `script-src 'self'`, no `'unsafe-inline'`. Any inline snippet needs a hash or nonce, so prefer an external script. |
| [Playwright: CI](https://playwright.dev/docs/ci) | Official GitHub Actions recipe: `actions/setup-node`, `npm ci`, `npx playwright install --with-deps` (here limited to chromium), `npx playwright test`. Docs set `workers: 1` in CI. |
| [GitHub: secure use of Actions](https://docs.github.com/en/actions/reference/security/secure-use) | Declare minimal `permissions: contents: read`. A full commit SHA is the only immutable action reference; pins go stale without Dependabot. Avoid `pull_request_target`. |
| [W3C: what's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | Target size minimum 24x24 px; focus must not be obscured. A theme toggle needs an accessible name, visible state and 3:1 contrast for UI components in both themes. |

Also from v1 and still valid: [Google SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Google ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page), [llmstxt.org](https://llmstxt.org/).

## 4. Findings that change the plan

1. **Theme without breaking the CSP, and without a flash.** The Chrome pattern uses an inline script right after the meta tag to avoid the wrong-theme flash. Our CSP forbids that. Options: (a) a tiny external classic script loaded synchronously in `<head>` (a separate small request, but no CSP change, no hash upkeep); (b) a CSP script hash for an inline snippet (breaks if the snippet changes; the build can compute it, but `headers.mjs` and `serve.mjs` then depend on page content). Recommend (a); the architect decides. Default theme is pure CSS via `prefers-color-scheme`, so the no-JS and first-paint case is correct without the script; the script only applies a stored override. Persisting the override in `localStorage` needs try/catch (blocked storage).
2. **Contrast must be checked in both themes.** The existing axe tests run in one theme. Add axe runs for dark and light (emulate color scheme and toggle), and keep 360/390/768/1440 viewports.
3. **Case-study depth is bounded by the CV.** Good AI case studies cover problem, approach, trade-offs, result. We have result numbers but little on problem or approach. Short pages with CV facts plus clearly marked "not stated on the CV" omissions beat padding. Do not describe tools, prompts, costs or failures that the CV does not mention. The brief's own repo (Swary flows) is a legitimate first-party source for the agent showcase page, not for the case studies.
4. **Agent showcase source is the flow files, which exist in this repo's `.swary/flows/` (main checkout).** Published text must not copy paths under `/home`, tokens, spending limits that are internal or private data. Describing roles, models per step, checks and human gates is the point. **Open question:** whether to publish the spending limits (they are in the files, not secrets, but are operator-internal numbers).
5. **Multi-page site raises SEO and privacy work.** Each new page needs its own title, description, canonical, OG, JSON-LD (for example `Article` or `WebPage` linking to the `Person`), a sitemap entry, `llms.txt` links, a markdown twin if v1 has one for the index, and inclusion in the privacy scan and e2e axe/header tests. Internal links must work with the static server, including trailing-slash and 404 behaviour.
6. **PDF privacy check.** Candidates for pinned dev-dependency text extraction: [unpdf](https://github.com/unjs/unpdf) (maintained; on Node it bundles a serverless PDF.js build, with an option to use `pdfjs-dist`), or `pdfjs-dist` directly (Mozilla; Node needs the legacy build entry). The npm name `pdf-parse` is ambiguous between an old unmaintained v1 line and a newer separate package: avoid it unless the exact package is verified. Whatever is chosen: exact version, `npm audit` clean at high, and a self-test that builds a synthetic PDF at runtime (never commits a fixture with phone-like text). Extraction can split or reorder digits, so the check should also test a text-normalised form (strip spaces, hyphens, parentheses) for phone patterns; **verify** against the real file when it arrives. PDF metadata (author, producer, XMP, link annotations such as `mailto:`) can carry email or personal data that text extraction misses: the check should read link annotations and the info dictionary too. The CV PDF is public once published, so its own visible address, if any, is the operator's responsibility: the check exists to catch it.
7. **Unit to remember:** the original PDF lives outside the repo and must be copied unchanged (compare checksums), the slice must stop and ask if the file is missing, and the existing v1 rule "no step may open, copy, convert or commit the PDF in `/home/ubuntu/inbox`" (spec 8.1.5) is now overridden only for the privacy-safe `vlad-andrita-cv-public.pdf`. The old `vlad-andrita-cv.pdf` stays off limits.
8. **CI.** `e2e.sh` skips `--with-deps` locally because there is no root; in CI the workflow adds `npx playwright install --with-deps chromium` itself, so the script is usable as is (`playwright install chromium` is then a no-op). Use `permissions: contents: read`, `actions/checkout` with `fetch-depth: 0` (the privacy scan reads `git log --all -p`; a shallow clone would hide history), cache npm, upload the Playwright report on failure. Pin actions: tag or SHA, **decision for the architect**. `npm audit` needs network, which the runner has. The check script reads `$HOME/.local/share/browser-libs/env.sh` only if it exists, so it is harmless in CI.
9. **History scan in CI.** `git log --all -p` on a pull-request checkout sees only the merge ref history fetched; with `fetch-depth: 0` it scans everything the runner can see. Fine.

## 5. Recurring patterns

- One short page per project: one-line summary, numbers in a fact strip, problem / approach / result in short paragraphs, link back to the experience entry.
- Honest trade-off or limitation line on technical pages.
- Dark theme with a three-state toggle (system / light / dark), `color-scheme` set so native controls follow.
- Motion limited to short transitions and scroll reveals that are off under reduced motion.
- A downloadable CV beside the contact links, with file type and size in the link text.

## 6. What to avoid

- Padding thin case studies with invented detail. Quotes, client names and extra numbers are forbidden.
- Describing the agent system as more autonomous than the flows show. Every flow has human gates (operator merges the plan, slice PRs and milestones): say so.
- A toggle that needs `'unsafe-inline'`, a flash of the wrong theme, or a toggle whose state is only colour.
- Scroll-jacking, parallax, autoplay, third-party fonts or icon CDNs.
- Regenerating or "improving" the CV PDF. Copy the provided file byte for byte.
- Committing a PDF test fixture that contains phone-like digits or other addresses.
- Dumping model names, spending limits or internal paths into pages without the operator choosing to.

## 7. Open questions (for the spec/architect)

1. Case study slugs and URLs: `/work/<slug>/` (trailing slash, needs server support) or `/work/<slug>.html`? Check what `serve.mjs` and the sitemap expect.
2. Is the AI agent showcase a section on the home page, its own page, or both (summary on home, detail page)? Recommendation: own page, short teaser on home.
3. Publish model names and per-step spending limits from the flow files? Default: roles and models yes, dollar limits no, until the operator says otherwise.
4. Pinned actions: SHA or version tag? Recommendation: full SHA with a version comment, plus Dependabot for `github-actions` and `npm` (this adds a file under `.github/`).
5. Which PDF text library, and does the check also read link annotations and metadata? Recommendation above.
6. Does the existing `scripts/privacy-scan.mjs` scope exclude binaries? A PDF in `dist/` and `public/` must be covered by the PDF check instead of the text scan.
7. Where does the theme toggle live in the header on a 360 px screen alongside the existing nav?

## Personas

Same target users as v1, updated for the new content.

### Persona 1
**Hannah, HR recruiter / talent partner.** Screens many candidates for QA and AI roles; not technical.
- Context: arrives from a LinkedIn message or a CV email, on a phone or a work laptop.
- Time budget: 30 to 60 seconds on first pass, a few minutes if the candidate is shortlisted.
- Goals: confirm the role fit, location and work permit; get a CV to forward to the hiring manager.
- Questions: Who is this and what level? Where are they based and can they work in the EU? Can I download the CV as a PDF? How do I contact them?
- Deal-breakers: no PDF CV; a site that is slow, broken on phone, or full of jargon with no plain-language summary; contact details hard to find; any sign of sloppy or unsafe handling of personal data.

### Persona 2
**Marcus, hiring manager (QA lead or engineering lead).** Needs a senior test engineer who can own automation and quality strategy.
- Context: reads on a laptop after a recruiter forwards the profile; may skim case studies before the interview.
- Time budget: 5 to 10 minutes.
- Goals: judge depth: what was built, at what scale, with what result, and whether it is real.
- Questions: How big was the Playwright framework and how are tests proven valid? What did the evals catch? What exactly did Vlad do on the migration? Which claims are measured?
- Deal-breakers: vague claims with no numbers; invented-looking detail; case studies that repeat the CV; padding; no way to see how the person thinks; inaccessible or broken pages.

### Persona 3
**Priya, CEO/CTO hiring for AI-agent QA leadership.** Wants someone who can run agent systems safely, not just use a chatbot.
- Context: opens the site on desktop, likely reads the AI agent page first, may read it as a model would (`llms.txt`).
- Time budget: 5 minutes; deeper if the AI page convinces.
- Goals: see how agents are organised: roles, models, checks, human gates, how failures are caught, how cost and risk are controlled.
- Questions: Is this a real working process or a slide? What stops an agent from shipping bad work? Who approves what? What does a slice, a milestone, an eval look like?
- Deal-breakers: hype with no mechanism; claims of full autonomy; secrets or internal paths leaking; a site that contradicts the flow files; a page that cannot be read without JavaScript.
