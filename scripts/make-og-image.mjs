// Renders public/og-image.png (1200x630, text only) from content.mjs with Playwright.
// Run after changing the name/title: `source ~/.local/share/browser-libs/env.sh; node scripts/make-og-image.mjs`.
// The PNG is committed so the build itself needs no browser. It carries no text chunks.
import { chromium } from '@playwright/test';
import { content } from '../src/content.mjs';
import { esc } from '../src/lib.mjs';

const { person } = content;
const html = `<!doctype html><html><body><main>
<p class="mono">QA since 2012</p><h1>${esc(person.name)}</h1><p class="t">${esc(person.title)}</p>
<p class="l">${esc(person.locality)}, ${esc(person.country)}</p></main></body></html>`;
const css = `body{margin:0;width:1200px;height:630px;background:#FBFBF9;color:#1A1D21;font-family:system-ui,sans-serif;display:flex;align-items:center}
main{padding:0 96px;border-left:16px solid #0B6E4F;margin-left:64px}
h1{font-size:96px;margin:0 0 16px;line-height:1.05}.t{font-size:44px;margin:0 0 24px}.l{font-size:32px;color:#4A5361;margin:0}
.mono{font-family:ui-monospace,monospace;color:#0B6E4F;font-size:28px;margin:0 0 16px}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.addStyleTag({ content: css });
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
console.log('wrote public/og-image.png');
