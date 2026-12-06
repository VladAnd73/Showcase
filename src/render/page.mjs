// Home and 404 page bodies (the shell is layout.mjs). src/pages/home.mjs turns them into outputs.
// Rules: no inline <script> except the JSON-LD data block, no inline style attributes,
// no inline event handlers. JS-only controls carry `hidden` + `data-js-only`.
import { esc, cvDate, cvRange, extLink } from '../lib.mjs';
import { jsonLd } from './seo.mjs';
import { layout } from './layout.mjs';

const NAV = [
  ['ai-work', 'AI work'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
];

function nav() {
  return `<nav aria-label="Sections"><ul>${NAV.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join('')}</ul></nav>`;
}

const time = (ym) => (ym ? `<time datetime="${esc(ym)}">${esc(cvDate(ym))}</time>` : 'present');
const periodsHtml = (r) => r.periods.map((p) => `${time(p.start)} – ${time(p.end)}`).join(' and ');

function role(r) {
  const tags = r.tags.length ? `<ul class="tags" aria-label="Tools">${r.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  return `<article class="role" id="role-${esc(r.id)}" data-tags="${esc(r.tags.join('|'))}">
<p class="role-meta"><span class="role-dates">${periodsHtml(r)}</span><span class="role-loc">${esc(r.location)}</span></p>
<div class="role-body">
<h3>${esc(r.title)}</h3>
<p class="role-employer">${esc(r.employer)}</p>
<p class="role-status" data-status hidden>Not matching</p>
<ul class="role-bullets">${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
${r.note ? `<p class="role-note">${esc(r.note)}</p>` : ''}
${tags}
</div>
</article>`;
}

/** Career strip: one row per role with an inline-SVG bar over a 2012..now axis (no style attributes). */
function careerStrip(content) {
  const START = 2012;
  const now = new Date(`${content.updated}T00:00:00Z`);
  const endYear = now.getUTCFullYear() + (now.getUTCMonth() + 1) / 12;
  const span = endYear - START;
  const pos = (ym) => {
    if (ym === null) return span;
    const [y, m] = ym.split('-').map(Number);
    return y + (m - 1) / 12 - START;
  };
  const pct = (v) => ((v / span) * 100).toFixed(2);
  const rows = content.roles.map((r) => {
    const bars = r.periods
      .map((p) => {
        const x = pos(p.start);
        const w = Math.max(pos(p.end) - x, 0.12);
        return `<rect x="${pct(x)}" width="${pct(w)}" y="0" height="10" rx="1"${p.end === null ? ' class="current"' : ''}/>`;
      })
      .join('');
    const dates = r.periods.map(cvRange).join(' · ');
    return `<li data-role="${esc(r.id)}"><a href="#role-${esc(r.id)}"><span class="strip-name">${esc(r.employer)}</span><span class="strip-dates">${esc(dates)}</span><svg class="strip-bar" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">${bars}</svg></a></li>`;
  });
  const ticks = [];
  for (let y = START; y <= Math.floor(endYear); y += 2) ticks.push(y);
  return `<div class="strip"><h3 class="strip-title">Career at a glance</h3>
<ol class="strip-list">${rows.join('')}</ol>
<p class="strip-axis" aria-hidden="true">${ticks.map((y) => `<span>${y}</span>`).join('')}</p></div>`;
}

function controls(content) {
  const chips = content.filters
    .map((f) => `<button type="button" class="chip" aria-pressed="false" data-chip="${esc(f.label)}" data-tags="${esc(f.tags.join('|'))}">${esc(f.label)}</button>`)
    .join('\n');
  return `<div class="toolbar" data-js-only hidden>
<div role="group" aria-label="Filter roles by tool" class="chips"><span class="toolbar-label">Filter by tool</span>
${chips}
<button type="button" class="btn btn-small" data-show-all hidden>Show all</button></div>
<button type="button" class="btn btn-small" data-view-toggle aria-pressed="false">Compact view</button>
<p class="result-line" data-result aria-live="polite"></p>
</div>`;
}

function boldify(text, bold) {
  let out = esc(text);
  for (const b of bold) out = out.replace(esc(b), (m) => `<strong class="num">${m}</strong>`);
  return out;
}

function headlines(content) {
  return `<dl class="tiles">${content.headlines.map((h) => `<div class="tile"><dt>${esc(h.label)}</dt><dd>${esc(h.number)}</dd></div>`).join('')}</dl>
<p class="tiles-caption">${esc(content.headlinesCaption)}</p>`;
}

