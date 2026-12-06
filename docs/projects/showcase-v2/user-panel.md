# User panel: showcase v2

Three personas from `research.md` reviewed the v2 idea before the spec was written. Section 1 is what each said, verbatim. Section 2 is the synthesis: agreements, conflicts, and how `spec.md` / `design.md` resolve them.

Rules that beat any persona: every fact comes from the public CV (`vlad-andrita-cv.public.md`) or, for the AI agents page, from this repo's own flow files. Nothing is invented to satisfy a request. The operator cancelled the "original CV PDF" item: the downloadable CV is generated at build time from the site's content (spec 7).

## 1. Expectations, verbatim

### Persona 1: Hannah, HR recruiter / talent partner

I am Hannah, HR recruiter / talent partner. I screen many QA and AI candidates and I am not technical. This is my expectation of the showcase v2 site, written in character.

FIRST 10 SECONDS (phone, from a LinkedIn message or CV email): I need to see a name, a one-line role in plain words (for example 'QA and AI-agent quality engineer'), a location, and a visible 'Download CV (PDF)' button. If I see only jargon like 'agent fleet' or 'eval suite' above the fold, I scroll away. A short plain-language summary must sit above the fold, before any case study.

QUESTIONS IN PRIORITY ORDER: 1) Who is this and what level? 2) Where are they based, and can they work in the EU? (I need an explicit answer, or at least a clear statement of location and work-permit status; if the site says nothing, I will ask the candidate.) 3) Can I download the CV as a PDF? (The download must be obvious, one tap, and it must be a real PDF.) 4) How do I contact them? (A contact route must be easy to find from every page: header or footer link, no hunting. Note the constraints: the site has no phone or postal address and the only email is the public CV address, so the contact method has to be clearly labelled as such.) 5) Only then: what did they achieve?

TRUST BUILDERS: content that matches the CV exactly (dates, roles, employers named as in the CV); plain-language labels such as 'Problem / What I did / Result'; a short 'Read this first, 60 seconds' summary; no broken links; a clear privacy note that personal data is limited to the public CV; fast load with no pop-ups, cookie banners or third-party trackers, which I read as careful handling of data. A visible 'last updated' line helps.

DEAL-BREAKERS: no PDF CV, or a PDF that differs from what the site says; a site that is slow, breaks on phone, or needs me to decode jargon with no plain summary; contact details hard to find; any hint of a phone number or home address on the page or in the file metadata; any sign of sloppy or unsafe handling of personal data (for example a visible personal email other than the public one, or a date of birth); a dark theme that makes text hard to read. I will not read a 40-page case study.

LAYOUT AND TONE. Phone (360-430 px): one column, large 'Download CV' and 'Contact' buttons near the top, a sticky or obvious menu, sections I can scroll in a few swipes, short paragraphs, no horizontal scrolling, text at least 16 px. Desktop: a clear header with the name, a summary block, and an 'About / Case studies / AI agents / CV' menu; I should not need to scroll sideways. Tone: warm, plain, factual, no hype. A theme toggle is nice, but the default must be legible and the toggle must be easy to find and not hide the CV button.

HOW I WOULD FIND THIS: a link in the candidate's LinkedIn message or CV email, a forwarded URL from the hiring manager, or a search on the candidate's name. I would arrive at the home page, not deep inside a case study, so the home page has to carry the CV link and the summary.

MUST-HAVES: 1) A one-tap PDF CV download, visible above the fold on phone and desktop. 2) A plain-language summary with role, level, location and work-permit or EU-eligibility statement. 3) A contact route that is easy to find on every page and clearly labelled.

NICE-TO-HAVES: 1) A short 'For recruiters' box that lists the three things I need, in plain words. 2) A simple timeline or 'key facts' list that matches the CV. 3) A dark/light toggle that is labelled in words, not only in icons.

### Persona 2: Marcus, hiring manager (QA or engineering lead)

I am Marcus, hiring manager for a QA lead or engineering lead role. I read on a laptop after a recruiter forwards the profile, and I give it 5 to 10 minutes.

First 10 seconds: I need a one-line headline that says who this is and what level (senior test engineer / quality lead), and a short plain summary under it. If the top of the page is slogans or a wall of adjectives, I leave. I expect to see the name, the role focus (test automation and quality strategy) and a clear link to case studies within the first screen on desktop, and the same headline first on a phone.

