# Architecture: showcase v2

Status: architect run 1, 2026-12-06. Inputs: `spec.md`, `design.md` (this folder), v1 `docs/architecture.md`, the code on `main` at commit 22d5da5. This file says how v2 is built and which **contracts** let slices run in parallel; the spec says what the site contains. "v1 §n" = `docs/architecture.md` section n.

## 1. What exists (v1, live and merged)

- Zero-dependency static generator in plain Node ESM (v1 ADR-1). `src/content.mjs` is the single fact source; `src/render/page.mjs` renders `index.html` and `404.html`; `src/render/seo.mjs` renders `<head>` + one `ProfilePage > Person` JSON-LD; `src/render/text.mjs` renders `robots.txt`, `sitemap.xml` (one URL), `llms.txt`, `index.md`.
- `scripts/build.mjs` writes `dist/` from a hard-coded file map, copies `src/styles/main.css` to `dist/assets/main.css`, copies every `src/client/*` file to `dist/assets/`, copies `public/`, and refuses HTML with `style=`, `on*=` or an inline non-JSON-LD `<script>`.
- `scripts/serve.mjs` serves `dist/` with headers from `scripts/headers.mjs` (CSP below). It maps `/x/` to `/x/index.html` but returns **404 for `/x` without the slash**, and has no `.pdf` content type.
- `src/client/main.js` (home only, scroll-spy + filter + compact view + copy email) assumes `#experience` exists and selects `header nav a[href^="#"]`.
- `scripts/privacy-scan.mjs`: pattern rules (v1 §6) over tracked files, `git log --all -p` and `dist/`; binary files are skipped (so a PDF in `dist/` is **not** scanned today); exports `scanText()` and `RULES`.
- `scripts/lint.mjs`: `node --check` on all JS, exact versions in `package.json`, no `style=`/handlers in `src/render/`.
- Tests: `test/unit/content.test.mjs` (node:test), `test/e2e/{smoke,site,qa}.spec.mjs` (Playwright 1.65.2 + axe 4.14.1, projects `desktop-1440`, `tablet-768`, `phone-390`, `phone-360`, server on port 4173).
- Convention scripts `check.sh`, `e2e.sh`, `deploy-local.sh` exist and pass. **`.github/workflows/` does not exist.**
- CSP (must stay byte-identical, AC-13): `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`.

v2 keeps all of this and changes only what the spec needs: a page registry instead of the hard-coded map, a shared layout with a site header, CSS split by owner, a theme mechanism, two new content data files, a build-time PDF, two scan extensions and CI.

## 2. Stack and pinned versions

| Piece | Choice | Version | Why |
|-------|--------|---------|-----|
| Runtime for build/tests | Node | **22 LTS in CI** (`actions/setup-node` `node-version: '22'`); `engines.node` becomes `>=22.13` in the CV slice | `pdfjs-dist` 6.x requires `>=22.13`; local machine runs 26 |
| Generator | own code (v1 ADR-1) | — | unchanged |
| Browser tests | `@playwright/test` | 1.65.2 (unchanged) | |
| a11y | `@axe-core/playwright` | 4.14.1 (unchanged) | |
| PDF writer (build-time, dev dep) | `pdf-lib` | **1.17.1** | standard-14 Helvetica (no font embedding, file stays ~10–20 KB), WinAnsi covers every character in `content.mjs` (only non-ASCII char is the en dash), `widthOfTextAtSize` for wrapping, link annotations via low-level API, `updateMetadata: false` for deterministic bytes |
| PDF text extraction (check-time, dev dep) | `pdfjs-dist` (legacy build `pdfjs-dist/legacy/build/pdf.mjs`) | **6.5.438** | an independent implementation from the writer, so the check does not trust the code it checks; extracts text, info dictionary (`getMetadata`) and annotations (`page.getAnnotations`) |
| CI | GitHub Actions | actions pinned to full commit SHAs, resolved by S01 with `gh api repos/<owner>/<action>/git/ref/tags/<tag>` (never typed from memory) | public repo, free |

