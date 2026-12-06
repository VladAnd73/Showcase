// Forbidden-content scan (spec 8). Detects private data by PATTERN only.
// This file must never contain a real private value: no phone number, street address,
// date of birth or foreign email, not even as a test sample. Self-test samples are
// assembled at runtime from fragments (see selfTest()).
//
// Usage:
//   node scripts/privacy-scan.mjs                 scan tracked files + git history + dist/
//   node scripts/privacy-scan.mjs --self-test     prove every rule can fail (and that CV text passes)
//   node scripts/privacy-scan.mjs --dir <path>    scan one directory (used by tests)
//   node scripts/privacy-scan.mjs --no-history    skip git history
//
// Scope and exclusions (documented in docs/architecture.md, "Privacy scan"):
//   - tracked files (git ls-files) + untracked, non-ignored files, all rules
//   - package-lock.json: email + address rules only (integrity hashes and versions are
//     long digit/base64 runs that would trip the phone and date rules)
//   - binary files (contain a NUL byte) are skipped, except PNG text chunks, which are scanned
//   - git history: `git log --all -p` (diffs and messages), all rules; commit-metadata
//     lines (Author:, Commit:, Co-Authored-By:, Signed-off-by:) may carry noreply addresses only
//   - build output (dist/), all rules, plus the dist-only rules (scope: 'dist', e.g. local-path):
//     docs and scripts may name a home or .local path, served files may not
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const ALLOWED_EMAIL = 'cv.vlad.a.causing407@passmail.net';
// Allowed only on commit-metadata lines of git history.
const METADATA_EMAIL = /^[\w.+-]+@users\.noreply\.github\.com$|^noreply@anthropic\.com$|^noreply@github\.com$/i;
const METADATA_LINE = /^(?:Author|Commit|Merge|AuthorDate|CommitDate):|^\s*(?:Co-Authored-By|Signed-off-by|Reviewed-by):/i;

/** Digits not glued to letters/digits, so git SHAs and hashes (hex mixes letters) do not match. */
const NB = '(?<![\\w+])';
const NA = '(?![\\w])';

