// Theme toggle and visual polish (S03): AC-11 JS-off follows the system, AC-12 toggle cycle,
// persistence, storage throwing and no flash, AC-13 written-once dark tokens, AC-14 axe in
// toggled states, AC-15 reduced motion, design v2 §1/§2.4/§3/§4 header, cards, card link, facts.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const LIGHT_BG = '#FBFBF9';
const DARK_BG = '#0F1419';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// e2e.sh builds before Playwright runs, so dist/sitemap.xml is the page list (as in pages.spec).
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const PAGES = [...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname), '/404.html'];

const toggle = (page) => page.locator('header.site-header [data-theme-toggle]');
const status = (page) => page.locator('header.site-header [role="status"][data-theme-status]');
const cssVar = (page, name) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toUpperCase(), name);
const dataTheme = (page) => page.evaluate(() => document.documentElement.getAttribute('data-theme'));
const bodyBg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/** Errors and CSP messages printed to the console or thrown on the page. */
function watchConsole(page) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || /content security policy/i.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Click the toggle until its label says `Theme: <name>`. */
async function setTheme(page, name) {
  for (let i = 0; i < 3 && (await toggle(page).textContent()).trim() !== `Theme: ${name}`; i++) await toggle(page).click();
  await expect(toggle(page)).toHaveText(`Theme: ${name}`);
}

/** RGB of the top-left pixel of a PNG (the first pixel of row 0 is unfiltered under every filter type). */
function firstPixel(png) {
  let pos = 8;
  const idat = [];
  let channels = 3;
  while (pos < png.length) {
    const len = png.readUInt32BE(pos);
    const type = png.toString('ascii', pos + 4, pos + 8);
    const data = png.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') channels = { 2: 3, 6: 4 }[data[9]];
    if (type === 'IDAT') idat.push(data);
    pos += 12 + len;
  }
  expect(channels, 'RGB or RGBA screenshot').toBeTruthy();
  const raw = inflateSync(Buffer.concat(idat));
  return [raw[1], raw[2], raw[3]];
}

for (const scheme of ['light', 'dark']) {
  test(`AC-11: with JS off and a ${scheme} system scheme, --bg is the ${scheme} value and the toggle is not visible`, async ({ browser, baseURL }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, javaScriptEnabled: false, colorScheme: scheme, baseURL });
    const p = await ctx.newPage();
    for (const path of PAGES) {
      await p.goto(path);
      expect(await cssVar(p, '--bg'), `${path} --bg`).toBe(scheme === 'dark' ? DARK_BG : LIGHT_BG);
      expect(await bodyBg(p), `${path} body`).toBe(rgb(scheme === 'dark' ? DARK_BG : LIGHT_BG));
      await expect(toggle(p), path).toHaveCount(1);
      await expect(toggle(p), path).toBeHidden();
      expect(await dataTheme(p), path).toBeNull();
    }
    await ctx.close();
  });
}

test('AC-12: the toggle cycles Auto -> Light -> Dark -> Auto, sets data-theme and announces the state politely', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  await expect(toggle(page)).toHaveText('Theme: Auto');
  await expect(toggle(page)).toHaveAccessibleName('Theme: Auto');
  await expect(toggle(page)).toHaveAttribute('type', 'button');
  await expect(status(page)).toHaveText('');
  expect(await dataTheme(page)).toBeNull();
  // The live region is polite: role="status" (implicit aria-live="polite"), never assertive.
  expect(await status(page).getAttribute('aria-live')).not.toBe('assertive');

  const steps = [['Light', 'light', LIGHT_BG], ['Dark', 'dark', DARK_BG], ['Auto', null, LIGHT_BG]];
  for (const [label, attr, bg] of steps) {
    await toggle(page).click();
    await expect(toggle(page)).toHaveText(`Theme: ${label}`);
    await expect(toggle(page)).toHaveAccessibleName(`Theme: ${label}`);
    expect(await dataTheme(page), label).toBe(attr);
    expect(await cssVar(page, '--bg'), label).toBe(bg);
    await expect(status(page)).toHaveText(`Theme set to ${label}`);
    expect(await page.evaluate(() => localStorage.getItem('theme')), label).toBe(attr);
  }
  expect(await page.evaluate(() => document.querySelectorAll('[style]').length), 'toggling adds no style attribute').toBe(0);
  expect(errors).toEqual([]);
});