Dependency rules (v1 §5 still apply): exact versions (`.npmrc save-exact=true`, lint enforces), `npm ci` from the lockfile, `npm audit --audit-level=high` clean, **no runtime dependencies** (both PDF libraries are `devDependencies`; the build runs after `npm ci`). The CV slice adds `omit=optional` to `.npmrc` so `pdfjs-dist`'s optional native `@napi-rs/canvas` binary is not installed (text extraction does not need it); it confirms Playwright still installs and runs. If `npm audit` flags either PDF library at high/critical when the slice runs, the slice stops and asks rather than switching library silently.

## 3. Folder structure (v2 target; **new** marked +, changed marked ~)

```
.github/workflows/ci.yml       + CI (S01)
src/
  config.mjs                     SITE_URL, OUT_DIR (unchanged)
  content.mjs                  ~ v1 facts; aiWork items gain `caseStudy` slug (case-studies slice)
  data/
    case-studies.mjs           + six case studies (case-studies slice)
    ai-agents.mjs              + flow transcription, snapshot 2026-12-06 (AI-agents slice)
  lib.mjs                        esc, cvDate, cvRange, extLink, jsonForScript (unchanged)
  render/
    layout.mjs                 + page shell: <html>, head(), skip link, site header, footer (S01)
    page.mjs                   ~ home + 404 bodies only (no shell any more)
    seo.mjs                    ~ head() gains jsonLd/ogType/scripts options; pageLd() helper (S01)
    text.mjs                   ~ sitemap/llms/index.md built from the output list (S01)
  pages/                       + page modules, one per area, auto-discovered by the build
    home.mjs                   + /  and  /404.html (S01, wraps page.mjs)
    work.mjs                   + /work/ and /work/<slug>/ (case-studies slice)
    ai-agents.mjs              + /ai-agents/ (AI-agents slice)
    cv.mjs                     + /cv/vlad-andrita-cv.pdf (CV slice)
  cv/pdf.mjs                   + cvPdf(content) -> Uint8Array (CV slice)
  client/
    filter-core.js               unchanged
    main.js                    ~ home only; section-nav selector updated (S01)
    theme-init.js              + classic head script, no-flash (theme slice)
    theme.js                   + toggle button wiring (theme slice)
  styles/
    main.css                   ~ tokens, base, home, header, theme (S01 tokens; theme/polish slice owns the rest)
    work.css                   + case-study + /work/ styles (case-studies slice)
    agents.css                 + AI agents page styles (AI-agents slice)
scripts/
  build.mjs                    ~ registry-driven (S01)
  serve.mjs                    ~ 301 for directory without slash (S01); .pdf type via headers.mjs (CV slice)
  headers.mjs                  ~ CONTENT_TYPES['.pdf'] (CV slice); CSP unchanged
  privacy-scan.mjs             ~ dist-only `local-path` rule (AI-agents slice)
  pdf-scan.mjs                 + PDF text/info/annotation privacy check + --self-test (CV slice)
  lint.mjs                     ~ template rules cover src/pages/ too; no absolute /home path in src/ or build (S01)
  check.sh e2e.sh deploy-local.sh   ~ see §8
test/
  unit/content.test.mjs          v1
  unit/<area>.test.mjs         + one file per slice (build, case-studies, ai-agents, cv)
  e2e/{smoke,site,qa}.spec.mjs   v1 (changed only per AC-25)
  e2e/pages.spec.mjs           + generic checks over every sitemap URL (S01)
  e2e/<area>.spec.mjs          + theme, work, ai-agents, cv
```

One test file and one CSS file per area is deliberate: parallel slices never edit the same test or stylesheet.

## 4. Contracts

These are the interfaces slices build against. A slice may extend a contract (new optional field) but not change an existing field's meaning; if it must, it says so in its slice log.

