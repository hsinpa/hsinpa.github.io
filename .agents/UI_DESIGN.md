# UI_DESIGN.md — hsinpa.github.io

Visual style rules for Paul Hsin's résumé and portfolio: colors, typography, spacing, Tailwind classes and reusable components. Read this before building or restyling any component.

For routes, page structure and content format, see `PAGE_DESIGN.md`.

## 1. Direction: "engineering notebook"

The content is a senior engineer's career: 13 years across Unity/WebGL/Vulkan graphics, VR, generative AI and cloud infrastructure, with deep write-ups (architecture, trade-offs, postmortems). The site should look like a **well-typeset technical notebook**, not a flashy agency showcase.

**Audience and device.** The main readers are recruiters, HR and hiring managers, who mostly open it on a **desktop or laptop** (1280–1920px wide), often next to other tabs or a job description. Design and review every page at desktop size first. Phones must still work well (§3.1), but they are the secondary case.

Principles, in priority order:

1. **Readable first.** Text is the product. Comfortable line length, generous line height, strong contrast.
2. **Quiet by default.** Mostly neutral colors, one accent color, no decoration that carries no information.
3. **Consistent.** Every element uses the class strings in §4. No one-off styles.
4. **Fast and static.** No layout shift, no heavy client JS, images lazy-loaded with fixed dimensions.

Avoid: gradient blobs, glassmorphism, parallax, scroll-jacking, typing effects, skill-percentage bars, auto-playing video, carousels.

## 2. Color palette

The site has **one theme only: white**. There is no dark mode, and the page ignores the visitor's system color-scheme setting.

The palette has **exactly 5 colors**:

| Name | Hex | Tailwind classes | Usage |
|---|---|---|---|
| `paper` | `#ffffff` | `bg-paper`, `text-paper` | Page background; label on primary buttons |
| `ink` | `#18181b` | `text-ink`, `bg-ink/4` | Headings, body text; at 4% opacity it is the surface for cards, code and TL;DR boxes |
| `muted` | `#52525b` | `text-muted` | Subtitles, dates, metadata, captions |
| `line` | `#e4e4e7` | `border-line`, `divide-line` | Dividers, card and image outlines |
| `accent` | `#1d4ed8` | `text-accent`, `bg-accent`, `bg-accent/10`, `ring-accent` | Links, focus ring, active nav, tags, callout border, primary button |

Light tints come from **opacity modifiers only**, never from new colors. Allowed opacities: `/4` (surface), `/10` (accent tint), `/40` (link underline), `/90` (sticky header background, lightbox backdrop `ink/90`).

All text pairs pass WCAG AA (4.5:1): `ink`, `muted` and `accent` on `paper`, `ink/4` and `accent/10`.

Rules:
- No other color may appear in the UI. Tailwind's default palette is switched off (see the `app.css` block below), so `text-blue-500` or `bg-gray-100` won't compile into anything.
- The accent is for **interactive or emphasized** things only. If everything is blue, nothing is.
- Never convey meaning by color alone. Pair it with text, an icon or an underline.
- Images, logos, syntax highlighting and Mermaid diagrams are the only exceptions; syntax and Mermaid themes should still lean on these 5 colors.
- Never use `dark:` variants.

Set it up in `app/app.css`:

```css
@import "tailwindcss";

@theme {
  --color-*: initial; /* turn off Tailwind's default palette */
  --color-paper: #ffffff;
  --color-ink: #18181b;
  --color-muted: #52525b;
  --color-line: #e4e4e7;
  --color-accent: #1d4ed8;

  --font-sans: "Inter", "Noto Sans TC", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

html {
  color-scheme: light; /* white only: keep browser UI (scrollbars, form controls) light */
  -webkit-text-size-adjust: 100%;
  @apply bg-paper text-ink font-sans antialiased;
}
```

## 3. Typography, spacing and shape

### Typography

- **Sans (UI + body):** Inter, with `"Noto Sans TC"` as a fallback for Chinese text (e.g. Friday影音, 多多溢善), then system-ui.
- **Mono (code, tech tags, dates in timelines):** JetBrains Mono, then ui-monospace.
- Load at most 2 families and the weights 400, 500, 600 and 700. Use `font-display: swap`.

