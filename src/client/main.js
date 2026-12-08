// Progressive enhancement only: the page is complete without this file.
// Loaded as <script type="module" src="/assets/main.js"> (deferred by default, CSP script-src 'self').
import { matchRoles, resultLine } from './filter-core.js';

for (const el of document.querySelectorAll('[data-js-only]')) el.hidden = false;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// --- Scroll-spy: aria-current on the "On this page" link of the section in view (About = the hero).
const links = $$('nav[aria-label="On this page"] a[href^="#"]');
const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
if (sections.length) {
  let current;
  let clicked; // link just clicked: the bottom of the page can't scroll the last few sections to the top band
  const update = () => {
    // At the bottom the last section (Contact) is current: it is too short to reach the top band.
    const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    let id = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= innerHeight * 0.3) id = s.id;
    if (bottom) id = clicked || sections[sections.length - 1].id;
    if (id === current) return;
    current = id;
    for (const a of links) {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, () => (clicked = ''), { passive: true, capture: true });
  for (const a of links) a.addEventListener('click', () => (clicked = a.getAttribute('href').slice(1)));
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// --- Filter by tool + compact view.
const experience = $('#experience');
const roleEls = $$('.role', experience);
const roleData = roleEls.map((el) => ({ id: el.id.replace(/^role-/, ''), tags: el.dataset.tags ? el.dataset.tags.split('|') : [] }));
const chips = $$('.chip', experience);
const showAll = $('[data-show-all]', experience);
const result = $('[data-result]', experience);

function applyFilter(chip) {
  const tags = chip ? chip.dataset.tags.split('|') : null;
  const ids = new Set(matchRoles(roleData, tags));
  for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
  for (const el of roleEls) {
    const id = el.id.replace(/^role-/, '');
    const on = ids.has(id);
    if (chip) el.dataset.match = String(on);
    else delete el.dataset.match;
    $('[data-status]', el).hidden = !chip || on;
    const stripItem = $(`.strip-list li[data-role="${id}"]`, experience);
    if (stripItem) {
      if (chip) stripItem.dataset.match = String(on);
      else delete stripItem.dataset.match;
    }
  }
  showAll.hidden = !chip;
  result.textContent = chip ? resultLine(ids.size, roleData.length, chip.dataset.chip) : '';
}

for (const chip of chips) {
  chip.addEventListener('click', () => applyFilter(chip.getAttribute('aria-pressed') === 'true' ? null : chip));
}
showAll.addEventListener('click', () => applyFilter(null));

const toggle = $('[data-view-toggle]', experience);
toggle.addEventListener('click', () => {
  const compact = toggle.getAttribute('aria-pressed') !== 'true';
  toggle.setAttribute('aria-pressed', String(compact));
  toggle.textContent = compact ? 'Detailed view' : 'Compact view';
  if (compact) experience.dataset.view = 'compact';
  else delete experience.dataset.view;
});

// --- Copy email. Falls back silently to the mailto link.
const copyBtn = $('[data-copy-email]');
const status = $('[data-copy-status]');
if (copyBtn && navigator.clipboard) {
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('a.email').textContent.trim());
      copyBtn.textContent = 'Copied';
      status.textContent = 'Email address copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy email';
        status.textContent = '';
      }, 2000);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  });
} else if (copyBtn) {
  copyBtn.hidden = true;
}
