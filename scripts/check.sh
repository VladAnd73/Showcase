#!/usr/bin/env bash
# Health check: deps, lint, unit tests, production build, privacy scan (source + history + build),
# dependency audit. Exit 0 = healthy. Non-interactive and idempotent.
source "$(dirname "$0")/lib.sh"

step "install (npm ci, exact lockfile)"
ensure_deps

step "lint"
npm run --silent lint

step "unit tests"
npm test --silent

step "production build"
npm run --silent build

step "privacy scan: self-test (each rule proven able to fail)"
node scripts/privacy-scan.mjs --self-test

step "privacy scan: tracked files + git history + dist/"
node scripts/privacy-scan.mjs

step "PDF privacy check: self-test (generated bad PDFs fail, the clean CV passes)"
node scripts/pdf-scan.mjs --self-test

step "PDF privacy check: dist/cv/vlad-andrita-cv.pdf"
node scripts/pdf-scan.mjs dist/cv/vlad-andrita-cv.pdf

step "npm audit (high/critical)"
set +e
audit_json="$(npm audit --audit-level=high --json 2>/dev/null)"
set -e
node -e '
  let j; try { j = JSON.parse(process.argv[1]); } catch { console.warn("npm audit: no registry response; skipped (offline?)"); process.exit(0); }
  if (j.error) { console.warn("npm audit: " + (j.error.summary || "error") + "; skipped (offline?)"); process.exit(0); }
  const v = (j.metadata && j.metadata.vulnerabilities) || {};
  const bad = (v.high || 0) + (v.critical || 0);
  console.log(`npm audit: ${bad} high/critical, ${v.total || 0} total`);
  process.exit(bad ? 1 : 0);
' "$audit_json"

printf '\ncheck.sh: all checks passed\n'