Questions in priority order:
1. How big was the Playwright framework, and how do you prove the tests are valid? I want the scale (suites, test count, run time, flake rate) and what you did about false passes. If there is no number, I mark it as vague.
2. What did the eval suite and the multi-role AI QA loop actually catch? Give one or two concrete failures and what changed afterwards.
3. What exactly did you do on the Heroku-to-EKS migration? Your role versus the team's, the scope, the downtime budget, the outcome. I will check whether this repeats the CV line or adds detail.
4. Which claims are measured and which are estimates? I expect the page to say so explicitly.
5. How do you think about quality strategy: what you choose not to test, how you set risk priorities, how you coach engineers. A case study with a short 'approach' section covers this.

Trust builders: each case study has problem, approach and result, in that order; results are stated as numbers with units, or honestly marked as qualitative when the CV is thin; short pages are fine if they are honest; a visible link back to the CV download; no invented client names or quotes. The site should say what was not published and why, instead of padding.

Deal-breakers: vague claims with no numbers ('improved quality significantly'); detail that looks invented or cannot be checked; case studies that just restate the CV bullets; padding to look bigger; no evidence of how the person reasons; any broken or inaccessible page, including keyboard traps, missing focus rings, or a dark theme with unreadable contrast.

Layout and tone: on a 1440px laptop I expect a clean list of six case study cards with the outcome visible on each card, then the agent section. On a 390px phone I expect single-column cards, no horizontal scrolling, and the case study body readable without zooming. Tone: plain, direct, technical, no buzzwords. Dark mode should be as readable as light mode; the toggle should be obvious and not hidden behind a menu I have to hunt for.

How I would find it: a recruiter forwards the link, or I search the name and land on the root page. I will go straight to the case studies and then to the agent page if it looks substantial. I would not read a long About section first.

Must-haves:
1. Case studies with real numbers or honest qualitative results, each with problem, approach and result, and no invented facts.
2. A clear, readable, accessible page on every breakpoint (360, 390, 768, 1440), with a working dark/light toggle that does not break anything.
3. A visible, working CV download and a clear way to get in touch (only the permitted email), so I can act without digging.

Nice-to-haves:
1. The AI agent showcase page that shows the real flow structure (roles, model per step, checks, human gates) so I can judge the engineering process behind the work.
2. Subtle, reduced-motion-safe interactions that help me scan, not decorate.
3. A short 'what I would bring to your team' section that is specific to QA leadership, not generic.

### Persona 3: Priya, CEO/CTO hiring for AI-agent QA leadership

I am Priya, CEO/CTO hiring for AI-agent QA leadership. I have about five minutes, and I'll stay longer only if the AI page convinces me.

FIRST 10 SECONDS (desktop, laptop screen): I want a one-line headline that says who this is and what they do with agents, not a generic 'QA engineer' tagline. I expect a visible link to an 'AI agents' page within the first screen. If the hero is only a photo and a slogan like 'passionate about quality', I leave. I'd also check that the page reads as a real person's site, not a template.

QUESTIONS, IN PRIORITY ORDER:
1. Is this a real working process or a slide? Show me the mechanism: roles, which model runs each step, the checks, and where a human approves.
2. What stops an agent from shipping bad work? I want the gates named (verify commands, reviews, a human merge) and an example of a failure that was caught.
3. Who approves what? I need to see the human gates explicitly, including what the agent may never do (for example, merge its own PR).
4. What does a slice, a milestone, and an eval look like? A concrete example beats a definition.
5. How is cost and risk controlled? Per-step model choice and spending limits would answer this if they are actually there.

TRUST BUILDERS: the AI page cites the real flow files (roles, models, checks, gates) and says they are the same files used on this repo. Honest limits stated plainly (what agents still get wrong, what needed a human). Case studies that name the constraint, the approach and a measured result, with 'not measured' said out loud when a number does not exist. A visible privacy note that says what was deliberately left out.

