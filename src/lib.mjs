// Small pure helpers shared by the renderers. No dependencies.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for HTML text and attribute contexts. */
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ESC[c]);
}

/** Format 'YYYY-MM' as the CV's 'MM/YYYY'; null means 'present'. */
export function cvDate(ym) {
  if (ym === null) return 'present';
  const [y, m] = ym.split('-');
  return `${m}/${y}`;
}

/** 'MM/YYYY – MM/YYYY' with an en dash, as in the CV. */
export function cvRange(period) {
  return `${cvDate(period.start)} – ${cvDate(period.end)}`;
}

/** External link attributes: every link to another origin gets noopener noreferrer. */
export function extLink(href, text, cls = '') {
  return `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" rel="noopener noreferrer">${esc(text)}</a>`;
}

/** JSON for a <script type="application/ld+json"> block; '<' escaped so it cannot close the tag. */
export function jsonForScript(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
