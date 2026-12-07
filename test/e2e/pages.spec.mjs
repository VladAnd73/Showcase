// Generic checks for EVERY page: each URL in dist/sitemap.xml plus the 404 page (ADR-v2-7).
// A new page is covered as soon as its module puts it in the sitemap.
// AC-2 header, AC-3 head/JSON-LD, AC-5 raw-fetch text, AC-13 CSP, AC-14 axe, AC-16 layout,
// AC-17 home first viewport, AC-21 served-file privacy scan, AC-23 budgets.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { CSP } from '../../scripts/headers.mjs';
import { scanText } from '../../scripts/privacy-scan.mjs';
import { SITE_URL } from '../../src/config.mjs';

// The v1 CSP, written out: headers.mjs must keep sending exactly this (AC-13).
const V1_CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'none'; " +
  "connect-src 'none'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const ALLOWED_EMAIL = 'cv.vlad.a.causing407@passmail.net';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const KB = 1024;

// e2e.sh builds before Playwright runs, so dist/sitemap.xml is the page list.
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const INDEXABLE = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const PAGES = [...INDEXABLE.map((path) => ({ path, indexable: true })), { path: '/404.html', indexable: false }];

test('the sitemap lists at least the home page, every URL under SITE_URL', () => {
  expect(INDEXABLE).toContain('/');
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) expect(m[1].startsWith(`${SITE_URL}/`), m[1]).toBe(true);
});

/** Text of <main> in a document parsed from raw HTML (no scripts run). */
const rawMainText = (page, html) =>
  page.evaluate((h) => new DOMParser().parseFromString(h, 'text/html').querySelector('main').textContent, html);
const norm = (s) => s.replace(/\s+/g, ' ').trim();

