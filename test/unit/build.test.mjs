// Page registry, text outputs, CSS concat, layout and the dev server's directory redirect
// (architecture 4.1–4.3, 5). Uses synthetic page modules next to the real ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildSite, loadPages, concatCss, outFile } from '../../scripts/build.mjs';
import { content } from '../../src/content.mjs';
import { layout } from '../../src/render/layout.mjs';
import { pageLd } from '../../src/render/seo.mjs';
import { indexMd } from '../../src/render/text.mjs';

const SITE = 'https://example.test';
const page = (name, mod) => ({ name, mod: { order: 50, ...mod } });
const html = (ctx, p, extra = {}) => layout(ctx, { path: p, title: `T ${p}`, description: `D ${p}`, body: `<h1>${p}</h1>`, ...extra });

/** Two synthetic areas plus the real home module, as the build would load them. */
async function fixture() {
  // Only the home module is real; the synthetic work module below stands in for src/pages/work.mjs.
  const real = (await loadPages()).filter((p) => p.name === 'home.mjs');
  const work = page('work.mjs', {
    order: 10,
    nav: () => ({ href: '/work/', label: 'Case studies' }),
    render: (ctx) => [
      { path: '/work/', body: html(ctx, '/work/'), sitemap: true, llms: { title: 'Case studies', description: 'All six.' }, md: '# Case studies\n\nWork index.' },
      { path: '/work/a/', body: html(ctx, '/work/a/'), sitemap: true, llms: { title: 'A', description: 'Case A.' }, md: '# A\n\nCase A text.' },
    ],
  });
  const cv = page('cv.mjs', {
    order: 30,
    prepare: (ctx) => { ctx.cv = { href: '/cv/x.pdf', bytes: new Uint8Array([37, 80, 68, 70]), kb: 1 }; },
    nav: (ctx) => ({ href: ctx.cv.href, label: 'Download CV', detail: `(PDF, ${ctx.cv.kb} KB)`, download: true, type: 'application/pdf' }),
    render: (ctx) => [{ path: ctx.cv.href, body: ctx.cv.bytes, llms: { title: 'CV (PDF)', description: 'Generated CV.' } }],
  });
  return [...real, cv, work].sort((a, b) => a.mod.order - b.mod.order);
}

test('the real registry: home and work outputs; 404 is not indexable', async () => {
  const { outputs, files } = await buildSite(await loadPages(), { siteUrl: SITE });
  const real = outputs.map((o) => [o.path, !!o.sitemap]);
  for (const e of [['/', true], ['/404.html', false], ['/work/', true], ['/work/agent-fleet/', true]]) assert.deepEqual(real.find((r) => r[0] === e[0]), e);
  for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', 'index.md', '_headers']) assert.ok(files.has(f), f);
  const home = files.get('index.html');
  assert.equal((home.match(/<header[ >]/g) || []).length, 1, 'one header per page');
  // S03: the home section nav is the sticky "On this page" row before <main>, About (#about = the hero) first;
  // the identity side column and the split layout are gone.
  assert.match(home, /<nav class="section-nav" aria-label="On this page"><div class="wrap"><ul><li><a href="#about">About<\/a><\/li><li><a href="#ai-work">AI work<\/a>/);
  assert.match(home, /<section class="hero" id="about"/);
  assert.ok(home.indexOf('aria-label="On this page"') < home.indexOf('<main'));
  for (const old of ['layout-split', 'class="layout', 'identity', 'aria-label="Sections"']) assert.ok(!home.includes(old), old);
  assert.ok(!files.get('404.html').includes('On this page'), 'section nav is home only');
  assert.match(home, /<a class="site-name" href="\/" aria-current="page">Vlad Andrita<\/a>/);
  assert.match(files.get('404.html'), /<a class="site-name" href="\/">Vlad Andrita<\/a>/);
  assert.match(files.get('404.html'), /noindex, follow/);
});

