// The ONLY content source for the site. Written from the public CV
// (vlad-andrita-cv.public.md, provided by the operator; not in this repo) and spec.md section 5.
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
    title: 'Vlad Andrita – Senior QA Engineer, AI Agent Systems | Timisoara',
    description:
      'Vlad Andrita is a Senior QA Engineer in Timisoara, Romania, who builds AI-agent QA: Claude Code agent fleets, evals and Playwright test frameworks.',
  },
  headlines: [
    { number: 'about 2 h', label: 'from feature start to tested, with a PR open and bugs filed, by the multi-role AI QA loop' },
    { number: '111', label: 'Playwright/TypeScript spec files, every test proven able to fail' },
    { number: '65 in 9 weeks', label: 'questions answered by the Slack AI assistant; ~20 min median to a checked answer; 56 bugs filed' },
    { number: '8', label: 'isolated Claude Code workers in parallel, across 7 projects' },
  ],
  headlinesCaption: 'At Homekey.ai, 03/2025 – present',
  aiIntro: 'What I built and run as Senior QA Engineer – AI Agent Systems, 03/2025 – present.',
  /** bold = substrings of text shown as numbers */
  aiWork: [
    {
      title: 'Agent fleet',
      caseStudy: 'agent-fleet',
      text: 'Designed, directed and reviewed a self-hosted fleet of Claude Code agents across 7 projects, running up to 8 isolated workers in parallel.',
      bold: ['7 projects', '8 isolated workers'],
      tags: ['Claude Code'],
    },
    {
      title: 'Multi-role AI QA loop',
      caseStudy: 'ai-qa-loop',
      text: 'Designed a multi-role AI QA loop that takes a feature from start to tested in about 2 hours, with a PR open and bugs filed.',
      bold: ['about 2 hours'],
      tags: ['AI agents'],
    },
    {
      title: 'Eval suite for the agent harness',
      caseStudy: 'eval-suite',
      text: 'Built an eval suite for the agent harness, so prompt and skill changes are checked for regressions even though agent output is non-deterministic.',
      bold: [],
      tags: ['evals'],
    },
    {
      title: 'Slack AI assistant',
      caseStudy: 'slack-assistant',
      text: 'Built an AI assistant that answers customer-success and business-operations questions in Slack against real code and production data. 65 questions answered in 9 weeks, ~20 min median to a checked answer, 56 bugs filed, over half already fixed.',
      bold: ['65 questions answered in 9 weeks', '~20 min', '56 bugs filed'],
      tags: ['Slack'],
    },
    {
      title: 'Product knowledge base',
      text: "Created and maintain the company's product knowledge base, the shared source of truth for the business and the AI agents (QA, dev and support), updated by agents after every release.",
      bold: [],
      tags: [],
    },
    {
      title: 'Test framework for people and agents',
      caseStudy: 'playwright-framework',
      text: 'Built the Playwright/TypeScript test framework (POM) used by the team and the agents; 111 spec files, every test proven able to fail.',
      bold: ['111 spec files'],
      tags: ['Playwright', 'TypeScript'],
    },
  ],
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
        'Designed a multi-role AI QA loop that takes a feature from start to tested in about 2 hours, with a PR open and bugs filed',
        'Built an eval suite for the agent harness, so prompt and skill changes are checked for regressions even though agent output is non-deterministic',
        'Built the Playwright/TypeScript test framework (POM) used by the team and the agents; 111 spec files, every test proven able to fail',
        'Built an AI assistant answering customer-success and business operations questions in Slack against real code and production data: 65 questions answered in 9 weeks, ~20 min median to a checked answer, 56 bugs filed, over half already fixed',
        "Created and maintain the company's product knowledge base, the shared source of truth for both the business and the AI agents (QA, dev and support), updated by agents after every release",
        'Planned and executed a production migration from Heroku to AWS EKS (Pulumi, Helm, GitHub Actions): 115 GB Postgres, ~171k events/day',
        "Added the first unit tests and CI to the company's Pulumi infrastructure repo; improved developer CI pipelines and trained developers on the harness",
        'Maintained the legacy Cypress suite (56 redundant tests removed) and built the K6 performance suite',
      ],
      tags: ['Claude Code', 'AI agents', 'evals', 'Playwright', 'TypeScript', 'Cypress', 'K6', 'AWS EKS', 'Pulumi', 'Helm', 'GitHub Actions', 'Heroku', 'Postgres', 'Slack'],
    },
    {
      id: 'brightgrove',
      title: 'Principal Quality Assurance Engineer',
      employer: 'Brightgrove',
      periods: [{ start: '2024-09', end: '2025-03' }],
      location: 'Timisoara',
      bullets: [
        'Worked with a diverse team of QA engineers to ensure automation and testing coverage over multiple projects in the real-estate development field',
        'Used Playwright and Cypress for automation',
        'Provided assistance and guidance on developing test suites',
        'Created test plans and managed team workloads',
      ],
      tags: ['Playwright', 'Cypress'],
    },
    {
      id: 'payset',
      title: 'Quality Assurance Team Lead',
      employer: 'Payset Limited',
      periods: [{ start: '2022-03', end: '2024-08' }],
      location: 'Timisoara',
      bullets: [
        'On the ground floor of a start-up aiming to revolutionise international payments',
        'Main challenge: setting up processes and automation that improved time to delivery while keeping product quality high',
        'Built and led a QA team of 6',
        'Created and maintained automation for UI, API and integration testing',
        'Balanced team workload; contributed to high-level requirements definition and clarification',
        'Set up and improved the Software Testing Life Cycle; reports for stakeholders; risk assessment',
        'Created and maintained CI/CD pipelines',
      ],
      tags: ['UI automation', 'API testing', 'integration testing', 'CI/CD'],
    },
    {
      id: 'endava',
      title: 'Test Consultant',
      employer: 'Endava',
      periods: [{ start: '2021-03', end: '2022-03' }],
      location: 'Timisoara',
      bullets: [
        'Client: a major UK payments company reorganising its systems, with performance a known customer pain point',
        'In the QA performance team: worked across every level of the application with a globally distributed, multicultural team to deliver a 3x improvement in throughput',
        'Created and maintained the performance test script suite; planned, executed and reported performance testing to stakeholders',
        'Worked with developers to diagnose issues; coached team members',
      ],
      tags: ['performance testing'],
    },
    {
      id: 'cloud-innovations',
      title: 'Software Quality Assurance Lead',
      employer: 'Cloud Innovations',
      periods: [{ start: '2018-01', end: '2021-03' }],
      location: 'Timisoara',
      bullets: [
        'Overall quality on multiple eCommerce and cryptocurrency projects',
        'Set up UI test automation frameworks using Selenium (C#), Cypress and RestSharp',
        'Set up CI with Jenkins; clarified requirements and improved workflow; managed team workload; stakeholder reports',
      ],
      note: 'An earlier stint at Cloud Innovations (eCommerce projects, Selenium C# and Jenkins) is also listed on the CV without dates.',
      tags: ['Selenium', 'C#', 'Cypress', 'RestSharp', 'Jenkins', 'CI/CD'],
    },
    {
      id: 'waterford',
      title: 'Quality Assurance Engineer',
      employer: 'Waterford Research Romania',
      periods: [{ start: '2017-10', end: '2018-01' }, { start: '2016-08', end: '2016-10' }],
      location: 'Timisoara',
      bullets: ['Learning platform project: UI automation with Selenium and Java'],
      tags: ['Selenium', 'Java'],
    },
    {
      id: '3pillar',
      title: 'Quality Assurance Engineer',
      employer: '3Pillar Global',
      periods: [{ start: '2015-05', end: '2016-08' }],
      location: 'Timisoara',
      bullets: [
        'Two web application projects; black-box testing',
        'Cucumber with Ruby to automate integration tests between several micro-services',
      ],
      tags: ['Cucumber', 'Ruby', 'BDD'],
    },
    {
      id: 'softvision',
      title: 'Quality Assurance Lead',
      employer: 'Softvision',
      periods: [{ start: '2014-03', end: '2015-05' }],
      location: 'Timisoara',
      bullets: [
        'Test lead on a web application project; black-box and grey-box testing',
        'C# Selenium automation; Agile Scrum; performance testing; task prioritisation',
      ],
      tags: ['Selenium', 'C#', 'performance testing', 'Agile Scrum'],
    },
    {
      id: 'auximus',
      title: 'Software Quality Assurance Engineer',
      employer: 'Auximus',
      periods: [{ start: '2013-01', end: '2014-05' }],
      location: 'Timisoara',
      bullets: ['Black-box testing of web applications; Java Selenium WebDriver automation; Agile Scrum'],
      tags: ['Selenium', 'Java', 'Agile Scrum'],
    },
    {
      id: 'elster',
      title: 'Junior Quality Engineer',
      employer: 'Elster Rometrics',
      periods: [{ start: '2012-09', end: '2012-12' }],
      location: 'Timisoara',
      bullets: ['Black-box testing of a desktop application for remote reading of electricity meters'],
      tags: [],
    },
  ],
  /** Filter chips: a chip matches roles having any of its tags (case-insensitive). */
  filters: [
    { label: 'Playwright', tags: ['Playwright'] },
    { label: 'Cypress', tags: ['Cypress'] },
    { label: 'Selenium', tags: ['Selenium'] },
    { label: 'K6', tags: ['K6'] },
    { label: 'API testing', tags: ['API testing', 'RestSharp'] },
    { label: 'CI/CD', tags: ['CI/CD', 'GitHub Actions', 'Jenkins'] },
    { label: 'AWS EKS', tags: ['AWS EKS'] },
    { label: 'AI agents', tags: ['AI agents', 'Claude Code'] },
  ],
  /** Skill groups. usedAt = role ids (links to #role-<id>); only CV-supported pairings. */
  skills: [
    { group: 'AI agent systems', items: [{ name: 'AI agent harnesses (Claude Code fleets, evals)', usedAt: ['homekey'] }] },
    {
      group: 'Test automation',
      items: [
        { name: 'Playwright', usedAt: ['homekey', 'brightgrove'] },
        { name: 'Cypress', usedAt: ['homekey', 'brightgrove', 'cloud-innovations'] },
        { name: 'Selenium/WebDriver', usedAt: ['cloud-innovations', 'waterford', 'softvision', 'auximus'] },
        { name: 'BDD/Cucumber', usedAt: ['3pillar'] },
        { name: 'UI automation', usedAt: ['homekey', 'brightgrove', 'payset', 'cloud-innovations', 'waterford'] },
        { name: 'TestNG', usedAt: [] },
        { name: 'Maven', usedAt: [] },
      ],
    },
    {
      group: 'API and functional testing',
      items: [
        { name: 'API testing', usedAt: ['payset', 'cloud-innovations'] },
        { name: 'UAT/functional testing', usedAt: [] },
        { name: 'Postman', usedAt: [] },
      ],
    },
    { group: 'Performance', items: [{ name: 'K6 / performance testing', usedAt: ['homekey', 'endava', 'softvision'] }] },
    {
      group: 'CI/CD and infrastructure',
      items: [
        { name: 'CI/CD: GitHub Actions', usedAt: ['homekey'] },
        { name: 'CI/CD: Jenkins', usedAt: ['cloud-innovations'] },
        { name: 'CI/CD pipelines', usedAt: ['payset'] },
        { name: 'AWS EKS / Pulumi / Helm', usedAt: ['homekey'] },
      ],
    },
    {
      group: 'Languages',
      items: [
        { name: 'TypeScript', usedAt: ['homekey'] },
        { name: 'C#', usedAt: ['cloud-innovations', 'softvision'] },
        { name: 'Java', usedAt: ['waterford', 'auximus'] },
        { name: 'Ruby', usedAt: ['3pillar'] },
        { name: 'SQL', usedAt: [] },
      ],
    },
    {
      group: 'Tools and process',
      items: [
        { name: 'Git', usedAt: [] },
        { name: 'Jira', usedAt: [] },
        { name: 'Agile Scrum', usedAt: ['softvision', 'auximus'] },
      ],
    },
  ],
  education: [
    {
      title: 'Applied Electronics Engineer',
      school: 'Politehnica University of Timisoara',
      years: '2007 – 2012',
      detail: 'Electronics and automation, EQF level 6',
    },
  ],
  languages: {
    native: ['Romanian'],
    english: [
      ['Listening', 'C2'],
      ['Reading', 'C2'],
      ['Spoken production', 'C1'],
      ['Spoken interaction', 'C1'],
      ['Writing', 'C2'],
    ],
  },
};
