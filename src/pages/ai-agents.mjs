// /ai-agents/: how this site is built by agents (spec 6; architecture 4.7). Data: src/data/ai-agents.mjs.
import { esc } from '../lib.mjs';
import { layout } from '../render/layout.mjs';
import { pageLd } from '../render/seo.mjs';
import { aiAgents as d } from '../data/ai-agents.mjs';

export const order = 20;

export function nav() {
  return { href: '/ai-agents/', label: 'AI agents' };
}

const PATH = '/ai-agents/';
const TITLE = 'AI agents: how this site is built';
const DESCRIPTION = 'This site was planned and built by AI agents in a sliced process, with automatic checks, fresh-context review and a human merging every change.';
const cut = (s) => s.replace(/\s+/g, ' ').trim();

const stage = (s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>${s.gate ? `<p class="gate"><strong>Operator</strong> gate: ${esc(s.gate)}</p>` : '<p class="gate gate-none">No operator gate: no agent runs.</p>'}</li>`;
const list = (items) => `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
const link = (e) => `<li><a href="${esc(e.href)}"${e.href.startsWith('http') ? ' rel="noopener"' : ''}>${esc(e.label)}</a></li>`;

function body() {
  const rows = d.steps
    .map((r) => `<tr><td data-label="Flow">${esc(r.flow)}</td><th scope="row" data-label="Step">${esc(r.step)}</th><td data-label="Role">${esc(r.role)}</td><td data-label="Model">${esc(r.model)}</td><td data-label="Writes files">${esc(r.writes)}</td></tr>`)
    .join('\n');
  return `<h1>How this site is built by AI agents</h1>
${d.summary.map((p) => `<p class="lead-in">${esc(p)}</p>`).join('')}
<section aria-labelledby="flow"><h2 id="flow">How a change reaches main</h2>
<ol class="stages">${d.stages.map(stage).join('\n')}</ol></section>
<section aria-labelledby="steps"><h2 id="steps">Steps, roles and models</h2>
<table class="steps-table"><thead><tr><th scope="col">Flow</th><th scope="col">Step</th><th scope="col">Role</th><th scope="col">Model</th><th scope="col">Writes files</th></tr></thead>
<tbody>
${rows}
</tbody></table>
<p class="muted">${esc(d.stepsNote)} ${esc(d.stepsReasoning)}</p></section>
<section aria-labelledby="checks"><h2 id="checks">Checks: what stops bad work</h2>${list(d.checks)}</section>
<section aria-labelledby="gates"><h2 id="gates">Human gates and limits on the agents</h2>${list(d.gates)}</section>
<section aria-labelledby="designed"><h2 id="designed">Problems the process is designed around</h2>${list(d.designedAround)}</section>
<section aria-labelledby="evidence"><h2 id="evidence">Evidence</h2><ul>${d.evidence.map(link).join('')}</ul></section>
<p class="source">${esc(d.sourceNote)}</p>`;
}

function md() {
  const stages = d.stages.map((s, i) => `${i + 1}. ${s.name}: ${s.text}${s.gate ? ` Operator gate: ${s.gate}.` : ''}`).join('\n');
  const rows = d.steps.map((r) => `| ${r.flow} | ${r.step} | ${r.role} | ${r.model} | ${r.writes} |`).join('\n');
  const bullets = (a) => a.map((t) => `- ${t}`).join('\n');
  return `# How this site is built by AI agents

${d.summary.join('\n\n')}

## How a change reaches main

${stages}

## Steps, roles and models

| Flow | Step | Role | Model | Writes files |
|------|------|------|-------|--------------|
${rows}

${d.stepsNote} ${d.stepsReasoning}

## Checks: what stops bad work

${bullets(d.checks)}

## Human gates and limits on the agents

${bullets(d.gates)}

## Problems the process is designed around

${bullets(d.designedAround)}

## Evidence

${d.evidence.map((e) => `- [${e.label}](${e.href})`).join('\n')}

${d.sourceNote}`;
}

export function render(ctx) {
  const page = {
    path: PATH,
    title: `${TITLE} | ${ctx.content.person.name}`,
    description: DESCRIPTION,
    body: body(),
    mainClass: 'page-agents',
    jsonLd: pageLd(ctx, { type: 'WebPage', path: PATH, name: TITLE, description: DESCRIPTION }),
  };
  return [{ path: PATH, body: layout(ctx, page), sitemap: true, llms: { title: 'AI agents', description: cut(DESCRIPTION) }, md: md() }];
}
