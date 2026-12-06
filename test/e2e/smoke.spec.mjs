// Sample e2e tests. BUILD/QA steps extend these to cover every AC-n (see docs/architecture.md, Testing).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { CSP } from '../../scripts/headers.mjs';

test('home page renders the h1, no horizontal scroll, screenshot saved', async ({ page }, info) => {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const res = await page.goto('/');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-security-policy']).toBe(CSP);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Vlad Andrita');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: info.outputPath(`home-${info.project.name}.png`), fullPage: true });
  expect(errors, 'console errors (including CSP violations)').toEqual([]);
});

test('content is present with JavaScript disabled', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByText('Senior QA Engineer – AI Agent Systems').first()).toBeVisible();
  await expect(page.locator('[data-js-only]').first()).toBeHidden();
  await ctx.close();
});

test('no serious or critical axe violations', async ({ page }) => {
  await page.goto('/');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test('unknown path returns 404 page with noindex', async ({ request }) => {
  const res = await request.get('/no-such-page');
  expect(res.status()).toBe(404);
  expect(await res.text()).toContain('noindex');
});
