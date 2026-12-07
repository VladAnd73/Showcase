#!/usr/bin/env bash
# Build, copy the build OUTSIDE the worktree to $HOME/deployments/showcase/, (re)start a
# detached static server with the security headers on http://localhost:8080 (bound to ${HOST:-0.0.0.0}, so the Docker host can reach it; HOST=127.0.0.1 for loopback only), verify with curl.
# Idempotent: stops the previous server first. Survives the calling shell (setsid nohup).
source "$(dirname "$0")/lib.sh"

PORT="${PORT:-8080}"
DEPLOY_DIR="$HOME/deployments/showcase"
PID_FILE="$DEPLOY_DIR/server.pid"
LOG_FILE="$DEPLOY_DIR/server.log"

step "install + build"
ensure_deps
npm run --silent build

step "copy to $DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR"
rm -rf "$DEPLOY_DIR/site.new"
cp -R dist "$DEPLOY_DIR/site.new"
# The server is copied too, so the deployment does not depend on this worktree.
mkdir -p "$DEPLOY_DIR/site.new/.server"
cp scripts/serve.mjs scripts/headers.mjs "$DEPLOY_DIR/site.new/.server/"

step "stop previous server"
if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  kill "$(cat "$PID_FILE")" || true
fi
# Anything else still holding the port that we started earlier (serve.mjs).
pkill -f "serve.mjs --root $DEPLOY_DIR/site" 2>/dev/null || true
for _ in $(seq 1 50); do
  (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null || break
  sleep 0.1
done

rm -rf "$DEPLOY_DIR/site"
mv "$DEPLOY_DIR/site.new" "$DEPLOY_DIR/site"
# Keep the server out of the served tree: move it next to the site.
rm -rf "$DEPLOY_DIR/server"
mv "$DEPLOY_DIR/site/.server" "$DEPLOY_DIR/server"

step "start server on :$PORT"
cd "$DEPLOY_DIR"
setsid nohup node "$DEPLOY_DIR/server/serve.mjs" --root "$DEPLOY_DIR/site" --port "$PORT" --host "${HOST:-0.0.0.0}" >"$LOG_FILE" 2>&1 < /dev/null &
echo $! > "$PID_FILE"

step "verify"
for _ in $(seq 1 50); do
  if curl -fsS -o /dev/null "http://localhost:$PORT/" 2>/dev/null; then break; fi
  sleep 0.2
done
# Every <loc> in the sitemap, rewritten to the local origin: 200 + the CSP header.
EXPECTED_CSP="$(node --input-type=module -e "import { CSP } from '$ROOT_DIR/scripts/headers.mjs'; process.stdout.write(CSP)")"
mapfile -t LOCS < <(sed -n 's:.*<loc>\(.*\)</loc>.*:\1:p' "$DEPLOY_DIR/site/sitemap.xml")
[[ ${#LOCS[@]} -gt 0 ]] || { echo "deploy: no <loc> in sitemap.xml" >&2; exit 1; }
for loc in "${LOCS[@]}"; do
  url="http://localhost:$PORT/${loc#*://*/}"
  headers="$(curl -sS -o /dev/null -D - "$url" | tr -d '\r')" || { echo "deploy: $url not reachable; see $LOG_FILE" >&2; exit 1; }
  status="$(head -n1 <<<"$headers" | cut -d' ' -f2)"
  csp="$(grep -i '^content-security-policy:' <<<"$headers" | cut -d' ' -f2-)"
  [[ "$status" == 200 ]] || { echo "deploy: $url answered $status, expected 200" >&2; exit 1; }
  [[ "$csp" == "$EXPECTED_CSP" ]] || { echo "deploy: $url has no or a different Content-Security-Policy header; see $LOG_FILE" >&2; exit 1; }
  echo "ok 200 + CSP  $url"
done

# The CV PDF is not in the sitemap (spec 7): 200, application/pdf and the same CSP.
pdf_url="http://localhost:$PORT/cv/vlad-andrita-cv.pdf"
headers="$(curl -sS -o /dev/null -D - "$pdf_url" | tr -d '\r')" || { echo "deploy: $pdf_url not reachable; see $LOG_FILE" >&2; exit 1; }
status="$(head -n1 <<<"$headers" | cut -d' ' -f2)"
ctype="$(grep -i '^content-type:' <<<"$headers" | cut -d' ' -f2-)"
csp="$(grep -i '^content-security-policy:' <<<"$headers" | cut -d' ' -f2-)"
[[ "$status" == 200 ]] || { echo "deploy: $pdf_url answered $status, expected 200" >&2; exit 1; }
[[ "$ctype" == application/pdf ]] || { echo "deploy: $pdf_url has Content-Type '$ctype', expected application/pdf" >&2; exit 1; }
[[ "$csp" == "$EXPECTED_CSP" ]] || { echo "deploy: $pdf_url has no or a different Content-Security-Policy header" >&2; exit 1; }
echo "ok 200 + application/pdf + CSP  $pdf_url"

echo "Deployed: http://localhost:$PORT/  (files: $DEPLOY_DIR/site, log: $LOG_FILE)"
