// /cv/vlad-andrita-cv.pdf: the CV as a PDF built from src/content.mjs (spec 7, architecture 4.8).
// prepare() builds it once and puts it on ctx.cv, so the header, hero and contact links show its real size.
import { cvPdf } from '../cv/pdf.mjs';

export const order = 30;

const HREF = '/cv/vlad-andrita-cv.pdf';

export async function prepare(ctx) {
  const bytes = await cvPdf(ctx.content);
  ctx.cv = { href: HREF, bytes, kb: Math.ceil(bytes.length / 1024) };
}

export function nav(ctx) {
  // The bar shows "Download CV"; the size is sr-only `detail`, so textContent still equals cvLabel() (architecture 4.2).
  return { href: ctx.cv.href, label: 'Download CV', detail: `(PDF, ${ctx.cv.kb} KB)`, download: true, type: 'application/pdf' };
}

export function render(ctx) {
  return [{
    path: HREF,
    body: ctx.cv.bytes,
    llms: { title: 'CV (PDF)', description: `The CV as a PDF (${ctx.cv.kb} KB), generated from the same content as this site.` },
  }];
}
