// PDF privacy check (spec 7.5, AC-19, architecture 4.9). Reads the PDF with pdfjs-dist, a
// different library from the writer (pdf-lib), so the check does not trust the code it checks.
// Runs the phone-*, dob-* and email rules of privacy-scan.mjs (imported, not copied) on:
//   - page text, the info dictionary values, link annotation URIs;
//   - the same strings with spaces, dots, dashes and brackets removed (phone rules only).
// This file must never contain a real private value: self-test samples are assembled from fragments.
//
// Usage:
//   node scripts/pdf-scan.mjs <file.pdf>    exit 1 on any hit (or when git tracks a .pdf)
//   node scripts/pdf-scan.mjs --self-test   one generated bad PDF per rule and place must fail,
//                                           the clean CV PDF must pass; nothing is committed
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { RULES, scanText } from './privacy-scan.mjs';

// pdfjs warns at import that its optional canvas package is missing (.npmrc omit=optional):
// rendering needs it, text extraction does not. Only those import-time warnings are dropped.
const warn = console.warn;
console.warn = (msg, ...rest) => { if (!/^Warning: Cannot (?:load "@napi-rs\/canvas"|polyfill)/.test(String(msg))) warn(msg, ...rest); };
const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
console.warn = warn;

const PDF_RULES = new Set(RULES.filter((r) => /^(?:phone-|dob-|email$)/.test(r.id)).map((r) => r.id));
const PHONE_RULES = new Set([...PDF_RULES].filter((id) => id.startsWith('phone-')));
const SEPARATORS = /[ \t.\-()[\]{}]/g;

/** { text, info: { key: string }, uris: string[] } extracted with pdfjs. */
export async function extractPdf(bytes) {
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0, isEvalSupported: false, disableFontFace: true, useSystemFonts: false });
  const pdf = await task.promise;
  try {
    const lines = [];
    const uris = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      let line = '';
      for (const item of (await page.getTextContent()).items) {
        line += item.str ?? '';
        if (item.hasEOL) { lines.push(line); line = ''; }
      }
      if (line) lines.push(line);
      for (const a of await page.getAnnotations()) {
        for (const u of [a.url, a.unsafeUrl]) if (typeof u === 'string' && !uris.includes(u)) uris.push(u);
      }
    }
    const { info } = await pdf.getMetadata();
    const strings = {};
    const walk = (obj, prefix) => {
      for (const [k, v] of Object.entries(obj || {})) {
        if (typeof v === 'string') strings[prefix + k] = v;
        else if (v && typeof v === 'object') walk(v, `${prefix}${k}.`);
      }
    };
    walk(info, '');
    return { text: lines.join('\n'), info: strings, uris };
  } finally {
    await task.destroy();
  }
}

/** Hits [{ where, rule, text }] for one PDF. */
export async function scanPdf(bytes) {
  const { text, info, uris } = await extractPdf(bytes);
  const fields = [['text', text], ...Object.entries(info).map(([k, v]) => [`info.${k}`, v]), ...uris.map((u, i) => [`link[${i}]`, u])];
  const hits = [];
  for (const [where, value] of fields) {
    for (const h of scanText(value)) if (PDF_RULES.has(h.rule)) hits.push({ where, rule: h.rule, text: h.text });
    const stripped = value.replace(SEPARATORS, '');
    for (const h of scanText(stripped)) if (PHONE_RULES.has(h.rule)) hits.push({ where: `${where} (separators removed)`, rule: h.rule, text: h.text });
  }
  return hits;
}

const mask = (s) => (s.length > 6 ? `${s.slice(0, 3)}…${s.slice(-2)}` : '…');

async function scanFile(file) {
  const tracked = execFileSync('git', ['ls-files', '*.pdf'], { encoding: 'utf8' }).trim();
  if (tracked) {
    console.error(`pdf-scan: git tracks PDF files (must be none):\n${tracked}`);
    return 1;
  }
  const bytes = readFileSync(file);
  if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') {
    console.error(`pdf-scan: ${file} does not start with %PDF-`);
    return 1;
  }
  const hits = await scanPdf(bytes);
  for (const h of hits) console.error(`pdf-scan: ${file} ${h.where} [${h.rule}] "${mask(h.text)}"`);
  if (hits.length) return 1;
  const { text, info, uris } = await extractPdf(bytes);
  console.log(`pdf-scan: ok (${file}: ${text.length} text chars, ${Object.keys(info).length} info values, ${uris.length} link URIs)`);
  return 0;
}

