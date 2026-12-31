# PAGE_DESIGN.md — hsinpa.github.io

Page structure for Paul Hsin's résumé and portfolio: routes, navigation, the layout of each page and the content format. Read this before adding or changing a page.

For colors, typography, Tailwind classes and components, see `UI_DESIGN.md`. Component names below (Card, Tag, TL;DR box, …) refer to that file.

## 1. Goals

- **Scannable in 30 seconds, deep in 10 minutes.** A recruiter gets role, years and stack from the first screen and each list. An engineer can open any detail page and read the full write-up.
- **Content decides layout.** One reading column for prose; grids only for collections (projects, game jams).
- **Shallow navigation.** Nothing is more than 3 clicks from `/`.
- **Pre-rendered.** Every page is static HTML and readable without JS.
- **Readable by AI agents.** A recruiter may give the URL to an agent, so everything on the site is also plain text (§5 "Text files for AI agents").

## 2. Sitemap

| Route | Page |
|---|---|
| `/` | Home; its Experience section (`/#experience`) is layer 1, the company list |
| `/experience/:company` | Layer 2: projects and tasks at one company |
| `/experience/:company/:project` | Layer 3: project detail |
| `/experience/viewsonic` | ViewSonic: an intro and one card per team |
| `/experience/viewsonic/:team` | Layer 2 for one ViewSonic team, e.g. `/experience/viewsonic/universe` |
| `/experience/viewsonic/:team/:project` | Layer 3: project detail in that team |
| `/projects` | Side projects in four sections: tech sharing, tech demos, outsourcing projects, game jams and hackathons |
| `/projects/:slug` | Project detail, only when there is enough content; otherwise the card links straight out |
| `/resume` | Print-friendly one-page résumé (optional, later) |
| `/llms.txt`, `/llms-full.txt`, `<page>.md`, `/sitemap.xml` | Text files for AI agents and crawlers (§5) |

### Navigation

- Header: name on the left (links to `/`); **Experience · Projects** on the right (plus Résumé later). On mobile it collapses to a simple menu. **Experience** links to `/#experience` and shows as current on pages under `/experience/`.
- Every layer-2, layer-3 and project-detail page shows a breadcrumb, e.g. `Experience / ViewSonic / Infrastructure / Firmware OTA`. The "Experience" crumb links to `/#experience`.
- Layer-3 pages and posts end with previous/next links to their siblings.
- Footer: GitHub, email, LinkedIn, "For AI agents" (links to `/llms.txt`), and the year.

## 3. Experience: three-layer drill-down

Companies and projects are always in time order, **newest first**.

### Layer 1: company list (home, `/#experience`)

There is no `/experience` page. The Experience section on the home page (§4) is the company list: a separate page would only add company summaries, project bullets and tags, which repeat layer 2. A recruiter who wants everything on one page gets `/resume`.

```
Experience                              13 years · 4 companies  ← h2; total span and company count as meta
2021 – 2026  [logo]   Company                   ← company span (ink) + length ("5 yrs", muted) in the date column; h3 on the rail
5 yrs                 Location                  ← meta
2025 – 2026      ●   Team →                     ← whole block links to layer 2; arrow right after the title
                 │   Role                       ← meta; left out when it repeats the team above
                 │   One-line summary of what I did there.    ← body
                 │   Stack · Stack · Stack      ← mono meta, 2–5 items, optional
```

- Each company starts with its logo on the rail and extra space above it, so a change of company is obvious. On mobile, a divider separates companies.
- The company row's date column shows the company's whole span (first team start to last team end) and its length in years, so the left column alone reads as a career summary. Both are computed from the team periods. On mobile they show as mono meta under the company name.
- Every company name links to its company page (`/experience/:company`), the same for all companies.
- Each company has a one-line location under its name (meta).
- A team whose period is the same as the company span (a company with one team) shows no date of its own, so the same dates are not printed twice.
- A team's role line is left out when it is the same as the team above it in the same company, so promotions and role changes stand out.
- The section heading shows the total span and the number of companies as meta on its right ("13 years · 4 companies"), computed from the data.
- Dates sit in a left column with a vertical rail and a dot per team (UI_DESIGN.md §4 "Timeline"). A period ending in "Present" gets the filled accent dot.
- A company without teams doesn't repeat its name: the block title is the role (e.g. "Intern → Full-stack Developer") and there is no separate role line.
- The summary is one line and says what I built, not the job description. The stack is plain mono text, not tags, with 2–5 items; it may be left out.
- On mobile, the date column and rail are hidden; the period shows as mono meta above each team title.
- Logos are small (40px) and never the visual focus.
- ViewSonic is split by team (Infrastructure 2025–2026, Generative AI 2024–2025, UNIVERSE 2021–2023), each its own line linking straight to its team page, grouped under one ViewSonic heading with a shared logo.
- It fills the page container (768px content), so the dates stay close to their text.
- The section has `id="experience"` and `scroll-mt-20`, so links to `/#experience` land below the sticky header.

