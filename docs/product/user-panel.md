# User panel: showcase site for Vlad Andrita

Three personas, named in the unit goal, reviewed the idea before the spec was written. Section 1 records what each of them said, verbatim. Section 2 is the synthesis: where they agree, where they conflict, and how each conflict is resolved in `spec.md` and `design.md`.

Every fact on the site comes from the public CV (`/home/ubuntu/inbox/vlad-andrita-cv.public.md`). Where a persona asked for something the CV does not contain, the resolution below says so. Nothing is invented to satisfy a persona.

## 1. Expectations, verbatim

### Persona 1: HR recruiter / talent sourcer

I am the HR recruiter / talent sourcer. I screen many Senior QA and AI-quality candidates a day, usually on my phone or across a dozen browser tabs, and I give each one about 10 to 30 seconds before I decide whether to read on.

1. My first 10 seconds: the name, the exact title (Senior QA Engineer, AI agent systems), the years of experience, the location (Timisoara, Romania) and an EU work-permit line, all above the fold. Then a clear contact action: an email button, plus LinkedIn and GitHub. If I cannot see who this is and how to reach them without scrolling, I leave.

2. Questions I need answered, in priority order: (a) Who is this and what role? (b) How many years in QA, and at what seniority? (c) Where are they based and can they work in the EU? (d) Which employers, and what dates? (e) Which tools and frameworks? (f) How do I contact them and how soon can they start? The timeline should show the employers in order, with dates in the same format as the CV, so I can match it to LinkedIn.

3. What builds trust: a headline set of three or four numbers taken straight from the CV, a compact career timeline, and a page that matches the CV and LinkedIn word for word on titles and dates. What makes me leave: a slow or broken page on mobile, a wall of text, buzzwords with no substance, contact details hidden behind JavaScript or a click, content that only appears after JS runs, and any mismatch with the CV or LinkedIn. An undated early role labelled ambiguously would make me doubt the page.

4. Layout and tone I expect: on a phone (360 to 414 px), one column, a readable first screen, large tap targets, no sideways scrolling, and a sticky or obvious way to jump to the timeline and contact. On desktop, the same content in a wider layout with the summary and contact visible without scrolling. Tone: plain, factual, short sentences, no hype.

5. How I would find this page: a LinkedIn link from the candidate, a search for the title plus AI agent QA, a referral forwarded by a colleague, or an AI assistant that I ask to summarise a candidate. So the page must have a clear title and description in search results, and its key facts must be readable as plain text without JavaScript.

6. Must-haves: (1) name, title, location, EU work eligibility and contact at the top; (2) a compact employer and date timeline that matches the CV; (3) a skills or tools list I can scan against a job description. Nice-to-haves: (1) a short summary of languages and education; (2) a way to open the full career detail on demand; (3) a clean print or plain view I could forward to a hiring manager.

Deal-breakers, restated: slow mobile load, walls of text, no contact, unverifiable claims, content that needs JavaScript or clicks to appear, and any mismatch with the CV or LinkedIn.

### Persona 2: Hiring manager (QA or engineering lead)

PERSONA 2 - HIRING MANAGER (QA or engineering lead), first person.

MY CONTEXT: I have an open QA engineer or QA lead role and someone sent me this link. I read on desktop with 2 to 5 minutes to spare, longer if the first screen convinces me.

1. FIRST 10 SECONDS. I must see at once: his title (Senior QA Engineer, AI Agent Systems), that he is a hands-on QA practitioner and not a generic AI enthusiast, and one or two concrete, checkable outcomes from his current job at Homekey.ai (for example the 2-hour AI QA loop, the 111 Playwright spec files, the 65 questions answered in 9 weeks with 56 bugs filed). I also need a clear sense of how long he has been doing this (since 03/2025 at Homekey.ai, and QA leadership since 2018). The first screen must not be a hero image with slogans.

2. QUESTIONS I NEED ANSWERED, in priority order.
   a. What did you build, and what was the result? (automation architecture, eval suite, CI, Playwright/TypeScript POM framework)
   b. Which frameworks and why? Show the stack in context: Playwright and TypeScript, Cypress, Selenium C#/Java, K6, Postman, GitHub Actions, Jenkins, Pulumi, Helm, AWS EKS. Tools listed without context are a red flag, so each tool should sit next to a project or result.
   c. Have you led people and processes? Payset: QA team lead of 6, Software Testing Life Cycle, CI/CD. Brightgrove: test plans and workload management. Endava: coaching and performance reporting.
   d. How do you handle flaky or non-deterministic systems? This is the evals question: how you check non-deterministic agent output for regressions.
   e. Progression over time. A clear timeline from 2012 to today, with the step up to lead roles visible.
   f. Performance depth: the K6 suite and the 3x throughput improvement at Endava. I want to know the context and how it was measured.

