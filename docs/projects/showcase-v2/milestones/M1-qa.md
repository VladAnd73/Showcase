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

---

# M1 QA, run 2

Branch base: run 1's commit only (`git diff 644339f HEAD` touches docs and screenshots only), so product and test code are unchanged since run 1.

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests as run 1 (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements`.
- Cause re-confirmed in the code: theme.spec.mjs:222 injects a sample `a.card-link` (href="#"), while src/render/page.mjs:95 now renders five real `.card-link` links on the home page, so lines 255, 257, 314, 326, 339 and 340 are ambiguous.
- Defect 1 (BLOCKING) is therefore still open and unfixed; defect 2 (minor, fact tile wraps at 390) is unchanged. No new defects found. Details and fix suggestion: see run 1 above.

---

# M1 QA, run 3

Branch base: run 2's commit only (`git diff 644339f HEAD` touches docs and screenshots only), so product and test code are unchanged since run 1.

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) is still open: fix the tests to target the injected sample (`a.card-link[href="#"]`) or stop injecting it. Defect 2 (minor) unchanged. No new defects.
- No further browser testing: the milestone cannot pass while CI-bound e2e is red, and nothing product-side changed since run 1.

---

# M1 QA, run 4

Branch base: run 3's commit only (`git diff 644339f HEAD` touches docs and screenshots only), so product and test code are unchanged since run 1.

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. QA has repeated this four times with no product change: converge must add a slice to fix theme.spec.mjs (target `a.card-link[href="#"]`).

---

# M1 QA, run 5

Branch base: run 4's commit only (`git diff 644339f HEAD` touches docs and screenshots only), so product and test code are unchanged since run 1.

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Fix: target `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 6

Branch base: run 5's commit only; product and test code are unchanged since run 1.

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 7

Branch base: run 6's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs. Further QA runs on this base add no information.

---

# M1 QA, run 8

Branch base: run 7's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. The loop is not converging: QA runs 2-8 add no information, and only a test fix (target `a.card-link[href="#"]` in theme.spec.mjs) or a product-side slice will change the result.

---

# M1 QA, run 9

Branch base: run 8's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must change theme.spec.mjs (target `a.card-link[href="#"]`) or the product; more QA runs on this base add nothing.

---

# M1 QA, run 10

Branch base: run 9's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 11

Branch base: run 10's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 12

Branch base: run 11's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 13

Branch base: run 12's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 14

Branch base: run 13's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 15

Branch base: run 14's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 16

Branch base: run 15's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 17

Branch base: run 16's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 18

Branch base: run 17's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. The qa→converge loop is not making progress: converge must add and ship a slice that targets `a.card-link[href="#"]` in theme.spec.mjs, or escalate.

---

# M1 QA, run 19

Branch base: run 18's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Nineteen runs with no change to code: the loop is stalled, and converge must ship the `a.card-link[href="#"]` test fix or escalate to the operator.

---

# M1 QA, run 20

Branch base: run 19's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Twenty runs with no code change: converge must ship the `a.card-link[href="#"]` test fix (scope the locator, e.g. `a.card-link[href^="/work/"]`.first()) or escalate to the operator.

---

# M1 QA, run 21

Branch base: run 20's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must ship the test fix (target the injected `a.card-link[href="#"]`) or escalate to the operator.

---

# M1 QA, run 22

Branch base: run 21's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 23

Branch base: run 22's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs, or escalate.

---

# M1 QA, run 24

Branch base: run 23's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href^="/work/"]` (first) in theme.spec.mjs, or escalate.

---

# M1 QA, run 25

Branch base: run 24's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets the injected sample (`a.card-link[href="#"]`) in theme.spec.mjs, or escalate. Runs 2-25 are identical: QA cannot unblock this.

---

# M1 QA, run 26

Branch base: run 25's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that scopes the `.card-link` locator (e.g. `.first()` or `a.card-link[href^="/work/"]`) in theme.spec.mjs, or escalate. Runs 2-26 are identical: QA cannot unblock this.

---

# M1 QA, run 27

Branch base: run 26's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that scopes the `.card-link` locator (e.g. `a.card-link[href="#"]`) in theme.spec.mjs, or escalate. Runs 2-27 are identical: QA cannot unblock this.

---

# M1 QA, run 28

Branch base: run 27's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` in theme.spec.mjs.

---

# M1 QA, run 29

Branch base: run 28's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Converge must add a slice that targets `a.card-link[href="#"]` (the injected sample) in theme.spec.mjs, or escalate. Runs 2-29 are identical: QA cannot unblock this.

---

# M1 QA, run 30

Branch base: run 29's commit only; product and test code are unchanged since run 1 (`git diff 644339f HEAD` outside docs is empty).

- `bash scripts/check.sh`: pass (49 tests, privacy scan, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: **FAIL**, 447 passed, 2 failed, 211 skipped. Same two tests (theme.spec.mjs:239 and :309, desktop-1440): `locator('.card-link') resolved to 6 elements` (lines 255 and 339).
- Defect 1 (BLOCKING) still open; defect 2 (minor) unchanged. No new defects. Cause: the home page now has 5 real `a.card-link[href^="/work/"]` links plus the injected `a.card-link[href="#"]` sample, so the unscoped locator violates strict mode. Converge must scope the locator in theme.spec.mjs to `a.card-link[href="#"]`, or escalate. Runs 2-30 are identical: QA cannot unblock this.