function aiWork(content) {
  const card = (c) => {
    const tags = c.tags.length ? `<ul class="tags" aria-label="Tools">${c.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
    const more = c.caseStudy ? `<p><a class="card-link" href="/work/${esc(c.caseStudy)}/" aria-label="Read the case study: ${esc(c.title)}">Read the case study<span aria-hidden="true"> →</span></a></p>` : '';
    return `<article class="card"><h3>${esc(c.title)}</h3><p>${boldify(c.text, c.bold)}</p>${tags}${more}</article>`;
  };
  return `<p class="lead-in">${esc(content.aiIntro)}</p>
<div class="cards">${content.aiWork.map(card).join('')}</div>
<p>How these agents are organised, gated and checked: <a href="/ai-agents/">AI agents page →</a></p>
<p><a href="#role-homekey">Full Homekey.ai role, including the infrastructure migration, CI, Cypress and K6 work</a></p>`;
}

function skills(content) {
  const byId = Object.fromEntries(content.roles.map((r) => [r.id, r]));
  const item = (i) => {
    const used = i.usedAt.length
      ? ` <span class="used-at">Used at ${i.usedAt.map((id) => `<a href="#role-${esc(id)}">${esc(byId[id].employer)}</a>`).join(', ')}</span>`
      : '';
    return `<li><span class="skill-name">${esc(i.name)}</span>${used}</li>`;
  };
  return `<div class="skill-groups">${content.skills.map((g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><ul>${g.items.map(item).join('')}</ul></div>`).join('')}</div>`;
}

function education(content) {
  const { languages } = content;
  const edu = content.education
    .map((e) => `<p><strong>${esc(e.title)}</strong><br>${esc(e.school)}, <span class="mono">${esc(e.years)}</span><br>${esc(e.detail)}.</p>`)
    .join('');
  const cefr = languages.english.map(([k, v]) => `<li>${esc(k)} <span class="mono">${esc(v)}</span></li>`).join('');
  return `<div class="edu-grid"><div><h3>Education</h3>${edu}</div>
<div><h3>Languages</h3><dl class="langs"><dt>${esc(languages.native[0])}</dt><dd>native</dd><dt>English</dt><dd><ul class="cefr">${cefr}</ul><span class="muted">CEFR levels</span></dd></dl></div></div>`;
}

/** Home's identity column: the in-page section nav (one site header per page, design §6). */
export function identity() {
  return `<div class="identity" id="top">
${nav()}
</div>
`;
}

/** Link text for the CV PDF, shared by the header (src/pages/cv.mjs), the hero and the contact section (spec 7.4). */
export const cvLabel = (cv) => `Download CV (PDF, ${cv.kb} KB)`;

/** The CV download button, or nothing before the CV module has set ctx.cv. */
const cvButton = (cv) => (cv ? `<a class="btn" href="${esc(cv.href)}" download type="application/pdf">${esc(cvLabel(cv))}</a>` : '');

/** <main> contents of the home page. cv = ctx.cv (null in tests without the CV module). */
export function homeBody(content, cv = null) {
  const { person, contact } = content;
  return `<section class="hero" aria-labelledby="hero-title">
<h1 id="hero-title">${esc(person.name)}</h1>
<p class="title-line">${esc(person.title)}</p>
<ul class="facts"><li>${esc(person.locality)}, ${esc(person.country)}</li><li>${esc(person.permit)}</li><li>QA since 2012</li></ul>
<p class="contact-buttons">
<a class="btn btn-primary" href="mailto:${esc(contact.email)}">Email</a>
${cvButton(cv)}
${extLink(contact.linkedin, 'LinkedIn', 'btn')}
${extLink(contact.github, 'GitHub', 'btn')}
</p>
<p class="summary">${esc(person.summary)}</p>
${headlines(content)}
</section>
<section id="ai-work" aria-labelledby="ai-work-title"><h2 id="ai-work-title">AI agent work at Homekey.ai</h2>
${aiWork(content)}
</section>
<section id="experience" aria-labelledby="experience-title"><h2 id="experience-title">Experience</h2>
${careerStrip(content)}
${controls(content)}
<div class="roles">
${content.roles.map(role).join('\n')}
</div>
</section>
<section id="skills" aria-labelledby="skills-title"><h2 id="skills-title">Skills</h2>
${skills(content)}
</section>
<section id="education" aria-labelledby="education-title"><h2 id="education-title">Education and languages</h2>
${education(content)}
</section>
<section id="contact" aria-labelledby="contact-title"><h2 id="contact-title">Contact</h2>
<p>Email is the fastest way to reach me.</p>
<p><a class="email" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a> <button type="button" class="btn btn-small" data-js-only data-copy-email hidden>Copy email</button> <span class="copy-status" role="status" data-copy-status></span></p>
<p class="contact-buttons">${cvButton(cv)}${extLink(contact.linkedin, 'LinkedIn', 'btn')}${extLink(contact.github, 'GitHub', 'btn')}</p>
<p class="muted">${esc(person.locality)}, ${esc(person.country)} · ${esc(person.permit)}</p>
</section>`;
}

/** layout() options for / (architecture 4.2). */
export function homePage(ctx) {
  const { content, siteUrl } = ctx;
  return {
    path: '/',
    title: content.seo.title,
    description: content.seo.description,
    body: homeBody(content, ctx.cv),
    jsonLd: jsonLd(content, siteUrl),
    ogType: 'profile',
    scripts: ['/assets/main.js'],
    before: identity(),
  };
}

/** layout() options for /404.html. */
export function notFoundPage(ctx) {
  return {
    path: '/404.html',
    title: `Page not found | ${ctx.content.person.name}`,
    description: 'This page does not exist.',
    body: `<h1>Page not found</h1>
<p><a class="btn btn-primary" href="/">Back to the profile</a></p>`,
    noindex: true,
  };
}

const bareCtx = (content, siteUrl, nav) => ({ content, siteUrl, nav, cv: null });

/** Full home document (used by unit tests; the build goes through src/pages/home.mjs). */
export function renderIndex(content, siteUrl, nav = []) {
  const ctx = bareCtx(content, siteUrl, nav);
  return layout(ctx, homePage(ctx));
}

export function render404(content, siteUrl, nav = []) {
  const ctx = bareCtx(content, siteUrl, nav);
  return layout(ctx, notFoundPage(ctx));
}
