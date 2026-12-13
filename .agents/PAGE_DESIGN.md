# PAGE_DESIGN.md — hsinpa.github.io

Page structure for Paul Hsin's résumé and portfolio: routes, navigation, the layout of each page and the content format. Read this before adding or changing a page.

For colors, typography, Tailwind classes and components, see `UI_DESIGN.md`. Component names below (Card, Tag, TL;DR box, …) refer to that file.

## 1. Goals

- **Scannable in 30 seconds, deep in 10 minutes.** A recruiter gets role, years and stack from the first screen and each list. An engineer can open any detail page and read the full write-up.
- **Content decides layout.** One reading column for prose; grids only for collections (projects, game jams).
- **Shallow navigation.** Nothing is more than 3 clicks from `/`.
- **Pre-rendered.** Every page is static HTML and readable without JS.

## 2. Sitemap

| Route | Page |
|---|---|
| `/` | Home; its Experience section (`/#experience`) is layer 1, the company list |
| `/experience/:company` | Layer 2: projects and tasks at one company |
| `/experience/:company/:project` | Layer 3: project detail |
| `/projects` | Side projects, Unity assets, game jams |
| `/projects/:slug` | Project detail, only when there is enough content; otherwise the card links straight out |
| `/sharing` | Personal sharing: list of posts |
| `/sharing/:slug` | One post |
| `/resume` | Print-friendly one-page résumé (optional, later) |

### Navigation

- Header: name on the left (links to `/`); **Experience · Projects · Sharing** on the right (plus Résumé later). On mobile it collapses to a simple menu. **Experience** links to `/#experience` and shows as current on pages under `/experience/`.
- Every layer-2, layer-3, project-detail and post page shows a breadcrumb, e.g. `Experience / ViewSonic Infrastructure / Firmware OTA`. The "Experience" crumb links to `/#experience`.
- Layer-3 pages and posts end with previous/next links to their siblings.
- Footer: GitHub, email, LinkedIn, and the year.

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
- Each company has a one-line location under its name (meta).
- A team whose period is the same as the company span (a company with one team) shows no date of its own, so the same dates are not printed twice.
- A team's role line is left out when it is the same as the team above it in the same company, so promotions and role changes stand out.
- The section heading shows the total span and the number of companies as meta on its right ("13 years · 4 companies"), computed from the data.
- Dates sit in a left column with a vertical rail and a dot per team (UI_DESIGN.md §4 "Timeline"). A period ending in "Present" gets the filled accent dot.
- A company without teams doesn't repeat its name: the block title is the role (e.g. "Intern → Full-stack Developer") and there is no separate role line.
- The summary is one line and says what I built, not the job description. The stack is plain mono text, not tags, with 2–5 items; it may be left out.
- On mobile, the date column and rail are hidden; the period shows as mono meta above each team title.
- Logos are small (40px) and never the visual focus.
- ViewSonic is split by team (Infrastructure 2025–2026, Generative AI 2024–2025, UNIVERSE 2021–2023), each its own line, grouped under one ViewSonic heading with a shared logo.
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
- The `_company.md` body before its first `## ` heading is the intro (lead text). Each `## ` section after it renders after Projects, before Hackathons, as a short write-up in the reading column (prose, Mermaid, images). Use it when a company keeps its work on layer 2 but one topic needs more than a card bullet. Keep it short; a longer write-up gets a layer-3 page instead.

### Layer 3: project detail (`/experience/:company/:project`)

```
breadcrumb  Experience / Company — Team / Project
h1  Project title
meta  Company · period · role
[tag] [tag] [tag]

TL;DR box (mandatory): problem · what I did · result
(optional) Metric row, at most 3

Body sections (reading column, Markdown):
  h2 What it is (and who it's for) → one h2 per feature or problem, in prose → h2 Results / lessons (optional)
  with code, Mermaid, images, embeds, callouts (see §6)

prev / next project at the same company
```

## 4. Home (`/`)

