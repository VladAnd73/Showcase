// Page shell shared by every HTML page (architecture 4.2): <html>, head(), skip link,
// one site header with the nav built from the page modules' nav(), <main>, footer.
// Rules: no inline <script> except the JSON-LD data block, no style attributes, no handlers.
import { esc } from '../lib.mjs';
import { head } from './seo.mjs';

/** One site-header link. aria-current="page" when it points at the page being rendered. */
function navLink(item, path) {
  // `section` items (e.g. /work/) are also current on their child pages.
  const current = item.href === path || (item.section && path.startsWith(item.href)) ? ' aria-current="page"' : '';
  const dl = item.download ? ' download' : '';
  const type = item.type ? ` type="${esc(item.type)}"` : '';
  return `<li><a href="${esc(item.href)}"${current}${dl}${type}>${esc(item.label)}</a></li>`;
}

/** The site header: home link with the name, then the site nav (module order). */
export function siteHeader(ctx, path) {
  const home = path === '/' ? ' aria-current="page"' : '';
  const items = (ctx.nav || []).map((item) => navLink(item, path)).join('');
  return `<header class="site-header">
<a class="site-name" href="/"${home}>${esc(ctx.content.person.name)}</a>
<nav aria-label="Site"><ul>${items}</ul></nav>
</header>`;
}

export function siteFooter(content) {
  const d = new Date(`${content.updated}T00:00:00Z`);
  const month = d.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `<footer class="site-footer">
<p>Last updated: <time datetime="${esc(content.updated)}">${esc(month)}</time></p>
<p>No cookies, no tracking.</p>
<p><a href="/llms.txt">llms.txt</a> · <a href="/index.md">Plain-text version</a></p>
<p>© ${d.getUTCFullYear()} ${esc(content.person.name)}</p>
</footer>`;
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
 * @param {string[]} [o.scripts]  module scripts this page loads, e.g. ['/assets/main.js']
 * @param {boolean} [o.noindex]   404
 * @param {string} [o.mainClass]  class on <main> for page-scoped CSS
 * @param {string} [o.before]     HTML placed before <main> in a two-column layout (home's identity column)
 */
export function layout(ctx, { path, title, description, body, jsonLd, ogType, scripts = [], noindex = false, mainClass = '', before = '' }) {
  const { content, siteUrl } = ctx;
  return `<!doctype html>
<html lang="en">
<head>
${head(content, siteUrl, { title, description, path, noindex, jsonLd, ogType, scripts })}
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
${siteHeader(ctx, path)}
<div class="layout${before ? ' layout-split' : ''}">
${before}<main id="content" tabindex="-1"${mainClass ? ` class="${esc(mainClass)}"` : ''}>
${body}
</main>
${siteFooter(content)}
</div>
</body>
</html>
`;
}