| Token | Size / line-height | Weight | Usage |
|---|---|---|---|
| `display` | 2.5rem / 1.1 (mobile 2rem) | 700 | Hero name only |
| `h1` | 2rem / 1.2 | 700 | Page title |
| `h2` | 1.5rem / 1.3 | 600 | Section |
| `h3` | 1.125rem / 1.4 | 600 | Company, project or subsection title |
| `body` | 1rem / 1.7 (prose 1.0625rem) | 400 | Paragraphs, lists |
| `small` | 0.875rem / 1.5 | 400–500 | Metadata, captions, tags |
| `code` | 0.875rem / 1.6 | 400 | Inline and block code |

Rules:
- Prose max width is **68ch**. Never let a paragraph span the full screen.
- Use sentence case for headings. No all-caps except the tiny eyebrow label.
- Use `tabular-nums` for dates and figures so columns line up.
- Use bold sparingly: only for the key number or result in a line (e.g. "**about 25% lower cost**").

### Spacing and layout

- 4px base scale (Tailwind default). Common steps: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Page container: `max-w-[52rem]` (832px) centered, with `px-5` on mobile and `px-8` on desktop, so the content column is **768px** (the old `max-w-3xl`) on desktop. Header, main and footer all use it, so the header's nav and every section share one right edge and the column sits in the center of the screen. On wide screens the rest is white margin.
- Reading column: `max-w-[68ch]`. Figures and diagrams may break out to the container width.
- Vertical rhythm: 64–96px between major sections (40–48px between the hero and the section right after it), 24–32px between items in a list, 12–16px inside an item. Use the smaller end on mobile.
- Responsive behavior is in §3.1.

### Shape, elevation, motion

- Radius: `rounded-lg` (8px) for cards and images, `rounded-md` for tags and buttons, `rounded-full` only for avatar, status dots and timeline dots.
- Elevation: borders, not shadows. A subtle shadow is allowed only on hover for clickable cards.
- Motion: 150–200ms `ease-out`, used only for hover/focus feedback and the mobile menu. Respect `prefers-reduced-motion` (disable all transitions).

### 3.1 Responsive design (mobile friendly)

The main design target is a **laptop/desktop** screen, but every page must also be **mobile friendly**: from a 320px phone to a 2560px monitor, nothing breaks, nothing is cramped, and nothing needs zooming.

How to write it in Tailwind: classes without a prefix apply to every screen size, and `sm:` / `md:` / `lg:` apply only from that width up. So put the phone layout in the unprefixed classes and add the desktop layout with `md:` / `lg:` (e.g. `flex-col md:flex-row`). Avoid `max-md:`-style overrides; they make the same layout harder to follow.

#### Breakpoints (Tailwind defaults)

| Range | Prefix | Typical device | Layout |
|---|---|---|---|
| 320–639px | (none) | Phone | Single column, hamburger menu, stacked meta |
| 640–767px | `sm:` | Large phone, small tablet | Card grid becomes 2 columns |
| 768–1023px | `md:` | Tablet, small laptop | Full nav in the header; meta moves beside titles; layer-2 cards show the thumbnail on the right |
| 1024px+ | `lg:` | Laptop, desktop | Content stays capped at the page container (768px content) and centered |

Large screens do not stretch content: the container and reading column keep their max widths, and the extra space is white margin.

#### Component behavior by screen size

| Component | Mobile (< 768px) | `md:` and up |
|---|---|---|
| Header | Name + menu button; the menu opens as a full-width panel under the header | Name left, nav links right |
| Hero name | 2rem | 2.5rem |
| Page title | `text-3xl` | 2rem |
| Timeline | No rail or date column; the period sits above each team title as mono meta; a divider between companies | Dates in a fixed left column (`10rem`), a vertical rail with the company logo on it and a dot per team, 64px before each new company, content fills the page container (768px) |
| Layer-2 project card | Thumbnail on top, text below | Text left, thumbnail right (`md:grid-cols-[1fr_200px]`) |
| Layer-2 feature card (project with a write-up) | Text, action row, then the cover as one full-width tile | Same, with the cover as one tile of a 2-column row (`cls.galleryLandscape`), the same size as a screenshot in another card's row |
| Card grid | 1 column (2 from `sm:`) | 2 columns (the 768px column is too narrow for 3) |
| Metric row | Stacked, or 2 per row | Up to 3 in a row |
| Prev / next | Stacked full width | Side by side (`md:grid-cols-2`) |
| Code block, table, Mermaid | Full width, scroll horizontally inside their own box | Same, rarely needs to scroll |
| Embed / iframe | Full width, keeps its aspect ratio | Same, capped by the container |

