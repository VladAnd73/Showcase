// Feature e2e tests against the production build (AC-3, 5, 6, 18, 19, 20, 21, 24).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { scanText } from '../../scripts/privacy-scan.mjs';

const EMAIL = 'cv.vlad.a.causing407@passmail.net';
const EMPLOYERS = ['Homekey.ai', 'Brightgrove', 'Payset Limited', 'Endava', 'Cloud Innovations', 'Waterford Research Romania', '3Pillar Global', 'Softvision', 'Auximus', 'Elster Rometrics'];

test('first viewport shows name, title, location, permit, email, LinkedIn and GitHub', async ({ page }, info) => {
  await page.goto('/');
  const vh = page.viewportSize().height;
  for (const loc of [
    page.getByRole('heading', { level: 1 }),
    page.locator('.title-line'),
    page.locator('.facts'),
    page.locator('.hero .btn-primary', { hasText: 'Download CV' }),
    page.locator('.hero .btn-outline', { hasText: 'Email' }),
    page.locator('.hero a[href*="linkedin.com"]'),
    page.locator('.hero a[href*="github.com"]'),
  ]) {
    const box = await loc.boundingBox();
    expect(box, 'visible').not.toBeNull();
    expect(box.y + box.height, 'inside first viewport').toBeLessThanOrEqual(vh);
  }
  await expect(page.locator('.facts')).toContainText('Timisoara, Romania');
  await expect(page.locator('.facts')).toContainText('EU work permit');
  await page.screenshot({ path: info.outputPath(`first-viewport-${info.project.name}.png`) });
});

test('all roles, skills, education and languages are present in the HTML', async ({ request }) => {
  const html = await (await request.get('/')).text();
  for (const e of EMPLOYERS) expect(html).toContain(e);
  for (const t of ['03/2025', '115 GB Postgres', '3x improvement in throughput', 'Politehnica University of Timisoara', 'EQF level 6', 'Spoken production', 'Postman', 'TestNG', 'Maven']) {
    expect(html).toContain(t);
  }
  expect((html.match(/<article class="role"/g) || []).length).toBe(10);
});

test('no horizontal scroll and no overflowing elements', async ({ page }) => {
  await page.goto('/');
  const w = page.viewportSize().width;
  // Items scrolled inside the "On this page" row's own scroller are clipped by it, not overflowing (S03, AC-7);
  // the scroller itself must still fit.
  const over = await page.evaluate((vw) => [...document.querySelectorAll('body *')]
    .filter((el) => el.getBoundingClientRect().right > vw + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.section-nav ul > li'))
    .map((el) => el.tagName + '.' + el.className).slice(0, 5), w);
  expect(over).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('tap targets are at least 44px on touch viewports', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'phone only');
  await page.goto('/');
  const small = await page.evaluate(() => [...document.querySelectorAll('header a, nav a, .btn, .chip')].filter((e) => e.offsetParent && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5)).map((e) => e.textContent.trim()));
  expect(small).toEqual([]);
});

test('filter chips, compact view and copy email work', async ({ page, context, browserName }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.goto('/');
  const cypress = page.locator('[data-chip="Cypress"]');
  await expect(cypress).toBeVisible();
  await cypress.click();
  await expect(cypress).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-result]')).toHaveText('3 of 10 roles use Cypress');
  await expect(page.locator('.role[data-match="true"]')).toHaveCount(3);
  await expect(page.locator('.role[data-match="false"] [data-status]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.locator('.role[data-match]')).toHaveCount(0);
  await expect(cypress).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: 'Compact view' }).click();
  await expect(page.locator('#role-homekey .role-bullets')).toBeHidden();
  await expect(page.locator('#role-homekey h3')).toBeVisible();
  await page.getByRole('button', { name: 'Detailed view' }).click();
  await expect(page.locator('#role-homekey .role-bullets')).toBeVisible();

  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.locator('[data-copy-status]')).toHaveText('Email address copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
});

test('works without JavaScript: everything visible, no JS-only controls', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto('/');
  for (const e of EMPLOYERS) await expect(page.locator('#experience').getByText(e, { exact: true }).first()).toBeVisible();
  await expect(page.locator('#role-homekey .role-bullets')).toBeVisible();
  expect(await page.locator('[data-js-only]:visible').count()).toBe(0);
  await ctx.close();
});

