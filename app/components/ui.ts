// Shared class strings from UI_DESIGN.md §4. Use these instead of one-off styles.

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

export const cls = {
  container: "mx-auto w-full max-w-[52rem] px-5 md:px-8",
  reading: "mx-auto w-full max-w-[68ch]",
  pageTop: "pt-8 md:pt-12 pb-24",
  section: "mt-16 md:mt-24",
  sectionTight: "mt-10 md:mt-12",
  // Same total gap as `section`, split by a divider, for long pages of topic sections.
  sectionDivided: "mt-12 md:mt-16 border-t border-line pt-12 md:pt-16",

  h1: "text-3xl md:text-[2rem] leading-tight font-bold tracking-tight text-ink",
  heroName: "text-[2rem] md:text-[2.5rem] leading-[1.1] font-bold tracking-tight text-ink",
  heroNativeName: "ml-3 text-2xl md:text-[1.75rem] font-medium tracking-normal text-muted",
  lead: "text-lg leading-relaxed text-muted",
  eyebrow: "text-xs font-medium uppercase tracking-wider text-muted",
  h2: "text-2xl leading-snug font-semibold tracking-tight text-ink",
  h3: "text-lg leading-snug font-semibold text-ink",
  body: "text-base leading-[1.7] text-ink break-words",
  prose: "text-[1.0625rem] leading-[1.75] text-ink break-words",
  meta: "text-sm text-muted tabular-nums",
  monoMeta: "font-mono text-sm text-muted tabular-nums",
  link: `text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent transition-colors ${focusRing}`,

  card: "rounded-lg border border-line bg-paper p-5 transition-shadow hover:shadow-sm",
  cardStatic: "rounded-lg border border-line bg-paper p-5",
  thumb: "aspect-video w-full rounded-md border border-line object-cover",
  thumbPortrait:
    "aspect-[9/16] w-full max-w-[200px] rounded-md border border-line object-cover object-top",
  cardImage: "h-auto w-full rounded-md border border-line",
  // A tile in a row of landscape images: same 16:9 box for each, so the row lines up.
  cardTile: "aspect-video w-full rounded-md border border-line object-cover",
  galleryLandscape: "grid gap-3 sm:grid-cols-2",
  galleryPortrait: "grid grid-cols-3 gap-3 sm:grid-cols-5",
  lightbox: "m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-ink/90",
  lightboxImage: "block h-auto max-h-[90dvh] w-auto max-w-[92vw] rounded-lg",
  cardGrid: "grid gap-6 sm:grid-cols-2",
  prevNext: `flex flex-col gap-1 rounded-lg border border-line p-4 transition-colors motion-reduce:transition-none hover:bg-ink/4 ${focusRing}`,
  companyLogo: "size-10 rounded-md border border-line object-contain bg-paper",

  // Experience timeline (UI_DESIGN.md §4 "Timeline"): date column + rail on md+, stacked on mobile.
  timelineRow: "md:grid md:grid-cols-[10rem_1fr]",
  timelineDate: "hidden md:block pt-3.5 pr-6 text-right font-mono text-sm text-muted tabular-nums",
  timelineRail: "relative pb-2 md:border-l md:border-line md:pl-5",
  // Company heading: on md+ the logo sits on the rail (covering it); on mobile a divider separates companies.
  timelineCompany: "relative pb-1 md:border-l md:border-line md:pl-8",
  timelineCompanyNext: "mt-8 border-t border-line pt-8 md:mt-0 md:border-t-0 md:pt-16",
  timelineCompanyName: "text-xl leading-snug font-semibold tracking-tight text-ink",
  // Company row date cell: the company span and its length; add timelineCompanyDateNext after the first company.
  timelineCompanyDate: "hidden md:block pr-6 pt-1 text-right font-mono text-sm tabular-nums",
  timelineCompanyDateNext: "md:pt-[4.25rem]",
  timelineLogo: "shrink-0 md:absolute md:-left-5",
  // Personal projects box that closes the Experience section (surface, like the TL;DR box).
  sideBox: "rounded-lg bg-ink/4 p-5 md:p-6",
  tldr: "rounded-lg bg-ink/4 p-5",
  callout: "rounded-r-lg border-l-4 border-accent bg-accent/10 px-5 py-4",
  metric: "text-2xl font-semibold tabular-nums text-ink",
  caption: "text-sm leading-normal text-muted",
  timelineDot: "absolute -left-[5.5px] top-[19px] hidden md:block size-2.5 rounded-full border-2",
  timelineDotPast: "border-muted bg-paper",
  timelineDotCurrent: "border-accent bg-accent",
  timelineBlock: `group -mx-3 md:mx-0 block rounded-lg p-3 transition-colors motion-reduce:transition-none hover:bg-ink/4 ${focusRing}`,
  // A list row that opens on click (UI_DESIGN.md §4 "Hackathon rows").
  rowList: "mt-6 divide-y divide-line border-y border-line",
  rowSummary: `grid cursor-pointer list-none grid-cols-[1fr_4.5rem_auto] items-center gap-4 rounded-lg py-3 transition-colors motion-reduce:transition-none hover:bg-ink/4 md:grid-cols-[4.5rem_1fr_6rem_auto] md:px-3 [&::-webkit-details-marker]:hidden ${focusRing}`,
  rowPanel: "pb-6 md:pl-[6.25rem] md:pr-[9.25rem]",
  toggleArrow: "text-2xl leading-none text-muted transition-transform motion-reduce:transition-none group-open:rotate-90",
  buttonPrimary: `inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-paper transition-opacity hover:opacity-90 ${focusRing}`,
  tag: "inline-flex items-center rounded-md bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent",
  tagNeutral:
    "inline-flex items-center rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted",
};