#### Rules

- **No horizontal page scroll at any width from 320px up.** Only code blocks, tables and wide diagrams may scroll, inside their own box.
- **Long words and URLs wrap:** add `break-words` to body text and `min-w-0` to flex/grid children that hold text.
- **Touch targets at least 44×44px** on mobile (nav links, menu button, tag filters, icon links). Pad small links with `py-2` rather than enlarging the text.
- **Never hide information behind hover.** Anything shown on hover must also be visible or reachable by tap.
- **Body text never smaller than 16px** on mobile; captions and meta never smaller than 14px. Inputs use at least 16px so iOS does not zoom in.
- **Images are responsive:** `w-full h-auto` with a fixed aspect ratio, `loading="lazy"`, and `srcset`/`sizes` for large images so phones do not download desktop-size files.
- **Respect safe areas** on notched phones: the sticky header and full-width panels use `env(safe-area-inset-*)` padding.
- **Viewport meta** is `width=device-width, initial-scale=1`. Never disable zoom.
- **Orientation:** layouts must also work in landscape on phones (short viewport height); the mobile menu scrolls if it is taller than the screen.

## 4. Tailwind style reference

Use these class strings exactly. If an element needs something not listed here, add it to this table first instead of inventing a one-off style.

### Text

| Element | Tailwind classes |
|---|---|
| Hero name (`display`) | `text-[2rem] md:text-[2.5rem] leading-[1.1] font-bold tracking-tight text-ink` |
| Hero native name (Chinese name after the hero name, same line) | `ml-3 text-2xl md:text-[1.75rem] font-medium tracking-normal text-muted` (`cls.heroNativeName`), with `lang="zh-Hant"` |
| Page title (`h1`) | `text-3xl md:text-[2rem] leading-tight font-bold tracking-tight text-ink` |
| Subtitle / lead (under a title) | `text-lg leading-relaxed text-muted` |
| Eyebrow (small label above a title) | `text-xs font-medium uppercase tracking-wider text-muted` |
| Section title (`h2`) | `text-2xl leading-snug font-semibold tracking-tight text-ink` |
| Item title (`h3`) | `text-lg leading-snug font-semibold text-ink` |
| Body text | `text-base leading-[1.7] text-ink` |
| Prose body (detail pages, posts) | `text-[1.0625rem] leading-[1.75] text-ink` |
| Meta (dates, role, reading time) | `text-sm text-muted tabular-nums` |
| Mono meta (timeline periods) | `font-mono text-sm text-muted tabular-nums` |
| Caption | `text-sm leading-normal text-muted` |
| Inline link | `text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent transition-colors` |
| Inline code | `font-mono text-[0.875em] bg-ink/4 rounded px-1.5 py-0.5` |
| Emphasized result | `font-semibold text-ink` |

### Layout primitives

| Element | Tailwind classes |
|---|---|
| Page container | `mx-auto w-full max-w-[52rem] px-5 md:px-8` (768px content on md+) |
| Reading column | `mx-auto w-full max-w-[68ch]` |
| Page top spacing | `pt-8 md:pt-12 pb-24` |
| Section | `mt-16 md:mt-24` |
| Section, tight (directly after the hero: Experience on home) | `mt-10 md:mt-12` |
| List of items | `flex flex-col gap-8` |
| Divided list (posts, timeline) | `divide-y divide-line` with items `py-6` |
| Card grid | `grid gap-6 sm:grid-cols-2` |
| Divider | `border-t border-line` |

### Components

