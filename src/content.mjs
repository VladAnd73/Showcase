// The ONLY content source for the site. Written from the public CV
// (/home/ubuntu/inbox/vlad-andrita-cv.public.md) and spec.md section 5.
// The page, index.md, llms.txt, JSON-LD and meta tags are all generated from this file.
// Rules (spec section 4): copy titles, employers and dates exactly; never add facts.
// Never add a phone number, street address, date of birth or any other email.

/** @typedef {{ start: string, end: string | null }} Period  start/end are 'YYYY-MM'; end null = present */
/**
 * @typedef {object} Role
 * @property {string} id         slug used as `role-<id>` anchor
 * @property {string} title      exact CV title
 * @property {string} employer   exact CV employer
 * @property {Period[]} periods  one or more stints, newest first
 * @property {string} location
 * @property {string[]} bullets
 * @property {string} [note]     muted note line (not a bullet)
 * @property {string[]} tags     tools named in this role's CV text only
 */

export const content = {
  updated: '2026-12-06', // ISO date: footer "Last updated", JSON-LD dateModified, sitemap lastmod
  person: {
    name: 'Vlad Andrita',
    givenName: 'Vlad',
    familyName: 'Andrita',
    title: 'Senior QA Engineer – AI Agent Systems',
    locality: 'Timisoara',
    country: 'Romania',
    countryCode: 'RO',
    permit: 'EU work permit (Romanian citizen)',
    qaSince: '2012-09',
    summary:
      'Hands-on QA engineer since 2012, including QA lead and team lead roles. Since 03/2025 at Homekey.ai I design, direct and review a self-hosted fleet of Claude Code agents. I designed a multi-role AI QA loop, built an eval suite that checks prompt and skill changes for regressions, and built the team\'s Playwright/TypeScript test framework.',
  },
  contact: {
    email: 'cv.vlad.a.causing407@passmail.net',
    linkedin: 'https://www.linkedin.com/in/vlad-andrita-73a6947a',
    github: 'https://github.com/VladAnd73',
  },
  seo: {
    title: 'Vlad Andrita – Senior QA Engineer, AI Agent Systems | Timisoara, Romania',
    description:
      'Vlad Andrita is a Senior QA Engineer in Timisoara, Romania, who builds AI-agent QA: Claude Code agent fleets, evals and Playwright test frameworks.',
  },
  // BUILD STEP: add headline numbers (spec 5.2.6), AI work cards (5.3), the other 9 roles (5.4),
  // skills (5.5), education and languages (5.6), and filter chips (5.4b) here.
  headlines: [],
  aiWork: [],
  /** @type {Role[]} */
  roles: [
    {
      id: 'homekey',
      title: 'Senior QA Engineer – AI Agent Systems',
      employer: 'Homekey.ai',
      periods: [{ start: '2025-03', end: null }],
      location: 'Timisoara',
      bullets: [
        'Designed, directed and reviewed a self-hosted fleet of Claude Code agents across 7 projects, running up to 8 isolated workers in parallel',
      ],
      tags: ['Claude Code', 'AI agents', 'Playwright', 'TypeScript', 'Cypress', 'K6', 'AWS EKS'],
    },
  ],
  filters: [],
  skills: [],
  education: [],
  languages: [],
};
