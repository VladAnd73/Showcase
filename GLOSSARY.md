# Glossary

Terms used in code, tests and docs for the showcase site. Use these words; avoid the listed synonyms.

## Site structure

- **Page module**: one `src/pages/<area>.mjs` file the build discovers; it returns the outputs (pages, files) of one area. *Avoid:* route, controller.
- **Layout**: `layout()` in `src/render/layout.mjs`, the shell every HTML page gets: site bar, optional section nav, `main`, footer.
- **Frame**: the one centred column (`.wrap`, `--w-page` 880px) that the site bar row, section nav row, `main` and footer row share on every page. *Avoid:* container, layout column.
- **Site bar**: the `header.site-header` on every page: name, site nav, CV button, theme toggle. Not sticky. *Avoid:* top nav, navbar.
- **Site nav**: `nav[aria-label="Site"]` inside the site bar: Case studies, AI agents.
- **Section nav**: the home-only `nav[aria-label="On this page"]`, sticky, linking to the home sections (About first). *Avoid:* identity column, side menu, Sections nav (v2 names).
- **Prose width**: `--w-prose` (68ch), the max width of long text inside the frame; text stays left-aligned.

## Components

- **Stat**: one `dt`/`dd` pair in `dl.stats`; the value (`dd`) is shown first, in the body font. Home has four; case studies have a **fact strip** (`dl.stats.stats-4`). *Avoid:* tile, number.
- **Hero facts**: the checked lines under the home role line (`ul.facts`): city, permit, QA since.
- **Card**: an AI-work item on home or a case-study link on `/work/` (`.card`, `.card-link`).
- **CV button**: the "Download CV" link to `/cv/vlad-andrita-cv.pdf` with `download`; primary in hero and contact, outlined in the site bar.

## Process

- **Slice**: one vertical change with its own PR, verify command and log (`docs/projects/<slug>/log/<id>.md`).
- **Operator**: the person who approves plans and merges PRs.
