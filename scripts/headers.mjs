// Single source of truth for security headers. Used by scripts/serve.mjs (local + e2e)
// and written to dist/_headers (Netlify / Cloudflare Pages format) by the build.
export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; " +
  "connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

// Production over HTTPS only (never on localhost HTTP).
export const PRODUCTION_ONLY_HEADERS = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
};
export const PRODUCTION_CSP = `${CSP}; upgrade-insecure-requests`;

export const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.pdf': 'application/pdf',
};

/** dist/_headers for static hosts that read it (Netlify, Cloudflare Pages). */
export function headersFile() {
  const lines = ['/*'];
  const all = { ...SECURITY_HEADERS, 'Content-Security-Policy': PRODUCTION_CSP, ...PRODUCTION_ONLY_HEADERS };
  for (const [k, v] of Object.entries(all)) lines.push(`  ${k}: ${v}`);
  return `${lines.join('\n')}\n`;
}
