# Architecture: showcase site

Status: architect run 1, 2026-12-06. Inputs: `docs/product/spec.md`, `docs/product/design.md`. This file says how the site is built; the spec says what it contains.

## 1. Stack in one paragraph

A zero-dependency static site generator written in plain Node (ES modules, Node ≥ 20). One content file (`src/content.mjs`) feeds pure render functions that return HTML and text strings. `scripts/build.mjs` writes the production site to `dist/`. The page ships one CSS file and two small ES-module JS files for progressive enhancement; it is complete without JS. A small Node HTTP server (`scripts/serve.mjs`) serves `dist/` with the security headers, for both e2e tests and the local deploy. The only dependencies are dev dependencies for browser tests: `@playwright/test` 1.65.2 and `@axe-core/playwright` 4.14.1, pinned exactly. Runtime dependencies: none.

## 2. Folder structure

```
src/
  config.mjs            SITE_URL (env, default http://localhost:8080) and OUT_DIR
  content.mjs           THE content file: every fact on the site (spec 4.7)
  lib.mjs               esc(), cvDate(), cvRange(), extLink(), jsonForScript()
  render/
    page.mjs            index.html and 404.html (sections, roles, footer)
    seo.mjs             <head> meta, Open Graph, Twitter, JSON-LD (ProfilePage > Person)
    text.mjs            robots.txt, sitemap.xml, llms.txt, index.md
  client/
    filter-core.js      pure filter logic (unit-tested, imported by main.js)
    main.js             browser enhancement: scroll-spy, filter, compact view, copy email
  styles/main.css       design tokens (design.md 2) and all styles
public/                 copied verbatim to dist/: favicon.svg, og-image.png
scripts/
  build.mjs             content -> dist/ (+ CSP guard on generated HTML)
  serve.mjs             static server with security headers, 404 handling, traversal guard
  headers.mjs           single source of truth for headers, CSP and content types
  privacy-scan.mjs      forbidden-content scan (pattern-only) + --self-test
  lint.mjs              syntax check, exact-version check, no inline style/handlers in templates
  make-og-image.mjs     regenerates public/og-image.png with Playwright (manual, committed output)
  lib.sh                shared bash helpers (cd to repo root, ensure_deps)
  check.sh  e2e.sh  deploy-local.sh   the three convention scripts
test/
  unit/*.test.mjs       node:test unit tests
  e2e/*.spec.mjs        Playwright tests (4 viewport projects)
playwright.config.mjs
docs/                   product docs, this file, qa/ (written by QA)
```

`dist/`, `node_modules/`, `test-results/`, `playwright-report/` are git-ignored.

## 3. Content model

`src/content.mjs` exports one object, `content`. Everything rendered anywhere (page, `index.md`, `llms.txt`, JSON-LD, meta tags, OG image text) is derived from it, so the outputs cannot disagree (spec 4.7).

| Key | Shape | Used by |
|-----|-------|---------|
| `updated` | `'YYYY-MM-DD'` | footer "Last updated", JSON-LD `dateModified`, sitemap `lastmod` (AC-30) |
| `person` | name, givenName, familyName, title, locality, country, countryCode, permit, qaSince, summary | hero, head, JSON-LD, llms.txt |
| `contact` | email, linkedin, github | hero, contact section, JSON-LD `email`/`sameAs`, llms.txt |
| `seo` | title, description | `<title>`, meta description, OG/Twitter |
| `headlines` | `[{ number, label, context }]` (4) | hero tiles (spec 5.2.6), llms.txt Highlights |
| `aiWork` | `[{ id, title, text, tags[] }]` (6) | AI work cards (spec 5.3) |
| `roles` | `Role[]` (10), newest first; see JSDoc typedef | experience, career strip, compact list, llms.txt, index.md |
| `filters` | `[{ id, label, tags[] }]` | filter chips; a chip matches a role when they share a tag (spec 5.4b) |
| `skills` | `[{ group, items: [{ name, usedAt: roleId[] }] }]` | skills section, JSON-LD `knowsAbout` |
| `education` | `[{ title, school, start, end, field, level }]` | education section, JSON-LD `alumniOf` |
| `languages` | `[{ name, native?, levels?: { listening, reading, spokenProduction, spokenInteraction, writing } }]` | languages, JSON-LD `knowsLanguage` |

