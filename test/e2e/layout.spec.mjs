// showcase-redesign S03: one centred frame and site-wide navigation (spec AC-1..AC-7, AC-12, AC-13).
// Widths are set per test with setViewportSize, so everything runs once, in the desktop-1440 project.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const PAGES = ['/', '/work/', '/work/agent-fleet/', '/ai-agents/', '/404.html'];
const SECTIONS = [['#about', 'About'], ['#ai-work', 'AI work'], ['#experience', 'Experience'], ['#skills', 'Skills'], ['#education', 'Education'], ['#contact', 'Contact']];

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop-1440', 'sets its own viewport sizes'));

/** Boxes of main, the bar row, the footer row, and any wide element beside main. */
const frame = (page) => page.evaluate(() => {
  const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width }; };
  const main = document.querySelector('main').getBoundingClientRect();
  const top = main.top + scrollY;
  const bottom = main.bottom + scrollY;
  const beside = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (r.width <= 200 || r.height === 0) return false;
    const overlaps = r.top + scrollY < bottom && r.bottom + scrollY > top;
    return overlaps && (r.right <= main.left || r.left >= main.right);
  }).map((e) => `${e.tagName}.${e.className}`);
  return {
    main: { left: main.left, right: innerWidth - main.right, width: main.width },
    bar: box('header.site-header .wrap.bar'), footer: box('footer.site-footer > .wrap'),
    beside, old: document.querySelectorAll('.layout, .layout-split, .identity').length,
  };
});

/** Rows of visible links and buttons in the bar: one starts a new row when it begins below the current row. */
const barRows = (page) => page.evaluate(() => {
  const bar = document.querySelector('header.site-header .bar');
  const items = [...bar.querySelectorAll('a, button')].filter((e) => e.offsetParent !== null)
    .map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
  let rows = 0; let rowBottom = -Infinity;
  for (const r of items) if (r.top >= rowBottom - 1) { rows += 1; rowBottom = r.bottom; } else rowBottom = Math.max(rowBottom, r.bottom);
  return { rows, height: bar.getBoundingClientRect().height };
});

test('AC-1/AC-2: main is centred and <= 880px; bar and footer rows share its left edge; nothing wide beside it', async ({ page }) => {
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await page.goto(path);
      const f = await frame(page);
      const at = `${path} @${width}`;
      expect(Math.abs(f.main.left - f.main.right), `${at} margins ${f.main.left}/${f.main.right}`).toBeLessThanOrEqual(1);
      expect(f.main.width, at).toBeLessThanOrEqual(880);
      expect(Math.abs(f.bar.left - f.main.left), `${at} bar left`).toBeLessThanOrEqual(1);
      expect(Math.abs(f.footer.left - f.main.left), `${at} footer left`).toBeLessThanOrEqual(1);
      expect(f.beside, `${at} beside main`).toEqual([]);
      expect(f.old, `${at} old layout classes`).toBe(0);
    }
  }
});

test('AC-4: at 1440 the site bar has the same height, left edge and link positions on every page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const shots = [];
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('[data-theme-toggle]')).toBeVisible();
    shots.push(await page.locator('header.site-header .bar').evaluate((bar) => {
      const r = bar.getBoundingClientRect();
      return { height: r.height, left: r.left, links: [...bar.querySelectorAll('a, button')].map((a) => [a.getAttribute('href') || 'toggle', a.getBoundingClientRect().left, a.getBoundingClientRect().top]) };
    }));
  }
  for (const [i, s] of shots.entries()) {
    expect(Math.abs(s.height - shots[0].height), PAGES[i]).toBeLessThanOrEqual(1);
    expect(Math.abs(s.left - shots[0].left), PAGES[i]).toBeLessThanOrEqual(1);
    expect(s.links.map((l) => l[0]), PAGES[i]).toEqual(shots[0].links.map((l) => l[0]));
    s.links.forEach(([href, x, y], j) => {
      expect(Math.abs(x - shots[0].links[j][1]), `${PAGES[i]} ${href} x`).toBeLessThanOrEqual(1);
      expect(Math.abs(y - shots[0].links[j][2]), `${PAGES[i]} ${href} y`).toBeLessThanOrEqual(1);
    });
  }
});

test('AC-3: the bar is one row <= 64px from 640px, at most two rows below 640px', async ({ page }) => {
  for (const width of [360, 390, 639, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator('[data-theme-toggle]')).toBeVisible();
      const { rows, height } = await barRows(page);
      if (width >= 640) {
        expect(rows, `${path} @${width} rows`).toBe(1);
        expect(height, `${path} @${width} height`).toBeLessThanOrEqual(64);
      } else {
        expect(rows, `${path} @${width} rows`).toBeLessThanOrEqual(2);
      }
    }
  }
});