for (const { path, indexable } of PAGES) {
  test.describe(`page ${path}`, () => {
    test('AC-2: one site header with the home link and the site nav; aria-current on the current link', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('header')).toHaveCount(1);
      const header = page.locator('header.site-header');
      await expect(header).toHaveCount(1);
      const home = header.locator('a.site-name');
      await expect(home).toHaveText('Vlad Andrita');
      await expect(home).toHaveAttribute('href', '/');
      await expect(header.locator('nav[aria-label="Site"]')).toHaveCount(1);
      const links = await header.locator('a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), current: a.getAttribute('aria-current') })));
      // A section link (/work/) is also current on its child pages.
      const isCurrent = (href) => href === path || (href === '/work/' && path.startsWith('/work/'));
      for (const l of links) expect(l.current, `${l.href} on ${path}`).toBe(isCurrent(l.href) ? 'page' : null);
      if (path === '/') expect(links.filter((l) => l.current === 'page').length).toBe(1);
    });

    test('AC-2: header links work with JavaScript off', async ({ browser, baseURL, request }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
      const p = await ctx.newPage();
      await p.goto(path);
      const hrefs = await p.locator('header.site-header a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
      await p.locator('header.site-header a.site-name').click();
      await expect(p).toHaveURL(`${baseURL}/`);
      await expect(p.locator('h1')).toHaveText('Vlad Andrita');
      await ctx.close();
    });

    test('AC-3: head metadata and JSON-LD', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop-1440', 'markup is the same at every width');
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name=viewport]')).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(70);
      const desc = await page.locator('meta[name=description]').getAttribute('content');
      expect(desc.length).toBeGreaterThan(0);
      expect(desc.length).toBeLessThanOrEqual(160);
      const ld = page.locator('script[type="application/ld+json"]');
      if (!indexable) {
        await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, follow');
        await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
        await expect(ld).toHaveCount(0);
        return;
      }
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'index, follow');
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${SITE_URL}${path}`);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${SITE_URL}${path}`);
      for (const p of ['og:title', 'og:description', 'og:image', 'og:type']) await expect(page.locator(`meta[property="${p}"]`)).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('link[rel=alternate][type="text/markdown"]')).toHaveAttribute('href', '/index.md');
      await expect(ld).toHaveCount(1);
      const text = await ld.textContent();
      const data = JSON.parse(text);
      expect(data['@context']).toBe('https://schema.org');
      const ids = [];
      JSON.stringify(data, (k, v) => { if (k === '@id') ids.push(v); return v; });
      expect(ids, 'references the Person by @id').toContain(`${SITE_URL}/#person`);
      for (const k of ['telephone', 'birthDate', 'streetAddress', 'postalCode', 'faxNumber']) expect(text).not.toContain(`"${k}"`);
      for (const e of text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? []) expect(e).toBe(ALLOWED_EMAIL);
    });

    test('AC-3: titles are unique across pages', async ({ request }, info) => {
      test.skip(info.project.name !== 'desktop-1440' || path !== '/', 'once per run');
      const titles = [];
      for (const p of INDEXABLE) titles.push((await (await request.get(p)).text()).match(/<title>([^<]*)<\/title>/)[1]);
      expect(new Set(titles).size).toBe(titles.length);
    });

    test('AC-5: a raw fetch has the full text; JS-off and JS-on show the same main text', async ({ page, request, browser, baseURL }, info) => {
      test.skip(info.project.name !== 'desktop-1440', 'markup is the same at every width');
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      await page.goto(path);
      const raw = norm(await rawMainText(page, await res.text()));
      const h1 = norm(await page.locator('h1').textContent());
      expect(raw).toContain(h1);
      expect(raw.length).toBeGreaterThan(path === '/404.html' ? 10 : 500);
      expect(norm(await page.locator('main').textContent()), 'JS adds or removes no main text on load').toBe(raw);
      const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
      const off = await ctx.newPage();
      await off.goto(path);
      expect(norm(await off.locator('main').textContent())).toBe(raw);
      await expect(off.locator('h1')).toBeVisible();
      await ctx.close();
    });

    test('AC-13: CSP header byte-identical to v1, no inline script/style/handlers, no CSP errors', async ({ page }) => {
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' || /content security policy/i.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      const res = await page.goto(path);
      expect(res.headers()['content-security-policy']).toBe(V1_CSP);
      expect(CSP).toBe(V1_CSP);
      await page.waitForLoadState('networkidle');
      const dom = await page.evaluate(() => ({
        style: document.querySelectorAll('[style]').length,
        styleTags: document.querySelectorAll('style').length,
        handlers: [...document.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length,
        inline: [...document.querySelectorAll('script:not([src])')].filter((s) => s.type !== 'application/ld+json').length,
        jsUrls: document.querySelectorAll('a[href^="javascript:" i]').length,
      }));
      expect(dom).toEqual({ style: 0, styleTags: 0, handlers: 0, inline: 0, jsUrls: 0 });
      expect(errors).toEqual([]);
    });

    for (const scheme of ['light', 'dark']) {
      test(`AC-14: axe has no serious or critical violations (${scheme}, emulated)`, async ({ browser, baseURL }, info) => {
        test.skip(!['desktop-1440', 'phone-390'].includes(info.project.name), 'AC-14 widths: 390 and 1440');
        const ctx = await browser.newContext({ ...info.project.use, colorScheme: scheme, baseURL });
        const p = await ctx.newPage();
        await p.goto(path);
        const r = await new AxeBuilder({ page: p }).withTags(AXE_TAGS).analyze();
        const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
        expect(bad.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 80)}`)).toEqual([]);
        await ctx.close();
      });
    }

    test('AC-16: no horizontal scroll, 44x44 targets and 16px body text on phones, full-page screenshots in both themes', async ({ browser, baseURL }, info) => {
      const phone = info.project.name.startsWith('phone');
      for (const scheme of ['light', 'dark']) {
        const ctx = await browser.newContext({ ...info.project.use, colorScheme: scheme, baseURL });
        const p = await ctx.newPage();
        await p.goto(path);
        expect(await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `scroll (${scheme})`).toBeLessThanOrEqual(0);
        if (scheme === 'light' && phone) {
          const small = await p.evaluate(() => [...document.querySelectorAll('header a, nav a, button, .btn, .chip, [role="button"]')]
            .filter((e) => e.offsetParent !== null)
            .filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; })
            .map((e) => `${e.tagName} "${e.textContent.trim()}"`));
          expect(small, 'targets under 44x44').toEqual([]);
          // Body text: the page's base size and every prose paragraph/list item in <main>.
          // Secondary text (meta lines, tags, captions, notes) is small by design (v1 design §2.2).
          const SECONDARY = '.muted, .facts, .tags, .role-meta, .role-note, .role-status, .stats, .stats-caption, .strip, .toolbar, .copy-status';
          const tiny = await p.evaluate((secondary) => {
            const out = [];
            if (parseFloat(getComputedStyle(document.body).fontSize) < 16) out.push('body');
            for (const e of document.querySelectorAll('main p, main li')) {
              if (e.closest(secondary) || e.offsetParent === null || e.textContent.trim().length < 40) continue;
              if (parseFloat(getComputedStyle(e).fontSize) < 16) out.push(e.textContent.trim().slice(0, 40));
            }
            return out;
          }, SECONDARY);
          expect(tiny, 'body text under 16px').toEqual([]);
        }
        await p.screenshot({ path: info.outputPath(`page${path.replace(/[^\w]+/g, '-')}${scheme}-${info.project.name}.png`), fullPage: true });
        await ctx.close();
      }
    });

    test('AC-21: the served page has no forbidden private-data pattern', async ({ request }, info) => {
      test.skip(info.project.name !== 'desktop-1440', 'once per run');
      expect(scanText(await (await request.get(path)).text(), { dist: true })).toEqual([]);
    });

    test('AC-23: HTML is at most 60 KB', async ({ request }, info) => {
      test.skip(info.project.name !== 'desktop-1440', 'once per run');
      expect((await (await request.get(path)).body()).length).toBeLessThanOrEqual(60 * KB);
    });
  });
}

test('AC-21: llms.txt, index.md and sitemap.xml have no forbidden private-data pattern', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  for (const p of ['/llms.txt', '/index.md', '/sitemap.xml', '/robots.txt']) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
    expect(scanText(await res.text(), { dist: true }), p).toEqual([]);
  }
});

test('AC-4: llms.txt "## Pages" links every sitemap URL', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  const llms = await (await request.get('/llms.txt')).text();
  const pages = llms.split('## Pages\n\n')[1]?.split('\n\n')[0] ?? '';
  for (const path of INDEXABLE) expect(pages, path).toMatch(new RegExp(`^- \\[[^\\]]+\\]\\(${(SITE_URL + path).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\): .+$`, 'm'));
});

test('AC-23: CSS at most 30 KB, all JS together at most 10 KB', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  expect((await (await request.get('/assets/main.css')).body()).length).toBeLessThanOrEqual(30 * KB);
  const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
  const total = js.reduce((sum, f) => sum + statSync(`dist/assets/${f}`).size, 0);
  expect(total).toBeLessThanOrEqual(10 * KB);
});

test('AC-17: at 360x740 the home first viewport shows the hero facts and Email below the site header', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone-360', '360x740 only');
  await page.goto('/');
  expect(page.viewportSize()).toEqual({ width: 360, height: 740 });
  const header = await page.locator('header.site-header').boundingBox();
  const h1 = await page.locator('h1').boundingBox();
  expect(header.y).toBe(0);
  expect(header.y + header.height).toBeLessThanOrEqual(h1.y);
  for (const loc of [page.locator('h1'), page.locator('.title-line'), page.locator('.facts li', { hasText: 'Timisoara, Romania' }), page.locator('.facts li', { hasText: 'EU work permit' }), page.locator('.hero a.btn-primary', { hasText: 'Download CV' })]) {
    await expect(loc).toBeVisible();
    const box = await loc.boundingBox();
    expect(box.y + box.height, 'inside the first viewport').toBeLessThanOrEqual(740);
  }
  await page.screenshot({ path: info.outputPath('home-first-viewport-360.png') });
});
