# M2 QA (run 1): AI agents page and CV download

Verdict: **pass**. No blocking, major or minor defects found.

## Tested
- `bash scripts/check.sh`: exit 0 (lint, 59 unit tests, build, privacy scan + self-test, PDF scan + self-test, npm audit 0 high/critical).
- `bash scripts/e2e.sh`: 524 passed, 240 skipped, 0 failed.
- /ai-agents/ built page read in full: summary, ordered "How a change reaches main" with four stages and the word "Operator" on gates, steps table, checks, human gates and limits, problems, evidence links, source note "snapshot 2026-12-06". Grep for private paths, `.swary`, amounts, unit ids: only the prose "a spending limit ... No amounts are published".
- CV: `dist/cv/vlad-andrita-cv.pdf` 7914 bytes; served 200, `Content-Type: application/pdf`, CSP/nosniff/frame headers present. "Download CV" link appears 3 times on home (header, hero, contact) and in the header of /ai-agents/.
- `node scripts/pdf-scan.mjs dist/cv/vlad-andrita-cv.pdf`: ok (5638 text chars, 4 info values, 3 link URIs). Self-test proves 21 generated bad PDFs fail.
- Browser (Playwright, Chromium) on / and /ai-agents/, light and dark, at 360x740, 390x844, 768x1024, 1440x900: no horizontal scroll, axe-core 0 serious/critical in all 16 combinations.
- Screenshots viewed: `M2/agents-360.png`, `M2/home-1440.png` (also `home-360.png`, `agents-1440.png`): layout fine, no overlap.

## Not tested
- `curl -I` on the deployed site (checked headers on the local production build only).
- Manual opening of the PDF in a viewer (text checked by pdf-scan only).

## Defects
None.