| Element | Tailwind classes |
|---|---|
| Header bar | `sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-line` (inner: container + `flex h-14 items-center justify-between`) |
| Nav (desktop) | `hidden md:flex items-center gap-6` |
| Nav link | `py-2 text-sm font-medium text-muted hover:text-ink transition-colors` |
| Nav link, active | `py-2 text-sm font-medium text-ink` + `aria-current="page"` |
| Menu button (mobile) | `md:hidden inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-ink/4` + `aria-expanded` |
| Mobile menu panel | `md:hidden border-b border-line bg-paper px-5 pb-4 max-h-[calc(100dvh-3.5rem)] overflow-y-auto` (links: `block py-3 text-base font-medium`) |
| Breadcrumb | `text-sm text-muted` (links `hover:text-ink`, separator `/` with `mx-2`) |
| Card | `rounded-lg border border-line bg-paper p-5 transition-shadow hover:shadow-sm` (a card that is one link shows a muted `→` beside its title that turns accent on hover, like the timeline block, so it reads as clickable) |
| Card, not clickable (layer-2 project card with several links) | `rounded-lg border border-line bg-paper p-5` (no hover shadow: only explicit links are clickable) |
| Card thumbnail | `aspect-video w-full rounded-md border border-line object-cover` |
| Card thumbnail, portrait (phone screenshot, `coverOrientation: portrait`) | `aspect-[9/16] w-full max-w-[200px] rounded-md border border-line object-cover object-top` |
| Card image (photos/screenshots inside a card, click opens full size) | `h-auto w-full rounded-md border border-line` (inside an `ImageGallery`). In a row of several landscape images, every tile is `aspect-video object-cover` (`cls.cardTile`), so the row lines up; the lightbox shows the whole image |
| Feature card (layer-2 project with a layer-3 page) | `cls.cardStatic`, laid out like the other project cards: text left, cover (plus the page's `images`, stacked) right on `md+` (`md:grid-cols-[1fr_200px]`, `cls.thumb`, each opens full size in the lightbox), above the text on mobile. Text column: title as a link (`hover:text-accent`), period, summary, tags, then an action row (primary button "Read more →" followed by the external links) |
| Section, divided (project group sections on a company or team page) | `mt-12 md:mt-16 border-t border-line pt-12 md:pt-16` (`cls.sectionDivided`): a divider at the top of each topic, so a long page shows where one topic ends. Total gap about the same as a plain section |
| Hackathon card with one image | Text left, image right on `md+` (`md:grid-cols-[1fr_200px]`, `cls.thumb`), like a project card's cover |
| Featured hackathon card (`/projects`) | The hackathon card with its first image on the right (`cls.thumb`); below the text, across the card, a "Details and photos" toggle that opens the bullets and the other images |
| Section index (under the lead of a page with several lists) | `mt-4 flex flex-wrap gap-x-6`; each item an inline link (`inline-block py-2.5 text-sm font-medium`, 44px with the line) followed by its count as mono meta (`ml-1.5`) |
| Hackathon rows | list `mt-6 divide-y divide-line border-y border-line`; each row a `<details class="group">` |
| Hackathon row summary (always visible) | `grid cursor-pointer list-none grid-cols-[1fr_4.5rem_auto] items-center gap-4 rounded-lg py-3 md:grid-cols-[4.5rem_1fr_6rem_auto] md:px-3` + `hover:bg-ink/4` + transition + focus (`cls.rowSummary`): period as mono meta (above the title on mobile), title `font-semibold leading-6`, summary as caption cut to 2 lines on mobile and 1 from `md:` (hidden when open and in print: the panel shows it whole), `cls.thumb` image on the right, toggle arrow. Without an image the text takes its column too (`col-span-2`): no placeholder box |
| Hackathon row panel (opened) | `pb-6 md:pl-[6.25rem] md:pr-[9.25rem]` (`cls.rowPanel`), so it lines up with the text column. Starts with the whole summary as body text, then company link, bullets, tags, images and links |
| Toggle arrow | a muted `›` (`text-2xl leading-none`), `aria-hidden`, `group-open:rotate-90` (`cls.toggleArrow`) |
| Image gallery, landscape (2+ photos or wide screenshots) | `grid gap-3 sm:grid-cols-2` (wrapper `mt-5`) |
| Image gallery, portrait (all phone screenshots) | `grid grid-cols-3 gap-3 sm:grid-cols-5` (wrapper `mt-5`) |
| Image lightbox (`ZoomableImage`: click an image to open it full size on the same page) | dialog `m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-ink/90`; image `block h-auto max-h-[90dvh] w-auto max-w-[92vw] rounded-lg`. No close button: it closes with Esc or a click anywhere (on the image or outside it; cursor `cursor-zoom-out`); page scroll is locked while open |
| Company logo | `size-10 rounded-md border border-line object-contain bg-paper`. If the full logo is unreadable at 40px, use its symbol alone, cropped from the real logo, and keep the original file |
| Timeline list | no width of its own: it fills the page container |
| Timeline row (company heading and each team) | `md:grid md:grid-cols-[10rem_1fr]` (`cls.timelineRow`) |
| Timeline date column | `hidden md:block pt-3.5 pr-6 text-right` + mono meta (`cls.timelineDate`); on mobile the period is mono meta above the title instead |
| Timeline rail cell | `relative pb-2 md:border-l md:border-line md:pl-5` (`cls.timelineRail`; the `pb-2` keeps hover backgrounds of neighbouring teams apart without breaking the rail) |
| Timeline company date cell (md+) | `hidden md:block pr-6 pt-1 text-right font-mono text-sm tabular-nums` (`cls.timelineCompanyDate`), plus `md:pt-[4.25rem]` after the first company so it lines up with the name; span in `text-ink font-medium`, length (`5 yrs`) on a second line in `text-muted` |
| Section heading meta (right of an h2) | `text-sm text-muted tabular-nums` (meta) in the h2 row, `flex flex-wrap items-baseline justify-between gap-x-4` (on a narrow phone the meta drops below the heading instead of wrapping beside it) |
| Timeline company heading | `relative pb-1 md:border-l md:border-line md:pl-8` (`cls.timelineCompany`), plus for every company after the first `mt-8 border-t border-line pt-8 md:mt-0 md:border-t-0 md:pt-16` (`cls.timelineCompanyNext`). Inner row `flex items-center gap-4 md:min-h-10`; the company name is `text-xl leading-snug font-semibold tracking-tight text-ink` (`cls.timelineCompanyName`), one step above the 16px team titles. The logo (`cls.timelineLogo`: `shrink-0 md:absolute md:-left-5` + company logo) sits **on the rail** on md+, covering it, so each company reads as a new chapter; on mobile a divider separates companies instead |
| Timeline dot | `absolute -left-[5.5px] top-[19px] hidden md:block size-2.5 rounded-full border-2` + `border-muted bg-paper` (past) or `border-accent bg-accent` (period ends in "Present") |
| Timeline block (one team, links to layer 2) | `group -mx-3 md:mx-0 block rounded-lg p-3 hover:bg-ink/4` + transition + focus (`cls.timelineBlock`). Inside: title `font-semibold leading-6 text-ink group-hover:text-accent` followed directly by a muted `→` (`ml-1.5`, always visible; turns accent and moves `translate-x-0.5` on hover), role as meta with `mt-0.5`, summary as body, stack as mono meta joined with ` · ` and `mt-2` so it separates from the summary |
| Logo placeholder (entry without a logo) | company logo classes + `grid place-items-center font-mono text-xs text-muted`, content `</>`, `aria-hidden="true"` |
| Tag | `inline-flex items-center rounded-md bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent` |
| Tag, neutral | `inline-flex items-center rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted` |
| TL;DR box | `rounded-lg bg-ink/4 p-5` (label as eyebrow, bullets as body text) |
| Side box (Personal projects after the experience timeline) | `rounded-lg bg-ink/4 p-5 md:p-6` (`cls.sideBox`): eyebrow, item title with mono-meta period, body summary, metric row (3), 3 thumbnails: on phones compact rows (`grid gap-3`, each item `grid grid-cols-[7rem_1fr] items-center gap-3`: small thumbnail left, title + mono meta right) so the box stays short; from `sm:` 3 columns (`sm:grid-cols-3 sm:gap-4`, item `sm:block`, title + mono meta under the thumbnail). Each item is one link to the project (`group`, title `group-hover:text-accent`), with a `cls.thumb` image. Metric labels get `hyphens-auto` (no `break-words`, which splits words without a hyphen) so a long word ("outsourcing") can't run into the next column at 320px, arrow link with `mt-4` |
| Parts index (long page in parts, before Part 1) | `rounded-lg border border-line p-5`: eyebrow "On this page", then an `ol` (`grid gap-4 md:grid-cols-2 md:gap-6`), each item `grid grid-cols-[2rem_1fr]`: mono-meta number (`01`), the part title as a `font-semibold` inline link to its anchor, the lead as caption |
| Part header (opens each part of a long page) | `mt-20 md:mt-24 border-t-2 border-ink pt-8 scroll-mt-20` (`mt-12` right after the parts index): eyebrow "Part 1 of 2", the part title as `h2` with `mt-2`, the lead as subtitle with `mt-2`. The 2px ink rule is heavier than the `border-line` section divider on purpose, so a part reads as a new chapter, not another section. Sections inside a part are `h3` |
| Callout | `rounded-r-lg border-l-4 border-accent bg-accent/10 px-5 py-4` |
| Code block | `overflow-x-auto rounded-lg bg-ink/4 p-4 font-mono text-sm leading-[1.6]` (language label: eyebrow style, top right) |
| Mermaid wrapper | `my-8 overflow-x-auto rounded-lg border border-line p-4 flex justify-center-safe` (`-safe` keeps the left edge reachable when the diagram scrolls) |
| Figure image | `mx-auto block h-auto max-w-full rounded-lg border border-line` (natural size up to the column width, centered; wrapper `my-8`, caption `mt-2` + caption style, centered) |
| Figure row (several Markdown images in one paragraph) | `my-8 grid gap-3 sm:grid-cols-2 items-start`, or `sm:grid-cols-3` when it holds exactly 3 images (figures inside have no margin of their own) |
| Embed / iframe box | `my-8 aspect-video w-full overflow-hidden rounded-lg border border-line` (iframe `size-full`). With `desktop="true"` (`.embed-desktop`) it is hidden below `md` and on touch screens, where the figure right after it shows instead |
| Metric number | `text-2xl font-semibold tabular-nums text-ink` (label: caption style) |
| Metric row | `grid grid-cols-3 gap-4`; each item `flex flex-col-reverse justify-end` (markup is `dt` label then `dd` number; `flex-col-reverse` shows the number on top), so the numbers stay on one line when a label wraps |
| Button, primary | `inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-paper hover:opacity-90 transition-opacity` (`cls.buttonPrimary`, with the focus ring) |
| Button, secondary | `inline-flex h-10 items-center gap-2 rounded-md border border-line px-4 text-sm font-medium text-ink hover:bg-ink/4 transition-colors` |
| Prev / next link | `flex flex-col gap-1 rounded-lg border border-line p-4 hover:bg-ink/4` (label: meta, title: item title) |
| Footer | `border-t border-line py-8 text-sm text-muted` (no top margin: the page's `pb-24` already gives 96px above it) |

### States

| State | Tailwind classes |
|---|---|
| Focus (all interactive elements) | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper` |
| Hover on clickable surface | `hover:bg-ink/4` |
| Disabled | `opacity-50 pointer-events-none` |
| Reduced motion | add `motion-reduce:transition-none` wherever `transition-*` is used |

### Markdown elements

Rendered Markdown maps its HTML elements to the same classes:
- `h2`, `h3`, `p`, `a`, `code`, `pre`: the matching rows above (`p` uses prose body). In prose, `h2` gets `mt-12` and `h3` `mt-8` above it.
- `ul` / `ol`: `my-4 pl-6 list-disc` / `list-decimal`, plus `space-y-2 marker:text-muted`.
- `blockquote`: `border-l-2 border-line pl-4 text-muted`.
- `table`: `w-full text-sm`; rows `border-b border-line`; headers `text-left font-semibold`; cells `py-2 pr-4`.
- `hr`: divider.

## 5. Components

Build these as reusable components in `app/components/`. Pages compose them; they do not restyle them. Where they are used is in `PAGE_DESIGN.md`.

**Card.** Thumbnail (16:9, fixed aspect), title, year (muted), a one-line description, up to 4 tech tags and link icons (GitHub, demo, video). The whole card is one link target only if it has a single destination; otherwise only the explicit links are clickable.

**Tag.** Mono, `small`, accent tint or bordered neutral. Used for tech stack (WebGL, Vulkan, Terraform, LangGraph). Not clickable unless it acts as a filter.

**TL;DR box.** Surface background, eyebrow label "TL;DR", 3 bullets.

**Callout.** Left border in the accent color, accent tint background. Used for context notes and key decisions. At most one or two per page. Inside a layer-2 project card it points to a related side project (`related` field): eyebrow "Side project", the title as an accent link with →, and a one-line summary as body text (`cls.callout`, `mt-5`).

**Code block.** Surface background, mono `code` size, horizontal scroll, a language label, and a light syntax-highlighting theme. File trees and text diagrams use the same component.

**Mermaid diagram.** Rendered to SVG with a custom theme built from the 5 palette colors (nodes `paper` fill with `line` border, `ink` text, `accent` for edges or highlighted nodes). No shadows. Labels are 14px (caption size) with tight spacing (`nodeSpacing` 28, `rankSpacing` 36), so a diagram stays well under one screen tall; keep labels to a few words and put the detail in the text around it. It may shrink to 85% of its natural size to fit; on narrower screens it scrolls horizontally inside its wrapper rather than shrinking text to an unreadable size. Never lay out a diagram horizontally (`flowchart LR`) if it would make the reader scroll sideways on desktop; use `flowchart TB` instead. When the position of the boxes carries meaning (the U shape of a neural network), use a `block` diagram, which places them on a grid.

**Figure.** An image or diagram with a caption in caption style. Always set `width`/`height` (or aspect-ratio) and `alt`. Click opens the full-size image in a lightbox on the same page (`ZoomableImage`), never a separate page; without JS it falls back to a plain link to the file.

**Embed.** A fixed-ratio box with a required `title`. YouTube uses a click-to-load facade (thumbnail plus a play button), never an iframe on page load. The facade is a link to the video on YouTube, so it still works without JS; with JS a click swaps in the `youtube-nocookie.com` player. Play button: a `size-16 rounded-full bg-ink/75` circle centered on the thumbnail with a white triangle, `bg-ink/90` on hover.

**Metric.** A large number and a muted label, for headline results (e.g. "under 50 ms / frame"). At most 3 in a row.

**Links.** Inline links are accent-colored and underlined. External links get a small ↗ icon and open in the same tab, except media and demos.

**Buttons.** Rare: only for primary actions (Download résumé, Contact). Primary is solid accent with a white (`text-paper`) label; secondary is outlined.

**Header, breadcrumb, prev/next, footer.** As in §4.

## 6. Accessibility checklist

- Semantic landmarks: `header`, `nav`, `main`, `footer`; one `h1` per page; headings in order.
- Visible focus ring on every interactive element (the focus classes in §4).
- A "skip to content" link.
- Touch targets at least 44×44px on mobile.
- Meaningful `alt` text for every image; decorative images get `alt=""`.
- Contrast AA. Verify the accent on the surface (`bg-ink/4`) and tint (`bg-accent/10`), not only on `paper`.
- Page zoom up to 200% must not break the layout or cause horizontal page scroll.
- The site works without JS for reading (pre-rendered HTML).

## 7. Print

Print styles: hide the nav and footer, use a white background with black text, show link URLs after the link text, open every collapsed `<details>`, and avoid page breaks inside timeline entries and figures. Built in the `@media print` block at the end of `app/app.css`: external and `mailto:` links in `main` print their address; internal links don't (a relative path means nothing on paper).

## 8. Definition of done for a UI change

- [ ] Uses the palette and the class strings in §4; no one-off colors or font sizes.
- [ ] Reviewed first at desktop sizes (1280px, 1440px, 1920px): this is how most readers see it.
- [ ] Then checked at 1024px, 768px, 375px and 320px wide, plus a phone in landscape.
- [ ] No horizontal page scroll at any of those widths; touch targets are at least 44×44px on mobile.
- [ ] Nothing depends on hover alone.
- [ ] Keyboard navigable with a visible focus.
- [ ] No layout shift from images or fonts.
- [ ] New components and page sections have a `data-component` name (`PAGE_DESIGN.md` §8).
- [ ] `pnpm typecheck` passes.
