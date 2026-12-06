// AI agents page data (spec 6): a dated transcription of the orchestrator's flow files
// (git-ignored in the main checkout, so not published). Model names are product names only.
// test/unit/ai-agents.test.mjs holds the 12 rows of spec 6.3 as the oracle for `steps`.

export const aiAgents = {
  snapshot: '2026-12-06',
  sourceNote:
    "Transcribed from this repository's orchestrator configuration (Swary flow files), snapshot 2026-12-06. The files are not published.",
  summary: [
    'This site was planned and built by AI agents in a sliced process. Every step has one role and one model. Every change passes automatic checks and a review by an agent with fresh context. A human merges every plan, slice and milestone; agents never merge their own work.',
  ],
  stages: [
    {
      name: 'Plan',
      text: 'One unit: research → three persona reviews → spec → architecture → slicing into a backlog → plan review. The backlog is then mirrored to GitHub issues and milestones.',
      gate: 'Operator merges the plan PR',
    },
    {
      name: 'Slice',
      text: 'One unit per backlog slice, several in parallel when their file areas do not overlap: implement → checks → fresh-context review → PR → CI.',
      gate: 'Operator merges each slice PR',
    },
    {
      name: 'Milestone',
      text: 'When all slices of a milestone are merged: QA on fresh main at phone, tablet and desktop sizes → converge (defects and gaps become new slices) → local deploy after the merge.',
      gate: 'Operator demos and merges',
    },
    {
      name: 'Sync',
      text: 'After every merge the local main fast-forwards from GitHub. No agent runs; it refuses if main has diverged.',
      gate: null,
    },
  ],
  steps: [
    { flow: 'plan', step: 'research', role: 'Product researcher', model: 'Sonnet', writes: 'yes' },
    { flow: 'plan', step: 'panel', role: 'Three target users, in parallel', model: 'Haiku', writes: 'no' },
    { flow: 'plan', step: 'spec', role: 'Product owner and designer', model: 'Opus', writes: 'yes' },
    { flow: 'plan', step: 'architect', role: 'Software architect', model: 'Opus', writes: 'yes' },
    { flow: 'plan', step: 'slicing', role: 'Planner', model: 'Opus', writes: 'yes' },
    { flow: 'plan', step: 'plan_review', role: 'Fresh-context critic', model: 'Sonnet', writes: 'no' },
    { flow: 'plan', step: 'revise', role: 'Planner', model: 'Opus', writes: 'yes' },
    { flow: 'slice', step: 'implement', role: 'Developer', model: 'Sonnet (Opus in slice-deep)', writes: 'yes' },
    { flow: 'slice', step: 'review', role: 'Fresh-context reviewer', model: 'Sonnet', writes: 'no' },
    { flow: 'slice', step: 'fix', role: 'Developer', model: 'Sonnet (Opus in slice-deep)', writes: 'yes' },
    { flow: 'milestone', step: 'qa', role: 'QA engineer', model: 'Sonnet', writes: 'yes (report and passing regression tests only)' },
    { flow: 'milestone', step: 'converge', role: 'Product owner and planner', model: 'Opus', writes: 'yes' },
  ],
  stepsNote: 'slice-deep is used for foundation and high-risk slices.',
  stepsReasoning:
    'Opus for decisions later steps build on, Sonnet for long tool-heavy work and review, Haiku for short persona role-play.',
  checks: [
    'After every writing step in a slice: new commits exist; the slice did not edit the backlog or earlier slice logs; the check script (lint, unit tests, build, privacy scan, dependency audit) passes; the slice\'s own verify command passes.',
    'A reviewer with fresh context, who did not write the code, runs the verify command and checks the diff against the acceptance criteria. It is told to report only what matters.',
    'CI must exist before a PR waits for it; CI runs the checks and the browser tests on the PR.',
    'Plan: the backlog is validated by a tool (unique ids, known dependencies, no cycles).',
    'Milestone: QA runs both scripts and tests every criterion in a real browser; a regression on main is a blocking defect.',
  ],
  gates: [
    'The operator merges the plan PR, every slice PR and every milestone PR. Closing a PR without merging stops the unit.',
    'Every retry loop is capped (2 or 3 rounds); when a cap is hit the unit stops and goes to the operator.',
    'Every agent step has a model chosen per step, a spending limit and, for code steps, a time limit. No amounts are published.',
    'Agents must not weaken a test to make it pass, and must not edit existing backlog slices.',
  ],
  designedAround: [
    'Agents left alone slice by technical layer, so slices must be vertical.',
    'A reviewer told to find problems always finds something, so reviewers report only what matters.',
    'Slices are tested alone, so a milestone tests them together.',
    'The local main goes stale after merges on GitHub, so a deterministic sync runs after each merge.',
    'A missing CI would make a PR wait forever, so its absence stops the unit.',
  ],
  evidence: [
    {
      label: 'Plan (PLAN.md)',
      href: 'https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/PLAN.md',
    },
    {
      label: 'Backlog (backlog.json)',
      href: 'https://github.com/VladAnd73/Showcase/blob/main/docs/projects/showcase-v2/backlog.json',
    },
    { label: 'Agent fleet case study', href: '/work/agent-fleet/' },
  ],
};