`Role` = `{ id, title, employer, periods: [{ start: 'YYYY-MM', end: 'YYYY-MM' | null }], location, bullets[], note?, tags[] }`. Dates are stored as ISO year-month and formatted to the CV's `MM/YYYY – MM/YYYY` by `cvRange()` (en dash, `present` for `null`). Waterford has two `periods`. Role anchors are `role-<id>`.

Filter matching is data-driven: each role's `tags` are written into `data-tags` on its `article`, and the chip's `tags` are matched by `matchRoles()` in `src/client/filter-core.js`. Example: the Cypress chip with `tags: ['Cypress']` matches roles 1, 2, 5. The "API testing" chip uses `tags: ['API testing', 'RestSharp']`; "CI/CD" uses `['CI/CD', 'GitHub Actions', 'Jenkins']`. The unit test asserts the exact mapping table of spec 5.4.

The career strip's bar positions are computed at build time from `periods` into a small set of generated CSS classes (for example `.bar-s23 { left: 23% }`) appended to `main.css` by the build, because the CSP forbids `style=""`. Alternatively an inline `<svg>` with `x`/`width` attributes (attributes are not styles, so CSP-safe). The builder picks one and notes it here.

## 4. Build and deploy pipeline

```
src/content.mjs ─┬─ render/page.mjs ──▶ dist/index.html, dist/404.html
                 ├─ render/seo.mjs  ──▶ <head> + JSON-LD (inside the HTML)
                 └─ render/text.mjs ──▶ dist/robots.txt, sitemap.xml, llms.txt, index.md
src/styles/main.css ─────────────────▶ dist/assets/main.css
src/client/*.js ─────────────────────▶ dist/assets/*.js
public/* ────────────────────────────▶ dist/ (favicon.svg, og-image.png)
scripts/headers.mjs ─────────────────▶ dist/_headers (production header file)
```

- `npm run build` (`SITE_URL=https://example.com npm run build` for production). The build fails if generated HTML contains a `style=` attribute, an inline `on*=` handler, or an inline `<script>` other than `application/ld+json`.
- No minifier: CSS and JS are hand-written and small (budgets: HTML ≤ 60 KB, CSS ≤ 25 KB, JS ≤ 8 KB uncompressed, checked by e2e).
- JS is loaded as `<script type="module" src="/assets/main.js">` (deferred by default; `script-src 'self'` allows it). `main.js` imports `./filter-core.js`, so the logic the unit tests check is the logic that ships.
- The OG image is regenerated manually with `node scripts/make-og-image.mjs` (needs Chromium) and committed, so `check.sh` and the build stay browser-free. Screenshots produce PNGs without text chunks.
- `scripts/deploy-local.sh`: install, build, copy `dist/` to `$HOME/deployments/showcase/site/` and the server files to `.../server/`, stop the previous server (PID file and `pkill` on its exact command line), start `node serve.mjs --root .../site --port 8080` with `setsid nohup ... &`, wait for it, and verify with `curl -I` that the CSP header is present. Logs: `$HOME/deployments/showcase/server.log`. The deployed copy has no link to the worktree, so it survives the unit. It does not survive a reboot: run the script again.

### Production hosting

Set `SITE_URL` to the real origin and build. Any static host works. Headers:

- Netlify / Cloudflare Pages: `dist/_headers` is generated with the production CSP (adds `upgrade-insecure-requests`) and HSTS.
- nginx: `add_header` each entry of `SECURITY_HEADERS` from `scripts/headers.mjs` with `always`, plus `Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always` on the HTTPS server only; `error_page 404 /404.html;`; `types { text/markdown md; }`.
- HSTS is never sent by the local HTTP server (spec 9).

## 5. Security implementation

