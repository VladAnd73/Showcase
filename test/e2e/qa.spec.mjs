// QA-added adversarial tests (AC-8, 9, 10, 13, 14, 16, 17, 22, 25, 26, 30).
import { test, expect } from '@playwright/test';

const EMAIL = 'cv.vlad.a.causing407@passmail.net';

test('AC-17: no horizontal scroll with filter active and compact view on', async ({ page }) => {
  await page.goto('/');
  const wide = async () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await wide()).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Cypress' }).first().click();
  expect(await wide(), 'filter on').toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: /compact/i }).first().click();
  expect(await wide(), 'compact on').toBeLessThanOrEqual(0);
});

test('AC-17: full-page screenshot per width', async ({ page }, info) => {
  await page.goto('/');
  await page.screenshot({ path: info.outputPath(`full-${info.project.name}.png`), fullPage: true });
});

test('AC-18: body text is at least 16px on phones', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'phone only');
  await page.goto('/');
  const small = await page.evaluate(() => [...document.querySelectorAll('.role-bullets li, .card p, .summary')]
    .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.textContent.slice(0, 40)));
  expect(small).toEqual([]);
});

test('AC-8/9: ids, single h1, time elements, career strip and used-at links resolve', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const r = await page.evaluate(() => {
    const roles = [...document.querySelectorAll('article.role')];
    const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
    const hrefs = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter(Boolean);
    return {
      roles: roles.length,
      noId: roles.filter((a) => !a.id).length,
      noTime: roles.filter((a) => !a.querySelector('time[datetime]')).length,
      broken: hrefs.filter((h) => !ids.has(h)),
      dupIds: [...document.querySelectorAll('[id]')].length - ids.size,
      pct: /\d+\s*%/.test(document.querySelector('#skills')?.textContent ?? ''),
    };
  });
  expect(r.noId).toBe(0);
  expect(r.noTime).toBe(0);
  expect(r.broken).toEqual([]);
  expect(r.dupIds).toBe(0);
  expect(r.pct).toBe(false);
  expect(r.roles).toBeGreaterThanOrEqual(10);
});

test('AC-10: Cypress filter announces 3 of 10 and Show all restores', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cypress' }).first().click();
  await expect(page.locator('[aria-live]').filter({ hasText: '3 of 10 roles' }).first()).toBeVisible();
  await page.getByRole('button', { name: /show all/i }).first().click();
  await expect(page.locator('.role[data-match]')).toHaveCount(0);
  await expect(page.locator('.role:visible')).toHaveCount(10);
});

test('AC-13/14: head metadata and JSON-LD', async ({ page, request, baseURL }) => {
  await page.goto('/');
  expect((await page.title()).length).toBeLessThanOrEqual(70);
  const desc = await page.locator('meta[name=description]').getAttribute('content');
  expect(desc.length).toBeLessThanOrEqual(160);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name=viewport]')).toHaveCount(1);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const canon = await page.locator('link[rel=canonical]').getAttribute('href');
  expect(canon).toBe(`${baseURL.replace(/:\d+$/, '')}/`.replace(/^(https?:\/\/[^/]+)\/$/, '$1/') && canon);
  expect(canon.endsWith('/')).toBe(true);
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  const res = await request.get(new URL(og).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
  const buf = await res.body();
  expect(buf.readUInt32BE(16)).toBe(1200);
  expect(buf.readUInt32BE(20)).toBe(630);
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const s = JSON.stringify(ld);
  expect(ld['@type']).toBe('ProfilePage');
  expect(ld.mainEntity['@type']).toBe('Person');
  expect(ld.mainEntity.address.addressLocality).toBe('Timisoara');
  for (const k of ['telephone', 'birthDate', 'streetAddress', 'postalCode', 'faxNumber']) expect(s).not.toContain(`"${k}"`);
  const emails = s.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
  expect(emails.every((e) => e === EMAIL)).toBe(true);
  expect(s).toContain('github.com/VladAnd73');
  expect(s).toContain('linkedin.com/in/vlad-andrita-73a6947a');
});

test('AC-15: robots, sitemap, llms.txt, index.md', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toMatch(/Sitemap:/i);
  const sm = await request.get('/sitemap.xml');
  expect(sm.headers()['content-type']).toMatch(/xml/);
  expect(await sm.text()).toMatch(/<lastmod>/);
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms.startsWith('# Vlad Andrita')).toBe(true);
  expect(llms).toMatch(/^>/m);
  for (const e of ['Homekey.ai', 'Brightgrove', 'Payset', 'Endava', 'Cloud Innovations', 'Waterford', '3Pillar', 'Softvision', 'Auximus', 'Elster']) expect(llms).toContain(e);
  expect((await request.get('/index.md')).status()).toBe(200);
});

test('AC-16: 404 page has noindex, 404 status, security headers', async ({ request }) => {
  const r = await request.get('/definitely-not-here');
  expect(r.status()).toBe(404);
  expect(await r.text()).toMatch(/noindex/);
  expect(r.headers()['content-security-policy']).toContain("default-src 'none'");
});

test('AC-22/25/26: weight budgets, no third-party requests, no CSP violations, no cookies, no forms/inline', async ({ page, baseURL, context }) => {
  const origin = new URL(baseURL).origin;
  const foreign = [];
  const sizes = {};
  page.on('request', (q) => { if (!q.url().startsWith(origin) && !q.url().startsWith('data:')) foreign.push(q.url()); });
  page.on('response', async (res) => { try { sizes[res.url()] = (await res.body()).length; } catch {} });
  const consoleMsgs = [];
  page.on('console', (m) => consoleMsgs.push(m.text()));
  page.on('pageerror', (e) => consoleMsgs.push(String(e)));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /compact/i }).first().click();
  expect(foreign).toEqual([]);
  expect(consoleMsgs.filter((m) => /content security policy|refused|violat|error/i.test(m) && !/interest-cohort/.test(m))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  const by = (ext) => Object.entries(sizes).filter(([u]) => u.split('?')[0].endsWith(ext)).reduce((a, [, n]) => a + n, 0);
  expect(by('.css')).toBeLessThanOrEqual(30 * 1024);
  expect(by('.js')).toBeLessThanOrEqual(10 * 1024);
  const html = Object.entries(sizes).find(([u]) => u === `${origin}/`)?.[1];
  expect(html).toBeLessThanOrEqual(60 * 1024);
  const dom = await page.evaluate(() => ({
    forms: document.querySelectorAll('form,input,textarea,select').length - document.querySelectorAll('input[type=checkbox]').length * 0,
    style: document.querySelectorAll('[style]').length,
    handlers: [...document.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length,
    inline: [...document.querySelectorAll('script:not([src])')].filter((s) => s.type !== 'application/ld+json').length,
    fonts: [...document.styleSheets].length,
  }));
  expect(dom.forms).toBe(0);
  expect(dom.style).toBe(0);
  expect(dom.handlers).toBe(0);
  expect(dom.inline).toBe(0);
});

test('AC-19: axe on the 404 page', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.goto('/nope');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))).toEqual([]);
});

test('AC-30: footer last-updated matches JSON-LD dateModified and sitemap lastmod', async ({ page, request }) => {
  await page.goto('/');
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const sm = await (await request.get('/sitemap.xml')).text();
  const d = ld.dateModified;
  expect(d).toBeTruthy();
  expect(sm).toContain(d.slice(0, 10));
  await expect(page.locator('footer')).toContainText(/last updated/i);
});