test('AC-12: Auto follows a dark system scheme; Light overrides it', async ({ browser, baseURL }, info) => {
  const ctx = await browser.newContext({ ...info.project.use, colorScheme: 'dark', baseURL });
  const p = await ctx.newPage();
  await p.goto('/');
  await expect(toggle(p)).toHaveText('Theme: Auto');
  expect(await cssVar(p, '--bg')).toBe(DARK_BG);
  await toggle(p).click();
  expect(await dataTheme(p)).toBe('light');
  expect(await cssVar(p, '--bg')).toBe(LIGHT_BG);
  await expect(p.locator('body'), 'after the --dur body transition').toHaveCSS('background-color', rgb(LIGHT_BG));
  await ctx.close();
});

test('AC-12: the choice survives a reload and a navigation to every page in the sitemap and /404.html', async ({ page }) => {
  for (const [name, attr, bg] of [['Dark', 'dark', DARK_BG], ['Light', 'light', LIGHT_BG]]) {
    await page.goto('/');
    await setTheme(page, name);
    await page.reload();
    await expect(toggle(page)).toHaveText(`Theme: ${name}`);
    expect(await dataTheme(page), `${name} after reload`).toBe(attr);
    for (const path of PAGES) {
      await page.goto(path);
      await expect(toggle(page), path).toHaveText(`Theme: ${name}`);
      expect(await dataTheme(page), path).toBe(attr);
      expect(await cssVar(page, '--bg'), path).toBe(bg);
    }
  }
  await page.goto('/404.html');
  await setTheme(page, 'Auto');
  await page.goto('/');
  await expect(toggle(page)).toHaveText('Theme: Auto');
  expect(await dataTheme(page)).toBeNull();
});

test('AC-12: with localStorage throwing, the toggle still cycles for the page view and the console has no errors', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('storage blocked', 'SecurityError'); } });
  });
  const errors = watchConsole(page);
  await page.goto('/');
  expect(await page.evaluate(() => { try { localStorage; return 'readable'; } catch { return 'throws'; } })).toBe('throws');
  await expect(toggle(page)).toHaveText('Theme: Auto');
  for (const [label, attr] of [['Light', 'light'], ['Dark', 'dark'], ['Auto', null]]) {
    await toggle(page).click();
    await expect(toggle(page)).toHaveText(`Theme: ${label}`);
    expect(await dataTheme(page), label).toBe(attr);
    await expect(status(page)).toHaveText(`Theme set to ${label}`);
  }
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('AC-12: stored Dark under a light system scheme is already dark at the first screenshot (no flash)', async ({ browser, baseURL }, info) => {
  const ctx = await browser.newContext({ ...info.project.use, colorScheme: 'light', baseURL });
  const p = await ctx.newPage();
  await p.goto('/');
  await p.evaluate(() => localStorage.setItem('theme', 'dark'));
  for (const path of PAGES) {
    await p.goto(path, { waitUntil: 'domcontentloaded' });
    const shot = await p.screenshot({ clip: { x: 0, y: 0, width: 1, height: 1 } });
    const [r, g, b] = firstPixel(shot);
    const want = [15, 20, 25]; // DARK_BG
    expect([r, g, b].every((v, i) => Math.abs(v - want[i]) <= 2), `${path}: top-left pixel rgb(${r}, ${g}, ${b})`).toBe(true);
  }
  await ctx.close();
});

test('AC-12: theme-init.js is a classic synchronous script in <head> before the stylesheet, at most 0.5 KB', async ({ page, request }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const head = await page.evaluate(() => {
      const kids = [...document.head.children];
      const s = document.head.querySelector('script[src="/assets/theme-init.js"]');
      const css = document.head.querySelector('link[rel="stylesheet"]');
      return s && {
        type: s.getAttribute('type'), async: s.hasAttribute('async'), defer: s.hasAttribute('defer'),
        before: kids.indexOf(s) < kids.indexOf(css), count: document.querySelectorAll('script[src="/assets/theme-init.js"]').length,
        module: !!document.querySelector('script[type="module"][src="/assets/theme.js"]'),
      };
    });
    expect(head, path).toEqual({ type: null, async: false, defer: false, before: true, count: 1, module: true });
  }
  const res = await request.get('/assets/theme-init.js');
  expect(res.status()).toBe(200);
  expect((await res.body()).length).toBeLessThanOrEqual(512);
});

