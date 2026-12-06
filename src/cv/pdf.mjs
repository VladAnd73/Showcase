// The downloadable CV (spec 7, architecture 4.8): a pure function of src/content.mjs.
// A4, one column, standard-14 Helvetica (not embedded, WinAnsi text), real text runs,
// link annotations for the email, LinkedIn and GitHub. Info dictionary: Title and Author only
// (updateMetadata: false drops Producer, Creator and dates), so the same input gives the same bytes.
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { cvRange } from '../lib.mjs';

const A4 = [595.28, 841.89];
const MARGIN = 56;
const WIDTH = A4[0] - 2 * MARGIN;
const MUTED = rgb(0.3, 0.3, 0.3);

/** Add a URI link annotation over rect [x1, y1, x2, y2] (also used by the pdf-scan self-test). */
export function addLink(page, rect, uri) {
  const ctx = page.doc.context;
  const annot = ctx.register(ctx.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: rect,
    Border: [0, 0, 0],
    A: { Type: 'Action', S: 'URI', URI: PDFString.of(uri) },
  }));
  page.node.addAnnot(annot);
  return annot;
}

/** Greedy word wrap to a width in points. */
function wrap(text, font, size, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** @param {typeof import('../content.mjs').content} content  @returns {Promise<Uint8Array>} */
export async function cvPdf(content) {
  const { person, contact } = content;
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.setTitle(`${person.name} – CV`);
  doc.setAuthor(person.name);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  let page;
  let y;
  const newPage = () => {
    page = doc.addPage(A4);
    y = A4[1] - MARGIN;
  };
  const room = (h) => {
    if (y - h < MARGIN) newPage();
  };
  /** One line of text at the cursor; returns its box for links. */
  const line = (text, { font = regular, size = 10, x = MARGIN, color } = {}) => {
    room(size * 1.4);
    y -= size * 1.4;
    page.drawText(text, { x, y, size, font, color });
    return [x, y - 2, x + font.widthOfTextAtSize(text, size), y + size];
  };
  const para = (text, { font = regular, size = 10, indent = 0, color } = {}) => {
    for (const l of wrap(text, font, size, WIDTH - indent)) line(l, { font, size, x: MARGIN + indent, color });
  };
  const bullet = (text) => {
    room(14);
    const top = y;
    para(text, { indent: 12 });
    page.drawText('•', { x: MARGIN + 2, y: top - 14, size: 10, font: regular });
  };
  const heading = (text) => {
    room(40);
    y -= 10;
    line(text.toUpperCase(), { font: bold, size: 11 });
    page.drawLine({ start: { x: MARGIN, y: y - 4 }, end: { x: MARGIN + WIDTH, y: y - 4 }, thickness: 0.5, color: MUTED });
    y -= 6;
  };
  const link = (label, uri) => addLink(page, line(label, { color: MUTED }), uri);

  newPage();
  line(person.name, { font: bold, size: 20 });
  line(person.title, { size: 12 });
  y -= 4;
  line(`${person.locality}, ${person.country} · ${person.permit}`, { color: MUTED });
  link(contact.email, `mailto:${contact.email}`);
  link(contact.linkedin, contact.linkedin);
  link(contact.github, contact.github);

  heading('Summary');
  para(person.summary);

  heading('Experience');
  for (const r of content.roles) {
    room(60);
    y -= 6;
    para(r.title, { font: bold, size: 11 });
    para(`${r.employer} · ${r.periods.map(cvRange).join(' and ')} · ${r.location}`, { color: MUTED });
    for (const b of r.bullets) bullet(b);
    if (r.note) para(r.note, { font: italic, color: MUTED });
  }

  heading('Skills');
  for (const g of content.skills) para(`${g.group}: ${g.items.map((i) => i.name).join(', ')}`);

  heading('Education');
  for (const e of content.education) {
    para(e.title, { font: bold });
    para(`${e.school}, ${e.years}. ${e.detail}.`);
  }

  heading('Languages');
  const { native, english } = content.languages;
  para(`${native[0]}: native`);
  para(`English: ${english.map(([k, v]) => `${k} ${v}`).join(', ')}`);

  // Viewer hint only; not an info-dictionary field.
  doc.catalog.set(PDFName.of('Lang'), PDFString.of('en'));
  return doc.save();
}
