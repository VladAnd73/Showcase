# ADR-0001: One centred frame, owned by the layout

Status: accepted (showcase-redesign architect, 2026-12-07)

## Context

The operator's feedback (issue #29) was that no page was centred: home used a 1200px wrapper with a side column, and `/ai-agents/` set its own `max-width: 760px`, so each page drifted to a different left edge. Each area stylesheet (`work.css`, `agents.css`, v2 ADR-2) was free to size its own page.

## Decision

The page width lives in one rule, `.wrap { width: min(100% - 2 * var(--gutter), var(--w-page)); margin-inline: auto; }` in `main.css`. `layout()` puts `.wrap` on the site bar row, the section nav row, `main` and the footer row of every page. Area stylesheets may set `max-width: var(--w-prose)` on inner text blocks but never a width, max-width or horizontal margin on `main` or a page wrapper. `layout()` no longer accepts content beside `main` (the `before` option is removed).

## Consequences

- Every page shares one left edge with the bar and footer; a new page is centred without CSS of its own.
- A page that ever needs a wider layout (e.g. a data table) must widen an inner block or add a second frame class in `main.css`, not override `main` in its own file.
- `test/e2e/layout.spec.mjs` checks the margins on every page, so a stray width rule fails CI.

## Rejected

- **Per-page frames** (each area stylesheet sets its own width): how we got the drift.
- **Keep `before` for a slimmer side rail**: any column beside `main` re-creates the empty block and the off-centre page (operator points 1, 2).
- **Centre text (`text-align: center`)**: centres lines, not the page; long text becomes harder to read.
