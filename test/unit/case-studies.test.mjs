// Case studies (spec 5, AC-6..AC-8): the allowed-number lists below are the oracle for the data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, loadPages } from '../../scripts/build.mjs';
import { content } from '../../src/content.mjs';
import { caseStudies, context, sourceLine } from '../../src/data/case-studies.mjs';

const SITE = 'https://example.test';
const SLUGS = ['agent-fleet', 'ai-qa-loop', 'eval-suite', 'slack-assistant', 'heroku-to-eks', 'playwright-framework'];

// Digit runs allowed per page: the bold figures of spec 5.3 (plus 56 on playwright-framework).
const ALLOWED = {
  'agent-fleet': ['7', '8'],
  'ai-qa-loop': ['2'],
  'eval-suite': [],
  'slack-assistant': ['65', '9', '20', '56'],
  'heroku-to-eks': ['115', '171'],
  'playwright-framework': ['111', '56'],
};
// Tool names whose digits are not figures.
const TOOLS_WITH_DIGITS = /\bK6\b/g;
// Capitalised words allowed mid-sentence: tool names, acronyms and the CV employer.
const NAMES_OK = new Set([
  'Claude', 'Code', 'Heroku', 'AWS', 'EKS', 'Postgres', 'Pulumi', 'Helm', 'GitHub', 'Actions', 'Playwright', 'TypeScript',
  'Cypress', 'K6', 'POM', 'PR', 'Slack', 'CV', 'AI', 'QA', 'CI', 'GB', 'Homekey.ai',
]);
const EMPLOYERS = content.roles.map((r) => r.employer);

const sections = (cs) => ({ Problem: cs.problem, Approach: cs.approach.join(' '), Result: cs.result, 'Not published': cs.notPublished });

test('six case studies in spec 5.1 order', () => {
  assert.deepEqual(caseStudies.map((c) => c.slug), SLUGS);
  assert.deepEqual(caseStudies.map((c) => c.title), [
    'Agent fleet', 'Multi-role AI QA loop', 'Eval suite for the agent harness', 'Slack AI assistant',
    'Heroku to AWS EKS migration', 'Playwright test framework',
  ]);
});

