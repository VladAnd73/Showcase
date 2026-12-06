import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../../src/content.mjs';
import { cvRange, esc, jsonForScript } from '../../src/lib.mjs';
import { matchRoles, resultLine } from '../../src/client/filter-core.js';
import { jsonLd } from '../../src/render/seo.mjs';

test('cvRange formats MM/YYYY with an en dash and "present"', () => {
  assert.equal(cvRange({ start: '2025-03', end: null }), '03/2025 – present');
  assert.equal(cvRange({ start: '2024-09', end: '2025-03' }), '09/2024 – 03/2025');
});

test('esc and jsonForScript neutralise markup', () => {
  assert.equal(esc('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  assert.ok(!jsonForScript({ s: '</script>' }).includes('</script>'));
});

test('first role is Homekey.ai with the exact CV title and dates', () => {
  // BUILD STEP: replace with the full expected list of 10 (title, employer, dates) triples (AC-3).
  const r = content.roles[0];
  assert.deepEqual([r.title, r.employer, r.periods.map(cvRange).join(' and ')], [
    'Senior QA Engineer – AI Agent Systems', 'Homekey.ai', '03/2025 – present',
  ]);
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