### 4.1 Page modules and the build (owner: S01)

`scripts/build.mjs` imports every `src/pages/*.mjs` (sorted by file name, then by `order`), runs every `prepare`, computes the nav, runs every `render`, guards, and writes.

```js
/** A page module: src/pages/<area>.mjs */
export const order = 10;                 // home 0, work 10, ai-agents 20, cv 30
export async function prepare(ctx) {}    // optional; may add data to ctx (the CV module sets ctx.cv)
export function nav(ctx) {               // optional; one site-header link or null
  return { href: '/work/', label: 'Case studies' };   // + optional { download: true, type: 'application/pdf' }
}
/** @returns {Output[] | Promise<Output[]>} */
export async function render(ctx) {}

/** ctx (read-only for render) */
ctx = {
  content,          // src/content.mjs `content`
  siteUrl,          // from config.mjs, no trailing slash
  nav: NavItem[],   // all modules' nav() results, in module order (filled before render)
  cv: null | { href: '/cv/vlad-andrita-cv.pdf', bytes: Uint8Array, kb: number },  // set by cv.mjs prepare
}

/** Output: one file in dist/ */
Output = {
  path: '/work/agent-fleet/',       // URL path; '/x/' is written to dist/x/index.html; '/404.html' as is
  body: string | Uint8Array,
  sitemap?: boolean,                // true for indexable HTML pages; lastmod = content.updated
  llms?: { title, description },    // one line under "## Pages" in llms.txt (also for the PDF)
  md?: string,                      // full plain-text section appended to index.md, in output order
}
```

Rules:
- Every HTML output is built with `layout()` (4.2). The build's CSP guard (v1) runs on every `.html` output, from every module.
- Paths are unique across modules; the build throws on a duplicate.
- `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md`, `_headers`, `assets/*` are produced by the build from the outputs; modules never write them.
- A module never reads a file outside the repo; `src/` imports only from `src/` and `node_modules` (lint-enforced, AC-20).

### 4.2 Layout (owner: S01; theme slice adds the toggle and head scripts)

```js
layout(ctx, {
  path,                 // '/work/agent-fleet/' (canonical = siteUrl + path; aria-current on the matching nav href)
  title, description,   // <title> ≤ 70, description ≤ 160 (AC-3)
  body,                 // HTML of <main> contents
  jsonLd?,              // object; omitted for 404
  ogType?,              // 'profile' (home) | 'article' (case studies) | 'website' (default)
  scripts?,             // extra module scripts for this page, e.g. ['/assets/main.js'] on home
  noindex?,             // 404
  mainClass?,           // e.g. 'page-work', 'page-agents' for page-scoped CSS
}) -> string            // full HTML document
```

Document skeleton every page gets:

```html
<html lang="en"> <head>…head()…</head>
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="site-header">
    <a class="site-name" href="/">Vlad Andrita</a>
    <nav aria-label="Site"><ul> ctx.nav items (aria-current="page" on the current one) </ul></nav>
    <!-- theme slice: <button type="button" class="theme-toggle" data-theme-toggle hidden>Theme: Auto</button> -->
  </header>
  <main id="content" tabindex="-1" class="…mainClass">…body…</main>
  <footer class="site-footer">…v1 footer + design §5.4 privacy line…</footer>
</body></html>
```

- On home, the v1 identity column stops being a `<header>` (one site header per page, design §6); it becomes `<div class="identity">` with the `nav aria-label="Sections"`. `main.js` selects `nav[aria-label="Sections"] a[href^="#"]`.
- `head()` keeps every v1 meta; `canonical`, `og:url` use `path`; `og:type` from `ogType`; the JSON-LD block is `jsonLd` when given. `<link rel="alternate" type="text/markdown" href="/index.md">` stays on every indexable page.
- `pageLd(ctx, { type, path, name, description })` in `seo.mjs` returns a node with `@context`, `@type`, `url`, `name`, `description`, `dateModified: content.updated`, `isPartOf: { '@type': 'WebSite', url: siteUrl + '/' }` and `about`/`author`: `{ '@type': 'Person', '@id': siteUrl + '/#person', name, url: siteUrl + '/' }`. Case studies use `type: 'Article'` (+ `headline`, `author`), `/work/` `CollectionPage`, `/ai-agents/` `WebPage`. Forbidden keys (v1): `telephone`, `birthDate`, `streetAddress`, `postalCode`, `faxNumber`, any other email.