test('AC-5: home has one sticky "On this page" row, About first, <= 48px tall', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('nav[aria-label="On this page"]');
  await expect(nav).toHaveCount(1);
  expect(await nav.locator('a').evaluateAll((as) => as.map((a) => [a.getAttribute('href'), a.textContent]))).toEqual(SECTIONS);
  await expect(page.locator('section.hero')).toHaveAttribute('id', 'about');
  const css = await nav.evaluate((n) => ({ position: getComputedStyle(n).position, top: getComputedStyle(n).top, height: n.getBoundingClientRect().height }));
  expect(css).toMatchObject({ position: 'sticky', top: '0px' });
  expect(css.height).toBeLessThanOrEqual(48);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await nav.evaluate((n) => n.getBoundingClientRect().top)).toBe(0);
  // Only home has the row.
  for (const path of PAGES.slice(1)) {
    await page.goto(path);
    await expect(page.locator('nav[aria-label="On this page"]'), path).toHaveCount(0);
  }
});

test('AC-6: every section link, About from the page bottom included, leaves its heading visible below the sticky row', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // instant jumps, so positions are final
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width > 640 ? 900 : 844 });
    await page.goto('/');
    for (const [href] of SECTIONS) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.locator(`nav[aria-label="On this page"] a[href="${href}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      const r = await page.evaluate((id) => {
        const h = document.querySelector(`${id} h1, ${id} h2`).getBoundingClientRect();
        return { top: h.top, bottom: h.bottom, row: document.querySelector('nav[aria-label="On this page"]').getBoundingClientRect().bottom, vh: innerHeight };
      }, href);
      expect(r.top, `${href} @${width} heading below the row`).toBeGreaterThanOrEqual(r.row);
      expect(r.bottom, `${href} @${width} heading in the viewport`).toBeLessThanOrEqual(r.vh);
    }
  }
});

test('AC-6: every page footer has "Back to top" to #top, the site header', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('header.site-header')).toHaveAttribute('id', 'top');
    const link = page.locator('footer.site-footer a', { hasText: 'Back to top' });
    await expect(link, path).toHaveAttribute('href', '#top');
    await link.click();
    await expect.poll(() => page.evaluate(() => scrollY), path).toBe(0);
    await expect(page.locator('header.site-header a.site-name')).toBeInViewport();
  }
});

test('AC-7: below 640px the section row scrolls sideways inside itself; the page does not', async ({ page }) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const r = await page.locator('nav[aria-label="On this page"] ul').evaluate((ul) => {
      const overflowX = getComputedStyle(ul).overflowX;
      ul.scrollLeft = 1000;
      return { overflowX, overflows: ul.scrollWidth > ul.clientWidth, scrolled: ul.scrollLeft > 0, page: document.documentElement.scrollWidth - innerWidth };
    });
    expect(r.overflowX, `@${width}`).toBe('auto');
    expect(r.overflows && r.scrolled, `@${width} row overflows and scrolls`).toBe(true);
    expect(r.page, `@${width} page scrollWidth`).toBeLessThanOrEqual(0);
  }
});

test('AC-12: /ai-agents/ stage list follows the summary in one column; the table never scrolls sideways', async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/ai-agents/');
    const r = await page.evaluate(() => {
      const stages = document.querySelector('ol.stages').closest('section');
      const summary = [...document.querySelectorAll('main > p.lead-in')].pop();
      const table = document.querySelector('.steps-table');
      const main = document.querySelector('main').getBoundingClientRect();
      const s = stages.getBoundingClientRect();
      const t = table.getBoundingClientRect();
      return {
        follows: summary.nextElementSibling === stages,
        below: s.top >= summary.getBoundingClientRect().bottom,
        column: Math.abs(s.left - main.left) <= 1 && Math.abs(s.width - main.width) <= 1,
        table: table.scrollWidth - table.clientWidth, inside: t.left >= main.left - 1 && t.right <= main.right + 1,
      };
    });
    expect(r, `@${width}`).toEqual({ follows: true, below: true, column: true, table: 0, inside: true });
  }
});

test('AC-13: work.css and agents.css set no width, max-width or horizontal margin on main or the page wrapper', () => {
  for (const file of ['src/styles/work.css', 'src/styles/agents.css']) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, sel, decls] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const targets = sel.split(',').map((s) => s.trim()).filter((s) => ['main', '.page-work', '.page-agents', 'main.page-work', 'main.page-agents'].includes(s));
      if (!targets.length) continue;
      expect(decls, `${file} ${sel.trim()}`).not.toMatch(/(^|[;\s])(max-|min-)?width\s*:|margin(-left|-right|-inline[-a-z]*)?\s*:/);
    }
  }
});
