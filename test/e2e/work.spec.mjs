// Case studies: /work/ index, six pages, home card links (AC-6, AC-7, AC-5 with JS off).
// Generic checks (header, head, axe, overflow, budgets) are in pages.spec.mjs for every sitemap URL.
import { test, expect } from '@playwright/test';

const SLUGS = ['agent-fleet', 'ai-qa-loop', 'eval-suite', 'slack-assistant', 'heroku-to-eks', 'playwright-framework'];
const TITLES = ['Agent fleet', 'Multi-role AI QA loop', 'Eval suite for the agent harness', 'Slack AI assistant', 'Heroku to AWS EKS migration', 'Playwright test framework'];
const CONTEXT = 'Homekey.ai · Senior QA Engineer – AI Agent Systems · 03/2025 – present';
const SOURCE = 'Source: CV, Homekey.ai role. Figures as stated on the CV.';

test('AC-6: all seven URLs return 200 and are in the sitemap', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of ['/work/', ...SLUGS.map((s) => `/work/${s}/`)]) {
    expect((await request.get(p)).status(), p).toBe(200);
    expect(sitemap, p).toContain(`${p}</loc>`);
  }
});

test('AC-6: /work/ lists the six case studies in order with a result line and a link', async ({ page }) => {
  await page.goto('/work/');
  await expect(page.locator('h1')).toHaveText('Case studies');
  const cards = page.locator('.work-card');
  await expect(cards).toHaveCount(6);
  for (const [i, slug] of SLUGS.entries()) {
    const card = cards.nth(i);
    await expect(card.getByRole('link')).toHaveText(TITLES[i]);
    await expect(card.getByRole('link')).toHaveAttribute('href', `/work/${slug}/`);
    expect((await card.locator('p').innerText()).length).toBeGreaterThan(10);
  }
  await expect(page.locator('header.site-header a[href="/work/"]')).toHaveAttribute('aria-current', 'page');
});

test('AC-6: five home AI work cards link to their case study; the knowledge base card has no link', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#ai-work a.card-link');
  await expect(links).toHaveCount(5);
  await expect(links.first()).toContainText('Read the case study');
  const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['agent-fleet', 'ai-qa-loop', 'eval-suite', 'slack-assistant', 'playwright-framework'].map((s) => `/work/${s}/`));
  const kb = page.locator('#ai-work article', { hasText: 'Product knowledge base' });
  await expect(kb.locator('a')).toHaveCount(0);
  await links.first().click();
  await expect(page).toHaveURL(/\/work\/agent-fleet\/$/);
});

for (const [i, slug] of SLUGS.entries()) {
  test(`AC-7: /work/${slug}/ structure, DOM order and links`, async ({ page, request }) => {
    await page.goto(`/work/${slug}/`);
    await expect(page.locator('h1')).toHaveText(TITLES[i]);
    // DOM order: h1, context, [dl], h2 x4, source line.
    const order = await page.locator('main').evaluate((main) => {
      const tags = [];
      for (const el of main.querySelectorAll('h1, .context, dl, h2, .source')) tags.push(el.matches('.context') ? 'context' : el.matches('.source') ? 'source' : el.tagName.toLowerCase() + (el.tagName === 'H2' ? `:${el.textContent}` : ''));
      return tags;
    });
    const hasFacts = slug !== 'eval-suite';
    expect(order).toEqual(['h1', 'context', ...(hasFacts ? ['dl'] : []), 'h2:Problem', 'h2:Approach', 'h2:Result', 'h2:Not published', 'source']);
    await expect(page.locator('.context')).toHaveText(CONTEXT);
    await expect(page.locator('.source')).toContainText(SOURCE);
    const src = page.locator('.source a');
    await expect(src).toHaveAttribute('href', '/#role-homekey');
    expect((await request.get('/')).status()).toBe(200);
    await expect(page.locator('main a[href="/work/"]').first()).toBeVisible();
    const pager = await page.locator('nav[aria-label="Case studies"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(pager).toEqual([SLUGS[i - 1], SLUGS[i + 1]].filter(Boolean).map((s) => `/work/${s}/`));
    // aria-current on the Case studies header link for children too.
    await expect(page.locator('header.site-header a[href="/work/"]')).toHaveAttribute('aria-current', 'page');
    await src.click();
    await expect(page).toHaveURL(/\/#role-homekey$/);
    await expect(page.locator('#role-homekey')).toBeVisible();
  });

  test(`AC-5: /work/${slug}/ shows every section with JavaScript off`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const p = await ctx.newPage();
    await p.goto(`/work/${slug}/`);
    for (const h of ['Problem', 'Approach', 'Result', 'Not published']) await expect(p.getByRole('heading', { name: h, exact: true, level: 2 })).toBeVisible();
    await expect(p.locator('.source')).toBeVisible();
    await ctx.close();
  });
}

test('index.md and llms.txt carry the case studies', async ({ request }) => {
  const md = await (await request.get('/index.md')).text();
  for (const t of TITLES) expect(md).toContain(`# ${t}\n`);
  const llms = await (await request.get('/llms.txt')).text();
  for (const p of ['/work/', ...SLUGS.map((s) => `/work/${s}/`)]) expect(llms).toContain(`${p}):`);
});