for (const cs of caseStudies) {
  test(`${cs.slug}: every digit run in the four sections is in the allowed list`, () => {
    for (const [name, text] of Object.entries(sections(cs))) {
      for (const run of text.replace(TOOLS_WITH_DIGITS, '').match(/\d+/g) || []) {
        assert.ok(ALLOWED[cs.slug].includes(run), `${cs.slug} ${name}: "${run}" is not in ${JSON.stringify(ALLOWED[cs.slug])}`);
      }
    }
  });

  test(`${cs.slug}: fact strip and summary numbers are allowed, no exclamation mark`, () => {
    const all = [cs.summary, ...cs.facts.flatMap((f) => [f.value, f.label])].join(' ');
    for (const run of all.match(/\d+/g) || []) assert.ok(ALLOWED[cs.slug].includes(run), `${cs.slug}: "${run}"`);
    assert.ok(!`${all} ${Object.values(sections(cs)).join(' ')}`.includes('!'));
  });

  test(`${cs.slug}: no company name other than the CV employers and named tools`, () => {
    for (const [name, text] of Object.entries(sections(cs))) {
      let t = text;
      for (const e of EMPLOYERS) t = t.split(e).join('');
      // First word of every sentence is capitalised by grammar; drop it.
      for (const sentence of t.split(/(?<=[.:;])\s+/)) {
        const words = sentence.trim().split(/\s+/).slice(1);
        for (const w of words) {
          const token = w.replace(/^[("']+|[)"'.,;:]+$/g, '');
          if (/^[A-Z]/.test(token)) assert.ok(NAMES_OK.has(token.split('/')[0]) && token.split('/').every((x) => NAMES_OK.has(x)), `${cs.slug} ${name}: unexpected name "${token}"`);
        }
      }
    }
  });

  test(`${cs.slug}: the summary is cut from the Result (same words, numbers unchanged)`, () => {
    const words = (s) => s.toLowerCase().replace(/[;,.]/g, '').split(/\s+/);
    const result = words(cs.result);
    for (const w of words(cs.summary)) assert.ok(result.includes(w), `${cs.slug}: summary word "${w}" is not in the Result`);
  });
}

test('the five home AI work cards of spec 5.1 carry caseStudy; the knowledge base does not', () => {
  const byTitle = Object.fromEntries(content.aiWork.map((c) => [c.title, c.caseStudy]));
  assert.deepEqual(byTitle, {
    'Agent fleet': 'agent-fleet',
    'Multi-role AI QA loop': 'ai-qa-loop',
    'Eval suite for the agent harness': 'eval-suite',
    'Slack AI assistant': 'slack-assistant',
    'Product knowledge base': undefined,
    'Test framework for people and agents': 'playwright-framework',
  });
});

test('the built pages: structure, DOM order, JSON-LD, titles, text outputs', async () => {
  const { outputs, files } = await buildSite(await loadPages(), { siteUrl: SITE });
  const by = Object.fromEntries(outputs.map((o) => [o.path, o]));
  const titles = new Set();
  const descs = new Set();
  const person = `${SITE}/#person`;
  for (const [i, slug] of SLUGS.entries()) {
    const o = by[`/work/${slug}/`];
    assert.ok(o, slug);
    assert.ok(o.sitemap && o.llms && o.md.includes('## Problem'));
    const h = o.body;
    const at = (s) => { const k = h.indexOf(s); assert.ok(k >= 0, `${slug}: missing ${s}`); return k; };
    const cs = caseStudies[i];
    const order = ['<h1>', context, ...(cs.facts.length ? ['<dl class="stats stats-4">'] : []), '>Problem</h2>', '>Approach</h2>', '>Result</h2>', '>Not published</h2>', sourceLine, 'href="/#role-homekey"'];
    const pos = order.map(at);
    assert.deepEqual(pos, [...pos].sort((a, b) => a - b), `${slug}: DOM order`);
    if (!cs.facts.length) assert.ok(!h.includes('<dl'));
    assert.ok(h.includes('href="/work/"'));
    assert.equal(h.includes(`href="/work/${SLUGS[i - 1]}/"`), i > 0);
    assert.equal(h.includes(`href="/work/${SLUGS[i + 1]}/"`), i < 5);
    const ld = JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(ld['@type'], 'Article');
    assert.equal(ld.author['@id'], person);
    const title = h.match(/<title>(.*?)<\/title>/)[1];
    const desc = h.match(/<meta name="description" content="(.*?)">/)[1];
    assert.ok(title.length <= 70 && desc.length <= 160, slug);
    titles.add(title); descs.add(desc);
    assert.ok(o.md.includes(cs.result) && o.md.includes(cs.notPublished));
  }
  const idx = by['/work/'];
  assert.ok(idx.sitemap);
  assert.equal(JSON.parse(idx.body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@type'], 'CollectionPage');
  titles.add(idx.body.match(/<title>(.*?)<\/title>/)[1]);
  descs.add(idx.body.match(/<meta name="description" content="(.*?)">/)[1]);
  assert.equal(titles.size, 7);
  assert.equal(descs.size, 7);
  const hrefs = [...idx.body.matchAll(/<h2><a href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, SLUGS.map((s) => `/work/${s}/`));
  assert.ok(idx.body.includes('aria-current="page">Case studies'));
  assert.ok(by['/work/agent-fleet/'].body.includes('aria-current="page">Case studies'));
  assert.ok(!by['/'].body.includes('aria-current="page">Case studies'));
});

test('llms.txt lists /work/ and the six pages; index.md holds the full text of every case study', async () => {
  const { files } = await buildSite(await loadPages(), { siteUrl: SITE });
  const pages = files.get('llms.txt').split('## Pages')[1].split('##')[0];
  for (const p of ['/work/', ...SLUGS.map((s) => `/work/${s}/`)]) assert.ok(pages.includes(`${SITE}${p}`), p);
  const md = files.get('index.md');
  for (const cs of caseStudies) for (const t of [cs.title, cs.problem, ...cs.approach, cs.result, cs.notPublished]) assert.ok(md.includes(t), `${cs.slug}: ${t}`);
  for (const p of ['/work/', ...SLUGS.map((s) => `/work/${s}/`)]) assert.ok(files.get('sitemap.xml').includes(`<loc>${SITE}${p}</loc>`), p);
});