test('output paths map to files and must be unique across modules', async () => {
  assert.equal(outFile('/'), 'index.html');
  assert.equal(outFile('/work/agent-fleet/'), 'work/agent-fleet/index.html');
  assert.equal(outFile('/404.html'), '404.html');
  assert.equal(outFile('/cv/vlad-andrita-cv.pdf'), 'cv/vlad-andrita-cv.pdf');
  for (const bad of ['work/', '/../x', '/a\\b']) assert.throws(() => outFile(bad), /invalid output path/);

  const pages = await fixture();
  const { outputs } = await buildSite(pages, { siteUrl: SITE });
  const paths = outputs.map((o) => o.path);
  assert.equal(new Set(paths).size, paths.length);

  const dup = page('dup.mjs', { order: 99, render: (ctx) => [{ path: '/work/a/', body: html(ctx, '/work/a/') }] });
  await assert.rejects(buildSite([...pages, dup], { siteUrl: SITE }), /duplicate output path \/work\/a\/ \(work\.mjs and dup\.mjs\)/);
  const reserved = page('bad.mjs', { order: 99, render: () => [{ path: '/llms.txt', body: 'x' }] });
  await assert.rejects(buildSite([...pages, reserved], { siteUrl: SITE }), /produced by the build/);
});

test('the CSP guard runs on every module\'s HTML output', async () => {
  const inline = page('x.mjs', { render: (ctx) => [{ path: '/x/', body: html(ctx, '/x/', { body: '<script>alert(1)</script>' }) }] });
  await assert.rejects(buildSite([inline], { siteUrl: SITE }), /inline <script>/);
  const styled = page('y.mjs', { render: (ctx) => [{ path: '/y/', body: html(ctx, '/y/', { body: '<p style="color:red">x</p>' }) }] });
  await assert.rejects(buildSite([styled], { siteUrl: SITE }), /style=""/);
});

test('sitemap equals the indexable outputs; 404 and the PDF are not in it', async () => {
  const { outputs, files } = await buildSite(await fixture(), { siteUrl: SITE });
  const locs = [...files.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, outputs.filter((o) => o.sitemap).map((o) => SITE + o.path));
  assert.deepEqual(locs, [`${SITE}/`, `${SITE}/work/`, `${SITE}/work/a/`]);
  assert.ok(!files.get('sitemap.xml').includes('404'));
  assert.ok(!files.get('sitemap.xml').includes('.pdf'));
  assert.equal((files.get('sitemap.xml').match(/<lastmod>2026-12-06<\/lastmod>/g) || []).length, 3);
});

test('llms.txt has one "## Pages" line per output with llms, before "## Optional"', async () => {
  const { files } = await buildSite(await fixture(), { siteUrl: SITE });
  const llms = files.get('llms.txt');
  const section = llms.split('## Pages\n\n')[1].split('\n\n')[0].split('\n');
  assert.deepEqual(section, [
    `- [Profile](${SITE}/): ${content.seo.description}`,
    `- [Case studies](${SITE}/work/): All six.`,
    `- [A](${SITE}/work/a/): Case A.`,
    `- [CV (PDF)](${SITE}/cv/x.pdf): Generated CV.`,
  ]);
  assert.ok(llms.indexOf('## Pages') < llms.indexOf('## Optional'));
  assert.ok(llms.indexOf('## Languages') < llms.indexOf('## Pages'));
});