export const RULES = [
  {
    id: 'phone-ro-prefix',
    what: 'Romanian country prefix +40 / 0040 followed by digits',
    re: new RegExp(`(?:\\+|${NB}00)40[\\s.()-]{0,2}\\d`, 'g'),
  },
  {
    id: 'phone-intl',
    what: '+<country code> followed by 7 or more digits (optional single separators)',
    re: new RegExp(`\\+\\d{1,3}(?:[\\s.()-]{0,2}\\d){7,}${NA}`, 'g'),
  },
  {
    id: 'phone-digit-run',
    what: 'run of 9+ digits, single space/dot/dash allowed between groups',
    re: new RegExp(`${NB}(?<![.-])\\d(?:[ .-]?\\d){8,}${NA}(?![.-]\\d)`, 'g'),
    // A run made only of 4-digit years (e.g. axis labels "2012 2014 2016") is not a phone.
    ignore: (m) => m.split(/[ .-]/).every((g) => /^(?:19|20)\d\d$/.test(g)),
  },
  {
    id: 'dob-date',
    what: 'three-part date with a birth-plausible year (1900–2004): DD.MM.YYYY, DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD',
    // Years from 2005 on cannot be an adult professional's birth date; this lets ISO dates
    // such as `updated: 2026-12-06`, lastmod and dateModified through without a field list.
    re: new RegExp(`${NB}(?:\\d{1,2}[./-]\\d{1,2}[./-](?:19\\d\\d|200[0-4])|(?:19\\d\\d|200[0-4])[./-]\\d{1,2}[./-]\\d{1,2})${NA}`, 'g'),
  },
  {
    id: 'dob-keyword',
    what: 'birth-date keyword followed by a value (date of birth, birth date, birthDate, DOB, born on, data nasterii, age/aged NN)',
    re: /\b(?:date\s+of\s+birth|birth[\s_-]?date|dob|born\s+(?:on|in)|data\s+na[sș]terii|n[aă]scut)\b["'`\s]*[:=]?["'`\s]*\d|\baged?\s*:?\s*\d{2}\b(?!\s*(?:%|px|ms|kb|gb))/gi,
  },
  {
    id: 'address-street',
    what: 'street keyword + name + number (street, strada/str., bulevardul/bd./b-dul, calea, aleea, avenue)',
    re: /\b(?:street|strada|str\.|bulevardul|b-dul|bd\.|calea|aleea|avenue)\s+\p{Lu}[\p{L}.'-]*(?:\s+\p{L}[\p{L}.'-]*){0,3}\s*,?\s*(?:nr\.?|no\.?)?\s*\d+/giu,
  },
  {
    id: 'address-unit',
    what: 'Romanian address unit + number (nr., bl./bloc, sc./scara, ap./apartament, etaj)',
    re: /(?<![\w-])(?:nr|bl|bloc|sc|scara|ap|apartament|et|etaj)\.?\s?\d{1,4}[A-Z]?\b(?![./]\d)/g,
    // Lower-case "et"/"sc"/"ap" alone appear in normal text rarely with a number right after;
    // require the dot or the long form for the 2-letter ones.
    ignore: (m) => /^(?:sc|ap|et|bl|nr)\s?\d/i.test(m) && !/^(?:sc|ap|et|bl|nr)\./i.test(m),
  },
  {
    id: 'address-postal',
    what: 'postal code keyword followed by digits, or JSON-LD streetAddress/postalCode keys',
    re: /\b(?:cod\s+po[sș]tal|postal\s*code|post\s*code|zip(?:\s*code)?)\b\W{0,5}\d{4,6}|["'](?:streetAddress|postalCode)["']\s*:/gi,
  },
  {
    id: 'email',
    what: `any email address other than ${ALLOWED_EMAIL}`,
    re: /(?<![\w.%-])[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
    ignore: (m, line, ctx) =>
      m.toLowerCase() === ALLOWED_EMAIL || (ctx.history && METADATA_LINE.test(line) && METADATA_EMAIL.test(m)),
  },
  {
    id: 'local-path',
    scope: 'dist',
    what: 'a local filesystem path in a served file: /home/<name>/, .local/share or ~/.local',
    re: /\/home\/[\w.-]+\/|\.local\/share|~\/\.local/g,
  },
];

const LOCKFILE_RULES = new Set(['email', 'address-street', 'address-postal']);

/** Scan text; returns [{ rule, line, text }]. */
export function scanText(text, { lockfile = false, history = false, dist = false } = {}) {
  const hits = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const rule of RULES) {
      if (lockfile && !LOCKFILE_RULES.has(rule.id)) continue;
      if (rule.scope === 'dist' && !dist) continue;
      rule.re.lastIndex = 0;
      for (const m of line.matchAll(rule.re)) {
        if (rule.ignore && rule.ignore(m[0], line, { history })) continue;
        hits.push({ rule: rule.id, line: i + 1, text: m[0] });
      }
    }
  }
  return hits;
}

/** Extract tEXt/iTXt/zTXt keyword+text from a PNG (uncompressed text only). */
function pngText(buf) {
  const out = [];
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) return '';
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('latin1', off + 4, off + 8);
    if (type === 'tEXt' || type === 'iTXt') out.push(buf.toString('utf8', off + 8, off + 8 + len).replace(/\0/g, ' '));
    off += 12 + len;
  }
  return out.join('\n');
}

function readForScan(file) {
  const buf = readFileSync(file);
  if (buf.includes(0)) return file.endsWith('.png') ? pngText(buf) : null;
  return buf.toString('utf8');
}

function scanFiles(files, label, { dist = false } = {}) {
  const hits = [];
  for (const f of files) {
    let text;
    try { text = readForScan(f); } catch { continue; }
    if (text == null) continue;
    const lockfile = path.basename(f) === 'package-lock.json';
    for (const h of scanText(text, { lockfile, dist })) hits.push({ where: `${label}${f}:${h.line}`, ...h });
  }
  return hits;
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
}

