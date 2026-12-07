// Screenshots of the static prototype: home and one case study, 360 and 1440 wide, light and dark.
// Run from the repo root: node docs/projects/showcase-redesign/prototype/shoot.mjs
// Also checks the operator's points it can measure: no horizontal scroll, centred main,
// proportional stat font, and an axe run with 0 serious/critical violations.
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, '..', 'screenshots');
const pages = { home: 'index.html', 'case-study': 'case-study.html' };
const browser = await chromium.launch();
let failed = false;
for (const [name, file] of Object.entries(pages)) {
  for (const width of [360, 1440]) {
    for (const scheme of ['light', 'dark']) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto(pathToFileURL(path.join(dir, file)).href);
      const m = await page.evaluate(() => {
        const main = document.querySelector('main').getBoundingClientRect();
        const dd = document.querySelector('.stats dd');
        return {
          hscroll: document.documentElement.scrollWidth > innerWidth,
          left: Math.round(main.left), right: Math.round(innerWidth - main.right),
          statFont: getComputedStyle(dd).fontFamily,
        };
      });
      const axe = await new AxeBuilder({ page }).analyze();
      const bad = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      const ok = !m.hscroll && Math.abs(m.left - m.right) <= 1 && !/mono/i.test(m.statFont) && bad.length === 0;
      if (!ok) failed = true;
      console.log(`${ok ? 'ok ' : 'BAD'} ${name} ${width} ${scheme} hscroll=${m.hscroll} margins=${m.left}/${m.right} axe=${bad.map((v) => v.id).join(',') || 0}`);
      await page.screenshot({ path: path.join(out, `${name}-${width}-${scheme}.png`), fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
