// Case-study data (spec 5.3). Facts come from the public CV bullets for the Homekey.ai role
// in src/content.mjs; nothing here adds a number, client, tool, cause or quote.
// The allowed-number lists of AC-8 live in test/unit/case-studies.test.mjs (the test is the oracle).

export const context = 'Homekey.ai · Senior QA Engineer – AI Agent Systems · 03/2025 – present';
export const sourceLine = 'Source: CV, Homekey.ai role. Figures as stated on the CV.';
export const indexIntro = 'Six pieces of work from my current role. Each page says what the CV states and what it does not.';

/**
 * @typedef {object} CaseStudy
 * @property {string} slug
 * @property {string} title        h1 and card title (spec 5.1)
 * @property {string} summary      one-line result for /work/ and meta descriptions (spec 5.3 Result, words cut)
 * @property {{ value: string, label: string }[]} facts  fact strip; [] = no strip
 * @property {string} problem
 * @property {string[]} approach   one paragraph each
 * @property {string} result
 * @property {string} notPublished
 * @property {{ text: string, href: string }} [pointer]  optional link paragraph after the approach
 */
/** @type {CaseStudy[]} in spec 5.1 order */
export const caseStudies = [
  {
    slug: 'agent-fleet',
    title: 'Agent fleet',
    summary: 'A fleet across 7 projects, running up to 8 isolated workers in parallel.',
    facts: [
      { value: '7', label: 'projects' },
      { value: 'up to 8', label: 'isolated workers in parallel' },
    ],
    problem: 'Agent work had to run across several projects at once without workers getting in each other\'s way.',
    approach: ['Designed, directed and reviewed a self-hosted fleet of Claude Code agents. Each worker runs isolated.'],
    pointer: { text: 'The AI agents page shows the same kind of process on this site\'s own repository.', href: '/ai-agents/' },
    result: 'A fleet across 7 projects, running up to 8 isolated workers in parallel.',
    notPublished: 'Fleet tooling, models, cost and failure rates are not stated on the CV.',
  },
  {
    slug: 'ai-qa-loop',
    title: 'Multi-role AI QA loop',
    summary: 'From start to tested in about 2 hours, with a PR open and bugs filed.',
    facts: [{ value: 'about 2 hours', label: 'from start to tested' }],
    problem: 'Taking a feature from start to tested, with a PR open and bugs filed.',
    approach: ['Designed a multi-role AI QA loop: several agent roles work in sequence on one feature.'],
    result: 'From start to tested in about 2 hours, with a PR open and bugs filed.',
    notPublished: 'The roles, models and how the time was measured are not stated on the CV.',
  },
  {
    slug: 'eval-suite',
    title: 'Eval suite for the agent harness',
    summary: 'Prompt and skill changes are checked for regressions before they are used.',
    facts: [],
    problem:
      'Agent output is non-deterministic, so a change to a prompt or a skill can cause a regression that a single run does not show.',
    approach: ['Built an eval suite for the agent harness that checks prompt and skill changes for regressions.'],
    result: 'Prompt and skill changes are checked for regressions before they are used. No figure on the CV.',
    notPublished: 'Number of evals, pass thresholds and examples of caught regressions are not stated on the CV.',
  },
  {
    slug: 'slack-assistant',
    title: 'Slack AI assistant',
    summary: '65 questions answered in 9 weeks; ~20 min median to a checked answer.',
    facts: [
      { value: '65', label: 'questions answered' },
      { value: '9 weeks', label: 'period' },
      { value: '~20 min', label: 'median to a checked answer' },
      { value: '56', label: 'bugs filed, over half already fixed' },
    ],
    problem: 'Customer-success and business-operations questions needed answers checked against real code and production data.',
    approach: ['Built an AI assistant that answers these questions in Slack against real code and production data.'],
    result: '65 questions answered in 9 weeks; ~20 min median to a checked answer; 56 bugs filed, over half already fixed.',
    notPublished: 'Models, data access controls and answer accuracy are not stated on the CV.',
  },
  {
    slug: 'heroku-to-eks',
    title: 'Heroku to AWS EKS migration',
    summary: 'Production migrated: 115 GB Postgres, ~171k events/day.',
    facts: [
      { value: '115 GB', label: 'Postgres' },
      { value: '~171k', label: 'events/day' },
    ],
    problem: 'Moving production from Heroku to AWS EKS.',
    approach: [
      'Planned and executed the migration with Pulumi, Helm and GitHub Actions.',
      'Related on the CV: added the first unit tests and CI to the company\'s Pulumi infrastructure repo.',
    ],
    result: 'Production migrated: 115 GB Postgres, ~171k events/day.',
    notPublished: 'Downtime, team size and the reason for the move are not stated on the CV.',
  },
  {
    slug: 'playwright-framework',
    title: 'Playwright test framework',
    summary: '111 spec files, used by the team and the agents.',
    facts: [{ value: '111', label: 'spec files' }],
    problem: 'The team and the AI agents needed one test framework to work in.',
    approach: [
      'Built the Playwright/TypeScript framework with the page object model (POM). Every test is proven able to fail.',
      'Related on the CV: maintained the legacy Cypress suite (56 redundant tests removed) and built the K6 performance suite.',
    ],
    result: '111 spec files, used by the team and the agents.',
    notPublished: 'Test count, run time and flake rate are not stated on the CV.',
  },
];