function scanHistory() {
  // %H header lets us report the commit; --all covers every branch and tag.
  const log = git(['log', '--all', '-p', '--no-color', '--no-ext-diff', '--format=commit %H%nAuthor: %an <%ae>%nCommit: %cn <%ce>%n%n%B']);
  const hits = [];
  let commit = '?';
  let inLock = false;
  let inDiff = false;
  const lines = log.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('commit ')) commit = line.slice(7, 19);
    if (line.startsWith('diff --git ')) { inDiff = true; inLock = /package-lock\.json$/.test(line); }
    if (line.startsWith('commit ')) { inDiff = false; inLock = false; }
    // Strip the diff marker so "+<value>" on an added line is scanned like the file itself.
    const body = inDiff && /^[+ -]/.test(line) && !/^(?:\+\+\+|---) /.test(line) ? line.slice(1) : line;
    for (const h of scanText(body, { history: true, lockfile: inLock })) {
      hits.push({ where: `git:${commit}`, ...h, line: i + 1 });
    }
  }
  return hits;
}

function report(hits) {
  for (const h of hits) {
    // Print a masked sample: enough to find the spot, without re-printing the private value in full.
    const masked = h.text.length > 6 ? `${h.text.slice(0, 3)}…${h.text.slice(-2)}` : '…';
    console.error(`privacy-scan: ${h.where} [${h.rule}] "${masked}"`);
  }
}