/** Forbidden samples, one per rule, assembled at runtime so this file never holds one. */
function samples() {
  const d = (n, digit = '5') => digit.repeat(n);
  const at = String.fromCharCode(64);
  return {
    'phone-ro-prefix': '+' + '40 ' + d(3, '7') + ' ' + d(3) + ' ' + d(3),
    'phone-intl': '+' + '44 ' + d(4, '7') + ' ' + d(6),
    'phone-digit-run': d(3, '7') + ' ' + d(3) + ' ' + d(3),
    'dob-date': ['1', '7'].join('') + '.' + '0' + '3' + '.' + '19' + '88',
    'dob-keyword': 'Date of ' + 'birth: ' + d(2, '1'),
    email: 'someone' + at + 'example' + '.com',
    // Only the separators-removed pass catches this one: brackets and double spaces split the run.
    'phone-digit-run (separators removed)': '(' + '0' + d(3, '7') + ')  ' + d(3) + '  ' + d(3),
  };
}

/** A small PDF with `sample` in one place: the page text, the Title, or a link URI. */
async function badPdf(sample, place) {
  const { PDFDocument, StandardFonts } = await import('pdf-lib');
  const { addLink } = await import('../src/cv/pdf.mjs');
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.setTitle(place === 'title' ? sample : 'Self-test');
  const page = doc.addPage([300, 200]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText(place === 'text' ? `Contact: ${sample}` : 'Self-test page', { x: 20, y: 150, size: 10, font });
  if (place === 'uri') addLink(page, [20, 100, 120, 120], sample);
  return doc.save();
}

async function selfTest() {
  const { cvPdf } = await import('../src/cv/pdf.mjs');
  const { content } = await import('../src/content.mjs');
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'pdf-scan-'));
  let failed = 0;
  let cases = 0;
  try {
    const expectWhere = { text: /^text\b/, title: /^info\.Title\b/, uri: /^link\[/ };
    for (const [label, sample] of Object.entries(samples())) {
      const rule = label.split(' ')[0];
      const strippedOnly = label.includes('separators removed');
      if (!strippedOnly && !PDF_RULES.has(rule)) { console.error(`self-test: ${rule} is not a privacy-scan rule`); failed++; continue; }
      for (const place of ['text', 'title', 'uri']) {
        cases++;
        const file = path.join(tmp, `${rule}-${place}${strippedOnly ? '-stripped' : ''}.pdf`);
        writeFileSync(file, await badPdf(sample, place));
        const hits = (await scanPdf(readFileSync(file))).filter((h) => h.rule === rule && expectWhere[place].test(h.where));
        const ok = strippedOnly ? hits.length && hits.every((h) => h.where.endsWith('(separators removed)')) : hits.some((h) => !h.where.endsWith('(separators removed)'));
        if (!ok) { console.error(`self-test: ${label} in ${place} was not caught`); failed++; }
      }
    }
    for (const id of PDF_RULES) if (!(id in samples())) { console.error(`self-test: no sample for ${id}`); failed++; }
    const clean = path.join(tmp, 'clean.pdf');
    writeFileSync(clean, await cvPdf(content));
    const cleanHits = await scanPdf(readFileSync(clean));
    for (const h of cleanHits) { console.error(`self-test: clean CV PDF flagged: ${h.where} [${h.rule}] "${mask(h.text)}"`); failed++; }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  if (failed) { console.error(`pdf-scan self-test: ${failed} failure(s)`); return 1; }
  console.log(`pdf-scan self-test: ok (${cases} generated bad PDFs over ${PDF_RULES.size} rules + separators-removed, each caught; clean CV PDF passes)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) process.exitCode = await selfTest();
  else if (args[0]) process.exitCode = await scanFile(args[0]);
  else { console.error('usage: node scripts/pdf-scan.mjs <file.pdf> | --self-test'); process.exitCode = 2; }
}