test('AC-13: dark token values are written once in the stylesheet (no hand-copied duplicate block)', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'once per run');
  const css = await (await request.get('/assets/main.css')).text();
  for (const hex of ['#0F1419', '#161C23', '#1D252E', '#E6E9EE', '#A3ADBA', '#4CC38A', '#163428', '#5C6776', '#2A333D', '#1A2129', '#F0B45C', '#2E2414']) {
    const n = css.split(hex).length - 1;
    // #0F1419 is both --bg and --accent-contrast in dark (v1 values), so it appears twice, once per token.
    expect(n, hex).toBe(hex === '#0F1419' ? 2 : 1);
  }
  for (const [, name] of css.matchAll(/(--d-[\w-]+):/g)) expect(css.split(`${name}:`).length - 1, `${name} defined once`).toBe(1);
});

for (const name of ['Light', 'Dark']) {
  test(`AC-14: axe has no serious or critical violations with the theme set to ${name} by the toggle`, async ({ browser, baseURL }, info) => {
    test.skip(!['desktop-1440', 'phone-390'].includes(info.project.name), 'AC-14 widths: 390 and 1440');
    test.setTimeout(90_000); // 8 pages x axe x 3x full-page screenshot: ~27 s alone, over the 30 s default under load
    // The opposite system scheme, so the toggled state is what decides the colours.
    const ctx = await browser.newContext({ ...info.project.use, colorScheme: name === 'Dark' ? 'light' : 'dark', baseURL });
    const p = await ctx.newPage();
    await p.goto('/');
    await setTheme(p, name);
    for (const path of PAGES) {
      await p.goto(path);
      await expect(toggle(p)).toHaveText(`Theme: ${name}`);
      expect(await cssVar(p, '--bg')).toBe(name === 'Dark' ? DARK_BG : LIGHT_BG);
      const r = await new AxeBuilder({ page: p }).withTags(AXE_TAGS).analyze();
      const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(bad.map((v) => `${path} ${v.id}: ${v.nodes[0].html.slice(0, 80)}`)).toEqual([]);
      await p.screenshot({ path: info.outputPath(`theme-${name}${path.replace(/[^\w]+/g, '-')}${info.project.name}.png`), fullPage: true });
    }
    await ctx.close();
  });
}

/** Add a card link and a fact strip in the markup S04 will render, so their styles can be measured now. */
async function addSamples(page) {
  await page.evaluate(() => {
    const card = document.querySelector('.card');
    const a = document.createElement('a');
    a.className = 'card-link';
    a.href = '#';
    a.append('Read the case study ');
    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    a.append(arrow);
    card.append(a);
    const dl = document.createElement('dl');
    dl.className = 'fact-strip';
    dl.innerHTML = [['7', 'projects'], ['up to 8', 'workers'], ['65', 'questions'], ['56', 'bugs']]
      .map(([v, l]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('');
    card.parentElement.after(dl);
  });
}

test('AC-15: with reduced motion, durations are 0s on cards, buttons and links, hover does not transform, scroll is auto', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'hover needs a mouse');
  for (const motion of ['no-preference', 'reduce']) {
    const ctx = await browser.newContext({ ...info.project.use, reducedMotion: motion, baseURL });
    const p = await ctx.newPage();
    await p.goto('/');
    await addSamples(p);
    const timing = await p.evaluate(() => ['.card', '.btn', '.theme-toggle', 'a', 'a.card-link[href="#"]', 'a.card-link[href="#"] .arrow', 'body'].map((sel) => {
      const cs = getComputedStyle(document.querySelector(sel));
      return `${sel} ${cs.transitionDuration} ${cs.animationDuration}`;
    }));
    const card = p.locator('.card').first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await p.waitForTimeout(400); // longer than --dur, so a running transition has finished
    const cardTransform = await card.evaluate((e) => getComputedStyle(e).transform);
    await p.locator('a.card-link[href="#"]').hover();
    await p.waitForTimeout(400);
    const arrowTransform = await p.locator('a.card-link[href="#"] .arrow').evaluate((e) => getComputedStyle(e).transform);
    const scroll = await p.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    if (motion === 'reduce') {
      for (const t of timing) expect(t, t).toMatch(/ 0s(, 0s)* 0s(, 0s)*$/);
      expect(cardTransform).toBe('none');
      expect(arrowTransform).toBe('none');
      expect(scroll).toBe('auto');
    } else {
      // The same checks can fail: without the preference the card lifts 2px and the arrow nudges 2px.
      expect(cardTransform).toBe('matrix(1, 0, 0, 1, 0, -2)');
      expect(arrowTransform).toBe('matrix(1, 0, 0, 1, 2, 0)');
      expect(scroll).toBe('smooth');
      expect(timing.find((t) => t.startsWith('.card '))).not.toMatch(/^\.card 0s/);
    }
    await ctx.close();
  }
});