- Headers come from one module (`scripts/headers.mjs`) used by the server, the `_headers` file and the e2e assertions, so they cannot drift. CSP: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`.
- The JSON-LD block is a data block (`type="application/ld+json"`), which browsers do not execute and CSP does not block. `jsonForScript()` escapes `<` so content can never close the tag.
- All interpolated text goes through `esc()`. External links go through `extLink()`, which always adds `rel="noopener noreferrer"`.
- `serve.mjs`: GET/HEAD only (405 otherwise), path traversal guard, files starting with `_` are not served, malformed URLs return 404, unknown paths return `404.html` with status 404, explicit `Content-Type` with charset.
- No forms, cookies, third-party requests, CDNs, fonts or analytics.
- `check.sh` runs `npm audit --audit-level=high` and fails on any high/critical finding. If the registry cannot be reached it warns and continues (the audit cannot run offline); QA records the online result in `docs/qa/security.md`.
- Exact versions: `.npmrc` has `save-exact=true`; `lint.mjs` rejects any non-exact version in `package.json`; `npm ci` installs from the committed lockfile.

## 6. Privacy scan

`scripts/privacy-scan.mjs`, run by `check.sh` twice: `--self-test`, then a full scan. It holds patterns only; no private value appears in it, and self-test samples are assembled from fragments at runtime (for example `'+' + '40 ' + '777'…`) and written to a temp dir created at runtime.

Scope:

| Source | Rules | Why |
|--------|-------|-----|
| Tracked + untracked non-ignored files (`git ls-files -co --exclude-standard`) | all | source |
| `package-lock.json` | email, address-street, address-postal | integrity hashes and version numbers are long digit runs; they cannot hold a phone or DOB in a meaningful way, but an email could slip in |
| Binary files (contain NUL) | skipped; PNG `tEXt`/`iTXt` chunks are scanned | images have no searchable text except metadata chunks |
| `git log --all -p` (diffs, commit messages, author/committer lines) | all; the leading diff marker is stripped before matching | history of every branch (spec 8.2) |
| `dist/` | all | build output |

Rules (exact regexes in the file; each has positive samples in the self-test, and 22 CV/site strings must not match):

| Rule | Detects | Notes |
|------|---------|-------|
| `phone-ro-prefix` | `+40` / `0040` followed by a digit | |
| `phone-intl` | `+` country code then 7+ digits, separators `space . ( ) -` | |
| `phone-digit-run` | 9+ digits with single space/dot/dash between groups | digits glued to letters are ignored (git SHAs, hashes); a run made only of 4-digit years (axis labels) is ignored |
| `dob-date` | three-part dates `DD.MM.YYYY`, `DD/MM/YYYY`, `DD-MM-YYYY`, `YYYY-MM-DD` with year 1900–2004 | years from 2005 cannot be an adult professional's birth date, so `updated`, `lastmod`, `dateModified` and doc dates pass without a field allowlist. The CV's `MM/YYYY` two-part dates never match. |
| `dob-keyword` | date of birth / birth date / birthDate / DOB / born on / data nasterii / nascut **followed by a digit**; `age`/`aged` + 2 digits | keyword-plus-value, so docs describing the rule do not trip it |
| `address-street` | street / strada / str. / bulevardul / b-dul / bd. / calea / aleea / avenue + capitalised name + number | |
| `address-unit` | nr. / bl. / bloc / sc. / scara / ap. / apartament / et. / etaj + number | 2-letter forms need the dot |
| `address-postal` | cod postal / postal code / zip + 4–6 digits; the quoted JSON keys streetAddress and postalCode followed by a colon | |
| `email` | any email other than `cv.vlad.a.causing407@passmail.net` | allowlist: GitHub noreply author addresses (users.noreply.github.com domain) the GitHub web-merge committer address, and the Anthropic noreply address, on commit-metadata lines (`Author:`, `Commit:`, `Co-Authored-By:`, `Signed-off-by:`) of git history only |

Hits print `file:line [rule]` with a masked sample (first 3 and last 2 characters), so the log does not re-publish a full private value. Exit code 1 on any hit. The e2e suite adds AC-24 (served files) using the same `scanText()` export.

If a legitimate string trips a rule, rephrase it (preferred) or narrow the rule and add the string to the self-test negatives, documenting it here. Never add the private value to an allowlist.

## 7. Testing strategy

| Layer | Tool | Runs in | Covers |
|-------|------|---------|--------|
| Lint | `scripts/lint.mjs` | check.sh | syntax of every JS file, exact versions, no inline style/handler in templates |
| Unit | `node:test` (`test/unit/*.test.mjs`) | check.sh | content accuracy (the 10 role triples, AC-3; skills/education/languages, AC-4), `cvRange`, `esc`, filter mapping (AC-10), JSON-LD fields (AC-14), llms.txt/sitemap shape |
| Build guard | `scripts/build.mjs` | check.sh | CSP-safe HTML |
| Privacy | `privacy-scan.mjs` | check.sh | AC-23 |
| Audit | `npm audit` | check.sh | AC-27 |
| E2E | Playwright + axe (`test/e2e/*.spec.mjs`) | e2e.sh | everything rendered: AC-5 to AC-22, AC-24 to AC-26, AC-30 |

Playwright projects (`playwright.config.mjs`): `desktop-1440` (1440×900), `tablet-768` (768×1024), `phone-390` (390×844, mobile, touch), `phone-360` (360×740, mobile, touch). The `webServer` starts `serve.mjs` on port 4173 against `dist/`, so e2e tests see the real headers. Use `test.skip(info.project.name !== '…')` for viewport-specific tests and `browser.newContext({ javaScriptEnabled: false })` for no-JS tests. Full-page screenshots go to `test-results/` via `info.outputPath()`; QA copies key ones to `docs/qa/screenshots/`. Console errors (CSP violations show up there) fail the smoke test.

Suggested e2e files for build/QA: `seo.spec.mjs` (head, JSON-LD, robots, sitemap, llms.txt, index.md, OG image 200 + 1200×630), `content.spec.mjs` (raw fetch + no-JS: every role, number, skill), `responsive.spec.mjs` (scrollWidth, AC-5 boxes, 44px targets), `a11y.spec.mjs` (axe light+dark, keyboard, focus, reduced motion), `interactions.spec.mjs` (filter, compact, copy with clipboard permission), `security.spec.mjs` (headers on 4 response types, no inline script/style, external rel, no third-party requests, served-file privacy scan), `print.spec.mjs`.

On this machine Chromium needs `source ~/.local/share/browser-libs/env.sh` (e2e.sh does it) and `npx playwright install chromium` without `--with-deps`. Playwright 1.65.2 matches the cached Chromium build 1255.

## 8. SEO implementation plan

- Everything is in the raw HTML; JS only adds behaviour (spec 6, AC-12).
- `render/seo.mjs` `head()` emits title, description, robots, canonical `{SITE_URL}/`, `rel=alternate type=text/markdown /index.md`, OG (`profile` type, image 1200×630 absolute), Twitter `summary_large_image`, colour-scheme and theme-color metas, favicon, and one JSON-LD block. The 404 page gets `noindex, follow` and no canonical/OG/JSON-LD.
- `jsonLd()` builds `ProfilePage` > `Person` with locality + country only. Builder adds `knowsAbout` (from `skills`) and `alumniOf`.
- `render/text.mjs` builds `robots.txt` (allow all, no AI-crawler blocks, sitemap line), `sitemap.xml` (one URL, `lastmod = updated`), `llms.txt` (llmstxt.org format, sections from spec 6) and `index.md` (full content).
- Semantics: one `h1`, `section[aria-labelledby]` per section with `h2`, roles as `article` with `h3` and `<time datetime>`, `dl` for headline numbers and languages, landmarks `header`/`nav`/`main`/`footer`.
- Core Web Vitals: no web fonts, no images on the page, one small CSS file, deferred module JS, no layout-shifting enhancements (JS-only controls are revealed inside reserved toolbar space or below the fold).

## 9. Decisions (ADRs)

**ADR-1 Static generation with hand-written Node, no framework.** One page, pure content, strict CSP, JS ≤ 8 KB. A template-literal renderer is ~200 lines, has no supply chain, and makes the CSP rules (no inline styles/scripts) easy to enforce in a build guard. *Rejected:* Astro/Eleventy (good static output, but dozens of transitive dependencies to audit and pin for one page; framework-injected inline styles/scripts fight the CSP), Next.js/React (client runtime, far over the JS budget), hand-written single `index.html` (content would be duplicated across page, llms.txt, index.md and JSON-LD, breaking spec 4.7).

**ADR-2 Plain JavaScript with JSDoc, no TypeScript.** Avoids a compiler dependency and a build step for a small codebase; `node --check` and unit tests catch the errors that matter here. *Rejected:* TypeScript (adds `typescript` and a compile step; can be added later with `checkJs` if the code grows).

**ADR-3 Content as an ES module, not JSON.** Allows comments and JSDoc types next to the data and needs no parser. *Rejected:* JSON (no comments), YAML/Markdown front matter (needs a parser dependency).

**ADR-4 Own static server (`serve.mjs`) for e2e and deploy.** Sets the exact headers from `headers.mjs`, real 404 status with `404.html`, correct `text/markdown`; zero dependencies; the same server is tested and deployed. *Rejected:* `npx serve`/`http-server` (extra dependencies, header config in a separate format, not what is tested), Python `http.server` (no custom headers without code; Python is not installed here).

**ADR-5 Privacy scan in Node, not grep in bash.** Needs lookbehind, Unicode letters, per-rule ignore logic, git-history context (metadata lines, diff markers, lockfile sections) and an exportable `scanText()` for the e2e served-file check. *Rejected:* `grep -P` in check.sh (regex dialect differs across systems, hard to self-test, cannot share code with e2e).

**ADR-6 `dob-date` uses a birth-plausible year range instead of a field allowlist.** A date-of-birth for this person cannot be in 2005 or later; restricting the rule to 1900–2004 lets ISO dates in metadata and docs pass without a fragile list of field names. *Rejected:* allowlisting `updated`/`lastmod`/`dateModified` lines only (docs and commit text contain ISO dates too and would need ever-growing exceptions).

**ADR-7 Git history scan uses `--all`.** Spec 8.2 asks for every commit; a leak on any branch in the shared repo is still a leak. Consequence: a forbidden string pushed on another unit's branch also fails this check, which is the intended behaviour.

**ADR-8 OG image committed, generated by Playwright on demand.** Keeps the build and check.sh browser-free and fast. *Rejected:* generating at build time (build would need Chromium), a pure-Node PNG text renderer (would need a font rasteriser dependency), SVG OG image (not supported by most social platforms).

**ADR-9 No light/dark toggle; `prefers-color-scheme` only.** From design.md 3: avoids extra JS and a flash of the wrong theme.

**ADR-10 `npm audit` degrades to a warning offline.** check.sh must stay usable without network; any high/critical finding when online still fails. QA records an online audit in `docs/qa/security.md`.

## 10. What the build step fills in

Marked `BUILD STEP` in the code:

1. `src/content.mjs`: all 10 roles, headlines, AI work cards, filters, skills, education, languages from spec 5 (exact text).
2. `src/render/page.mjs`: hero tiles, AI work cards, career strip (+ generated position classes), compact role list, filter toolbar and view toggle (hidden + `data-js-only`), skills with "Used at" links, education/languages, contact section complete, desktop identity column + phone/tablet sticky nav, print styles.
3. `src/render/seo.mjs`: `knowsAbout`, `alumniOf`.
4. `src/render/text.mjs`: full `llms.txt` and `index.md`.
5. `src/client/main.js`: scroll-spy, filter, compact toggle, copy email.
6. `src/styles/main.css`: components and layouts from design.md.
7. Unit test with the 10 expected role triples and the filter mapping table; e2e specs listed in section 7.

## Build notes (build step)

- Career strip: rendered as one vertical row per role at all widths (employer, dates, inline-SVG bar over a 2012..now axis; no style attributes, so CSP stays strict). This replaces the horizontal strip in design 4 because it fits 360px to 1440px with one markup and the rows are real links.
- Desktop: the identity column holds the name and the vertical nav; the h1, contact buttons and headline tiles sit at the top of the content column (first viewport at 1440x900).
- Filtered-out roles are shown with a "Not matching" tag and muted text colour, not opacity (opacity broke axe colour contrast).
