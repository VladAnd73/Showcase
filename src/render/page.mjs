// Renders the single page (index.html) and the 404 page as static HTML strings.
// Rules: no inline <script> except the JSON-LD data block, no inline style attributes,
// no inline event handlers. JS-only controls carry `hidden` + `data-js-only`.
import { esc, cvDate, extLink } from '../lib.mjs';
import { head } from './seo.mjs';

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

function footer(content) {
  const d = new Date(`${content.updated}T00:00:00Z`);
  const month = d.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `<footer class="site-footer">
<p>Last updated: <time datetime="${esc(content.updated)}">${esc(month)}</time></p>
<p>No cookies, no tracking.</p>
<p><a href="/llms.txt">llms.txt</a> · <a href="/index.md">Plain-text version</a></p>
<p>© ${d.getUTCFullYear()} ${esc(content.person.name)}</p>
</footer>`;
}

function role(r) {
  const time = (ym) => (ym ? `<time datetime="${esc(ym)}">${esc(cvDate(ym))}</time>` : 'present');
  const dates = r.periods
    .map((p) => `${time(p.start)} – ${time(p.end)}`)
    .join(' and ');
  return `<article class="role" id="role-${esc(r.id)}" data-tags="${esc(r.tags.join('|'))}">
<p class="role-meta"><span class="role-dates">${dates}</span> · <span>${esc(r.location)}</span></p>
<h3>${esc(r.title)}</h3>
<p class="role-employer">${esc(r.employer)}</p>
<ul class="role-bullets">${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
${r.note ? `<p class="role-note">${esc(r.note)}</p>` : ''}
<ul class="tags" aria-label="Tools">${r.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
</article>`;
}

export function renderIndex(content, siteUrl) {
  const { person, contact } = content;
  return `<!doctype html>
<html lang="en">
<head>
${head(content, siteUrl, { title: content.seo.title, description: content.seo.description })}
<script type="module" src="/assets/main.js"></script>
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header class="site-header"><a class="site-name" href="#top">${esc(person.name)}</a>${nav()}</header>
<main id="content" tabindex="-1">
<section id="top" aria-labelledby="hero-title">
<h1 id="hero-title">${esc(person.name)}</h1>
<p class="title-line">${esc(person.title)}</p>
<ul class="facts"><li>${esc(person.locality)}, ${esc(person.country)}</li><li>${esc(person.permit)}</li><li>QA since 2012</li></ul>
<p class="contact-buttons">
<a class="btn btn-primary" href="mailto:${esc(contact.email)}">Email</a>
${extLink(contact.linkedin, 'LinkedIn')}
${extLink(contact.github, 'GitHub')}
<button type="button" class="btn" data-js-only data-copy-email hidden>Copy email</button>
</p>
<p class="summary">${esc(person.summary)}</p>
</section>
<section id="ai-work" aria-labelledby="ai-work-title"><h2 id="ai-work-title">AI agent work at Homekey.ai</h2></section>
<section id="experience" aria-labelledby="experience-title"><h2 id="experience-title">Experience</h2>
${content.roles.map(role).join('\n')}
</section>
<section id="skills" aria-labelledby="skills-title"><h2 id="skills-title">Skills</h2></section>
<section id="education" aria-labelledby="education-title"><h2 id="education-title">Education and languages</h2></section>
<section id="contact" aria-labelledby="contact-title"><h2 id="contact-title">Contact</h2>
<p>Email is the fastest way to reach me.</p>
<p><a class="email" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>
</section>
</main>
${footer(content)}
</body>
</html>
`;
}

export function render404(content, siteUrl) {
  return `<!doctype html>
<html lang="en">
<head>
${head(content, siteUrl, { title: `Page not found | ${content.person.name}`, description: 'This page does not exist.', path: '/404.html', noindex: true })}
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header class="site-header"><a class="site-name" href="/">${esc(content.person.name)}</a></header>
<main id="content" tabindex="-1">
<h1>Page not found</h1>
<p><a href="/">Back to the home page</a></p>
</main>
${footer(content)}
</body>
</html>
`;
}
