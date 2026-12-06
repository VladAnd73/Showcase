// /ai-agents/ (spec 6, AC-9, AC-10). Generic checks (header, head, axe, overflow, budgets, themes) are in pages.spec.mjs.
import { test, expect } from '@playwright/test';

const FORBIDDEN = [/\/home\//, /\.local\/share/, /~\/\.local/, /\$\s?\d/, /spending_limit/, /\bsk-/, /\bghp_/, /\bgithub_pat_/, /main\/(?:opus|sonnet|haiku)/];
const H2 = ['How a change reaches main', 'Steps, roles and models', 'Checks: what stops bad work', 'Human gates and limits on the agents', 'Problems the process is designed around', 'Evidence'];

test('AC-9: page content, in order, with the dated source note', async ({ page }) => {
  await page.goto('/ai-agents/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main h2')).toHaveText(H2);
  const stages = page.locator('ol.stages > li');
  await expect(stages).toHaveCount(4);
  await expect(stages.locator('h3')).toHaveText(['Plan', 'Slice', 'Milestone', 'Sync']);
  // Operator gates are marked with the word, not colour alone.
  await expect(page.locator('ol.stages .gate strong')).toHaveText(['Operator', 'Operator', 'Operator']);
  await expect(page.locator('.steps-table tbody tr')).toHaveCount(12);
  await expect(page.locator('.source')).toContainText('snapshot 2026-12-06. The files are not published.');
});

test('AC-9: evidence links point at PLAN.md and backlog.json on main', async ({ page }) => {
  await page.goto('/ai-agents/');
  const hrefs = await page.locator('section[aria-labelledby="evidence"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toContain('https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/PLAN.md');
  expect(hrefs).toContain('https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/backlog.json');
});

test('AC-9: header, home and the agent-fleet case study link to /ai-agents/', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header.site-header a[href="/ai-agents/"]')).toHaveText('AI agents');
  await expect(page.locator('#ai-work a[href="/ai-agents/"]')).toHaveCount(1);
  await page.goto('/work/agent-fleet/');
  await expect(page.locator('#approach ~ p a[href="/ai-agents/"], section[aria-labelledby="approach"] a[href="/ai-agents/"]')).toHaveCount(1);
});

test('AC-3/AC-4: WebPage JSON-LD, sitemap, llms.txt and index.md', async ({ page, request }) => {
  await page.goto('/ai-agents/');
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(ld['@type']).toBe('WebPage');
  expect(ld.about['@id']).toMatch(/\/#person$/);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/ai-agents/</loc>');
  expect(await (await request.get('/llms.txt')).text()).toContain('/ai-agents/');
  expect(await (await request.get('/index.md')).text()).toContain('| milestone | converge | Product owner and planner | Opus |');
});

test('AC-10: served page, llms.txt and index.md carry no local paths, amounts, keys or agent profiles', async ({ request }) => {
  for (const p of ['/ai-agents/', '/llms.txt', '/index.md']) {
    const text = await (await request.get(p)).text();
    for (const re of FORBIDDEN) expect(text, `${p} ${re}`).not.toMatch(re);
  }
});

test('AC-5: every table row is visible with JavaScript off', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const p = await ctx.newPage();
  await p.goto('/ai-agents/');
  const rows = p.locator('.steps-table tbody tr');
  await expect(rows).toHaveCount(12);
  for (let i = 0; i < 12; i++) await expect(rows.nth(i)).toBeVisible();
  await ctx.close();
});

test('Design 5: the table stacks into rows below 768 px, a table from 768 px; no horizontal scroll', async ({ page }) => {
  await page.goto('/ai-agents/');
  const width = page.viewportSize().width;
  const display = await page.locator('.steps-table tbody tr').first().evaluate((el) => getComputedStyle(el).display);
  expect(display).toBe(width < 768 ? 'block' : 'table-row');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
