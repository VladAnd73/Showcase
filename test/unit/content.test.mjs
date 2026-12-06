import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../../src/content.mjs';
import { cvRange, esc, jsonForScript } from '../../src/lib.mjs';
import { matchRoles, resultLine } from '../../src/client/filter-core.js';
import { jsonLd } from '../../src/render/seo.mjs';
import { llmsTxt, indexMd } from '../../src/render/text.mjs';
import { renderIndex } from '../../src/render/page.mjs';

test('cvRange formats MM/YYYY with an en dash and "present"', () => {
  assert.equal(cvRange({ start: '2025-03', end: null }), '03/2025 – present');
  assert.equal(cvRange({ start: '2024-09', end: '2025-03' }), '09/2024 – 03/2025');
});

test('esc and jsonForScript neutralise markup', () => {
  assert.equal(esc('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  assert.ok(!jsonForScript({ s: '</script>' }).includes('</script>'));
});

test('all 10 roles match the CV (title, employer, dates) in order (AC-3)', () => {
  const got = content.roles.map((r) => [r.title, r.employer, r.periods.map(cvRange).join(' and ')]);
  assert.deepEqual(got, [
    ['Senior QA Engineer – AI Agent Systems', 'Homekey.ai', '03/2025 – present'],
    ['Principal Quality Assurance Engineer', 'Brightgrove', '09/2024 – 03/2025'],
    ['Quality Assurance Team Lead', 'Payset Limited', '03/2022 – 08/2024'],
    ['Test Consultant', 'Endava', '03/2021 – 03/2022'],
    ['Software Quality Assurance Lead', 'Cloud Innovations', '01/2018 – 03/2021'],
    ['Quality Assurance Engineer', 'Waterford Research Romania', '10/2017 – 01/2018 and 08/2016 – 10/2016'],
    ['Quality Assurance Engineer', '3Pillar Global', '05/2015 – 08/2016'],
    ['Quality Assurance Lead', 'Softvision', '03/2014 – 05/2015'],
    ['Software Quality Assurance Engineer', 'Auximus', '01/2013 – 05/2014'],
    ['Junior Quality Engineer', 'Elster Rometrics', '09/2012 – 12/2012'],
  ]);
});

test('every skill "used at" id points at a real role; role ids are unique', () => {
  const ids = content.roles.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of content.skills) for (const i of g.items) for (const id of i.usedAt) assert.ok(ids.includes(id), id);
});

test('filter chips derive the spec mapping from role tags', () => {
  const roles = content.roles.map((r) => ({ id: r.id, tags: r.tags }));
  const by = (label) => matchRoles(roles, content.filters.find((f) => f.label === label).tags);
  assert.deepEqual(by('Playwright'), ['homekey', 'brightgrove']);
  assert.deepEqual(by('Cypress'), ['homekey', 'brightgrove', 'cloud-innovations']);
  assert.deepEqual(by('Selenium'), ['cloud-innovations', 'waterford', 'softvision', 'auximus']);
  assert.deepEqual(by('K6'), ['homekey']);
  assert.deepEqual(by('API testing'), ['payset', 'cloud-innovations']);
  assert.deepEqual(by('CI/CD'), ['homekey', 'payset', 'cloud-innovations']);
  assert.deepEqual(by('AWS EKS'), ['homekey']);
  assert.deepEqual(by('AI agents'), ['homekey']);
});

test('education, languages and contact match the CV', () => {
  assert.equal(content.education[0].school, 'Politehnica University of Timisoara');
  assert.equal(content.education[0].years, '2007 – 2012');
  assert.deepEqual(content.languages.english.map(([, v]) => v), ['C2', 'C2', 'C1', 'C1', 'C2']);
  assert.equal(content.contact.email, 'cv.vlad.a.causing407@passmail.net');
});

test('llms.txt and index.md carry every role and no private data markers', () => {
  const llms = llmsTxt(content, 'http://localhost:8080');
  const md = indexMd(content);
  for (const r of content.roles) {
    assert.ok(llms.includes(r.employer), r.employer);
    assert.ok(md.includes(r.employer), r.employer);
  }
  for (const t of [llms, md]) assert.ok(!/telephone|birth/i.test(t));
});

test('rendered page escapes content and has no inline style or handlers', () => {
  const html = renderIndex(content, 'http://localhost:8080');
  assert.ok(!/\sstyle\s*=/i.test(html));
  assert.ok(!/\son[a-z]+\s*=/i.test(html));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(html.includes('rel="noopener noreferrer"'));
});

test('matchRoles filters by tag, case-insensitively; null shows all', () => {
  const roles = [{ id: 'a', tags: ['Cypress'] }, { id: 'b', tags: ['Selenium'] }];
  assert.deepEqual(matchRoles(roles, ['cypress']), ['a']);
  assert.deepEqual(matchRoles(roles, null), ['a', 'b']);
  assert.equal(resultLine(3, 10, 'Cypress'), '3 of 10 roles use Cypress');
});

test('JSON-LD has no forbidden fields and only the allowed email', () => {
  const s = JSON.stringify(jsonLd(content, 'http://localhost:8080'));
  for (const k of ['telephone', 'birthDate', 'streetAddress', 'postalCode', 'faxNumber', '"image"']) assert.ok(!s.includes(k), k);
  const emails = s.match(/[\w.+-]+@[\w.-]+\.\w+/g) || [];
  assert.deepEqual([...new Set(emails)], ['cv.vlad.a.causing407@passmail.net']);
});
