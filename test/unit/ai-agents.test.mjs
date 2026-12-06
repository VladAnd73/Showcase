// AI agents page (spec 6): the steps data equals the 12 rows of spec 6.3; served text carries no local detail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, loadPages } from '../../scripts/build.mjs';
import { aiAgents } from '../../src/data/ai-agents.mjs';
import { scanText } from '../../scripts/privacy-scan.mjs';

const SITE = 'https://example.test';

// Spec 6.3, written out: flow | step | role | model | writes.
const SPEC_ROWS = [
  ['plan', 'research', 'Product researcher', 'Sonnet', 'yes'],
  ['plan', 'panel', 'Three target users, in parallel', 'Haiku', 'no'],
  ['plan', 'spec', 'Product owner and designer', 'Opus', 'yes'],
  ['plan', 'architect', 'Software architect', 'Opus', 'yes'],
  ['plan', 'slicing', 'Planner', 'Opus', 'yes'],
  ['plan', 'plan_review', 'Fresh-context critic', 'Sonnet', 'no'],
  ['plan', 'revise', 'Planner', 'Opus', 'yes'],
  ['slice', 'implement', 'Developer', 'Sonnet (Opus in slice-deep)', 'yes'],
  ['slice', 'review', 'Fresh-context reviewer', 'Sonnet', 'no'],
  ['slice', 'fix', 'Developer', 'Sonnet (Opus in slice-deep)', 'yes'],
  ['milestone', 'qa', 'QA engineer', 'Sonnet', 'yes (report and passing regression tests only)'],
  ['milestone', 'converge', 'Product owner and planner', 'Opus', 'yes'],
];

// AC-10: none of these may reach a served file.
const FORBIDDEN = [/\/home\//, /\.local\/share/, /~\/\.local/, /\$\s?\d/, /spending_limit/, /\bsk-/, /\bghp_/, /\bgithub_pat_/, /main\/(?:opus|sonnet|haiku)/];

test('steps data equals the 12 rows of spec 6.3 exactly', () => {
  assert.deepEqual(aiAgents.steps.map((r) => [r.flow, r.step, r.role, r.model, r.writes]), SPEC_ROWS);
});

test('four stages; every stage but Sync has an operator gate', () => {
  assert.deepEqual(aiAgents.stages.map((s) => s.name), ['Plan', 'Slice', 'Milestone', 'Sync']);
  assert.deepEqual(aiAgents.stages.map((s) => s.gate !== null), [true, true, true, false]);
});

test('snapshot note is dated 2026-12-06 and says the files are not published', () => {
  assert.equal(aiAgents.snapshot, '2026-12-06');
  assert.match(aiAgents.sourceNote, /snapshot 2026-12-06\. The files are not published\.$/);
});

test('evidence links: PLAN.md and backlog.json on main, plus the agent-fleet case study', () => {
  const hrefs = aiAgents.evidence.map((e) => e.href);
  assert.ok(hrefs.includes('https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/PLAN.md'));
  assert.ok(hrefs.includes('https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/backlog.json'));
  assert.ok(hrefs.includes('/work/agent-fleet/'));
});

test('built page, llms.txt and index.md: listed, linked, and free of local detail', async () => {
  const { files, ctx } = await buildSite(await loadPages(), { siteUrl: SITE });
  const html = files.get('ai-agents/index.html');
  assert.ok(html, 'page built');
  assert.ok(files.get('sitemap.xml').includes(`${SITE}/ai-agents/</loc>`));
  assert.ok(files.get('llms.txt').includes(`${SITE}/ai-agents/`));
  assert.ok(ctx.nav.some((n) => n.href === '/ai-agents/' && n.label === 'AI agents'));
  assert.match(html, /"@type":"WebPage"/);
  assert.ok(html.includes(`${SITE}/#person`));
  assert.ok(html.includes('<strong>Operator</strong>'));
  assert.equal((html.match(/<tbody>[\s\S]*<\/tbody>/)[0].match(/<tr>/g) || []).length, 12);
  assert.ok(files.get('index.md').includes('## Steps, roles and models'));
  assert.ok(files.get('index.md').includes('| milestone | qa |'));
  for (const [name, text] of [['page', html], ['llms.txt', files.get('llms.txt')], ['index.md', files.get('index.md')]]) {
    for (const re of FORBIDDEN) assert.doesNotMatch(text, re, `${name}: ${re}`);
    assert.deepEqual(scanText(text, { dist: true }), [], `${name}: privacy scan`);
  }
  assert.ok(files.get('work/agent-fleet/index.html').includes('href="/ai-agents/"'));
  assert.ok(files.get('index.html').includes('href="/ai-agents/"'));
});
