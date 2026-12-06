// Plain-text outputs for crawlers and AI agents: robots.txt, sitemap.xml, llms.txt, index.md.
// sitemap.xml, llms.txt "## Pages" and the index.md sections are built from the page outputs
// (architecture 4.1): Output = { path, body, sitemap?, llms?: { title, description }, md? }.
import { cvRange } from '../lib.mjs';

const xmlEsc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

export function robotsTxt(siteUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

/** One <url> per output with sitemap: true, in output order; lastmod = content.updated. */
export function sitemapXml(content, siteUrl, outputs) {
  const urls = outputs
    .filter((o) => o.sitemap)
    .map((o) => `  <url>
    <loc>${xmlEsc(siteUrl + o.path)}</loc>
    <lastmod>${content.updated}</lastmod>
  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

/** "## Pages" lines: one "- [title](absolute url): description" per output with llms. */
export function llmsPages(siteUrl, outputs) {
  return outputs.filter((o) => o.llms).map((o) => `- [${o.llms.title}](${siteUrl}${o.path}): ${o.llms.description}`);
}

const dates = (r) => r.periods.map(cvRange).join(' and ');
const roleLine = (r) => `- ${r.title}, ${r.employer}, ${dates(r)}`;
const skillLines = (c) => c.skills.map((g) => `- ${g.group}: ${g.items.map((i) => i.name).join(', ')}`).join('\n');
const langLines = (c) =>
  [`- ${c.languages.native[0]}: native`, `- English: ${c.languages.english.map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', ')}`].join('\n');
const eduLines = (c) => c.education.map((e) => `- ${e.title}, ${e.school}, ${e.years}. ${e.detail}.`).join('\n');

export function llmsTxt(content, siteUrl, outputs = []) {
  const { person, contact } = content;
  const pages = llmsPages(siteUrl, outputs);
  const pagesSection = pages.length ? `## Pages\n\n${pages.join('\n')}\n\n` : '';
  return `# ${person.name}

> ${person.name} is a ${person.title} based in ${person.locality}, ${person.country}, working in QA since 2012. ${person.summary}

## Profile

- Title: ${person.title}
- Location: ${person.locality}, ${person.country}
- Work permit: ${person.permit}
- Email: ${contact.email}
- LinkedIn: ${contact.linkedin}
- GitHub: ${contact.github}

## Experience

${content.roles.map(roleLine).join('\n')}

## Highlights

${content.headlines.map((h) => `- ${h.number}: ${h.label}`).join('\n')}
- Production migration from Heroku to AWS EKS (Pulumi, Helm, GitHub Actions): 115 GB Postgres, ~171k events/day

## Skills

${skillLines(content)}

## Education

${eduLines(content)}

## Languages

${langLines(content)}

${pagesSection}## Optional

- [Full profile as markdown](${siteUrl}/index.md)
`;
}

function roleMd(r) {
  const bullets = r.bullets.map((b) => `- ${b}`).join('\n');
  const note = r.note ? `\n\n_${r.note}_` : '';
  const tools = r.tags.length ? `\n\nTools: ${r.tags.join(', ')}` : '';
  return `### ${r.title}\n\n${r.employer} · ${dates(r)} · ${r.location}\n\n${bullets}${note}${tools}`;
}

/** v1 home markdown, then each output's md section (it starts with its own # heading), in output order. */
export function indexMd(content, outputs = []) {
  const sections = outputs.filter((o) => o.md).map((o) => `\n${o.md.trim()}\n`).join('');
  const { person, contact } = content;
  return `# ${person.name}

${person.title}

${person.locality}, ${person.country} · ${person.permit} · QA since 2012

- Email: ${contact.email}
- LinkedIn: ${contact.linkedin}
- GitHub: ${contact.github}

${person.summary}

## Headline numbers (${content.headlinesCaption})

${content.headlines.map((h) => `- **${h.number}**: ${h.label}`).join('\n')}

## AI agent work at Homekey.ai

${content.aiIntro}

${content.aiWork.map((c) => `### ${c.title}\n\n${c.text}`).join('\n\n')}

## Experience

${content.roles.map(roleMd).join('\n\n')}

## Skills

${skillLines(content)}

## Education

${eduLines(content)}

## Languages

${langLines(content)}
${sections}`;
}
