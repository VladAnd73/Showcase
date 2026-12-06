// Static site generator, registry-driven (architecture 4.1, 6). Zero dependencies, pure Node.
// Every src/pages/*.mjs is a page module: prepare(ctx)? -> nav(ctx)? -> render(ctx) -> Output[].
// The build writes the outputs, then robots.txt, sitemap.xml, llms.txt, index.md and _headers
// from them, dist/assets/main.css (main.css + other src/styles/*.css, alphabetical),
// every src/client/* file to dist/assets/, and everything in public/.
import { mkdir, rm, writeFile, cp, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE_URL, OUT_DIR } from '../src/config.mjs';
import { content } from '../src/content.mjs';
import { robotsTxt, sitemapXml, llmsTxt, indexMd } from '../src/render/text.mjs';
import { headersFile } from './headers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Files the build itself produces; no page module may claim them. */
export const RESERVED = ['robots.txt', 'sitemap.xml', 'llms.txt', 'index.md', '_headers'];

/** URL path -> file path inside dist/: '/' and '/x/' get index.html, '/404.html' stays as is. */
export function outFile(urlPath) {
  if (typeof urlPath !== 'string' || !urlPath.startsWith('/') || urlPath.includes('..') || urlPath.includes('\\')) {
    throw new Error(`invalid output path ${JSON.stringify(urlPath)}`);
  }
  const rel = urlPath.slice(1);
  return rel === '' || rel.endsWith('/') ? `${rel}index.html` : rel;
}

/** Import every page module in dir, sorted by file name, then (stably) by `order`. */
export async function loadPages(dir = path.join(ROOT, 'src/pages')) {
  const names = (await readdir(dir)).filter((f) => f.endsWith('.mjs')).sort();
  const pages = [];
  for (const name of names) {
    const mod = await import(pathToFileURL(path.join(dir, name)).href);
    if (typeof mod.render !== 'function') throw new Error(`src/pages/${name}: no render(ctx) export`);
    pages.push({ name, mod });
  }
  return pages.sort((a, b) => (a.mod.order ?? 100) - (b.mod.order ?? 100));
}

/** CSP guard (v1): no style="" attribute, no inline handlers, no inline script except JSON-LD. */
export function cspGuard(name, body) {
  if (/\sstyle\s*=/i.test(body)) throw new Error(`${name}: style="" attribute breaks the CSP`);
  if (/\son[a-z]+\s*=/i.test(body)) throw new Error(`${name}: inline event handler breaks the CSP`);
  for (const m of body.matchAll(/<script\b([^>]*)>/gi)) {
    if (!/\bsrc=/.test(m[1]) && !/type="application\/ld\+json"/.test(m[1])) {
      throw new Error(`${name}: inline <script> breaks the CSP`);
    }
  }
}

/**
 * Run the page modules: every prepare, then nav (module order), then every render.
 * Returns { ctx, outputs, files } where files maps dist-relative paths to bodies.
 * Throws on a duplicate output path or an output that claims a reserved file.
 */
export async function buildSite(pages, { content: c = content, siteUrl = SITE_URL } = {}) {
  const ctx = { content: c, siteUrl, nav: [], cv: null };
  for (const { mod } of pages) if (mod.prepare) await mod.prepare(ctx);
  ctx.nav = pages.map(({ mod }) => (mod.nav ? mod.nav(ctx) : null)).filter(Boolean);
  Object.freeze(ctx);

  const outputs = [];
  const owner = new Map();
  for (const { name, mod } of pages) {
    for (const o of await mod.render(ctx)) {
      const file = outFile(o.path);
      if (RESERVED.includes(file) || file.startsWith('assets/')) throw new Error(`${name}: output ${o.path} is produced by the build`);
      if (owner.has(file)) throw new Error(`duplicate output path ${o.path} (${owner.get(file)} and ${name})`);
      owner.set(file, name);
      if (file.endsWith('.html')) cspGuard(`${name} ${o.path}`, o.body);
      outputs.push({ ...o, file });
    }
  }

  const files = new Map(outputs.map((o) => [o.file, o.body]));
  files.set('robots.txt', robotsTxt(siteUrl));
  files.set('sitemap.xml', sitemapXml(c, siteUrl, outputs));
  files.set('llms.txt', llmsTxt(c, siteUrl, outputs));
  files.set('index.md', indexMd(c, outputs));
  files.set('_headers', headersFile());
  return { ctx, outputs, files };
}

/** dist/assets/main.css: main.css, then every other *.css in dir in alphabetical order. */
export async function concatCss(dir = path.join(ROOT, 'src/styles')) {
  const others = (await readdir(dir)).filter((f) => f.endsWith('.css') && f !== 'main.css').sort();
  const parts = [await readFile(path.join(dir, 'main.css'), 'utf8')];
  for (const f of others) parts.push(`/* --- ${f} --- */\n${await readFile(path.join(dir, f), 'utf8')}`);
  return parts.join('\n');
}

async function main() {
  const out = path.resolve(ROOT, OUT_DIR);
  const { files } = await buildSite(await loadPages());
  files.set('assets/main.css', await concatCss());

  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, 'assets'), { recursive: true });
  for (const [name, body] of files) {
    await mkdir(path.dirname(path.join(out, name)), { recursive: true });
    await writeFile(path.join(out, name), body);
  }
  const client = path.join(ROOT, 'src/client');
  for (const f of await readdir(client)) await cp(path.join(client, f), path.join(out, 'assets', f));
  await cp(path.join(ROOT, 'public'), out, { recursive: true });
  console.log(`build: wrote ${out} (SITE_URL=${SITE_URL}, ${files.size} files from page modules and text outputs)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
