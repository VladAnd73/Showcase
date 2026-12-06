#!/usr/bin/env bash
# Browser tests (Playwright, Chromium) against the production build, desktop + tablet + phone
# viewports, with SEO, accessibility, privacy and security assertions. Exit 0 = all pass.
source "$(dirname "$0")/lib.sh"

# Chromium's system libraries are unpacked without root on this machine.
if [[ -f "$HOME/.local/share/browser-libs/env.sh" ]]; then
  # shellcheck disable=SC1091
  source "$HOME/.local/share/browser-libs/env.sh"
fi

step "install"
ensure_deps
npx playwright install chromium >/dev/null   # no --with-deps: needs root

step "production build"
npm run --silent build

step "playwright"
npx playwright test "$@"
