// Static site generator: content.mjs -> dist/. Zero dependencies, pure Node.
// Output: index.html, 404.html, assets/main.css, assets/*.js, robots.txt, sitemap.xml,
// llms.txt, index.md, _headers, and everything in public/ (favicon.svg, og-image.png).
import { mkdir, rm, writeFile, cp, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL, OUT_DIR } from '../src/config.mjs';
import { content } from '../src/content.mjs';
import { renderIndex, render404 } from '../src/render/page.mjs';
import { robotsTxt, sitemapXml, llmsTxt, indexMd } from '../src/render/text.mjs';
import { headersFile } from './headers.mjs';

const out = path.resolve(OUT_DIR);
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'assets'), { recursive: true });

const files = {
  'index.html': renderIndex(content, SITE_URL),
  '404.html': render404(content, SITE_URL),
  'robots.txt': robotsTxt(SITE_URL),
  'sitemap.xml': sitemapXml(content, SITE_URL),
  'llms.txt': llmsTxt(content, SITE_URL),
  'index.md': indexMd(content),
  '_headers': headersFile(),
  'assets/main.css': await readFile('src/styles/main.css', 'utf8'),
};

// CSP guard: no inline styles or handlers, and no inline scripts except JSON-LD.
for (const [name, body] of Object.entries(files)) {
  if (!name.endsWith('.html')) continue;
  if (/\sstyle\s*=/i.test(body)) throw new Error(`${name}: style="" attribute breaks the CSP`);
  if (/\son[a-z]+\s*=/i.test(body)) throw new Error(`${name}: inline event handler breaks the CSP`);
  for (const m of body.matchAll(/<script\b([^>]*)>/gi)) {
    if (!/\bsrc=/.test(m[1]) && !/type="application\/ld\+json"/.test(m[1])) {
      throw new Error(`${name}: inline <script> breaks the CSP`);
    }
  }
}

for (const [name, body] of Object.entries(files)) await writeFile(path.join(out, name), body);
for (const f of await readdir('src/client')) await cp(path.join('src/client', f), path.join(out, 'assets', f));
await cp('public', out, { recursive: true });

console.log(`build: wrote ${out} (SITE_URL=${SITE_URL})`);
