// Tiny static file server with the security headers (no dependencies).
// Usage: node scripts/serve.mjs [--root dist] [--port 8080]   (env ROOT / PORT also work)
// Used by Playwright (webServer) and by scripts/deploy-local.sh.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { SECURITY_HEADERS, CONTENT_TYPES } from './headers.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const root = path.resolve(arg('root', process.env.ROOT || 'dist'));
const port = Number(arg('port', process.env.PORT || 8080));
const host = arg('host', process.env.HOST || '127.0.0.1');

async function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const full = path.normalize(path.join(root, p));
  if (!full.startsWith(root + path.sep) && full !== root) return null; // path traversal
  if (path.basename(full).startsWith('_')) return null; // _headers is host config, not content
  try {
    const s = await stat(full);
    return s.isFile() ? full : null;
  } catch {
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method not allowed\n');
  }
  let file = null;
  try {
    file = await resolveFile(req.url || '/');
  } catch {
    file = null; // malformed URI
  }
  const status = file ? 200 : 404;
  const target = file || path.join(root, '404.html');
  let body;
  try {
    body = await readFile(target);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found\n');
  }
  const type = CONTENT_TYPES[path.extname(target)] || 'application/octet-stream';
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-cache' });
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(port, host, () => console.log(`serving ${root} at http://${host === '127.0.0.1' ? 'localhost' : host}:${port}`));
