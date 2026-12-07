// CV PDF download (spec 7, AC-18, AC-17, AC-2). Unit-level checks (bytes, info, text) are in test/unit/cv.test.mjs.
import { test, expect } from '@playwright/test';
import { SECURITY_HEADERS } from '../../scripts/headers.mjs';

const HREF = '/cv/vlad-andrita-cv.pdf';
const KB = 1024;

/** The served PDF's size in KB, as the link text must state it. */
async function servedKb(request) {
  return Math.ceil((await (await request.get(HREF)).body()).length / KB);
}

test('AC-18: the PDF is served with 200, application/pdf and the v1 security headers; %PDF-; at most 150 KB', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  const res = await request.get(HREF);
  expect(res.status()).toBe(200);
  const h = res.headers();
  expect(h['content-type']).toBe('application/pdf');
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect(h[k.toLowerCase()], k).toBe(v);
  const body = await res.body();
  expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  expect(body.length).toBeLessThanOrEqual(150 * KB);
});

test('AC-18/AC-2: "Download CV (PDF, N KB)" with the real size, download and type, in the header, hero and contact section', async ({ page, request }) => {
  const label = `Download CV (PDF, ${await servedKb(request)} KB)`;
  await page.goto('/');
  for (const scope of ['header.site-header', 'main .hero', 'main #contact']) {
    const link = page.locator(`${scope} a[href="${HREF}"]`);
    await expect(link, scope).toHaveCount(1);
    await expect(link, scope).toHaveText(label);
    await expect(link, scope).toHaveAttribute('download', '');
    await expect(link, scope).toHaveAttribute('type', 'application/pdf');
  }
  // The hero CV is the primary button and comes first; Email (outlined) follows it.
  expect(await page.locator('.hero .contact-buttons > a').first().getAttribute('href')).toBe(HREF);
  await expect(page.locator('.hero a.btn-primary')).toHaveAttribute('href', HREF);
  const next = await page.locator('.hero a.btn-primary').evaluate((a) => a.nextElementSibling?.getAttribute('href'));
  expect(next).toMatch(/^mailto:/);
  // Every other page carries the header link too.
  for (const p of ['/work/', '/ai-agents/', '/404.html']) {
    await page.goto(p);
    await expect(page.locator(`header.site-header a[href="${HREF}"]`), p).toHaveText(label);
  }
});

test('AC-18: clicking the hero button downloads the PDF', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  await page.goto('/');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(`.hero a[href="${HREF}"]`).click()]);
  expect(download.suggestedFilename()).toBe('vlad-andrita-cv.pdf');
});

test('AC-17: at 360x740 the Download CV button is in the first viewport', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone-360', '360x740 only');
  await page.goto('/');
  expect(page.viewportSize()).toEqual({ width: 360, height: 740 });
  for (const loc of [page.locator(`.hero a[href="${HREF}"]`), page.locator('.hero a.btn-outline', { hasText: 'Email' })]) {
    await expect(loc).toBeVisible();
    const box = await loc.boundingBox();
    expect(box.y + box.height, 'inside the first viewport').toBeLessThanOrEqual(740);
  }
  await page.screenshot({ path: info.outputPath('home-first-viewport-360-cv.png') });
});