function selfTest() {
  // Every sample is assembled from fragments at runtime so the source never holds one.
  const d = (n, digit = '5') => digit.repeat(n);
  const at = String.fromCharCode(64);
  const positives = {
    'phone-ro-prefix': ['+' + '40 ' + d(3, '7') + ' ' + d(3) + ' ' + d(3), '00' + '40' + d(9, '7')],
    'phone-intl': ['+' + '44 ' + d(4, '7') + ' ' + d(6), '+' + '1 (' + d(3, '2') + ') ' + d(3) + '-' + d(4)],
    'phone-digit-run': [d(3, '7') + ' ' + d(3) + ' ' + d(3), d(10, '7'), d(4, '7') + '.' + d(3) + '.' + d(3)],
    'dob-date': [['1', '7'].join('') + '.' + '0' + '3' + '.' + '19' + '88', '19' + '90' + '-' + '0' + '1' + '-' + '15'],
    'dob-keyword': ['Date of ' + 'birth: ' + d(2, '1'), '"birth' + 'Date": "' + d(4, '1') + '"', 'ag' + 'ed ' + d(2, '3')],
    'address-street': ['Str' + 'ada Florilor ' + 'nr. ' + d(2, '1'), 'Bd. ' + 'Revolutiei ' + d(2, '2'), d(2, '1') + ' Main ' + 'Street ' + 'Gate ' + d(1, '4')],
    'address-unit': ['b' + 'l. ' + d(2, '4') + ', sc. B, ap. ' + d(2, '6'), 'nr' + '.' + d(2, '1')],
    'address-postal': ['cod ' + 'postal ' + d(6, '3'), '"street' + 'Address": "x"'],
    'local-path': ['/ho' + 'me/' + 'someone/x', 'a/.lo' + 'cal/sha' + 're/y', '~/.lo' + 'cal/bin'],
    email: ['someone' + at + 'example' + '.com', 'first.last' + at + 'mail' + '.co.uk'],
  };
  // CV and site text that must NOT trip any rule.
  const negatives = [
    '03/2025 – present', '09/2024 – 03/2025', '2007 – 2012', '115 GB Postgres, ~171k events/day',
    '111 spec files', '65 questions in 9 weeks, ~20 min median, 56 bugs', 'up to 8 isolated workers across 7 projects',
    `mailto:${ALLOWED_EMAIL}`, 'updated: 2026-12-06', '<lastmod>2026-12-06</lastmod>', '"dateModified":"2026-12-06"',
    'commit ca1855b0d5e2f3a4b6c7d8e9f0a1b2c3d4e5f6a7', 'index 3f2a1b9..8e7d6c5 100644', '2012 2014 2016 2018 2020',
    'the rule matches keywords such as birthDate and streetAddress', '@axe-core/playwright', '@playwright/test@1.65.2',
    'Waterford Research Romania · 10/2017 – 01/2018 and 08/2016 – 10/2016', 'EQF level 6', 'CEFR C2', 'page 12', 'storage 40', '/ai-agents/', 'the home page links to /work/ and the local main',
  ];
  let failed = 0;
  for (const rule of RULES) {
    const samples = positives[rule.id];
    if (!samples?.length) { console.error(`self-test: no positive sample for ${rule.id}`); failed++; continue; }
    for (const s of samples) {
      if (!scanText(s, { dist: true }).some((h) => h.rule === rule.id)) { console.error(`self-test: ${rule.id} missed a synthetic sample #${samples.indexOf(s)}`); failed++; }
    }
  }
  for (const s of negatives) {
    const hits = scanText(s, { dist: true });
    if (hits.length) { console.error(`self-test: false positive [${hits.map((h) => h.rule).join(',')}] on "${s}"`); failed++; }
  }
  // A dist-only rule stays silent outside dist (docs and scripts may name such paths).
  for (const s of positives['local-path']) if (scanText(s).length) { console.error('self-test: local-path flagged outside dist'); failed++; }
  // Metadata allowlist: noreply addresses allowed on commit-metadata lines of history only.
  const coAuthor = 'Co-Authored-By: Bot <noreply' + at + 'anthropic.com>';
  if (scanText(coAuthor, { history: true }).length) { console.error('self-test: noreply metadata email flagged'); failed++; }
  if (!scanText(coAuthor).length) { console.error('self-test: noreply email outside history not flagged'); failed++; }
  // A diff-added line ("+" marker) must still be caught by the email rule.
  if (!scanText('+' + 'someone' + at + 'example.org').some((h) => h.rule === 'email')) { console.error('self-test: email after diff marker missed'); failed++; }
  // Lockfile mode skips phone/date rules but keeps email.
  if (scanText(d(12, '7'), { lockfile: true }).length) { console.error('self-test: lockfile digit run flagged'); failed++; }
  if (!scanText('x' + at + 'y.io', { lockfile: true }).length) { console.error('self-test: lockfile email missed'); failed++; }
  // End-to-end through the file walker, in a temp dir created at runtime.
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'privacy-scan-'));
  try {
    writeFileSync(path.join(tmp, 'page.html'), `<p>${positives['phone-digit-run'][0]}</p>`);
    writeFileSync(path.join(tmp, 'ok.html'), negatives.join('\n'));
    const hits = scanFiles(walk(tmp), '');
    if (hits.length !== 1 || !hits[0].where.endsWith('page.html:1')) { console.error(`self-test: file walk expected 1 hit in page.html, got ${hits.length}`); failed++; }
    writeFileSync(path.join(tmp, 'path.html'), `<p>${positives['local-path'][0]}</p>`);
    const distHits = scanFiles(walk(tmp), '', { dist: true }).filter((h) => h.rule === 'local-path');
    if (distHits.length !== 1 || !distHits[0].where.endsWith('path.html:1')) { console.error('self-test: dist walk missed local-path'); failed++; }
    if (scanFiles(walk(tmp), '').some((h) => h.rule === 'local-path')) { console.error('self-test: non-dist walk flagged local-path'); failed++; }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  if (failed) { console.error(`privacy-scan self-test: ${failed} failure(s)`); process.exit(1); }
  console.log(`privacy-scan self-test: ok (${RULES.length} rules, each proven to fail; ${negatives.length} allowed strings pass)`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) return selfTest();
  const dirIdx = args.indexOf('--dir');
  if (dirIdx > -1) {
    const hits = scanFiles(walk(args[dirIdx + 1]), '');
    report(hits);
    process.exit(hits.length ? 1 : 0);
  }
  const tracked = git(['ls-files', '--cached', '--others', '--exclude-standard', '-z']).split('\0').filter((f) => f && existsSync(f));
  let hits = scanFiles(tracked, '');
  let sources = `${tracked.length} files`;
  if (!args.includes('--no-history')) { hits = hits.concat(scanHistory()); sources += ' + git history'; }
  if (existsSync('dist')) { const built = walk('dist'); hits = hits.concat(scanFiles(built, '', { dist: true })); sources += ` + ${built.length} built files`; }
  else console.warn('privacy-scan: dist/ not found; run the build first to scan build output');
  if (hits.length) {
    report(hits);
    console.error(`privacy-scan: ${hits.length} forbidden-content hit(s). See docs/architecture.md "Privacy scan".`);
    process.exit(1);
  }
  console.log(`privacy-scan: ok (${sources})`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
