// Plain-text outputs for crawlers and AI agents: robots.txt, sitemap.xml, llms.txt, index.md.
import { cvRange } from '../lib.mjs';

export function robotsTxt(siteUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

export function sitemapXml(content, siteUrl) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${content.updated}</lastmod>
  </url>
</urlset>
`;
}

const roleLine = (r) => `- ${r.title}, ${r.employer}, ${r.periods.map(cvRange).join(' and ')}`;

// BUILD STEP: complete per spec 6 (Profile, Experience, Highlights, Skills, Education, Languages, Optional).
export function llmsTxt(content, siteUrl) {
  const { person, contact } = content;
  return `# ${person.name}

> ${person.name} is a ${person.title} based in ${person.locality}, ${person.country}, working in QA since 2012.

## Profile

- Title: ${person.title}
- Location: ${person.locality}, ${person.country}
- Work permit: ${person.permit}
- Email: ${contact.email}
- LinkedIn: ${contact.linkedin}
- GitHub: ${contact.github}

## Experience

${content.roles.map(roleLine).join('\n')}

## Optional

- [Full profile as markdown](${siteUrl}/index.md)
`;
}

// BUILD STEP: full page content as markdown.
export function indexMd(content) {
  const { person } = content;
  return `# ${person.name}

${person.title}

${person.summary}

## Experience

${content.roles
  .map((r) => `### ${r.title}\n\n${r.employer} · ${r.periods.map(cvRange).join(' and ')} · ${r.location}\n\n${r.bullets.map((b) => `- ${b}`).join('\n')}`)
  .join('\n\n')}
`;
}