3. WHAT BUILDS TRUST: specific verbs with specific objects and numbers that are scoped and plausible (for example 111 spec files with every test proven able to fail; 56 redundant Cypress tests removed; 115 GB Postgres migrated). Consistent dates. A clear separation between what he did himself and what the team did. Links I can verify: GitHub https://github.com/VladAnd73 and LinkedIn. A page that loads fast and reads well on a laptop, because a slow or cluttered page would undercut a QA claim.

4. WHAT MAKES ME LEAVE (deal-breakers): vague duties with no outcomes; buzzwords with no proof (AI, agentic, autonomous with no detail); implausible or inflated numbers; tools listed with no context; no timeline; a gimmicky animated design that gets in the way of reading; a broken layout on my laptop; anything that claims quality while failing basic accessibility or having obvious bugs. I would also distrust any invented testimonial, so the page should have none unless they are real.

5. LAYOUT AND TONE I EXPECT.
   - Desktop (1440px): a dense but calm single page. A short summary at top, then experience as a timeline or cards with bullets that lead with outcomes, then skills grouped by category (not one big word cloud), then education and languages. I should be able to scan the whole career in one screen-height of summary and skim the rest in about 2 minutes.
   - Phone (360-414px): one column, no horizontal scroll, sticky or easy-to-find links to GitHub, LinkedIn and email. I may look at this on my phone during a commute, so the contact links must be one tap away.
   - Tone: plain, factual, first person or neutral third person, no hype words, no emoji walls. Dates and places in a consistent format. Timisoara, Romania as city-level location is fine; no street address.

6. HOW I WOULD FIND THIS PAGE: a link forwarded by the recruiter or by a candidate referral; a Google search for the name plus QA or Playwright; an AI assistant answering a question about candidates. For the AI route, the page must state the facts in plain text so an assistant can quote them correctly. I would also check the LinkedIn profile against this page, so the two must match exactly on titles and dates.

7. MUST-HAVES
   a. Every role with dates, employer and location, and bullets that name outcomes and tools in context. Every bullet must be traceable to the CV. Nothing invented.
   b. A skills section grouped by area (test automation, performance, CI/CD and infrastructure, AI agent systems, languages) with the context of use, plus the education and languages sections.
   c. Working contact links (email, GitHub, LinkedIn) and a page that reads correctly with JavaScript off, so that I can read it on a locked-down work machine.

8. NICE-TO-HAVES
   a. A short, honest note on the AI agent eval approach and how a regression is caught, with one concrete example.
   b. A printable or PDF-friendly view so I can share it inside my team.
   c. Visible last-updated date so I know the page is current.

SUMMARY: I will judge depth through specifics, outcomes and tools in context. Give me exact numbers that are real, a timeline I can check against LinkedIn, and a fast, readable page with no marketing noise, and I will reach out. Hide the specifics, or hype them, and I will move on in under a minute.

### Persona 3: CEO / CTO of a startup

I am the CEO/CTO of an early-stage startup that is building AI agents into its product and engineering work. I need someone to lead quality for those systems, or to build AI-assisted QA. I arrive by referral, a search, or an AI assistant's answer, and I skim on a phone between meetings, or at a desk for a minute before a call. I will give the page under a minute before I decide whether to read on.

First 10 seconds: a clear name and one-line role (Senior QA Engineer, AI Agent Systems), a short statement of what he has actually built with AI agents, and one or two hard numbers with context. The Homekey.ai role with the fleet of agents, the multi-role QA loop (feature to tested in about 2 hours, PR open, bugs filed), and the Slack assistant (65 questions in 9 weeks, about 20 min to a checked answer, 56 bugs filed) would be the strongest opening. Those numbers must be sourced from the CV and not rounded up. If the first screen is only 'AI enthusiast' language, I leave.

Questions I need answered, in priority order:
1. Has he run AI agents in real engineering work in production, and what is the scope (fleet size, projects, workers in parallel)?
2. What measurable outcomes did it produce, and how does he know the agent output is reliable? The eval suite for non-deterministic output is the proof I want to see.
3. Does he own the whole quality chain, including infrastructure and CI, not only test scripts? The Heroku to AWS EKS migration (115 GB Postgres, about 171k events/day, Pulumi, Helm, GitHub Actions) answers this if it is visible.
4. Startup experience: Payset (QA team lead of 6, process and CI/CD set-up in a fast-moving company) and the stakeholder reporting and risk assessment there.
5. Can he lead people and talk to non-technical stakeholders? Team building and training developers on the harness are the evidence.
6. Where is he based and can he work for us? Timisoara, Romania and EU work eligibility should be stated plainly near the top.