### 4.3 Assets (owner: S01)

- `dist/assets/main.css` = `src/styles/main.css` followed by every other `src/styles/*.css` in alphabetical order, joined with a `/* --- <file> --- */` line. One request per page; `style-src 'self'` unchanged. Area CSS uses only tokens from `main.css` and selectors scoped under its `mainClass` (`.page-work …`, `.page-agents …`).
- Every `src/client/*.js` file is copied to `dist/assets/` (v1). A page loads only what it needs: home `main.js` (imports `filter-core.js`); all pages (theme slice) `theme-init.js` as a classic synchronous `<script src>` in `<head>` before the stylesheet, and `theme.js` as a module.
- Budgets checked in `pages.spec.mjs` (AC-23): each HTML ≤ 60 KB, `main.css` ≤ 30 KB, sum of `dist/assets/*.js` ≤ 10 KB.

### 4.4 Design tokens (owner: S01 adds names; theme slice owns values and mechanism)

S01 adds the design §2.2/§2.3 tokens to `main.css` with their light and dark values under v1's `prefers-color-scheme` block, so area slices can use them before the theme slice lands: `--surface-raised`, `--shadow-2`, `--gate`, `--gate-soft`, `--note-bg`, `--fs-fact`. Existing v1 token names (`--bg`, `--surface-2`, `--text`, `--text-muted`, `--rule`, `--border`, `--accent`, `--dur`, `--ease`, …) are a contract: renaming one is a breaking change. Area CSS never hard-codes a colour.

### 4.5 Theme (owner: theme slice)

- CSS: design §2.1 exactly. Dark values are written once: the build may duplicate a marked block (`/* @dark-tokens */ … /* @end */`) into both selectors, or the slice writes them once in a custom-property indirection; it must not hand-copy them twice.
- Storage: `localStorage` key `theme`, values `'light'` | `'dark'`; absent = Auto. Every access in `try/catch`.
- `theme-init.js` (classic, ≤ 0.5 KB): reads the key, sets `document.documentElement.dataset.theme`. No DOM access beyond `<html>`.
- `theme.js` (module): finds `[data-theme-toggle]`, unhides it, cycles Auto → Light → Dark → Auto, updates its text ("Theme: Auto|Light|Dark"), `data-theme`, storage, and a polite live region (`<span class="sr-only" role="status" data-theme-status>` in the header).
- No inline script or style; CSP unchanged (AC-13).

### 4.6 Case-study data (owner: case-studies slice)

```js
// src/data/case-studies.mjs
export const caseStudies = [ {
  slug: 'agent-fleet',                 // spec 5.1 order
  title: 'Agent fleet',                // h1
  card: 'A fleet across 7 projects …', // one-line result for /work/ (spec 5.1: cut words only)
  facts: [{ value: '7', label: 'projects' }, { value: 'up to 8', label: 'isolated workers in parallel' }],  // [] = no strip
  problem: '…', approach: ['…'], result: '…', notPublished: '…',   // spec 5.3, CV facts only
} ]
export const context = 'Homekey.ai · Senior QA Engineer – AI Agent Systems · 03/2025 – present';
```

`src/content.mjs` `aiWork[i].caseStudy = '<slug>'` on the five cards of spec 5.1; the home card renders "Read the case study →" when present. The unit test holds the allowed-number lists of AC-8 (the test is the oracle; the data does not declare its own allowed numbers).

### 4.7 AI agents data (owner: AI-agents slice)