test('index.md is the v1 home markdown, then each output\'s md section in output order', async () => {
  const { files } = await buildSite(await fixture(), { siteUrl: SITE });
  const md = files.get('index.md');
  assert.ok(md.startsWith('# Vlad Andrita\n'));
  const heads = [...md.matchAll(/^# .+$/gm)].map((m) => m[0]);
  assert.deepEqual(heads, ['# Vlad Andrita', '# Case studies', '# A']);
  assert.ok(md.indexOf('## Languages') < md.indexOf('# Case studies'));
  assert.ok(md.includes('# A\n\nCase A text.\n'));
  // Without page sections, index.md is exactly the v1 file.
  assert.equal(indexMd(content, []), indexMd(content));
  const home = (await loadPages()).filter((p) => p.name === 'home.mjs');
  const { files: only } = await buildSite(home, { siteUrl: SITE });
  assert.equal(only.get('index.md'), indexMd(content));
  assert.ok(!only.get('index.md').match(/^# (?!Vlad Andrita$)/m));
});

test('layout: one site header, nav from the modules in order, aria-current="page" on the current link', async () => {
  const { files } = await buildSite(await fixture(), { siteUrl: SITE });
  const work = files.get('work/index.html');
  const header = work.match(/<header class="site-header" id="top">\n<div class="wrap bar">[\s\S]*?<\/header>/)[0];
  assert.equal((work.match(/<header[ >]/g) || []).length, 1);
  assert.match(header, /<a class="site-name" href="\/">Vlad Andrita<\/a>/);
  // S03: the nav list holds the page links only; a download item (the CV) is the bar button after the nav,
  // its size as sr-only detail (textContent stays "Download CV (PDF, 1 KB)").
  const links = [...header.matchAll(/<li><a ([^>]*)>([^<]*)<\/a><\/li>/g)].map((m) => [m[2], m[1]]);
  assert.deepEqual(links, [['Case studies', 'href="/work/" aria-current="page"']]);
  assert.match(header, /<nav class="site-nav" aria-label="Site"><ul>.*<\/ul><\/nav>\n<a class="btn btn-outline btn-cv" href="\/cv\/x.pdf" download type="application\/pdf"><svg class="dl-icon"[^>]*>.*?<\/svg>Download CV<span class="sr-only"> \(PDF, 1 KB\)<\/span><\/a>/);
  assert.ok(header.indexOf('btn-cv') < header.indexOf('data-theme-toggle'), 'CV before the toggle');
  // On a case study, nothing in the header is current (exact match only); on / only the home link.
  assert.ok(!files.get('work/a/index.html').match(/<header[\s\S]*?<\/header>/)[0].includes('aria-current'));
  const home = files.get('index.html').match(/<header[\s\S]*?<\/header>/)[0];
  assert.deepEqual([...home.matchAll(/aria-current="page"/g)].length, 1);
  assert.match(home, /href="\/" aria-current="page"/);
  // Skeleton order: skip link, header, main#content, footer.
  const order = ['class="skip-link"', '<header class="site-header" id="top">', '<main id="content" tabindex="-1" class="wrap">', '<footer class="site-footer"><div class="wrap">', '<a href="#top">Back to top</a>'].map((s) => work.indexOf(s));
  assert.ok(order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1])), String(order));
});

test('layout head: canonical from path, og:type, JSON-LD only when given, scripts, mainClass', () => {
  const ctx = { content, siteUrl: SITE, nav: [], cv: null };
  const ld = pageLd(ctx, { type: 'Article', path: '/work/a/', name: 'A', description: 'Case A.' });
  const doc = layout(ctx, { path: '/work/a/', title: 'A', description: 'Case A.', body: '<h1>A</h1>', jsonLd: ld, ogType: 'article', scripts: ['/assets/x.js'], mainClass: 'page-work' });
  assert.match(doc, /<link rel="canonical" href="https:\/\/example.test\/work\/a\/">/);
  assert.match(doc, /<meta property="og:url" content="https:\/\/example.test\/work\/a\/">/);
  assert.match(doc, /<meta property="og:type" content="article">/);
  assert.ok(!doc.includes('profile:first_name'));
  assert.match(doc, /<script type="module" src="\/assets\/x.js"><\/script>\n<\/head>/);
  assert.match(doc, /<main id="content" tabindex="-1" class="wrap page-work">/);
  assert.ok(!doc.includes('section-nav'), 'no section nav without sections');
  const withSections = layout(ctx, { path: '/x/', title: 'X', description: 'X', body: '<h1 id="a">X</h1>', sections: [{ id: 'a', label: 'A & B' }] });
  assert.match(withSections, /<\/header>\n<nav class="section-nav" aria-label="On this page"><div class="wrap"><ul><li><a href="#a">A &amp; B<\/a><\/li><\/ul><\/div><\/nav>\n<main /);
  const parsed = JSON.parse(doc.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(parsed['@type'], 'Article');
  assert.equal(parsed.author['@id'], `${SITE}/#person`);
  assert.equal(parsed.isPartOf.url, `${SITE}/`);
  assert.equal(parsed.dateModified, content.updated);
  const none = layout(ctx, { path: '/x/', title: 'X', description: 'X', body: '<h1>X</h1>' });
  assert.ok(!none.includes('application/ld+json'));
  assert.match(none, /<meta property="og:type" content="website">/);
  assert.equal(pageLd(ctx, { type: 'WebPage', path: '/ai-agents/', name: 'N', description: 'D' }).about['@id'], `${SITE}/#person`);
});

test('dist/assets/main.css is main.css, then the other styles in alphabetical order', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'css-'));
  try {
    await writeFile(path.join(dir, 'main.css'), ':root{--a:1}\n');
    await writeFile(path.join(dir, 'work.css'), '.page-work{}\n');
    await writeFile(path.join(dir, 'agents.css'), '.page-agents{}\n');
    await writeFile(path.join(dir, 'notes.txt'), 'not css');
    assert.equal(await concatCss(dir), ':root{--a:1}\n\n/* --- agents.css --- */\n.page-agents{}\n\n/* --- work.css --- */\n.page-work{}\n');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('main.css keeps the v1 tokens and adds the v2 tokens in light and dark', async () => {
  // S03 theme mechanism (architecture 4.5): each token is written once as var(--d-<name>, <light>),
  // and its dark value once as --d-<name>: var(--dark) <dark>; --note-bg is --surface-2 in both.
  const css = await concatCss();
  const light = css.slice(0, css.indexOf('/* Dark token values'));
  const dark = css.slice(css.indexOf('/* Dark token values'), css.indexOf('@media (prefers-color-scheme: dark)'));
  for (const t of ['--bg', '--surface', '--surface-2', '--text', '--text-muted', '--accent', '--border', '--rule', '--dur', '--ease', '--tap']) assert.match(light, new RegExp(`${t}:`), t);
  for (const t of ['--gate', '--gate-soft']) {
    assert.match(light, new RegExp(`${t}: var\\(--d-${t.slice(2)}, `), `${t} light`);
    assert.match(dark, new RegExp(`--d-${t.slice(2)}: var\\(--dark\\) `), `${t} dark`);
  }
  assert.match(light, /--note-bg: var\(--surface-2\);/);
  assert.match(light, /--fs-stat: clamp\(1\.75rem, 1\.4rem \+ 1\.4vw, 2\.5rem\);/);
  assert.doesNotMatch(light, /--fs-fact|--fs-number/);
  assert.match(light, /--gate: var\(--d-gate, #8A4B00\);/);
  assert.match(dark, /--d-gate: var\(--dark\) #F0B45C;/);
});

test('serve.mjs answers /x with 301 to /x/ when x/index.html exists, else 404', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'serve-'));
  await mkdir(path.join(root, 'work'));
  await mkdir(path.join(root, 'empty'));
  await writeFile(path.join(root, 'work', 'index.html'), '<h1>work</h1>');
  await writeFile(path.join(root, '404.html'), 'nf');
  const port = 4300 + Math.floor(Math.random() * 500);
  const srv = spawn(process.execPath, ['scripts/serve.mjs', '--root', root, '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    await new Promise((resolve, reject) => {
      srv.stdout.once('data', resolve);
      srv.once('exit', (code) => reject(new Error(`serve.mjs exited ${code}`)));
    });
    const get = (p) => fetch(`http://127.0.0.1:${port}${p}`, { redirect: 'manual' });
    let r = await get('/work');
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), '/work/');
    assert.ok(r.headers.get('content-security-policy'));
    r = await get('/work?a=1');
    assert.equal(r.headers.get('location'), '/work/?a=1');
    r = await get('/work/');
    assert.equal(r.status, 200);
    assert.equal(await r.text(), '<h1>work</h1>');
    assert.equal((await get('/empty')).status, 404);
    assert.equal((await get('/nothing')).status, 404);
  } finally {
    srv.kill();
    await rm(root, { recursive: true, force: true });
  }
});
