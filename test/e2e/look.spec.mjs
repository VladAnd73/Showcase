// showcase-redesign S04: CV buttons and first viewport (spec AC-9, AC-10, AC-15).
import { test, expect } from '@playwright/test';

const HREF = '/cv/vlad-andrita-cv.pdf';

/** WCAG contrast ratio of two [r, g, b] colours. */
const lum = (c) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const parse = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);

for (const scheme of ['light', 'dark']) {
  test(`AC-9: CV buttons link to the PDF, show the real size and have >= 3:1 edge or fill against --bg (${scheme})`, async ({ browser, baseURL, request }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, colorScheme: scheme, baseURL });
    const page = await ctx.newPage();
    const kb = Math.ceil((await (await request.get(HREF)).body()).length / 1024);
    await page.goto('/');
    const bg = parse(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
    const cases = [
      ['header.site-header a.btn-cv', 'btn-outline', 'border', /^Download CV/],
      ['main .hero a[href="' + HREF + '"]', 'btn-primary', 'fill', new RegExp(`^Download CV \\(PDF, ${kb} KB\\)$`)],
      ['main #contact a[href="' + HREF + '"]', 'btn-primary', 'fill', new RegExp(`^Download CV \\(PDF, ${kb} KB\\)$`)],
    ];
    for (const [sel, cls, edge, label] of cases) {
      const link = page.locator(sel);
      await expect(link, sel).toHaveCount(1);
      await expect(link, sel).toHaveClass(new RegExp(`\\b${cls}\\b`));
      await expect(link, sel).toHaveAttribute('href', HREF);
      await expect(link, sel).toHaveAttribute('download', '');
      await expect(link, sel).toHaveAttribute('type', 'application/pdf');
      expect((await link.textContent()).trim(), sel).toMatch(label);
      const cs = await link.evaluate((a, e) => { const s = getComputedStyle(a); return e === 'fill' ? s.backgroundColor : s.borderTopColor; }, edge);
      expect(ratio(parse(cs), bg), `${sel} ${edge} vs --bg`).toBeGreaterThanOrEqual(3);
    }
    // Hero order: CV primary, Email outlined, then LinkedIn and GitHub.
    const hrefs = await page.locator('.hero .contact-buttons > a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs[0]).toBe(HREF);
    expect(hrefs[1]).toMatch(/^mailto:/);
    expect(hrefs[2]).toContain('linkedin.com');
    expect(hrefs[3]).toContain('github.com');
    await expect(page.locator('.hero a[href^="mailto:"]')).toHaveClass(/\bbtn-outline\b/);
    await ctx.close();
  });
}

test('AC-10/AC-15: at 360x740 and 390x844 the first viewport has the header, h1, role, location, permit and Download CV; the toggle name is still "Theme: ..."', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'phone widths only');
  await page.goto('/');
  const { height } = page.viewportSize();
  for (const loc of [page.locator('header.site-header'), page.locator('h1'), page.locator('.title-line'), page.locator('.facts li', { hasText: 'Timisoara, Romania' }), page.locator('.facts li', { hasText: 'EU work permit' }), page.locator('.hero a.btn-primary', { hasText: 'Download CV' })]) {
    await expect(loc).toBeVisible();
    const box = await loc.boundingBox();
    expect(box.y + box.height, 'inside the first viewport').toBeLessThanOrEqual(height);
  }
  await expect(page.locator('header.site-header [data-theme-toggle]')).toHaveAccessibleName(/^Theme: /);
});