for (const scheme of ['light', 'dark']) {
  test(`design §4: site header has a solid --bg, a 1px --rule border, wraps without horizontal scroll, toggle >= 44x44 (${scheme})`, async ({ browser, baseURL }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, colorScheme: scheme, baseURL });
    const p = await ctx.newPage();
    for (const path of PAGES) {
      await p.goto(path);
      await expect(toggle(p)).toBeVisible();
      const h = await p.evaluate(() => {
        const header = document.querySelector('header.site-header');
        const cs = getComputedStyle(header);
        const root = getComputedStyle(document.documentElement);
        const probe = (v) => { const d = document.createElement('div'); d.className = 'sr-only'; d.style.color = v; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
        const t = document.querySelector('[data-theme-toggle]').getBoundingClientRect();
        const kids = [...header.children].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect());
        return {
          bg: cs.backgroundColor, wantBg: probe(root.getPropertyValue('--bg')),
          border: `${cs.borderBottomWidth} ${cs.borderBottomStyle} ${cs.borderBottomColor}`, wantBorder: `1px solid ${probe(root.getPropertyValue('--rule'))}`,
          position: cs.position, toggle: [t.width, t.height],
          scroll: document.documentElement.scrollWidth - window.innerWidth,
          inside: kids.every((r) => r.left >= 0 && r.right <= window.innerWidth + 0.5),
        };
      });
      expect(h.bg, path).toBe(h.wantBg);
      expect(h.border, path).toBe(h.wantBorder);
      expect(h.position, `${path}: not sticky`).toBe('static');
      expect(h.toggle[0], `${path} toggle width`).toBeGreaterThanOrEqual(44);
      expect(h.toggle[1], `${path} toggle height`).toBeGreaterThanOrEqual(44);
      expect(h.scroll, path).toBeLessThanOrEqual(0);
      expect(h.inside, `${path}: header items inside the viewport`).toBe(true);
    }
    await ctx.close();
  });
}

test('design §1/§2.4: cards have an edge and lift on hover; .card-link is a 44px affordance; fact strips use --fs-fact mono', async ({ page }, info) => {
  await page.goto('/');
  await addSamples(page);
  const s = await page.evaluate(() => {
    const card = getComputedStyle(document.querySelector('.card'));
    const link = getComputedStyle(document.querySelector('a.card-link[href="#"]'));
    const dd = getComputedStyle(document.querySelector('.fact-strip dd'));
    const probe = document.createElement('div');
    probe.className = 'sr-only';
    document.body.append(probe);
    probe.style.fontSize = 'var(--fs-fact)';
    const fact = getComputedStyle(probe).fontSize;
    probe.style.fontFamily = 'var(--font-mono)';
    const mono = getComputedStyle(probe).fontFamily;
    probe.remove();
    return {
      edge: `${card.borderTopWidth} ${card.borderTopStyle}`, radius: card.borderTopLeftRadius,
      link: { h: document.querySelector('a.card-link[href="#"]').getBoundingClientRect().height, weight: link.fontWeight, deco: link.textDecorationLine },
      dd: { size: dd.fontSize, family: dd.fontFamily, weight: dd.fontWeight }, fact, mono,
      tiles: getComputedStyle(document.querySelector('.fact-strip')).gridTemplateColumns.split(' ').length,
    };
  });
  expect(s.edge).toBe('1px solid');
  expect(s.radius).toBe('10px');
  expect(s.link.h).toBeGreaterThanOrEqual(44);
  expect(s.link.weight).toBe('600');
  expect(s.link.deco).toBe('none');
  expect(s.dd).toEqual({ size: s.fact, family: s.mono, weight: '700' });
  expect(s.tiles, '2 tiles per row under 768, up to 4 from 768').toBe(info.project.name.startsWith('phone') ? 2 : 4);
  if (info.project.name === 'desktop-1440') {
    await page.locator('a.card-link[href="#"]').hover();
    await expect(page.locator('a.card-link[href="#"]')).toHaveCSS('text-decoration-line', 'underline');
  }
});
