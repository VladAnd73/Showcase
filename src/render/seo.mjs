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

export function head(content, siteUrl, { title, description, path = '/', noindex = false }) {
  const url = `${siteUrl}${path}`;
  const og = `${siteUrl}/og-image.png`;
  const ogAlt = `${content.person.name} – ${content.person.title}`;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FBFBF9" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0F1419" media="(prefers-color-scheme: dark)">
${noindex ? '' : `<link rel="canonical" href="${esc(url)}">
<link rel="alternate" type="text/markdown" href="/index.md">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:site_name" content="${esc(content.person.name)}">
<meta property="og:locale" content="en_US">
<meta property="profile:first_name" content="${esc(content.person.givenName)}">
<meta property="profile:last_name" content="${esc(content.person.familyName)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<script type="application/ld+json">${jsonForScript(jsonLd(content, siteUrl))}</script>
`}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/main.css">`;
}
