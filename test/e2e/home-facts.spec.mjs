// S08: every home hero fact value stays on one line at phone widths, in both themes.
import { test, expect } from '@playwright/test';

for (const [w, h] of [[360, 740], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    test(`home hero fact values are one line at ${w}x${h}, ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      const rows = await page.locator('.stats dd').evaluateAll((els) =>
        els.map((el) => {
          const cs = getComputedStyle(el);
          const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
          return { text: el.textContent, height: el.getBoundingClientRect().height, line };
        }));
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) expect(r.height, r.text).toBeLessThanOrEqual(r.line + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}