```js
// src/data/ai-agents.mjs
export const aiAgents = {
  snapshot: '2026-12-06',
  sourceNote: 'Transcribed from this repository\'s orchestrator configuration (Swary flow files), snapshot 2026-12-06. The files are not published.',
  summary: ['…'],                                  // spec 6.1
  stages: [{ name: 'Plan', text: '…', gate: 'Operator merges the plan PR' }, …],   // spec 6.2; gate null for Sync
  steps: [{ flow: 'plan', step: 'research', role: 'Product researcher', model: 'Sonnet', writes: 'yes' }, …], // spec 6.3
  stepsNote: 'slice-deep is used for foundation and high-risk slices.',
  checks: ['…'], gates: ['…'], designedAround: ['…'],                         // spec 6.4–6.6
  evidence: [{ label: 'Plan (PLAN.md)', href: 'https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/PLAN.md' }, …],
};
```

Model names are product names only ("Opus", "Sonnet", "Haiku"), never agent-profile strings. The slice re-reads the flow files in the main checkout's git-ignored `.swary/flows/` when it runs and records differences in its slice log; no path to those files appears on any served page.

### 4.8 CV PDF (owner: CV slice)

- `src/cv/pdf.mjs`: `export async function cvPdf(content) -> Uint8Array`. Pure function of `content`: A4, one column, Helvetica/Helvetica-Bold (standard 14, not embedded), WinAnsi text, real text runs, link annotations for `mailto:` allowed email, LinkedIn and GitHub. `PDFDocument.create({ updateMetadata: false })`, then only `setTitle('Vlad Andrita – CV')` and `setAuthor('Vlad Andrita')`; no Producer, Creator, Subject, Keywords, dates or XMP. Same input → byte-identical output (unit test builds twice and compares).
- `src/pages/cv.mjs`: `prepare` sets `ctx.cv = { href: '/cv/vlad-andrita-cv.pdf', bytes, kb: Math.ceil(bytes.length / 1024) }`; `nav` returns `{ href: ctx.cv.href, label: `CV (PDF, ${kb} KB)`, download: true, type: 'application/pdf' }`; `render` returns the PDF output with `llms`. The home hero and contact section render the "Download CV (PDF, N KB)" button from `ctx.cv` (CV slice edits `page.mjs`).
- Input is **only** `src/content.mjs`. The CV slice reads no file under the operator's inbox, and no `.pdf` is ever tracked (`*.pdf` added to `.gitignore`; `pdf-scan.mjs` also fails if `git ls-files '*.pdf'` is non-empty).

### 4.9 Privacy-scan extensions

- **`local-path` rule (AI-agents slice)**: `/home/<name>/` and `.local/share` (and `~/.local`), with `scope: 'dist'`. `RULES` entries gain an optional `scope` (`'all'` default, `'dist'`); `scanText(text, { dist: true })` applies dist-only rules. Docs and scripts may name such paths; served files may not. Self-test positives are assembled from fragments.
- **`scripts/pdf-scan.mjs` (CV slice)**: `node scripts/pdf-scan.mjs <file.pdf>` extracts page text, info dictionary values and annotation URIs with `pdfjs-dist`, runs the `phone-*`, `dob-*` and `email` rules from `privacy-scan.mjs` (imported, not copied) on each, and runs the phone rules again on a copy of the text with spaces, dots, dashes and brackets removed. `--self-test` builds, at runtime in a temp dir, one PDF per rule with a forbidden sample assembled from fragments (in text, in the Title field, in a link URI) and one clean PDF from `cvPdf(content)`; every bad PDF must fail and the clean one must pass. No fixture PDF is committed.
- The e2e served-file scan (v1 AC-24) iterates the sitemap plus `llms.txt`, `index.md`, `sitemap.xml`; it imports `scanText` with `{ dist: true }`.

## 5. Routes