DEAL-BREAKERS: hype with no mechanism; any claim of full autonomy or 'agents run the company'; secrets, tokens, /home paths or internal file names that should not be public; an AI page that contradicts the flow files I can read myself; invented numbers or client names; content that only appears after JavaScript runs (I will check with JS off and with an AI crawler's view, so `llms.txt` and pre-rendered HTML have to carry the substance); a dark theme that is unreadable.

LAYOUT AND TONE. Phone (360-390 px): I read on the train. The AI page should lead with a short plain-language summary, then a diagram or list of the flow, and the theme toggle should be reachable without hunting. No horizontal scroll, no tiny code blocks. Desktop (1440 px): a two-column layout works for the AI page (text on the left, a sticky 'flow at a glance' panel on the right). Tone: calm, specific, dry. No exclamation marks, no 'game-changer'.

HOW I WOULD FIND IT: a LinkedIn or email link from the candidate, or a search for 'AI agent QA leadership' that lands on the case study or the AI page. I would click through from the homepage to 'AI agents' within two clicks.

MUST-HAVES:
1. An AI agent page (or section) that explains roles, model per step, checks, human gates and the plan to slice to milestone process, with the flow files as the source of truth.
2. Case studies with problem, approach and result, each short and honest, with no invented numbers.
3. Fast, readable pages that work with JavaScript off and that an AI reader can parse (pre-rendered HTML, JSON-LD, llms.txt, sitemap), plus accessible contrast in both themes.

NICE-TO-HAVES:
1. A short 'how a change reaches main' diagram that a non-engineer can follow.
2. A visible, honest 'what I'd do differently' or 'limits' note on the AI page.
3. A CV download, if the file is the original, shown next to the contact route and not buried. (It is the operator's original PDF, so I'd also like to know it has been checked for personal data before it is public.)

## 2. Synthesis

### 2.1 Where all three agree

| # | Agreement | Where it lands |
|---|-----------|----------------|
| A1 | A one-tap CV download, visible near the top and next to contact. | Spec 7, AC-18; design 4 (header + hero button) |
| A2 | Case studies short, in the order Problem / Approach / Result, no padding, no invented numbers, and honest when the CV is silent. | Spec 5, AC-6 to AC-8 |
| A3 | Dark theme as readable as light; toggle easy to find and labelled in words. | Spec 8, AC-12, AC-14; design 3 |
| A4 | Works at 360/390/768/1440, no sideways scroll, no JS needed for content. | AC-5, AC-16 |
| A5 | Visible privacy handling: only the public email, no phone/address/DOB, no trackers. | Spec 9, AC-19 to AC-21; footer privacy line |
| A6 | Calm, plain, factual tone. No hype, no exclamation marks. | Spec 4 content rules |

### 2.2 Conflicts and gaps, and how they are resolved

| # | Request | Resolution |
|---|---------|------------|
| C1 | Hannah wants a plain one-line role ("QA and AI-agent quality engineer"); the site uses the exact CV title. | Keep the CV title (v1 rule: match the CV word for word). The existing plain summary under it already says "hands-on QA engineer since 2012". |
| C2 | Marcus wants test counts, run time, flake rate, downtime budget, what the evals caught; Priya wants a caught failure. | Not in the CV, so not on the pages. Each case study has a "Not published" line naming what the CV does not state (spec 5.2). This is what Marcus himself asks for ("say what was not published"). |
| C3 | Marcus asks which claims are measured and which are estimates. | The CV does not say how figures were measured. Pages show figures exactly as on the CV, keep "about" and "~", and carry the line "Figures as stated on the CV." No page calls a figure "measured". |
| C4 | Priya wants the AI page to cite the real flow files; the files live in `.swary/`, which is git-ignored and not public. | The page transcribes the flows (steps, roles, models, checks, gates) as a dated snapshot and says the files are this repo's orchestrator configuration, not published. It links to this project's public plan (`PLAN.md`, `backlog.json`) on GitHub as a concrete example. Spec 6. |
| C5 | Priya wants cost control shown; research recommends not publishing dollar limits. | The page says every agent step has a spending limit and a time limit and every retry loop is capped, with no amounts. Spec 6.5. |
| C6 | Priya wants the CV to be the original PDF, checked for personal data. | Cancelled by the operator. The PDF is generated from the same content as the pages, so it cannot differ from the site (Hannah's deal-breaker), and the build fails if its text or metadata contains a phone, a DOB or a foreign email. |
| C7 | Hannah wants a "For recruiters" box and EU-eligibility statement. | The hero already shows location and "EU work permit (Romanian citizen)" above the fold (v1 AC-5). No separate box: it would repeat the hero. |
| C8 | Marcus wants "what I would bring to your team". | Out of scope: it would be new claims not in the CV. |
| C9 | Priya wants a two-column AI page on desktop with a sticky "flow at a glance" panel; Hannah wants one column on phone. | Both: two columns at ≥ 1024 px, one column below. Design 5.3. |
| C10 | Hannah wants the theme toggle not to hide the CV button. | The toggle sits at the end of the site header; the CV link sits before it in the header and again in the hero. Design 4. |
| C11 | Priya checks with JS off and as an AI crawler. | All page content is pre-rendered; `llms.txt` lists every page; `index.md` carries the full text of the new pages. AC-4, AC-5. |
