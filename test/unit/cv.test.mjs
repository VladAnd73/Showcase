// CV PDF (spec 7, AC-18, AC-20): deterministic bytes, size, info fields, extracted text (read back
// with pdfjs-dist, not the writer), and the page module's header link, outputs and llms.txt line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, PDFDict, PDFName } from 'pdf-lib';
import { cvPdf } from '../../src/cv/pdf.mjs';
import { content } from '../../src/content.mjs';
import { extractPdf, scanPdf } from '../../scripts/pdf-scan.mjs';
import { buildSite, loadPages } from '../../scripts/build.mjs';

const SITE = 'https://example.test';
const HREF = '/cv/vlad-andrita-cv.pdf';

// The 10 CV roles, written out: title, employer, date ranges as MM/YYYY – MM/YYYY.
const ROLES = [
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
];

const build = () => cvPdf(content);
const flat = (s) => s.replace(/\s+/g, ' ');

test('building the PDF twice gives byte-identical output', async () => {
  const [a, b] = [await build(), await build()];
  assert.ok(a.length > 0);
  assert.equal(Buffer.compare(Buffer.from(a), Buffer.from(b)), 0);
});

test('starts with %PDF- and is at most 150 KB', async () => {
  const bytes = await build();
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString('latin1'), '%PDF-');
  assert.ok(bytes.length <= 150 * 1024, `${bytes.length} bytes`);
});

test('info dictionary has exactly Title and Author, and no XMP metadata', async () => {
  const doc = await PDFDocument.load(await build(), { updateMetadata: false });
  const info = doc.context.lookup(doc.context.trailerInfo.Info, PDFDict);
  assert.deepEqual(info.keys().map(String).sort(), ['/Author', '/Title']);
  assert.equal(doc.getTitle(), 'Vlad Andrita – CV');
  assert.equal(doc.getAuthor(), 'Vlad Andrita');
  assert.equal(doc.catalog.get(PDFName.of('Metadata')), undefined);
});

test('extracted text has the name, 10 roles with employers and dates, every skill, education, languages, the email', async () => {
  const { text, info, uris } = await extractPdf(await build());
  const t = flat(text);
  assert.equal(content.roles.length, 10);
  for (const s of ['Vlad Andrita', 'Senior QA Engineer – AI Agent Systems', 'Timisoara, Romania', 'EU work permit (Romanian citizen)', 'cv.vlad.a.causing407@passmail.net']) assert.ok(t.includes(s), s);
  for (const [title, employer, dates] of ROLES) {
    assert.ok(t.includes(title), title);
    assert.ok(t.includes(`${employer} · ${dates}`), `${employer} · ${dates}`);
  }
  for (const g of content.skills) for (const i of g.items) assert.ok(t.includes(i.name), i.name);
  for (const s of ['Applied Electronics Engineer', 'Politehnica University of Timisoara, 2007 – 2012', 'Romanian: native', 'English: Listening C2, Reading C2, Spoken production C1, Spoken interaction C1, Writing C2']) assert.ok(t.includes(s), s);
  assert.equal(info.Title, 'Vlad Andrita – CV');
  assert.equal(info.Author, 'Vlad Andrita');
  assert.deepEqual(uris, ['mailto:cv.vlad.a.causing407@passmail.net', content.contact.linkedin, content.contact.github]);
  assert.deepEqual(await scanPdf(await build()), []);
});

test('cv page module: header link with the real size, PDF output, listed in llms.txt, not in the sitemap', async () => {
  const { ctx, outputs, files } = await buildSite(await loadPages(), { siteUrl: SITE });
  const kb = Math.ceil(ctx.cv.bytes.length / 1024);
  // showcase-redesign S03: the bar shows "Download CV"; the size is sr-only detail (architecture 4.2).
  assert.deepEqual(ctx.nav.at(-1), { href: HREF, label: 'Download CV', detail: `(PDF, ${kb} KB)`, download: true, type: 'application/pdf' });
  assert.equal(Buffer.compare(Buffer.from(files.get('cv/vlad-andrita-cv.pdf')), Buffer.from(await build())), 0);
  const pdf = outputs.find((o) => o.path === HREF);
  assert.ok(pdf && !pdf.sitemap);
  assert.ok(!files.get('sitemap.xml').includes(HREF));
  const pages = files.get('llms.txt').split('## Pages')[1].split('\n## ')[0];
  assert.match(pages, new RegExp(`^- \\[CV \\(PDF\\)\\]\\(${SITE}${HREF}\\): .+$`, 'm'));
  // Header on every HTML page; hero and contact buttons on the home page.
  for (const o of outputs.filter((x) => x.file.endsWith('.html'))) {
    assert.match(o.body, new RegExp(`<a class="btn btn-outline btn-cv" href="${HREF}" download type="application/pdf"><svg [^>]*>.*?</svg>Download CV<span class="sr-only"> \\(PDF, ${kb} KB\\)</span></a>`), o.path);
  }
  const home = files.get('index.html');
  const DL = home.match(/<svg class="dl-icon"[^>]*>.*?<\/svg>/)[0];
  const button = `<a class="btn btn-primary" href="${HREF}" download type="application/pdf">${DL}Download CV (PDF, ${kb} KB)</a>`;
  assert.ok(home.split('<section class="hero"')[1].split('</section>')[0].includes(button));
  assert.ok(home.split('<section id="contact"')[1].split('</section>')[0].includes(button));
});