| Path | Module | Indexable | JSON-LD |
|------|--------|-----------|---------|
| `/` | home | yes | `ProfilePage > Person` (v1, unchanged) |
| `/404.html` | home | no (`noindex, follow`, not in sitemap) | none |
| `/work/` | work | yes | `CollectionPage` |
| `/work/<slug>/` ×6 | work | yes | `Article` |
| `/ai-agents/` | ai-agents | yes | `WebPage` |
| `/cv/vlad-andrita-cv.pdf` | cv | listed in `llms.txt`, not in sitemap | — |

`serve.mjs` answers `GET /work` with `301 Location: /work/` when `dist/work/index.html` exists (static hosts do the same). Internal links always use the trailing-slash form.

**Cross-slice links**: a slice links only to pages that exist on `main` when it runs. The slice that creates a page adds the inbound links to it (the AI-agents slice adds the agent-fleet case study pointer link and the home teaser; the CV slice adds hero and contact buttons). This keeps every slice's link check green on its own.

## 6. Build pipeline (v2)

```
src/pages/*.mjs ─ prepare() ─▶ ctx (+cv) ─ nav() ─▶ ctx.nav ─ render() ─▶ Output[]
Output[] ──▶ CSP guard (html) ──▶ dist/<path>
         ──▶ render/text.mjs ──▶ dist/robots.txt, sitemap.xml, llms.txt, index.md
src/styles/main.css + src/styles/*.css ──▶ dist/assets/main.css
src/client/*.js ──▶ dist/assets/*.js        public/* ──▶ dist/        headers.mjs ──▶ dist/_headers
```

`llms.txt` keeps v1 sections (Profile, Experience, Highlights, Skills, Education, Languages), adds `## Pages` (one `- [title](absolute url): description` per output with `llms`), and keeps `## Optional` with `index.md`. `index.md` = v1 home markdown, then each output's `md` under its own `#` heading, in output order.

## 7. CI (S01)

`.github/workflows/ci.yml`:

```yaml
name: CI
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }
concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@<sha> # vX   with: fetch-depth: 0   (privacy scan reads all history)
      - uses: actions/setup-node@<sha> # vX   with: node-version: '22', cache: npm
      - run: npm ci --no-audit --no-fund
      - run: npx playwright install --with-deps chromium
      - run: bash scripts/check.sh
      - run: bash scripts/e2e.sh
      - if: failure()
        uses: actions/upload-artifact@<sha> # vX   with: name: playwright-report, path: test-results/, retention-days: 7
```

- No `pull_request_target`, no secrets, no write permissions. `CI=true` makes Playwright's `forbidOnly` active.
- `e2e.sh` keeps its own `npx playwright install chromium` (no-op after the step above) and the optional browser-libs source, so it works locally and in CI unchanged.
- `check.sh`'s history scan uses `git log --all`; with `fetch-depth: 0` the runner has the PR head and all fetched branches. A leak on any branch fails CI (v1 ADR-7).
- The step order means a failing `check.sh` skips e2e; that is intended (cheaper, and e2e needs a good build).

## 8. Convention scripts: v2 changes

| Script | Change | Slice |
|--------|--------|-------|
| `check.sh` | unchanged steps; build is registry-driven. CV slice adds `pdf-scan --self-test` and `pdf-scan dist/cv/vlad-andrita-cv.pdf` after the privacy scan. | S01, CV |
| `e2e.sh` | unchanged | — |
| `deploy-local.sh` | after start, `curl -fsSI` every `<loc>` in `dist/sitemap.xml` (rewritten to the local origin) and assert 200 + CSP header, instead of only `/`. The CV slice adds the PDF URL (`Content-Type: application/pdf`). | S01, CV |
| `.github/workflows/ci.yml` | new | S01 |

## 9. Testing strategy