1. **Hero:** name (display) followed on the same line by the Chinese name 辛昀城 in smaller muted text (`lang="zh-Hant"`, also `alternateName` in `PERSON_JSON_LD`); English name first because it is the name people use (the User's call, Dec 2026). Then a role line ("Senior Software Engineer: 3D graphics, full-stack and AI"), a 1–2 sentence summary, then text links: Email, LinkedIn, GitHub, Résumé (from `CONTACT` in `app/lib/site.ts`). Not full-screen: the next section must be visible above the fold on desktop.
2. **Experience:** the layer-1 timeline (directly after the hero, tight section spacing) (§3): a one-line summary and stack per team, no project bullets or tags, no "more" link. After the timeline, set apart in a surface box (UI_DESIGN.md "Side box"), comes **Personal projects**: eyebrow "Outside work", period `2013 – Present`, a one-line summary, a metric row (side projects · outsourcing projects · hackathons), 3 highlight thumbnails, and an "All projects →" link to `/projects`.
3. **Selected work:** 3–4 highlight cards that link to layer-3 pages, 2 per row from `sm:`.
4. **About:** 1 short paragraph in the reading column, last on the page: the background story for readers who want it after the work.

On desktop every home section shares one right edge with the header: the page container is 768px wide and the timeline, the side box and the Selected work grid all fill it (prose stays at 68ch). The hero has no eyebrow label, and its links show only real destinations: no "TBD" or "later" placeholders. The one exception is Résumé, which points at `/resume.pdf` until the file exists (the User's call, Dec 2026).

## 5. Other pages

### Projects (`/projects`)

```
h1  Projects
lead  One sentence.
Filter tags: All · Graphics / WebGL · Unity · AR / CV · Web · Game jam · Unity asset
Card grid, newest first
```

Filtering works by updating the URL search params (`?tag=webgl`) so a filtered view can be shared. Without JS, all projects show.

### Sharing (`/sharing`)

```
h1  Sharing
lead  Notes, essays and lessons learned.
Divided list, newest first. Each row:
  title (h3, links to the post)
  date · reading time (mono meta)
  one-line summary (body)
  [tag] [tag]
```

Plain rows, not cards: posts are text, so the list reads like a table of contents. Tags can filter the list the same way as on `/projects`.

### Post (`/sharing/:slug`)

```
breadcrumb  Sharing / Post title
h1  Title
meta  date · reading time
[tag] [tag]
Body (reading column, Markdown, see §6)
prev / next post
```

A TL;DR box is optional for posts.

### Résumé (`/resume`, later)

One page: name and contact, summary, experience (company, role, period, 2–3 bullets each), skills, education. Designed for print first.

## 6. Content format

### Files

All content is Markdown with frontmatter, separate from components:

```
app/content/
├── experience/
│   └── viewsonic-infrastructure/
│       ├── _company.md        # layer 1–2 data + layer-2 intro text
│       ├── firmware-ota.md    # layer 3 detail page
│       └── logger-system.md
├── projects/
│   └── katachi.md
└── sharing/
    └── 2026-12-agentic-workflow.md
```

Images live next to the Markdown file that uses them, or in `public/images/`.

### Frontmatter

| File | Fields |
|---|---|
| `_company.md` | `name`, `team`, `role`, `period` (`start`, `end`), `location`, `logo`, `summary`, `tags`, `order` |
| Layer-3 project | `title`, `summary`, `period`, `role`, `tags`, `tldr` (3 items), optional `cover` (also the layer-2 card's first image), `images` (more screenshots for the layer-2 card, after the cover; `src` + `alt`), `metrics` (at most 3, each `value` + `label`), `links`, `status`, `draft` |
| Project | `title`, `summary`, `date`, `category`, `tags`, `cover`, `links` (github, demo, video, store) |
| Post | `title`, `summary`, `date`, `tags`, optional `cover`, `draft` |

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
| Iframe | `::embed{src="..." title="..." ratio="16/9"}` | Embed box. YouTube uses the click-to-load facade. Only allow-listed hosts (YouTube, hsinpa.github.io demos, Google Slides/Docs, itch.io); anything else renders as a plain link |
| Callout | `:::note` / `:::tip` … `:::` | Callout |

Raw HTML in Markdown is not allowed; use the directives above so every page stays consistent.

## 7. Content rules

How to write. The drafting process and what must not be published are in `WORKFLOW.md`.

**Wording**

- **Plain language first.** Say what the product is and what the problem was in everyday words, then why something was needed, then how it was built. Explain a tool or term the first time ("Amazon Polly, a text-to-speech service") and replace internal names with what they do. Leave out screenshots only the team would understand.
- **Lead with impact, then method.** Write "Cut firmware download cost about 25% by moving S3 Transfer Acceleration to CloudFront," not "Worked on CloudFront."
- **Results say what got better:** a number, an award, a before/after change or how long it lasted, not just that it shipped. Use a number only if it was measured or the User gave it; otherwise describe the change in words.
- **Say a fact once per page.** Don't repeat it, or a caveat, across the summary, TL;DR, intro and body.
- **Short bullets.** One idea each, at most about 2 lines, starting with a verb or a bold lead-in (`**Name.** …`). Cut detail rather than wrap further.
- **Keep implementation detail brief,** and prefer a Mermaid diagram to long text.
- **One company per page.** If work was reused at a later company, mention it in a line and give the details on that company's page.
- **Focus.** Write summaries and Selected work around the User's three fields: 3D graphics, full-stack, and AI (agentic coding and machine learning).

**Consistency**

- Periods are `2021 – 2023` (en dash with spaces), with months only where they matter (`Oct 2025`).
- Written text says "10+ years" of experience; only the Experience heading shows the exact computed count.
- Tags use one spelling everywhere, including timeline stacks: `Unity (C#)`, `PHP (Laravel)`. No `FFmpeg` tag. Write "360°", not "360".
- HTC, Wrainbo and Bull-B Tech tags name only the main languages and frameworks, not features, libraries or services.
- Name the agentic coding tool (`Claude Code`) instead of "Agentic coding".
- Mark dead links and removed apps honestly ("Removed from the App Store") on their own card, not in the company intro.

## 8. Existing building blocks (reuse before creating)

Before writing a new component or helper, check this list. If one here almost fits, extend it instead of writing a second one. When you add a reusable component or helper, add it here.

| Building block | File | Use it for |
|---|---|---|
| `cls`, `focusRing` | `app/components/ui.ts` | All class strings from `UI_DESIGN.md` §4. Never retype a style that is already here. Includes the `timeline*` strings for the experience timeline (reuse them on `/resume`) |
| `ZoomableImage` | `app/components/ZoomableImage.tsx` | **Any image a reader can click to see full size** (card thumbnails, screenshots, photos, figures). Opens a lightbox on the same page; never link an image to its own page |
| `ImageGallery` | `app/components/ImageGallery.tsx` | **Any set of images inside a card** (a project's screenshots, a hackathon's photos). Phone screenshots go 3 per row (5 from `sm:`), other images 1 per row (2 from `sm:`); each opens in the lightbox via `ZoomableImage` |
| `HackathonCard` | `app/components/HackathonCard.tsx` | A hackathon or game jam: title, year, summary, tags, images (via `ImageGallery`), optional links. Company pages now, `/projects` later |
| `InlineLinks` | `app/components/InlineLinks.tsx` | Short frontmatter text (card bullets) with Markdown links `[text](url)` and `**bold**`: external links get ↗, internal ones use `<Link>` |
| `ProjectLinks` | `app/components/ProjectLinks.tsx` | The row of project links (`website`, `store`, `video`, `github`, `demo`, `slides` with ↗; internal `projects` with →) |
| `CONTACT` | `app/lib/site.ts` | Email, LinkedIn, GitHub and résumé URLs. The hero and the footer both read from it; never hard-code these links |
| `pageMeta`, `PERSON_JSON_LD` | `app/lib/site.ts` | **Every route's `meta`:** title, description (the page's one-line `summary`), canonical URL and Open Graph tags for link previews; pass a project's `cover` as `image`. The home page also adds `PERSON_JSON_LD` (schema.org Person) as `script:ld+json` |
| `SiteHeader`, `SiteFooter` | `app/components/` | Site header with nav and mobile menu; footer. Rendered once in `app/root.tsx` |
| `getCompanies`, `getCompany` | `app/lib/content.server.ts` | Load `_company.md` files at build time: frontmatter, rendered Markdown body, projects and hackathons sorted newest first, image sizes read from `public/`. Call only from loaders |
| `getProjectPage` | `app/lib/content.server.ts` | Load one layer-3 page with its company and prev/next siblings. Call only from loaders |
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
- **Not needed** for components without an element of their own (`InlineLinks`), ones that start hidden (`Lightbox`), and small private helpers (`Tags`, `ArrowLink`): the review captures their parent.
- Only for the visual review: never use it for styling or behavior.

The layer-2 `ProjectCard` is still local to `app/routes/experience.company.tsx`. Move it to `app/components/` once a second page needs it.
