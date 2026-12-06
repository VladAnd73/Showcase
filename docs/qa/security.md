# Security audit (QA run 1)

Scope: the built site (`dist/`), the local server (`scripts/serve.mjs`, `scripts/headers.mjs`), dependencies, repository contents and the deployed instance at http://localhost:8080. Method: automated tests (`test/e2e/site.spec.mjs`, `test/e2e/qa.spec.mjs`), `npm audit`, curl probes and source review.

## Summary

| Area | Result | Evidence |
|---|---|---|
| Dependencies | Pass | `npm audit --audit-level=high`: 0 vulnerabilities. Two devDependencies, both exact (`@playwright/test` 1.65.2, `@axe-core/playwright` 4.14.1); no `^`/`~` ranges; no runtime dependencies (site ships plain HTML/CSS/JS). |
| CSP | Pass | `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. No `unsafe-inline`/`unsafe-eval`. Zero CSP violations in the browser console during e2e (qa.spec AC-25). |
| Security headers | Pass | On `/`, an asset, `/robots.txt` and a 404: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: DENY`, `frame-ancestors 'none'` (CSP), `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`. |
| HSTS | Pass (documented) | Not sent by the local HTTP server by design; `docs/architecture.md` documents the production value (`max-age=63072000; includeSubDomains; preload`) for nginx and `_headers` hosts. |
| Inline code | Pass | No inline scripts other than the JSON-LD data block, no `on*` handlers, no `style=""` attributes (asserted; test proven able to fail by injecting `style`/`onclick`). |
| External links | Pass | Every `a[href^=http]` has `rel` containing `noopener` and `noreferrer` (e2e). |
| Third parties | Pass | No requests to other origins, no cookies set, no web fonts, no analytics or trackers (qa.spec AC-22/25/26). |
| User input | Pass | No `form`, `input`, `textarea` or `select` elements. The only interactive code is filter chips, a view toggle and a copy-email button (no input parsing, no `innerHTML`; text set via `textContent`). |
| Server hardening | Pass | `POST /` returns 405; `..` and `%2e%2e` traversal return 404; unknown paths return the 404 page with `noindex`. |
| Secrets | Pass | No keys, tokens or credentials in tracked files; text hits for "token" are CSS design tokens and docs only. |
| Privacy | Pass | `scripts/privacy-scan.mjs` (pattern-only; 9 rules with self-tests) scans tracked files, git history and build output: ok. Served files re-scanned by e2e (AC-24). JSON-LD has no telephone/birthDate/address fields other than locality. |
| Deployment | Pass | Site reachable at http://localhost:8080 serving the headers above from `$HOME/deployments/showcase/`. |

## Findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| S-1 | Low | `Permissions-Policy` contains `interest-cohort=()`. Chromium no longer recognises the FLoC feature and logs `Error with Permissions-Policy header: Unrecognized feature: 'interest-cohort'` to the console on every page load. No security impact, but it is a console error on a polished site. Remove the token from `scripts/headers.mjs` (and spec section 9 / architecture docs). The QA console-error test currently ignores this one message so the rest of the console stays checked; remove that exclusion when fixed. | Open (minor, recorded as D-1 in report.md) |
| S-2 | Info | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` are both sent (belt and braces for older browsers). | Accepted |
| S-3 | Info | `Cache-Control: no-cache` on every response, and asset filenames are not content-hashed. Fine for a local deploy; production hosts should add caching or hashed filenames for `/assets/*`. | Accepted |
| S-4 | Info | CSP for production should add `upgrade-insecure-requests` (already generated into `dist/_headers` per architecture.md); HSTS only over HTTPS. | Accepted |

No high or critical findings.
