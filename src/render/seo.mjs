// <head> metadata and JSON-LD, generated from content.mjs.
import { esc, jsonForScript } from '../lib.mjs';

/** schema.org ProfilePage > Person. Forbidden fields (spec 6): telephone, birthDate,
 *  streetAddress, postalCode, faxNumber, image, any other email. */
export function jsonLd(content, siteUrl) {
  const { person, contact } = content;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    dateModified: content.updated,
    url: `${siteUrl}/`,
    mainEntity: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: person.name,
      givenName: person.givenName,
      familyName: person.familyName,
      jobTitle: person.title,
      worksFor: { '@type': 'Organization', name: content.roles[0]?.employer },
      address: { '@type': 'PostalAddress', addressLocality: person.locality, addressCountry: person.countryCode },
      email: `mailto:${contact.email}`,
      url: `${siteUrl}/`,
      sameAs: [contact.github, contact.linkedin],
      knowsLanguage: ['ro', 'en'],
      knowsAbout: content.skills.flatMap((g) => g.items.map((i) => i.name)),
      alumniOf: content.education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
    },
  };
}

/** A page-level JSON-LD node that points at the Person by @id (architecture 4.2).
 *  type: 'Article' | 'CollectionPage' | 'WebPage'. Articles also get headline and author. */
export function pageLd(ctx, { type, path, name, description }) {
  const { content, siteUrl } = ctx;
  const person = { '@type': 'Person', '@id': `${siteUrl}/#person`, name: content.person.name, url: `${siteUrl}/` };
  const node = {
    '@context': 'https://schema.org',
    '@type': type,
    url: `${siteUrl}${path}`,
    name,
    description,
    dateModified: content.updated,
    isPartOf: { '@type': 'WebSite', url: `${siteUrl}/` },
  };
  if (type === 'Article') Object.assign(node, { headline: name, author: person });
  else node.about = person;
  return node;
}

/**
 * <head> contents. path gives canonical and og:url; ogType 'profile' adds the profile:* tags;
 * jsonLd (when given and the page is indexable) becomes the one JSON-LD block;
 * headScripts are classic synchronous scripts placed before the stylesheet (theme-init.js must
 * set data-theme before the first paint); scripts are module scripts after the stylesheet.
 */
export function head(content, siteUrl, { title, description, path = '/', noindex = false, jsonLd: ld = null, ogType = 'website', headScripts = [], scripts = [] }) {
  const url = `${siteUrl}${path}`;
  const og = `${siteUrl}/og-image.png`;
  const ogAlt = `${content.person.name} – ${content.person.title}`;
  const profile = ogType === 'profile'
    ? `<meta property="profile:first_name" content="${esc(content.person.givenName)}">
<meta property="profile:last_name" content="${esc(content.person.familyName)}">
`
    : '';
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F7F8F6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#11161C" media="(prefers-color-scheme: dark)">
${noindex ? '' : `<link rel="canonical" href="${esc(url)}">
<link rel="alternate" type="text/markdown" href="/index.md">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:site_name" content="${esc(content.person.name)}">
<meta property="og:locale" content="en_US">
${profile}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
${ld ? `<script type="application/ld+json">${jsonForScript(ld)}</script>
` : ''}`}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${headScripts.map((src) => `<script src="${esc(src)}"></script>
`).join('')}<link rel="stylesheet" href="/assets/main.css">${scripts.map((src) => `
<script type="module" src="${esc(src)}"></script>`).join('')}`;
}