What builds trust: specific systems, named tools with context (not a bare list), a timeline that matches the CV, and a credible link to GitHub and LinkedIn that shows the same career. What makes me leave: vague duties without outcomes, buzzwords without proof, implausible numbers, no sign of production responsibility, a site that is slow, inaccessible or insecure (that would undercut a quality claim), and any mismatch with the CV or LinkedIn.

Layout and tone I expect: plain, confident, text-first. On a phone I want the name, role, the top two or three achievements and a contact link above the fold, with no hero animation blocking the text and no menu I have to open to find the story. On desktop I want the same content with a bit more room: a short summary, then the experience as a readable timeline, with the AI-agent work highlighted and a skills section that is organised and not a keyword cloud. No gimmicks. Motion should be subtle and must stop when reduced motion is set.

How I would find this page: a referral link, a search for the candidate's name, or an AI assistant that cites the page. That means the page needs a good title, a clear description, and the facts in plain text that an AI can quote correctly without running JavaScript.

Must-haves:
1. A top-of-page statement of what he does with AI agents, with two or three verifiable outcomes.
2. A chronological experience section with dates, employers and outcomes, matching the CV exactly.
3. Clear contact links (email, LinkedIn, GitHub) and location at city level with work eligibility.

Nice-to-haves:
1. A short case-study view of the AI QA loop and the eval suite, showing how the work was measured.
2. A skills section grouped by area (QA automation, performance, CI/CD and infrastructure, AI agent systems) rather than a flat list.
3. Fast load, good accessibility and visible keyboard focus, which I would test myself on a phone in one minute and treat as evidence of the quality he claims to own.

## 2. Synthesis

### 2.1 Where all three agree

| # | Shared expectation | Where the spec answers it |
|---|--------------------|---------------------------|
| A1 | Name, exact title (Senior QA Engineer, AI Agent Systems), location (Timisoara, Romania), EU work permit and contact links are visible on the first screen, on phone and desktop. | spec §5.2 Hero; AC-5, AC-6 |
| A2 | Concrete, CV-sourced numbers with context, not slogans. No rounding up. | spec §5.2 headline numbers, §5.3 AI agent work; AC-3, AC-7 |
| A3 | A chronological timeline with employers and dates in the CV's MM/YYYY format, matching the CV word for word on titles. | spec §5.4 Experience; AC-3, AC-8 |
| A4 | Skills grouped by area, each tool shown next to where it was used, not a flat keyword cloud. | spec §5.5 Skills; AC-9 |
| A5 | All text readable without JavaScript, so search engines and AI assistants can quote it. | spec §6, §7; AC-12, AC-13 |
| A6 | Plain, factual tone. No hype, no buzzwords without proof, no testimonials, no gimmicks. | spec §4 content rules; design §1 |
| A7 | Fast, accessible, bug-free on mobile and desktop. A broken or slow page would contradict a quality claim. | spec §8, §9; AC-10, AC-11, AC-14 to AC-17 |
| A8 | Contact one tap away: email, LinkedIn, GitHub. | spec §5.2, §5.7; AC-6 |

### 2.2 Where they differ, and how each conflict is resolved

