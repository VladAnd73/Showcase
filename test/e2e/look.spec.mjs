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

// S05: stats in the body font, flat cards, reduced motion (spec AC-8, AC-19).
const STUDY = '/work/slack-assistant/';

for (const path of ['/', STUDY]) {
  test(`AC-8: stat values use the body font, normal word-spacing, tabular-nums (${path})`, async ({ page }) => {
    await page.goto(path);
    const s = await page.evaluate(() => {
      const body = getComputedStyle(document.body).fontFamily;
      return { body, dds: [...document.querySelectorAll('dl.stats dd')].map((d) => { const c = getComputedStyle(d); return { text: d.textContent, family: c.fontFamily, ws: c.wordSpacing, nums: c.fontVariantNumeric }; }) };
    });
    expect(s.dds.length).toBeGreaterThan(0);
    for (const d of s.dds) {
      expect(d.family, d.text).toBe(s.body);
      expect(['normal', '0px'], d.text).toContain(d.ws); // computed 'normal' reads back as 0px
      expect(d.nums, d.text).toContain('tabular-nums');
    }
  });
}

test('AC-8: home stats are 1 per row under 480 and 2 from 480; case-study .stats-4 are 2 under 768 and 4 from 768', async ({ page }, info) => {
  const w = page.viewportSize().width;
  const cols = async (sel) => (await page.locator(sel).first().evaluate((e) => getComputedStyle(e).gridTemplateColumns)).split(' ').length;
  await page.goto('/');
  expect(await cols('dl.stats'), `home at ${w}`).toBe(w < 480 ? 1 : 2);
  await page.goto(STUDY);
  await expect(page.locator('dl.stats.stats-4')).toHaveCount(1);
  expect(await cols('dl.stats-4'), `study at ${w}`).toBe(w < 768 ? 2 : 4);
});

for (const motion of ['no-preference', 'reduce']) {
  test(`AC-19: cards do not transform on hover (${motion}); reduced motion gives 0s transitions and auto scroll`, async ({ browser, baseURL }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'hover needs a mouse');
    const ctx = await browser.newContext({ ...info.project.use, reducedMotion: motion, baseURL });
    const page = await ctx.newPage();
    for (const [path, sel] of [['/', '.card'], ['/work/', '.work-card'], [STUDY, '.pager a']]) {
      await page.goto(path);
      const el = page.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      await el.hover();
      await page.waitForTimeout(400);
      const s = await el.evaluate((e) => { const c = getComputedStyle(e); return { transform: c.transform, duration: c.transitionDuration, scroll: getComputedStyle(document.documentElement).scrollBehavior }; });
      expect(s.transform, `${path} ${sel}`).toBe('none');
      if (motion === 'reduce') {
        expect(s.duration, `${path} ${sel}`).toMatch(/^0s(, 0s)*$/);
        expect(s.scroll).toBe('auto');
      } else expect(s.scroll).toBe('smooth');
    }
    await ctx.close();
  });
}

test('AC-11: case-study context uses commas and the pager says Previous / Next', async ({ page }) => {
  await page.goto('/work/eval-suite/');
  await expect(page.locator('.context')).not.toContainText('·');
  await expect(page.locator('.pager small')).toHaveText(['Previous', 'Next']);
  await expect(page.locator('.card-link .arrow, a[href^="/work/"] .arrow')).toHaveCount(0);
});

// S06: site bar and hero facts follow design 4.1 / 5.4 (spec AC-3, AC-11).
for (const scheme of ['light', 'dark']) {
  test(`AC-11: hero facts have a CSS accent tick, no middle dot; bar links use body colour; home name has no underline (${scheme})`, async ({ browser, baseURL }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, colorScheme: scheme, baseURL });
    const page = await ctx.newPage();
    await page.goto('/');
    const s = await page.evaluate(() => {
      const accent = getComputedStyle(document.querySelector('.btn-primary')).backgroundColor;
      const facts = [...document.querySelectorAll('.facts li')].map((li) => { const b = getComputedStyle(li, '::before'); return { content: b.content, border: b.borderRightStyle, color: b.borderRightColor, width: b.borderRightWidth }; });
      return {
        accent, facts, text: document.querySelector('.facts').textContent,
        body: getComputedStyle(document.body).color,
        nav: [...document.querySelectorAll('.site-nav a')].map((a) => getComputedStyle(a).color),
        name: getComputedStyle(document.querySelector('.site-name')).textDecorationLine,
      };
    });
    expect(s.facts.length).toBeGreaterThan(0);
    for (const f of s.facts) {
      expect(f.border).not.toBe('none');
      expect(f.width).toBe('2px');
      expect(f.color).toBe(s.accent);
      expect(f.content).not.toContain('·');
    }
    expect(s.text).not.toContain('·');
    expect(s.nav.length).toBeGreaterThan(0);
    for (const c of s.nav) expect(c).toBe(s.body);
    expect(s.name).toBe('none');
    await ctx.close();
  });
}

// S07: case-study body and footer follow design 4.3 / 5.7 (spec AC-11, AC-6).
test('AC-11: case-study prose is <= 720px wide at 1440, h2 is 22px, Not published is a plain note box', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/slack-assistant/');
  const s = await page.evaluate(() => {
    const cs = (sel) => getComputedStyle(document.querySelector(sel));
    return {
      p: document.querySelector('section p').getBoundingClientRect().width,
      source: document.querySelector('.source').getBoundingClientRect().width,
      h2: cs('section h2').fontSize,
      np: cs('.not-published'), npBorder: cs('.not-published').borderLeftWidth, npRadius: cs('.not-published').borderTopLeftRadius,
      npBg: cs('.not-published').backgroundColor, surface2: (() => { const e = document.createElement('i'); e.style.background = 'var(--surface-2)'; document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })(),
      transform: cs('.not-published h2').textTransform,
    };
  });
  expect(s.p).toBeLessThanOrEqual(720);
  expect(s.source).toBeLessThanOrEqual(720);
  expect(s.h2).toBe('22px');
  expect(s.npBorder).toBe('0px');
  expect(s.transform).toBe('none');
  expect(s.npRadius).toBe('12px');
  expect(s.npBg).toBe(s.surface2);
});

test('AC-11/AC-6: footer link group ends at the right edge of main at 1440 on /, /work/ and a case study; no middle dots', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/', '/work/', '/work/slack-assistant/']) {
    await page.goto(path);
    const e = await page.evaluate(() => ({
      main: document.querySelector('main').getBoundingClientRect().right,
      links: document.querySelector('.site-footer .foot-links').getBoundingClientRect().right,
      linkLeft: document.querySelector('.site-footer .foot-links').getBoundingClientRect().left,
      textRight: document.querySelector('.site-footer .foot-left').getBoundingClientRect().right,
      text: document.querySelector('.site-footer').textContent,
    }));
    expect(Math.abs(e.links - e.main), `${path} footer links right edge`).toBeLessThanOrEqual(1);
    expect(e.textRight, `${path} left block sits left of links`).toBeLessThan(e.linkLeft);
    expect(e.text).not.toContain('·');
  }
});

test('AC-11: footer stacks on phones', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const e = await page.evaluate(() => ({ l: document.querySelector('.foot-left').getBoundingClientRect().bottom, r: document.querySelector('.foot-right').getBoundingClientRect().top }));
  expect(e.r).toBeGreaterThanOrEqual(e.l);
});