| Layer | File | Owner | Covers |
|-------|------|-------|--------|
| Unit | `test/unit/build.test.mjs` | S01 | registry: unique paths, sitemap = indexable outputs, llms `## Pages`, `index.md` sections, CSS concat order, layout aria-current, 404 not in sitemap |
| Unit | `test/unit/case-studies.test.mjs` | case studies | AC-8 number allow-lists and employer/tool names, six slugs in order, `caseStudy` links on five home cards |
| Unit | `test/unit/ai-agents.test.mjs` | AI agents | AC-10 table rows equal spec 6.3; no forbidden strings in the data |
| Unit | `test/unit/cv.test.mjs` | CV | deterministic bytes, size ≤ 150 KB, info fields exactly Title/Author |
| E2E generic | `test/e2e/pages.spec.mjs` | S01 | for **every sitemap URL + 404**: site header and nav, `aria-current`, one `h1`, AC-3 head/JSON-LD, AC-5 raw fetch has text, AC-13 no inline script/style + zero console CSP errors, AC-16 no horizontal scroll + 44 px targets on phones, AC-23 budgets, served-file privacy scan, axe light+dark at 390/1440 (AC-14 baseline). New pages are covered as soon as they are in the sitemap. |
| E2E | `theme.spec.mjs` | theme | AC-11, AC-12 (incl. no-flash screenshot pixel check and storage throwing via `addInitScript`), AC-14 toggled states, AC-15 |
| E2E | `work.spec.mjs` | case studies | AC-6, AC-7, no-JS text |
| E2E | `ai-agents.spec.mjs` | AI agents | AC-9, AC-10 served-page strings, table stacks < 768 |
| E2E | `cv.spec.mjs` | CV | AC-18 headers, `%PDF-`, link text with real size in header/hero/contact, `download` attribute, AC-17 first viewport at 360×740 |

Every slice runs `bash scripts/check.sh && bash scripts/e2e.sh` as its verify command (narrowed with a Playwright file filter only when a slice touches no shared rendering). v1 suites keep passing; selectors changed by S01's header refactor are updated in the same slice and listed in its log (AC-25).

## 10. Security and privacy summary

- CSP and headers: unchanged and byte-identical (AC-13); `headers.mjs` gains only a content type. No new origin, no inline code, no `style=""`. The theme toggle uses only external `'self'` scripts and `data-theme` attributes.
- Privacy: v1 scan scope unchanged, plus the dist-only `local-path` rule and the PDF check. The served AI agents page is checked for `/home/`, `.local/share`, `$`-amounts, `spending_limit`, `\bsk-`, `\bghp_`, `\bgithub_pat_`, `main/opus|sonnet|haiku` (AC-10, in `ai-agents.spec.mjs` and the unit test).
- The operator's original CV PDF is out of scope (spec 3, U-6). Nothing in the repo names its path; the PDF on the site is generated from `src/content.mjs`.
- Facts: only `src/content.mjs`, `src/data/case-studies.mjs` (CV-derived, spec 5.3) and `src/data/ai-agents.mjs` (flow-file transcription, spec 6). No slice adds a fact that is not in those spec tables.

## 11. Parallelism map (input for slicing)

| Area | Writes (touches) | Shares with |
|------|------------------|-------------|
| S01 CI + site shell | `.github/**`, `scripts/build.mjs`, `scripts/serve.mjs`, `scripts/lint.mjs`, `scripts/deploy-local.sh`, `src/render/**`, `src/pages/home.mjs`, `src/client/main.js`, `src/styles/main.css` (tokens + header), `test/unit/build.test.mjs`, `test/e2e/pages.spec.mjs`, v1 e2e selector fixes | everything depends on it |
| Theme + polish | `src/render/layout.mjs`, `src/render/seo.mjs` (head scripts), `src/client/theme*.js`, `src/styles/main.css`, `test/e2e/theme.spec.mjs` | parallel with case studies |
| Case studies | `src/data/case-studies.mjs`, `src/pages/work.mjs`, `src/styles/work.css`, `src/content.mjs`, `src/render/page.mjs` (card link), `test/unit/case-studies.test.mjs`, `test/e2e/work.spec.mjs` | parallel with theme |
| AI agents | `src/data/ai-agents.mjs`, `src/pages/ai-agents.mjs`, `src/styles/agents.css`, `scripts/privacy-scan.mjs`, `src/data/case-studies.mjs` (one link), `src/render/page.mjs` (teaser), tests | after case studies (shared data file and `page.mjs`) |
| CV | `src/cv/**`, `src/pages/cv.mjs`, `scripts/pdf-scan.mjs`, `scripts/check.sh`, `scripts/headers.mjs`, `scripts/deploy-local.sh`, `src/render/page.mjs` (hero/contact), `package.json`, `package-lock.json`, `.npmrc`, `.gitignore`, tests | last; after AI agents (`page.mjs`) |