### Layer 2: company page (`/experience/:company`)

```
breadcrumb  Experience / Company — Team
[logo]  h1 Company — Team
        meta: Role · 2025 – 2026 · Location
        lead: 2–3 sentences about the team, the product and my role.

h2  Projects                                   ← list of items, newest first
Card per project / task:
  title (h3) · period (meta)
  one-line outcome (body)
  [tag] [tag] [tag]
  "Read more →" button (only if a layer-3 page exists; feature card, listed first) · external links (demo, video, store)

(optional) h2 per write-up section            ← from the _company.md body, after the intro
  prose, Mermaid, images (reading column)

h2  Hackathons                                 ← optional
```

- Use a single column of cards with the thumbnail on the right on `md+`, so each project's text reads in order.
- Projects with a layer-3 page come first and use the **feature card** (UI_DESIGN.md §4): a primary "Read more →" button, so the deep dive is the obvious next click, with the cover below it at the same size as other cards' screenshots. The other cards follow; each group is newest first.
- A project gets one layer-3 page when its source has enough for one; otherwise it stays here as a card without "Read more". Never link to an empty page.
- A project with a layer-3 file gets its card from that file's frontmatter (`title`, `period`, `summary`, `role`, `tags`, `cover`, `links`, `status`) plus "Read more →", sorted with the other cards. Don't list it again under `projects:` in `_company.md`.
- The company intro (the `_company.md` body) may hold photos (e.g. the team or an incubator program), written as Markdown images.
- **Project groups.** When a team's work splits into a few topics, each with several write-ups (ViewSonic Generative AI), list the topics under `groups:` in `_company.md` and give each card a `group`. Each group then replaces the single Projects section with its own section, in file order: the topic as `h2` with its period as heading meta on the right, a one-line summary (body, 68ch), optional links, then one card per write-up. Inside a group, cards with a layer-3 page come first, then the file order. Cards without a `group` stay in a Projects section after the groups.
- The `_company.md` body before its first `## ` heading is the intro (lead text). Each `## ` section after it renders after Projects, before Hackathons, as a short write-up in the reading column (prose, Mermaid, images). Use it when a company keeps its work on layer 2 but one topic needs more than a card bullet. Keep it short; a longer write-up gets a layer-3 page instead.

#### A company split into teams (ViewSonic)

ViewSonic has one more level: ViewSonic → team → project. `/experience/viewsonic` uses the layer-2 layout with a **Teams** section instead of Projects: one card per team, newest first. Each team page is a normal layer-2 page, and its breadcrumb goes through ViewSonic. A team without its own folder yet is listed under `teams:` in ViewSonic's `_company.md` and shows as a card without "Read more"; delete that entry when the folder is added. Companies with one team (HTC) don't get this level.

### Layer 3: project detail (`/experience/:company/:project`)

```
breadcrumb  Experience / Company — Team / Project
h1  Project title
meta  Company · period · role
[tag] [tag] [tag]

TL;DR box (mandatory): problem · what I did · result (result left out when there is none, §7)
(optional) Metric row, at most 3

Body sections (reading column, Markdown):
  h2 What it is (and who it's for) → one h2 per feature or problem, in prose → h2 Results / lessons (optional)
  with code, Mermaid, images, embeds, callouts (see §6)

prev / next project at the same company, in the order of its layer-2 cards
```

