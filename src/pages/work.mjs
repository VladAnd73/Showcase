// /work/ index and the six case-study pages (spec 5; architecture 4.1, 4.6).
import { esc } from '../lib.mjs';
import { layout } from '../render/layout.mjs';
import { pageLd } from '../render/seo.mjs';
import { caseStudies, context, sourceLine, indexIntro } from '../data/case-studies.mjs';

export const order = 10;

export function nav() {
  return { href: '/work/', label: 'Case studies', section: true };
}

const url = (cs) => `/work/${cs.slug}/`;
const cut = (s) => s.replace(/\s+/g, ' ').trim();

function facts(cs) {
  if (!cs.facts.length) return '';
  return `<dl class="facts-strip">${cs.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>`;
}

const pointerHtml = (cs) => (cs.pointer ? `<p class="pointer"><a href="${esc(cs.pointer.href)}">${esc(cs.pointer.text)}</a></p>` : '');

function pager(i) {
  const prev = caseStudies[i - 1];
  const next = caseStudies[i + 1];
  const link = (cs, cls, label) =>
    cs ? `<li class="${cls}"><a href="${url(cs)}" rel="${cls}"><span class="pager-label">${label}</span> ${esc(cs.title)}</a></li>` : '';
  return `<nav class="pager" aria-label="Case studies"><ul>${link(prev, 'prev', '←')}${link(next, 'next', '→')}</ul></nav>`;
}

/** layout() options for one case study. */
function studyPage(ctx, cs, i) {
  const title = `${cs.title}: case study | ${ctx.content.person.name}`;
  const description = `${cs.summary} Case study from the CV, Homekey.ai role.`;
  const path = url(cs);
  const body = `<p class="back"><a href="/work/">← All case studies</a></p>
<h1>${esc(cs.title)}</h1>
<p class="context">${esc(context)}</p>
${facts(cs)}
<section aria-labelledby="problem"><h2 id="problem">Problem</h2><p>${esc(cs.problem)}</p></section>
<section aria-labelledby="approach"><h2 id="approach">Approach</h2>${cs.approach.map((p) => `<p>${esc(p)}</p>`).join('')}${pointerHtml(cs)}</section>
<section aria-labelledby="result"><h2 id="result">Result</h2><p>${esc(cs.result)}</p></section>
<section class="not-published" aria-labelledby="not-published"><h2 id="not-published">Not published</h2><p>${esc(cs.notPublished)}</p></section>
<footer class="study-foot">
<p class="source">${esc(sourceLine)} <a href="/#role-homekey">Homekey.ai role on the CV</a></p>
${pager(i)}
<p><a href="/work/">All case studies</a></p>
</footer>`;
  return {
    path,
    title,
    description,
    body,
    mainClass: 'page-work',
    ogType: 'article',
    jsonLd: pageLd(ctx, { type: 'Article', path, name: cs.title, description }),
  };
}

function studyMd(cs) {
  const figs = cs.facts.length ? `\nKey figures: ${cs.facts.map((f) => `${f.value} ${f.label}`).join('; ')}\n` : '';
  return `# ${cs.title}

${context}
${figs}
## Problem

${cs.problem}

## Approach

${cs.approach.join('\n\n')}${cs.pointer ? `\n\n[${cs.pointer.text}](${cs.pointer.href})` : ''}

## Result

${cs.result}

## Not published

${cs.notPublished}

${sourceLine} (/#role-homekey)`;
}

function indexPage(ctx) {
  const path = '/work/';
  const description = 'Six case studies from my current role: agents, AI QA, evals, a Slack assistant, a cloud migration and a test framework.';
  const cards = caseStudies
    .map(
      (cs) => `<li class="work-card"><h2><a href="${url(cs)}">${esc(cs.title)}</a></h2><p>${esc(cs.summary)}</p></li>`,
    )
    .join('\n');
  return {
    path,
    title: `Case studies | ${ctx.content.person.name}`,
    description,
    body: `<h1>Case studies</h1>
<p class="lead-in">${esc(indexIntro)}</p>
<ul class="work-list">
${cards}
</ul>`,
    mainClass: 'page-work',
    jsonLd: pageLd(ctx, { type: 'CollectionPage', path, name: 'Case studies', description }),
  };
}

export function render(ctx) {
  const idx = indexPage(ctx);
  const outputs = [
    {
      path: idx.path,
      body: layout(ctx, idx),
      sitemap: true,
      llms: { title: 'Case studies', description: cut(idx.description) },
      md: `# Case studies\n\n${indexIntro}\n\n${caseStudies.map((cs) => `- ${cs.title}: ${cs.summary} (${url(cs)})`).join('\n')}`,
    },
  ];
  caseStudies.forEach((cs, i) => {
    const p = studyPage(ctx, cs, i);
    outputs.push({
      path: p.path,
      body: layout(ctx, p),
      sitemap: true,
      llms: { title: cs.title, description: cut(p.description) },
      md: studyMd(cs),
    });
  });
  return outputs;
}
