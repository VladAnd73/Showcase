# Acceptance sign-off

Verdict: **accept**. Run 1, branch `acceptance`, reviewed at commit 67c4929.

Evidence gathered in this step:
- `bash scripts/check.sh`: all checks passed. That covers the privacy scan self-test (9 rules), the scan over tracked files, git history and `dist/`, and `npm audit` with 0 high or critical.
- `bash scripts/e2e.sh`: 106 passed, 10 skipped by design.
- `curl -I http://localhost:8080/` returns 200 with the CSP, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP and CORP headers. `~/deployments/showcase/` holds `server`, `site`, `server.pid` and `server.log`.
- The served HTML was read as text (the JSON-LD and the visible text). The CV was compared with it for the numbers and claims in the Homekey.ai role. They match.
- Screenshots `docs/qa/screenshots/first-390.png` and `first-1440.png` were viewed.

## Unit acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| U-1 Research, 8+ sites with links | Met | `docs/product/research.md` exists and QA traced it in `docs/qa/report.md`. |
| U-2 Three personas in `user-panel.md`, reflected in the spec | Met | `user-panel.md` holds the 3 personas and a synthesis. The spec cites it. |
| U-3 CV content accurate, nothing invented | Met | The Homekey.ai bullets and numbers match the CV. The undated Cloud Innovations stint is stated. QA diffed the full content. |
| U-4 No forbidden private data, pattern-based scan | Met | The check.sh privacy scan passed over files, history and build. Its self-test proves each rule can fail. The JSON-LD has no telephone, birthDate or street address, only locality and country. |
| U-5 Responsive at 360, 390, 768 and 1440 | Met | The e2e tests assert no horizontal scroll at all four widths. The 390 and 1440 screenshots show a clean layout. |
| U-6 SEO and AI readiness, works without JS | Met | Title, ProfilePage and Person JSON-LD, and the pre-rendered content were seen in the served HTML. e2e covers robots, sitemap, llms.txt, OG and JS-off. |
| U-7 Accessibility | Met | e2e axe has no serious or critical violations in light and dark. Skip link, focus and reduced-motion are covered by e2e. |
| U-8 Security audit | Met | `npm audit` is clean. The strict CSP and headers were seen on the live response. `docs/qa/security.md` exists. One low finding (S-1) is open, see Follow-ups. |
| U-9 check.sh and e2e.sh pass | Met | Both re-run here and pass. |
| U-10 Deployed at localhost:8080 | Met | The site is up and detached under `~/deployments/showcase/`. |

## Product criteria AC-1 to AC-30

AC-1 to AC-4, AC-6, AC-7, AC-12 to AC-16, AC-19 to AC-30 are met. They are covered by the passing e2e and check suites, and QA traced each one in `docs/qa/report.md`.

AC-5 (the first viewport shows name, title, location, work permit and Email) is met. The 390 and 1440 screenshots show all of these plus LinkedIn, GitHub and the four headline numbers at 1440. I saw no visual issues.

AC-8 to AC-11 (the career strip, the skills grouping, the JS-only filter and compact toggle, and the JS-off view) are met per the passing e2e tests. I did not exercise them by hand beyond the served HTML.

AC-17 and AC-18 (no horizontal scroll, 44 px tap targets) are met per e2e.

## Persona walkthrough

- **HR recruiter** (first 10 seconds): the first screen shows the name, the exact title, Timisoara, the EU work permit, "QA since 2012" and the Email, LinkedIn and GitHub buttons. A 4-card summary of results follows. Met.
- **Hiring manager** (depth): the AI work cards, the 10 roles with bullets, the skills with "used at" links, and the tool filter and compact toggle support judging depth. Numbers carry their qualifiers, for example "~20 min median" and "every test proven able to fail". Met.
- **CEO or CTO** (can he lead AI-agent QA?): the headline is the Homekey.ai agent fleet, the multi-role QA loop and the eval suite, followed by the 65 questions in 9 weeks and 8 parallel workers. Contact is one click away. Met.

## Follow-ups (non-blocking)

- D-1 / S-1 (minor): `interest-cohort=()` in the Permissions-Policy header makes Chromium log a console error on every page load. Remove it from `scripts/headers.mjs`, spec section 9 and `docs/architecture.md`. Then delete the `interest-cohort` exclusion at `test/e2e/qa.spec.mjs:126`. It has no security or user impact, so it does not block sign-off.
