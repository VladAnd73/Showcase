# M1 QA, run 1

Tested on main at 644339f.

## Results
- `bash scripts/check.sh`: pass (49 unit tests, build, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped (desktop-1440 only, both in test/e2e/theme.spec.mjs).
- CI: .github/workflows/ci.yml runs check.sh then e2e.sh on pull_request and push to main; SHA-pinned, contents: read.
- One `header.site-header` on /, /work/ and /work/heroku-to-eks/ at 360, 390, 768 and 1440; no horizontal overflow (scrollWidth == viewport width).
- Local response headers: CSP, nosniff and Referrer-Policy are present. CSP is `default-src 'none'; script-src 'self'; style-src 'self'; ...`.
- The sitemap lists / , /work/ and six case studies. Home has 5 card links plus a /work/ link. The spec says the knowledge-base card has no link, so the sixth study (heroku-to-eks) is reachable via /work/ only.
- Screenshots (dark, 390 and 1440): docs/projects/showcase-v2/milestones/M1/*.png.

## Defects
### 1. BLOCKING: theme.spec.mjs tests fail on main (S03 test vs S04 markup)
- Steps: `bash scripts/e2e.sh`.
- Failing: theme.spec.mjs:239 (AC-15 reduced motion) and :309 (design §1/§2.4 cards).
- Expected: green. Actual: `locator('.card-link') resolved to 6 elements` (strict mode violation).
- Cause: `addSamples()` in the S03 tests injects a sample `<a href="#" class="card-link">`. Since S04, the home page has five real `.card-link` elements, so `.card-link` is ambiguous. Product code is fine.
- Fix: make the tests target the injected sample (e.g. `a.card-link[href="#"]`), or stop injecting it now that real links exist. CI would fail on every PR until fixed.

### 2. minor: fact tile wraps at 390
- "about 2 h" wraps onto two lines in the first hero fact tile at 390 (home-390-dark.png). Cosmetic.

## Not tested
- Deployed-site `curl -I` (no deployed URL; local server only).
- Per-theme no-flash and CSP-unchanged are covered by the passing e2e (theme.spec), not re-tested manually.