test('keyboard: skip link first, focus is visible on every stop', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'desktop only');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  const bad = [];
  for (let i = 0; i < 30; i++) {
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return { tag: el.tagName, text: (el.textContent || '').trim().slice(0, 20), w: parseFloat(cs.outlineWidth), style: cs.outlineStyle };
    });
    if (!(r.style !== 'none' && r.w >= 2)) bad.push(r);
    await page.keyboard.press('Tab');
  }
  expect(bad).toEqual([]);
});

test('reduced motion disables smooth scrolling and transitions', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', baseURL });
  const page = await ctx.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.chip') ?? document.body).transitionDuration)).toMatch(/^0s/);
  await ctx.close();
});

for (const scheme of ['light', 'dark']) {
  test(`axe has no serious or critical violations (${scheme})`, async ({ browser, baseURL }, info) => {
    const ctx = await browser.newContext({ colorScheme: scheme, baseURL, viewport: info.project.use.viewport });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('[data-chip="Cypress"]').click();
    await page.evaluate(() => window.scrollTo(0, 0)); // sticky header would otherwise overlap targets mid-scroll
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 80)} ${v.nodes[0].any.map((a) => a.message).join(";")}`)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`full-${scheme}-${info.project.name}.png`), fullPage: true });
    await ctx.close();
  });
}

test('SEO and AI-readiness files and metadata', async ({ request, page }) => {
  await page.goto('/');
  expect((await page.title()).length).toBeLessThanOrEqual(70);
  expect((await page.locator('meta[name=description]').getAttribute('content')).length).toBeLessThanOrEqual(160);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /^http.*\/$/);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) await expect(page.locator(`meta[property="${p}"]`)).toHaveCount(1);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(ld.mainEntity['@type']).toBe('Person');
  expect(ld.mainEntity.address).toEqual({ '@type': 'PostalAddress', addressLocality: 'Timisoara', addressCountry: 'RO' });
  for (const [p, needle, type] of [['/robots.txt', 'Sitemap:', 'text/plain'], ['/sitemap.xml', '<urlset', 'xml'], ['/llms.txt', '# Vlad Andrita', 'text/plain'], ['/index.md', '## Experience', 'markdown']]) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
    expect(res.headers()['content-type'], p).toContain(type);
    expect(await res.text(), p).toContain(needle);
  }
  expect((await request.get('/og-image.png')).status()).toBe(200);
});

test('security headers on every response and safe external links', async ({ request, page }) => {
  for (const p of ['/', '/llms.txt', '/assets/main.js']) {
    const h = (await request.get(p)).headers();
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBeTruthy();
    expect(h['permissions-policy']).toBeTruthy();
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['content-security-policy']).not.toContain('unsafe-inline');
  }
  await page.goto('/');
  const bad = await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].filter((a) => !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel)).map((a) => a.href));
  expect(bad).toEqual([]);
  expect(await page.locator('script:not([src]):not([type="application/ld+json"])').count()).toBe(0);
});

test('served pages and files contain no forbidden private-data patterns (AC-24)', async ({ request }) => {
  for (const p of ['/', '/404.html', '/robots.txt', '/sitemap.xml', '/llms.txt', '/index.md', '/assets/main.js', '/assets/main.css']) {
    const text = await (await request.get(p)).text();
    expect(scanText(text, { dist: true }), p).toEqual([]);
  }
});

test('print layout hides controls and shows bullets', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'desktop only');
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('#role-homekey .role-bullets')).toBeVisible();
});

test('scroll-spy marks the section in view in the "On this page" row, About at the top (showcase-redesign S03: selector nav[aria-label="On this page"])', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('nav[aria-label="On this page"]');
  await expect(nav.locator('a[href="#about"]')).toHaveAttribute('aria-current', 'true');
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  const link = nav.locator('a[href="#skills"]');
  await page.evaluate(() => document.querySelector('#skills').scrollIntoView({ block: 'start' }));
  await expect(link).toHaveAttribute('aria-current', 'true');
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  await expect(page.locator('header.site-header a[aria-current="true"]')).toHaveCount(0);
});

test('scroll-spy marks Contact at the bottom, other links their section, About again at the top (M1 QA defect 2, AC-5)', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('nav[aria-label="On this page"]');
  const hrefs = await nav.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  for (const href of hrefs) {
    await nav.locator(`a[href="${href}"]`).click();
    await expect(nav.locator(`a[href="${href}"]`)).toHaveAttribute('aria-current', 'true');
    await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  }
  expect(hrefs).toContain('#contact');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(nav.locator('a[href="#contact"]')).toHaveAttribute('aria-current', 'true');
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(nav.locator('a[href="#about"]')).toHaveAttribute('aria-current', 'true');
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
});
