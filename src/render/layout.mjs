// Page shell shared by every HTML page (architecture 4.2): <html>, head(), skip link,
// one site header with the nav built from the page modules' nav(), the optional section nav,
// <main class="wrap">, footer. The frame is only .wrap (ADR-0001): no wrapper div, nothing beside <main>.
// Rules: no inline <script> except the JSON-LD data block, no style attributes, no handlers.
import { esc } from '../lib.mjs';
import { head } from './seo.mjs';

/** One site-nav link. aria-current="page" when it points at the page being rendered. */
function navLink(item, path) {
  // `section` items (e.g. /work/) are also current on their child pages.
  const current = item.href === path || (item.section && path.startsWith(item.href)) ? ' aria-current="page"' : '';
  return `<li><a href="${esc(item.href)}"${current}>${esc(item.label)}</a></li>`;
}

/** Download arrow for the bar's CV button (comma-separated path numbers, see THEME_ICON). */
export const DL_ICON = '<svg class="dl-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12,4v11M7,10l5,5,5-5M5,20h14"/></svg>';

/** A `download` nav item (the CV) as the bar's outlined button, after the nav (architecture 4.2).
 *  `detail` is visually hidden: the label stays short, the accessible name and textContent keep the size. */
function cvLink(item) {
  const type = item.type ? ` type="${esc(item.type)}"` : '';
  const detail = item.detail ? `<span class="sr-only"> ${esc(item.detail)}</span>` : '';
  return `<a class="btn btn-outline btn-cv" href="${esc(item.href)}" download${type}>${DL_ICON}${esc(item.label)}${detail}</a>`;
}

/** Theme toggle icons (design v2 §3): half circle = Auto, sun = Light, moon = Dark. CSS shows the one
 *  matching the button's data-state. Path numbers are comma-separated: space-separated digit
 *  runs look like phone numbers to the privacy scan. Decorative: the visible text is the accessible name. */
const THEME_ICON = '<svg class="theme-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">'
  + '<g class="i-auto"><circle cx="12" cy="12" r="8"/><path d="M12,4a8,8,0,0,1,0,16z" class="fill"/></g>'
  + '<g class="i-light"><circle cx="12" cy="12" r="4"/><path d="M12,2v3M12,19v3M2,12h3M19,12h3M4.9,4.9l2.1,2.1M17,17l2.1,2.1M4.9,19.1L7,17M17,7l2.1-2.1"/></g>'
  + '<g class="i-dark"><path d="M20,14.5A8,8,0,0,1,9.5,4A8,8,0,1,0,20,14.5z"/></g></svg>';

/** The theme toggle: hidden until theme.js wires it (JS off = follows the system scheme, AC-11),
 *  plus the polite live region that announces a change. */
const themeToggle = () => `<button type="button" class="btn theme-toggle" data-theme-toggle data-js-only hidden>${THEME_ICON}<span data-theme-label>Theme: Auto</span></button>
<span class="sr-only" role="status" data-theme-status></span>`;

/** The site header (#top, the "Back to top" target): one framed bar with the name, the site nav
 *  (module order), the CV button, the theme toggle. */
export function siteHeader(ctx, path) {
  const home = path === '/' ? ' aria-current="page"' : '';
  const all = ctx.nav || [];
  const items = all.filter((i) => !i.download).map((item) => navLink(item, path)).join('');
  const cv = all.filter((i) => i.download).map(cvLink).join('');
  return `<header class="site-header" id="top">
<div class="wrap bar">
<a class="site-name" href="/"${home}>${esc(ctx.content.person.name)}</a>
<nav class="site-nav" aria-label="Site"><ul>${items}</ul></nav>
${cv}
${themeToggle()}
</div>
</header>`;
}

/** The sticky "On this page" row (home only, architecture 4.3). */
export function sectionNav(sections) {
  const items = sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.label)}</a></li>`).join('');
  return `<nav class="section-nav" aria-label="On this page"><div class="wrap"><ul>${items}</ul></div></nav>`;
}

export function siteFooter(content) {
  const d = new Date(`${content.updated}T00:00:00Z`);
  const month = d.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `<footer class="site-footer"><div class="wrap">
<div class="foot-left"><p>Personal data here is limited to the public CV: city, work permit, a public email and profile links. No cookies, no tracking.</p>
<p>Last updated: <time datetime="${esc(content.updated)}">${esc(month)}</time></p></div>
<div class="foot-right"><p class="foot-links"><a href="#top">Back to top</a><a href="/llms.txt">llms.txt</a><a href="/index.md">Plain-text version</a></p>
<p>© ${d.getUTCFullYear()} ${esc(content.person.name)}</p></div>
</div></footer>`;
}

/**
 * Full HTML document for one page.
 * @param {object} ctx  build context ({ content, siteUrl, nav, cv })
 * @param {object} o
 * @param {string} o.path         URL path, e.g. '/' or '/work/agent-fleet/' (canonical = siteUrl + path)
 * @param {string} o.title        <title>, at most 70 characters
 * @param {string} o.description  meta description, at most 160 characters
 * @param {string} o.body         HTML of the <main> contents
 * @param {object} [o.jsonLd]     JSON-LD object (omitted for 404)
 * @param {string} [o.ogType]     'profile' | 'article' | 'website' (default)
 * @param {string[]} [o.scripts]  extra module scripts this page loads, e.g. ['/assets/main.js'];
 *                                every page also gets theme-init.js (classic, before the CSS) and theme.js
 * @param {boolean} [o.noindex]   404
 * @param {string} [o.mainClass]  class on <main> for page-scoped CSS
 * @param {{id: string, label: string}[]} [o.sections]  in-page sections: renders the sticky "On this page" row (home)
 */
export function layout(ctx, { path, title, description, body, jsonLd, ogType, scripts = [], noindex = false, mainClass = '', sections }) {
  const { content, siteUrl } = ctx;
  return `<!doctype html>
<html lang="en">
<head>
${head(content, siteUrl, { title, description, path, noindex, jsonLd, ogType, headScripts: ['/assets/theme-init.js'], scripts: ['/assets/theme.js', ...scripts] })}
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
${siteHeader(ctx, path)}
${sections ? `${sectionNav(sections)}\n` : ''}<main id="content" tabindex="-1" class="wrap${mainClass ? ` ${esc(mainClass)}` : ''}">
${body}
</main>
${siteFooter(content)}
</body>
</html>
`;
}
