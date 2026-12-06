# Shared helpers for the convention scripts. Sourced, not executed.
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
step() { printf '\n== %s\n' "$*"; }

# Install exact, locked dependencies only when the lockfile changed since the last install.
ensure_deps() {
  local stamp="node_modules/.lock-stamp"
  local want; want="$(sha256sum package-lock.json | cut -d' ' -f1)"
  if [[ ! -f "$stamp" || "$(cat "$stamp")" != "$want" ]]; then
    npm ci --no-audit --no-fund
    echo "$want" > "$stamp"
  fi
}