| # | Conflict or gap | Resolution |
|---|-----------------|------------|
| C1 | **What comes first.** The recruiter wants identity, years, location and contact first. The CTO wants the AI-agent work and numbers first. The hiring manager wants a practitioner signal plus one or two checkable outcomes. | The hero holds all of it, in this order: name (h1), title, one-sentence summary that names the AI-agent work, location and EU permit, contact buttons, then four headline numbers. The "AI agent work" section follows straight after. On desktop the identity column is sticky, so contact stays visible while the CTO and hiring manager read on. |
| C2 | **Compact versus detailed experience.** The recruiter wants a compact timeline. The hiring manager wants every role with outcome-led bullets. | Both. A pre-rendered "career at a glance" strip and a compact role list sit at the top of the Experience section; every role's full bullets follow in the HTML. With JS, a "Detailed / Compact" toggle collapses bullets on request. Without JS, everything is shown. Default is detailed, so crawlers, no-JS readers and the hiring manager see everything. |
| C3 | **K6 and Endava.** The hiring manager asked about "the K6 suite and the 3x throughput improvement at Endava". The CV puts the K6 suite at Homekey.ai. At Endava it says "performance test script suite" and a 3x throughput improvement delivered with the team. It gives no measurement method. | Follow the CV: K6 is tagged on Homekey.ai only. Endava shows "performance test script suite" and the 3x improvement as a team result ("with a globally distributed team"). No measurement detail is added. |
| C4 | **Eval example and QA-loop case study.** The hiring manager wants a concrete example of a caught regression. The CTO wants a case-study view of the QA loop and eval suite. The CV gives the outcome (about 2 hours from start to tested, PR open, bugs filed; evals catch regressions in prompt and skill changes) but no internal steps or example. | Show exactly what the CV says, as a highlighted card per system in the "AI agent work" section. No invented steps, agent roles or examples. Recorded as an open question for Vlad (spec §12); the content model must make it easy to add a case study later. |
| C5 | **Availability and start date.** The recruiter wants to know how soon he can start. The CV says nothing about it. | Not shown. The contact section invites the reader to ask. Open question for Vlad (spec §12). |
| C6 | **"QA leadership since 2018".** The hiring manager's phrasing. The CV shows a lead role from 03/2014 (Quality Assurance Lead, Softvision), then lead roles from 01/2018 onward. | Use CV dates. The summary says "QA since 2012" and the timeline shows each lead title with its own dates. No derived "leadership since" claim. |
| C7 | **Fleet size.** The CTO asks for fleet size. The CV gives "7 projects, up to 8 isolated workers in parallel", not a fleet size. | Show the two CV numbers only. |
| C8 | **Years of experience.** The recruiter wants a number of years. The CV gives dates, not a count. | Show "QA since 2012" as the primary fact. A computed count ("14+ years in QA") may be shown only if it is computed at build time from the first CV start date (09/2012) and the build date, rounded down. |
| C9 | **Undated earlier stint at Cloud Innovations.** The recruiter warns that an ambiguous label would create doubt. | Shown inside the Cloud Innovations role as an explicit sentence: "An earlier stint at Cloud Innovations (eCommerce projects, Selenium C# and Jenkins) is also listed on the CV without dates." No invented dates; it does not appear in the date strip. |
| C10 | **Match with LinkedIn.** All three will compare the page with LinkedIn. We cannot read LinkedIn. | Titles, employers and dates are copied from the CV exactly, including the en dash ranges and MM/YYYY format. Mismatches with LinkedIn are Vlad's to fix at the source. |
| C11 | **Print or forward view.** Recruiter and hiring manager both want it as a nice-to-have. | In scope as a print stylesheet (no separate PDF, because the original PDF contains private data). |
| C12 | **Last-updated date.** Hiring manager nice-to-have. | In scope: footer shows "Last updated" from the content file's `updated` field, also used as `dateModified` in JSON-LD and `lastmod` in the sitemap. |
| C13 | **Motion.** CTO wants subtle motion that stops under reduced motion; hiring manager distrusts gimmicky animation. | Only short transitions on hover, focus, toggle and filter. No entrance animations, parallax or autoplay. All motion is removed under `prefers-reduced-motion: reduce`. |
| C14 | **"Interactive" (repo description) versus "text first, no gimmicks" (all personas).** | Interaction is light, useful and optional: sticky nav with current-section highlight, filter roles by tool, compact/detailed toggle, copy-email button, a clickable career strip. Every interaction is progressive enhancement over complete static HTML. |

### 2.3 What each persona's must-haves map to

| Persona | Must-have | Spec |
|---------|-----------|------|
| Recruiter | Name, title, location, EU work eligibility and contact at the top | §5.2, AC-5, AC-6 |
| Recruiter | Compact employer and date timeline that matches the CV | §5.4, AC-8 |
| Recruiter | Scannable skills list | §5.5, AC-9 |
| Hiring manager | Every role with dates, employer, location and traceable outcome bullets | §5.4, AC-3, AC-8 |
| Hiring manager | Skills grouped by area with context, plus education and languages | §5.5, §5.6, AC-9 |
| Hiring manager | Working contact links and a page that reads correctly with JS off | §5.7, AC-6, AC-12 |
| CEO/CTO | Top-of-page statement of the AI-agent work with two or three verifiable outcomes | §5.2, §5.3, AC-7 |
| CEO/CTO | Chronological experience matching the CV | §5.4, AC-8 |
| CEO/CTO | Contact links, city-level location and work eligibility | §5.2, AC-5, AC-6 |