Theme and polish both own `main.css`; keep them in one slice or run them in sequence. Case studies and theme are the only M1 pair that can run in parallel, and the contracts in 4.1–4.4 exist to make that safe. The brief's milestone split (M1 = CI, polish/theme, case studies; M2 = AI agents, CV) fits this map without reordering.

## 12. Decisions (ADRs)

**ADR-v2-1 Page registry by directory discovery.** Each area adds one `src/pages/<area>.mjs`; the build finds it. No central route list, so parallel slices never edit the same registry file. *Rejected:* a routes array in `build.mjs` (every slice edits it: merge conflicts, serial slices); a framework router (v1 ADR-1).

**ADR-v2-2 One concatenated stylesheet from per-area files.** Keeps one CSS request and `style-src 'self'`, and gives each slice its own file. *Rejected:* per-page `<link>` files (more requests, and pages would drift); one shared `main.css` edited by every slice (conflicts).

**ADR-v2-3 Theme by `data-theme` + `prefers-color-scheme`, with an external sync head script.** Correct with JS off, no flash with JS on, CSP unchanged. *Rejected:* inline head script (needs a CSP hash or `'unsafe-inline'`, breaks AC-13); cookie + server-side theme (static site, and no cookies is a product promise); toggle without persistence (Priya/Marcus re-toggle on every page).

**ADR-v2-4 CV PDF generated at build time with `pdf-lib`, checked with `pdfjs-dist`.** The operator cancelled the original PDF (U-6); generating from `content.mjs` keeps the PDF in step with the pages. Two independent libraries: the writer cannot hide a leak from its own reader. Standard fonts keep the file small and need no font file. *Rejected:* a hand-written PDF writer (zero deps, but ~200 lines of xref/encoding/width code an agent must get right; the checker would still need a real parser); printing the HTML page to PDF with Playwright at build time (build needs Chromium, v1 ADR-8 kept build browser-free; output size and metadata harder to control); committing a generated PDF (binary in git, privacy scan skips binaries, drifts from content).

**ADR-v2-5 Node 22 in CI.** `pdfjs-dist` 6.x needs `>=22.13`; Node 20 is near end of life. *Rejected:* `pdfjs-dist` 5.6.205 to stay on Node 20 (older parser, same API; acceptable fallback if Node 22 causes a problem, recorded in the CV slice log).

**ADR-v2-6 AI agents content is a dated transcription, not a live read.** `.swary/` is git-ignored and holds operator-private settings; reading it at build time would make CI fail (absent there) and risk publishing paths or limits. *Rejected:* committing the flow files (private spending limits and paths), parsing them at build (absent in CI).

**ADR-v2-7 Generic e2e over the sitemap.** SEO, CSP, a11y, overflow, budgets and privacy are asserted once for every indexable URL, so each new page is covered the moment it exists and slices write only area-specific tests. *Rejected:* per-page copies of these assertions (drift, and a forgotten page is untested).

**ADR-v2-8 Pages link only to pages that exist on main.** The page-creating slice adds inbound links. *Rejected:* conditional links via a route lookup (more contract for little gain); placeholder pages (not vertical, and a 404-free stub is still a broken promise to the reader).