- **A page in parts.** When a page holds two kinds of reading (the pull request agent: background, then architecture; tech sharing: one part per talk; the agentic workflow: what the team does, then the User's take on it), split the body with `::part` (§6) instead of more `h2` sections, so the reader sees from the top where the background ends. Every section then belongs to a part. When the source keeps facts about a team's work apart from the User's opinion, keep them apart on the page too; don't mix them topic by topic.
- **A write-up that shares a method** (how I approach something, not a project with an outcome, e.g. the quiz-generation pattern) keeps the TL;DR box, but its 3 bullets are the key takeaways, with no Problem / What I did / Result labels and no result to fill in. Write it as sharing, not as a case to justify or a result to show off.

## 4. Home (`/`)

1. **Hero:** name (display) followed on the same line by the Chinese name 辛昀城 in smaller muted text (`lang="zh-Hant"`, also `alternateName` in `PERSON_JSON_LD`); English name first because it is the name people use (the User's call, Dec 2026). Then a role line ("Senior Software Engineer: 3D graphics, full-stack and AI"), a 1–2 sentence summary, then text links: Email, LinkedIn, GitHub, Résumé (from `CONTACT` in `app/lib/site.ts`). Not full-screen: the next section must be visible above the fold on desktop.
2. **Experience:** the layer-1 timeline (directly after the hero, tight section spacing) (§3): a one-line summary and stack per team, no project bullets or tags, no "more" link. After the timeline, set apart in a surface box (UI_DESIGN.md "Side box"), comes **Personal projects**: eyebrow "Outside work", period, a one-line summary, a metric row (tech sharing and demos · outsourcing · game jams and hackathons), 3 highlight thumbnails, one under each metric, that link to their page (a hackathon links to `/projects#game-jams`), and an "All projects →" link to `/projects`. The period, counts and highlights come from the same content files as `/projects` (`getHomeSideProjects`), never typed by hand; only the summary is inline, so check it when a project is added.
3. **Selected work:** 3–4 highlight cards that link to layer-3 pages, 2 per row from `sm:`.
4. **About:** 1 short paragraph in the reading column, last on the page: the background story for readers who want it after the work.

On desktop every home section shares one right edge with the header: the page container is 768px wide and the timeline, the side box and the Selected work grid all fill it (prose stays at 68ch). The hero has no eyebrow label, and its links show only real destinations: no "TBD" or "later" placeholders. Résumé opens the User's Google Doc.

## 5. Other pages

### Projects (`/projects`)

```
h1  Projects
lead  One sentence.
index  Tech sharing · Tech demos 3 · …   ← jumps to each section, with its number of projects
h2  Tech sharing                ← cards, newest first
h2  Tech demos
h2  Outsourcing projects
h2  Game jams and hackathons    ← featured HackathonCard, then one HackathonRow each, newest first
```

Each side project file names its section in `section` (§6). A project with its own page uses the **feature card**, like layer 2. A section without projects yet keeps its heading with a muted "Coming soon." line, so the four sections are always visible. In the index it shows without a number.

Game jams and hackathons list every one. There are many and most are small, so each is a compact row (`HackathonRow`: year, title, summary, thumbnail if there is one) that opens to its details, photos and links; when open, the summary moves from the row into the details. One marked `featured: true` keeps a full card above the rows, with its bullets and other photos behind "Details and photos"; feature only a recent, strong one. Company pages always show the full cards. Personal ones live in `app/content/projects/_game-jams.md` (`hackathons:`, same fields as a company's). That file's Markdown body, if any, renders as a short intro, 2–3 sentences, between the heading and the cards (reading column): the User's own take on game jams. Hackathons done with a company's colleagues stay in that `_company.md` (one colleague on an outside team doesn't count: that one is personal); the loader adds them here with a "With colleagues at <company>" link, and the company's Hackathons section links back to `/projects#game-jams`. Write each hackathon once.

### Project detail (`/projects/:slug`)

```
breadcrumb  Projects / Project title
h1  Title
meta  date · category
[tag] [tag]
links (github, video, …)
Body (reading column, Markdown, see §6)
prev / next project (newest first)
```

No TL;DR box: a side project page reads like a short write-up. The cover is used on the `/projects` card and in link previews, not repeated on the page.

### Résumé (`/resume`, later)

One page: name and contact, summary, experience (company, role, period, 2–3 bullets each), skills, education. Designed for print first.

### Text files for AI agents

| File | Content |
|---|---|
| `/llms.txt` | The text version of the home page: who I am, contact, career, education, languages, then a link to every page's Markdown with its one-line summary |
| `<page>.md` | One page as Markdown, e.g. `/experience/htc.md` or `/projects.md`. Every page except home has one |
| `/llms-full.txt` | `/llms.txt` and every page in one file |
| `/sitemap.xml`, `/robots.txt` | All pages; every crawler is allowed |

- They are generated at build time from the content files, so a new page or company appears in them without extra work. Never write one by hand (except `public/robots.txt`).
- They say the same as the pages: no text only for agents beyond how to find the files, and no instructions on how to judge me.
- The footer link is visible on purpose: many agents see only the page's text and links, not `<head>`.
- When you add a directive (§6), a frontmatter field or a page, add it to `app/lib/agentText.server.ts` too.

## 6. Content format

### Files

All content is Markdown with frontmatter, separate from components:

```
app/content/
├── experience/
│   ├── htc/
│   │   ├── _company.md        # layer 1–2 data + layer-2 intro text
│   │   └── viveport-video.md  # layer 3 detail page
│   └── viewsonic/
│       ├── _company.md        # the ViewSonic page
│       └── universe/          # one folder per team
│           ├── _company.md
│           └── video-conference.md
└── projects/
    ├── _game-jams.md          # game jams for /projects (no page; the body is the section intro)
    └── grass-terrain.md
```

Images live next to the Markdown file that uses them, or in `public/images/`.

### Frontmatter

| File | Fields |
|---|---|
| `_company.md` | `name`, `team`, `role`, `period` (`start`, `end`), `location`, `logo`, `summary`, `tags`, `order`; only for a company split into teams: `teams` (`title`, `role`, `period`, `summary`, `tags`), and `role` may be left out; optional `groups` (§3 "Project groups": `id`, `title`, `period`, `summary`, `links`) |
| Layer-3 project | `title`, `summary`, `period`, `role`, `tags`, `tldr` (3 items; 2 when there is no result), `group` (the `id` of a group in its `_company.md`, if it has groups), optional `cover` (also the layer-2 card's first image), `images` (more screenshots for the layer-2 card, after the cover; `src` + `alt`), `metrics` (at most 3, each `value` + `label`), `links`, `status`, `order` (a number, lowest first; only sorts projects with the same period), `draft` |
| Project | `title`, `summary`, `section` (`tech-sharing`, `tech-demo` or `outsourcing`), `date`, `category`, `tags`, `cover`, `links` (github, demo, video, store), `draft` |

`summary` is one line and is used on cards, lists and the page `<meta description>`. A layer-2 project card without its own file can be listed in `_company.md` under `projects:`, one item per card, with these fields:

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `period` | yes | e.g. `2014` or `2013 – 2014` |
| `summary` | yes | One-line outcome shown on the card |
| `role` | no | My role on this project, when it differs from the company role (e.g. `Front-end Developer`, `Full-stack Developer (Intern)`) |
| `bullets` | no | 1–3 bullets (§7). A bullet may hold Markdown links `[text](url)` and `**bold**`, nothing else |
| `tags` | yes | |
| `cover` | no | Thumbnail, shown on the right on `md+` |
| `coverOrientation` | no | `landscape` (default, 16:9) or `portrait` (phone screenshot, 9:16) |
| `images` | no | Several screenshots or photos, shown as a row under the text (`ImageGallery`). List of `src` + `alt`; sizes are read at build time. Use instead of `cover` when there is more than one image |
| `links` | no | `website`, `store`, `video`, `github`, `demo`, `slides` (a presentation deck), or `projects` (an internal link to the full entry on `/projects`) |
| `group` | no | The `id` of a group under `groups:` (§3 "Project groups") |
| `status` | no | Honest note on a dead or changed link, e.g. `Removed from the app stores`, `The live site has since been redesigned` |
| `related` | no | A side project that grew out of this work but doesn't belong to the company: `title`, `summary` (one line), `href` (internal, usually `/projects/<slug>`). Renders as a callout at the bottom of the card, labelled "Side project" |

Hackathons done with that company's colleagues go in a separate `hackathons:` list and render in a **Hackathons** section after Projects, using the reusable `HackathonCard` component:

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `period` | yes | Year, e.g. `2014` |
| `summary` | yes | One line |
| `bullets` | no | 1–3 bullets, e.g. the ideas of a concept pitch; same rules as project bullets |
| `tags` | yes | No `Hackathon` tag: the section heading already says it |
| `images` | no | List of `src` + `alt`; width and height are read from the file at build time |
| `featured` | no | `true` shows it as a full card above the rows on `/projects` |
| `links` | no | Same keys as projects. Use `projects` only when a fuller entry exists on `/projects` |

Files with `draft: true` are not built.

### Supported blocks

| Block | Markdown syntax | Behavior |
|---|---|---|
| Text | Standard Markdown + GFM (tables, task lists, footnotes) | Reading column |
| Code | Fenced block with a language | Code block |
| Mermaid | ` ```mermaid ` fence | Rendered to SVG on the client, loaded only on pages that use it. Breaks out to the container width if needed. Without JS, the source shows as a code block |
| Image | `![alt](path "caption")` | Figure: caption from the title, lazy-loaded, click to open full size. Shown at its natural size up to the column width, so small screenshots and tall diagrams are not stretched |
| Image row | Several images in one paragraph (one per line, no blank line between) | A row of figures, 1 per row on phones and 2 from `sm:` (3 when the row has exactly 3 images); each opens full size. Use a row of 3 to keep photos of people small |
| Iframe | `::embed{src="..." title="..." ratio="16/9"}` | Embed box. YouTube uses the click-to-load facade with the HD thumbnail; add `thumb="sd"` for a video not uploaded in HD (its facade otherwise shows YouTube's grey placeholder), and `&t=24s` on the URL to start partway through. Only allow-listed hosts (YouTube, hsinpa.github.io demos, Google Slides/Docs, itch.io); anything else renders as a plain link. Add `desktop="true"` to a demo that needs a mouse or a wide screen, and put an image right after it: phones and touch screens show that image instead. Such a demo is sandboxed, so it can't capture the reader's mouse |
| Callout | `:::note` / `:::tip` … `:::` | Callout |
| Part | `::part{title="…" lead="…"}` on its own line | Opens a numbered part (Part header) with the title as `h2` and the lead under it; the page then gets an "On this page" index (Parts index) before Part 1. Sections inside a part use `###`. Use parts only when one page holds two kinds of reading, e.g. background then architecture |
| Metric row | One `::metric{value="~90%" label="…"}` per line, in one paragraph | Metric row (at most 3) inside the body, under the section it measures. Use it instead of frontmatter `metrics` when a number belongs to one section rather than the whole page |

Raw HTML in Markdown is not allowed; use the directives above so every page stays consistent.

## 7. Content rules

How to write. The drafting process and what must not be published are in `WORKFLOW.md`.

**Wording**

- **Plain language first.** Say what the product is and what the problem was in everyday words, then why something was needed, then how it was built. Explain a tool or term the first time ("Amazon Polly, a text-to-speech service") and replace internal names with what they do. Leave out screenshots only the team would understand.
- **Lead with impact, then method.** Write "Cut firmware download cost about 25% by moving S3 Transfer Acceleration to CloudFront," not "Worked on CloudFront."
- **Results say what got better:** a number, an award, a before/after change or how long it lasted, not just that it shipped. Use a number only if it was measured or the User gave it; otherwise describe the change in words. If the work never reached users, don't say so on the page and don't fill the gap by restating what was built: drop the Result bullet, and keep the reason private (`WORKFLOW.md` §3).
- **Introduce a product once,** on its company or team page. A layer-3 page doesn't open by introducing the product again ("UNIVERSE was a 3D virtual classroom by ViewSonic…"); it starts with its own topic.
- **Say a fact once per page.** Don't repeat it, or a caveat, across the summary, TL;DR, intro and body.
- **Plain section headings.** Name the topic and stop: "Knowledge base", not "Knowledge base: the index matters most". No opinion, tagline or clever phrase after a colon; say it in the text. The User wants precise, concise wording, not fancy.
- **Professional means precise and concise.** Choose the exact word, get to the point and cut filler. It doesn't mean neutral or impersonal: keep "I". The intro of a side project may be more personal.
- **Genuine, not fancy.** Write the way the User would say it: no similes ("like a seat on a merry-go-round"), no objects with feelings ("the altar doesn't notice"), no slogans. State what happens. Be humble: don't say how fast something was built as if it were an achievement.
- **Describe what the reader sees, not the setting in the code.** "It returns quickly at first, then more slowly", not "every segment moves 6% of the remaining way on each update". Keep a number only if it means something without the code.
- **The page stands alone.** The reader hasn't seen the repo, its commits, or the book or tutorial a project follows. Don't mention a function, variable or commit by name unless the page explains it, and don't compare with a source line by line; say what the problem was and how it was solved.
- **Short bullets.** One idea each, at most about 2 lines, starting with a verb or a bold lead-in (`**Name.** …`). Cut detail rather than wrap further.
- **Curate; don't transcribe.** A page tells one main idea and the User's part in it, not everything the source holds. When the User gives code notes or a design doc, pick the few points that carry that idea and leave out the rest: pipeline steps, class names, retries, caching, model lists, full tables. Prefer one Mermaid diagram to long text.
- **Tell my part, not the topic.** When the work is about a well-known public topic (a paper, a model, an algorithm, a talk on any of them), don't explain how the topic works: the internet already does. Say why I looked into it, how I learned it, what I built or showed, and what I took from it.
- **Record why and how I decided.** On a page about something the User built, give the options, the choice and the reason. That matters more than the result or a list of what went wrong.
- **One company per page.** If work was reused at a later company, mention it in a line and give the details on that company's page.
- **Focus.** Write summaries and Selected work around the User's three fields: 3D graphics, full-stack, and AI (agentic coding and machine learning).

**Consistency**

- Periods are `2021 – 2023` (en dash with spaces), with months only where they matter (`Oct 2025`).
- Written text says "10+ years" of experience; only the Experience heading shows the exact computed count.
- Tags use one spelling everywhere, including timeline stacks: `Unity (C#)`, `PHP (Laravel)`. No `FFmpeg` tag. Write "360°", not "360".
- HTC, Wrainbo and Bull-B Tech tags name only the main languages and frameworks, not features, libraries or services.
- ViewSonic's big classroom touch screens: say "large classroom touch screen" in plain words. Give the full name once per page, "Interactive Flat-Panel Display (IFP)", and use "IFP" only after that.
- Name the agentic coding tool (`Claude Code`) instead of "Agentic coding".
- Mark dead links and removed apps honestly ("Removed from the App Store") on their own card, not in the company intro.

## 8. Existing building blocks (reuse before creating)

Before writing a new component or helper, check this list. If one here almost fits, extend it instead of writing a second one. When you add a reusable component or helper, add it here.

| Building block | File | Use it for |
|---|---|---|
| `cls`, `focusRing` | `app/components/ui.ts` | All class strings from `UI_DESIGN.md` §4. Never retype a style that is already here. Includes the `timeline*` strings for the experience timeline (reuse them on `/resume`) |
| `ZoomableImage` | `app/components/ZoomableImage.tsx` | **Any image a reader can click to see full size** (card thumbnails, screenshots, photos, figures). Opens a lightbox on the same page; never link an image to its own page |
| `ImageGallery` | `app/components/ImageGallery.tsx` | **Any set of images inside a card** (a project's screenshots, a hackathon's photos). Phone screenshots go 3 per row (5 from `sm:`), other images 1 per row (2 from `sm:`); each opens in the lightbox via `ZoomableImage` |
| `HackathonCard` | `app/components/HackathonCard.tsx` | A hackathon or game jam: title, year, summary, tags, images (via `ImageGallery`), optional links. Company pages and `/projects`; on `/projects` a hackathon from a company page shows "With colleagues at <company>" |
| `HackathonRow` | `app/components/HackathonRow.tsx` | One hackathon as a compact row that opens on click (a native `<details>`, so it works without JS). The list on `/projects` |
| `HackathonCompany`, `HackathonBullets`, `HackathonTags` | `app/components/HackathonParts.tsx` | The parts `HackathonCard` and `HackathonRow` share |
| `InlineLinks` | `app/components/InlineLinks.tsx` | Short frontmatter text (card bullets) with Markdown links `[text](url)` and `**bold**`: external links get ↗, internal ones use `<Link>` |
| `ProjectLinks` | `app/components/ProjectLinks.tsx` | The row of project links (`website`, `store`, `video`, `github`, `demo`, `slides` with ↗; internal `projects` with →) |
| `CONTACT` | `app/lib/site.ts` | Email, LinkedIn, GitHub and résumé URLs. The hero and the footer both read from it; never hard-code these links |
| `pageMeta`, `PERSON_JSON_LD` | `app/lib/site.ts` | **Every route's `meta`:** title, description (the page's one-line `summary`), canonical URL and Open Graph tags for link previews; pass a project's `cover` as `image`. The home page also adds `PERSON_JSON_LD` (schema.org Person) as `script:ld+json` |
| `PROFILE` | `app/lib/site.ts` | Role line, summary, About text, education and languages. The home page and `/llms.txt` both read from it |
| `getTextFile` | `app/lib/agentText.server.ts` | The text files for AI agents (§5), by URL path. Served by `app/routes/text-file.ts` |
| `Breadcrumb` | `app/components/Breadcrumb.tsx` | The breadcrumb on every page below home: pass the links between the root crumb ("Experience" by default; `root` for "Projects") and the current page |
| `SiteHeader`, `SiteFooter` | `app/components/` | Site header with nav and mobile menu; footer. Rendered once in `app/root.tsx` |
| `getCompanies`, `getCompany` | `app/lib/content.server.ts` | Load `_company.md` files at build time: frontmatter, rendered Markdown body, projects and hackathons sorted newest first, image sizes read from `public/`. Call only from loaders |
| `getProjectPage` | `app/lib/content.server.ts` | Load one layer-3 page with its company and prev/next siblings (layer-2 card order, group by group). Call only from loaders |
| `getSideProject`, `getSideProjectSections` | `app/lib/content.server.ts` | Load one side project (`app/content/projects/`) with its prev/next neighbours, or the cards of each `/projects` section, game jams included; newest first. Call only from loaders |
| `getHomeSideProjects` | `app/lib/content.server.ts` | The Personal projects box on home: period, counts and highlights, from the `/projects` data. Choose the highlights in `HOME_PROJECTS` and `HOME_HACKATHON`. Call only from loaders |
| `ProjectCard`, `FeatureCard`, `CardList` | `app/components/ProjectCard.tsx` | Project cards on layer 2 and `/projects`: `ProjectCard` picks the feature card when the project has its own page (`href`) |
| `MarkdownBody` | `app/components/MarkdownBody.tsx` | **Any rendered Markdown HTML.** Adds the lightbox to its figures (one shared dialog), so Markdown images behave like `ZoomableImage`, renders ` ```mermaid ` blocks to SVG on the client (Mermaid is imported only when the HTML has one), and swaps a YouTube facade for the player on click. `::embed{…}` is parsed at build time in `content.server.ts` |
| `withSize` | `app/lib/content.server.ts` | Read an image's width and height from `public/` at build time, so every `<img>` gets fixed dimensions |
| `.markdown` | `app/app.css` | Wrapper class for rendered Markdown HTML (spacing, links, lists, inline code) |

### Component names

React names don't reach the browser, so each component carries its name in the HTML. The visual review uses it to screenshot only that component (`SHOTS` in `visual/shotPlan.ts`).

```tsx
export function HackathonCard(…) {
  return <article data-component="HackathonCard" className={…}>
```

- **Required** on the outermost element of every component exported from `app/components/`, of every card, and of every main section of a route (`Hero`, `SelectedWork`, `ProjectTldr`).
- The value is exactly the React component name. A section written directly in a route gets a PascalCase name of its own.
- Each name belongs to one component or section. Rename it together with the component.
- **Not needed** for components without an element of their own (`InlineLinks`), ones that start hidden (`Lightbox`), and small helpers (`Tags`, `ArrowLink`, `HackathonParts.tsx`): the review captures their parent.
- Only for the visual review: never use it for styling or behavior.

The layer-2 `ProjectCard` is still local to `app/routes/experience.company.tsx`. Move it to `app/components/` once a second page needs it.
