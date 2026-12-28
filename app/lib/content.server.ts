// Build-time content loader (PAGE_DESIGN.md §6). Runs only in loaders, so the
// Markdown and YAML parsers never ship to the browser.
import { readFileSync } from "node:fs";
import { imageSize } from "image-size";
import { parse as parseYaml } from "yaml";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeHighlight from "rehype-highlight";
import { all, common } from "lowlight";
import type { Crumb } from "../components/Breadcrumb";

export type ProjectLinks = Partial<
  Record<"website" | "store" | "video" | "github" | "demo" | "slides" | "projects", string>
>;

export type CompanyProject = {
  title: string;
  href?: string; // layer-3 page, when one exists ("Read more →")
  period: string;
  summary: string;
  role?: string;
  bullets?: string[];
  tags: string[];
  cover?: string;
  coverSize?: { width: number; height: number };
  coverOrientation?: "landscape" | "portrait";
  images: ContentImage[];
  links?: ProjectLinks;
  status?: string;
  related?: RelatedProject; // a side project that grew out of this work (PAGE_DESIGN.md §6)
  group?: string;
};

// A topic on a layer-2 page with its own section of cards (PAGE_DESIGN.md §3 "Project groups").
export type ProjectGroup = {
  id: string;
  title: string;
  period: string;
  summary: string;
  links?: ProjectLinks;
  projects: CompanyProject[];
};

export type RelatedProject = { title: string; summary: string; href: string };

export type ContentImage = { src: string; alt: string; width: number; height: number };

export type Hackathon = {
  title: string;
  period: string;
  summary: string;
  bullets?: string[];
  tags: string[];
  images: ContentImage[];
  links?: ProjectLinks;
  featured?: boolean; // on /projects: a full card above the rows
  company?: Crumb; // on /projects: the company whose colleagues joined
};

export type Metric = { value: string; label: string };

// A layer-3 page: app/content/experience/<company>/<slug>.md (PAGE_DESIGN.md §3, §6).
// For a ViewSonic team the company slug has two parts: "viewsonic/universe".
export type ProjectPage = {
  slug: string;
  companySlug: string;
  title: string;
  summary: string;
  period: string;
  role: string;
  tags: string[];
  tldr: string[];
  cover?: string;
  coverSize?: { width: number; height: number };
  images: ContentImage[]; // more screenshots for the layer-2 card, after the cover
  metrics: Metric[];
  links?: ProjectLinks;
  status?: string;
  order?: number; // only sorts projects with the same period
  group?: string;
  html: string;
};

export type Company = {
  slug: string;
  name: string;
  team?: string;
  title: string; // "HTC — Viveport"
  crumbs: Crumb[]; // from the company down to this page; the last one is this page
  role?: string;
  period: { start: string; end: string };
  location: string;
  logo?: string;
  summary: string;
  tags: string[];
  order: number;
  teams: CompanyProject[]; // one card per team, when the company is split into teams
  groups: ProjectGroup[];
  projects: CompanyProject[]; // the cards that belong to no group
  hackathons: Hackathon[];
  html: string; // the intro: body before its first "## " heading
  sectionsHtml: string; // write-up sections after Projects: the body from its first "## " heading on
};

const companyFiles = import.meta.glob<string>("../content/experience/**/_company.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const projectFiles = import.meta.glob<string>(["../content/experience/**/*.md", "!**/_company.md"], {
  query: "?raw",
  import: "default",
  eager: true,
});

// "../content/experience/viewsonic/universe/_company.md" -> ["viewsonic/universe", "_company"]
function splitContentPath(path: string): [companySlug: string, file: string] {
  const parts = path.replace("../content/experience/", "").replace(/\.md$/, "").split("/");
  const file = parts.pop()!;
  return [parts.join("/"), file];
}

function splitFrontmatter(raw: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, body: raw };
  return { data: parseYaml(match[1]), body: match[2] };
}

// The intro is everything before the first "## " heading (PAGE_DESIGN.md §3 layer 2).
function splitIntro(body: string): { intro: string; sections: string } {
  const split = body.search(/^## /m);
  if (split < 0) return { intro: body, sections: "" };
  return { intro: body.slice(0, split), sections: body.slice(split) };
}

// Minimal hast shapes, enough for the image pass below.
type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

function el(tagName: string, properties: Record<string, unknown>, children: HastNode[]): HastNode {
  return { type: "element", tagName, properties, children };
}

// One Markdown image as a figure: sized <img> inside a link that MarkdownBody turns into the
// lightbox (UI_DESIGN.md §4 "Figure image"); the image title becomes the caption.
function figure(img: HastNode): HastNode {
  const src = String(img.properties?.src ?? "");
  const alt = String(img.properties?.alt ?? "");
  const title = img.properties?.title ? String(img.properties.title) : "";
  const { width, height } = withSize({ src, alt });
  const image = el("img", { src, alt, width, height, loading: "lazy" }, []);
  const children = [el("a", { href: src, dataZoom: "" }, [image])];
  if (title) children.push(el("figcaption", {}, [{ type: "text", value: title }]));
  return el("figure", {}, children);
}

// A paragraph that holds only images becomes one figure, or a row of figures for several.
function rehypeFigures() {
  const isBlank = (n: HastNode) => n.type === "text" && !n.value?.trim();
  const walk = (node: HastNode) => {
    node.children = node.children?.map((child) => {
      const kids = child.children ?? [];
      const imgs = kids.filter((k) => k.tagName === "img");
      if (child.tagName === "p" && imgs.length > 0 && kids.every((k) => k.tagName === "img" || isBlank(k))) {
        if (imgs.length === 1) return figure(imgs[0]);
        const row = imgs.length === 3 ? ["figure-row", "figure-row-3"] : ["figure-row"]; // 3 images: 3 per row
        return el("div", { className: row }, imgs.map(figure));
      }
      walk(child);
      return child;
    });
  };
  return (tree: HastNode) => walk(tree);
}

// A ```mermaid fence becomes <div class="mermaid"><pre><code>…</code></pre></div>: the source shows as a
// code block without JS, and MarkdownBody renders it to SVG on the client (PAGE_DESIGN.md §6).
function rehypeMermaid() {
  const walk = (node: HastNode) => {
    node.children = node.children?.map((child) => {
      const code = child.tagName === "pre" ? child.children?.find((k) => k.tagName === "code") : undefined;
      const classes = (code?.properties?.className as string[] | undefined) ?? [];
      if (classes.includes("language-mermaid")) return el("div", { className: ["mermaid"] }, [child]);
      walk(child);
      return child;
    });
  };
  return (tree: HastNode) => walk(tree);
}

// A paragraph that is only `::embed{src="…" title="…" ratio="16/9"}` becomes an embed box (PAGE_DESIGN.md §6).
// YouTube gets a click-to-load facade: a thumbnail linking to the video, which MarkdownBody swaps for
// the player on click. Other allow-listed hosts get a lazy iframe; anything else renders as a plain link.
const EMBED_HOSTS = ["hsinpa.github.io", "docs.google.com", "itch.io"];

// maxresdefault exists only for videos uploaded in HD; `thumb="sd"` picks one every video has.
const YOUTUBE_THUMBS: Record<string, string> = {
  hd: "maxresdefault",
  sd: "sddefault",
};

function youtubeId(url: URL): string | undefined {
  if (url.hostname === "youtu.be") return url.pathname.slice(1) || undefined;
  if (/(^|\.)youtube\.com$/.test(url.hostname)) return url.searchParams.get("v") ?? undefined;
  return undefined;
}

// `&t=24s` on a YouTube URL starts the video there. Seconds only.
function youtubeStart(url: URL): number | undefined {
  return Number.parseInt(url.searchParams.get("t") ?? "", 10) || undefined;
}

function textOf(node: HastNode): string {
  return node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");
}

const PLAIN_EMBED = { className: ["embed"], iframe: {} };

const DEMO_EMBED = {
  className: ["embed", "embed-desktop"],
  // No allow-pointer-lock: a demo must not capture the reader's mouse.
  iframe: { sandbox: "allow-scripts allow-same-origin", scrolling: "no" },
};

function rehypeEmbeds() {
  const walk = (node: HastNode) => {
    node.children = node.children?.map((child) => {
      // Match on the paragraph's text: GFM may already have turned the src URL into a link.
      const match = child.tagName === "p" ? /^::embed\{(.*)\}$/.exec(textOf(child).trim()) : null;
      if (!match) {
        walk(child);
        return child;
      }
      const attrs = Object.fromEntries([...match[1].matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      const src = attrs.src ?? "";
      const title = attrs.title ?? src;
      const style = `aspect-ratio: ${attrs.ratio ?? "16/9"}`;
      const url = URL.canParse(src) ? new URL(src) : undefined;
      const id = url && youtubeId(url);
      if (id) {
        const start = youtubeStart(url);
        const href = `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ""}`;
        const thumbFile = YOUTUBE_THUMBS[attrs.thumb ?? "hd"] ?? YOUTUBE_THUMBS.hd;
        const thumb = el("img", { src: `https://i.ytimg.com/vi/${id}/${thumbFile}.jpg`, alt: "", loading: "lazy" }, []);
        const play = el("span", { className: ["embed-play"], ariaHidden: "true" }, []);
        const link = el(
          "a",
          { href, dataYoutube: id, dataStart: start, dataTitle: title, ariaLabel: `Play video: ${title}` },
          [thumb, play],
        );
        return el("div", { className: ["embed"], style }, [link]);
      }
      if (url && EMBED_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))) {
        const box = attrs.desktop === "true" ? DEMO_EMBED : PLAIN_EMBED;
        const iframe = el("iframe", { src, title, loading: "lazy", ...box.iframe }, []);

        return el("div", { className: box.className, style }, [iframe]);
      }
      return el("p", {}, [el("a", { href: src }, [{ type: "text", value: `${title} ↗` }])]);
    });
  };
  return (tree: HastNode) => walk(tree);
}

// A paragraph of `::metric{value="…" label="…"}` lines becomes a metric row inside the body (PAGE_DESIGN.md §6).
const METRIC_LINE = /^::metric\{(.*)\}$/;

function rehypeMetrics() {
  const walk = (node: HastNode) => {
    node.children = node.children?.map((child) => {
      const lines = child.tagName === "p" ? textOf(child).trim().split("\n").map((l) => l.trim()) : [];
      const matches = lines.map((l) => METRIC_LINE.exec(l));
      if (lines.length === 0 || matches.some((m) => !m)) {
        walk(child);
        return child;
      }
      const items = matches.map((m) => {
        const attrs = Object.fromEntries([...m![1].matchAll(/(\w+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
        return el("div", {}, [
          el("dt", {}, [{ type: "text", value: attrs.label ?? "" }]),
          el("dd", {}, [{ type: "text", value: attrs.value ?? "" }]),
        ]);
      });
      return el("dl", { className: ["metrics"] }, items);
    });
  };
  return (tree: HastNode) => walk(tree);
}

// A paragraph that is only `::part{title="…" lead="…"}` opens a numbered part of a long page, and the
// parts get an "On this page" index before the first one (PAGE_DESIGN.md §6, UI_DESIGN.md §4 "Part header").
const PART_LINE = /^::part\{(.*)\}$/;

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function rehypeParts() {
  return (tree: HastNode) => {
    const kids = tree.children ?? [];
    const parts = kids.flatMap((child, index) => {
      const match = child.tagName === "p" ? PART_LINE.exec(textOf(child).trim()) : null;
      if (!match) return [];
      const attrs = Object.fromEntries([...match[1].matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      return [{ index, title: attrs.title ?? "", lead: attrs.lead ?? "", id: slugify(attrs.title ?? "") }];
    });
    if (parts.length === 0) return;

    const total = parts.length;
    const number = (n: number) => String(n).padStart(2, "0");

    parts.forEach((part, n) => {
      const children = [
        el("p", { className: ["part-label"] }, [{ type: "text", value: `Part ${n + 1} of ${total}` }]),
        el("h2", {}, [{ type: "text", value: part.title }]),
      ];
      if (part.lead) children.push(el("p", { className: ["part-lead"] }, [{ type: "text", value: part.lead }]));
      kids[part.index] = el("header", { className: ["part"], id: part.id }, children);
    });

    const items = parts.map((part, n) =>
      el("li", {}, [
        el("span", { className: ["parts-number"], ariaHidden: "true" }, [{ type: "text", value: number(n + 1) }]),
        el("div", {}, [
          el("a", { href: `#${part.id}` }, [{ type: "text", value: part.title }]),
          el("p", {}, [{ type: "text", value: part.lead }]),
        ]),
      ]),
    );
    const index = el("nav", { className: ["parts"], ariaLabel: "On this page" }, [
      el("p", { className: ["part-label"] }, [{ type: "text", value: "On this page" }]),
      el("ol", {}, items),
    ]);
    kids.splice(parts[0].index, 0, index);
    tree.children = kids;
  };
}

// `:::note` or `:::tip`, then Markdown, then `:::` becomes a callout (PAGE_DESIGN.md §6).
// The markers may share a paragraph with the text or stand on their own lines between paragraphs.
const CALLOUT_OPEN = /^:::(note|tip)\s*/;
const CALLOUT_CLOSE = /\s*:::$/;

function trimText(p: HastNode, pattern: RegExp, end: "first" | "last") {
  const kids = p.children ?? [];
  const node = end === "first" ? kids[0] : kids[kids.length - 1];
  if (node?.type === "text") node.value = (node.value ?? "").replace(pattern, "");
}

function rehypeCallouts() {
  const walk = (node: HastNode) => {
    const out: HastNode[] = [];
    const kids = node.children ?? [];

    for (let i = 0; i < kids.length; i++) {
      const open = kids[i].tagName === "p" ? CALLOUT_OPEN.exec(textOf(kids[i]).trim()) : null;
      const close = open ? kids.findIndex((k, j) => j >= i && k.tagName === "p" && CALLOUT_CLOSE.test(textOf(k).trim())) : -1;
      if (!open || close < 0) {
        walk(kids[i]);
        out.push(kids[i]);
        continue;
      }

      const body = kids.slice(i, close + 1);
      trimText(body[0], CALLOUT_OPEN, "first");
      trimText(body[body.length - 1], CALLOUT_CLOSE, "last");
      const content = body.filter((k) => k.tagName !== "p" || textOf(k).trim() || k.children?.some((c) => c.type === "element"));
      out.push(el("aside", { className: ["callout", `callout-${open[1]}`] }, content));
      i = close;
    }

    node.children = out;
  };
  return (tree: HastNode) => walk(tree);
}

// highlight.js has no HLSL grammar, so HLSL uses the GLSL one.
const HIGHLIGHT = {
  languages: { ...common, glsl: all.glsl },
  aliases: { glsl: ["hlsl"] },
  plainText: ["mermaid"],
};

// Raw HTML in Markdown is not allowed (PAGE_DESIGN.md §6): remark-rehype drops it by default.
function renderMarkdown(body: string): string {
  return String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeHighlight, HIGHLIGHT) // only fences with a language; colors in app.css
      .use(rehypeFigures)
      .use(rehypeMermaid)
      .use(rehypeEmbeds)
      .use(rehypeMetrics)
      .use(rehypeParts)
      .use(rehypeCallouts)
      .use(rehypeStringify)
      .processSync(body),
  );
}

// Newest first: by end year, then start year. Ties keep the file order.
function periodKey(period: string): [number, number] {
  const years = (period.match(/\d{4}/g) ?? []).map(Number);
  const start = years[0] ?? 0;
  const end = /present/i.test(period) ? 9999 : (years[years.length - 1] ?? start);
  return [end, start];
}

function byPeriodDesc(a: { period: string }, b: { period: string }): number {
  const [ae, as] = periodKey(a.period);
  const [be, bs] = periodKey(b.period);
  return be - ae || bs - as;
}

// Read image dimensions from public/ at build time, so every <img> gets width/height (no layout shift).
function withSize(img: { src: string; alt: string }): ContentImage {
  const { width = 0, height = 0 } = imageSize(readFileSync(`public${img.src}`));
  return { ...img, width, height };
}

function byPeriodThenOrder(a: ProjectPage, b: ProjectPage): number {
  const last = Number.MAX_SAFE_INTEGER;
  return byPeriodDesc(a, b) || (a.order ?? last) - (b.order ?? last);
}

function loadProjectPages(): ProjectPage[] {
  return Object.entries(projectFiles)
    .map(([path, raw]) => {
      const [companySlug, slug] = splitContentPath(path);
      const { data, body } = splitFrontmatter(raw);
      const fm = data as Omit<ProjectPage, "slug" | "companySlug" | "html"> & { draft?: boolean };
      return { fm, page: {
        ...fm,
        slug,
        companySlug,
        period: String(fm.period),
        tldr: fm.tldr ?? [],
        metrics: fm.metrics ?? [],
        images: ((fm.images ?? []) as { src: string; alt: string }[]).map(withSize),
        coverSize: fm.cover ? withSize({ src: fm.cover, alt: "" }) : undefined,
        html: renderMarkdown(body),
      } };
    })
    .filter(({ fm }) => !fm.draft) // draft: true is not built (PAGE_DESIGN.md §6)
    .map(({ page }) => page)
    .sort(byPeriodThenOrder);
}

const projectPages = loadProjectPages();

// The layer-2 card for a project that has its own page.
function cardFor(page: ProjectPage): CompanyProject {
  const { title, period, summary, role, tags, cover, coverSize, links, status, group } = page;
  return {
    title, period, summary, role, tags, cover, coverSize, links, status, group,
    images: page.images,
    href: `/experience/${page.companySlug}/${page.slug}`,
  };
}

// The card for a team that has its own folder.
function teamCardFor(team: Company): CompanyProject {
  return {
    title: team.team ?? team.name,
    period: `${team.period.start} – ${team.period.end}`,
    summary: team.summary,
    role: team.role,
    tags: team.tags,
    images: [],
    href: `/experience/${team.slug}`,
  };
}

function crumbsFor(slug: string, name: string, team: string | undefined, title: string): Crumb[] {
  const page = { label: title, href: `/experience/${slug}` };
  const isTeamPage = slug.includes("/");
  if (!isTeamPage) return [page];

  const companyPage = { label: name, href: `/experience/${slug.split("/")[0]}` };
  return [companyPage, { ...page, label: team ?? title }];
}

type GroupFrontmatter = Omit<ProjectGroup, "projects">;

function byFeatureThenPeriod(a: CompanyProject, b: CompanyProject): number {
  return Number(!!b.href) - Number(!!a.href) || byPeriodDesc(a, b);
}

function byFeatureFirst(a: CompanyProject, b: CompanyProject): number {
  return Number(!!b.href) - Number(!!a.href);
}

function groupProjects(groups: GroupFrontmatter[], projects: CompanyProject[]): ProjectGroup[] {
  return groups.map((group) => ({
    ...group,
    period: String(group.period),
    projects: projects.filter((p) => p.group === group.id).sort(byFeatureFirst),
  }));
}

function loadCompanyProjects(slug: string, fm: { role?: string; projects?: CompanyProject[] }): CompanyProject[] {
  const listed = (fm.projects ?? []).map((p): CompanyProject => ({
    ...p,
    period: String(p.period),
    coverSize: p.cover ? withSize({ src: p.cover, alt: "" }) : undefined,
    images: (p.images ?? []).map(withSize),
  }));

  const withPages = listed.concat(projectPages.filter((pp) => pp.companySlug === slug).map(cardFor));

  // A card shows its role only when it differs from the company role (PAGE_DESIGN.md §6).
  return withPages.map((p) => (p.role === fm.role ? { ...p, role: undefined } : p));
}

function loadCompanies(): Company[] {
  const loaded = Object.entries(companyFiles)
    .map(([path, raw]) => {
      const [slug] = splitContentPath(path);
      const { data, body } = splitFrontmatter(raw);
      const fm = data as Omit<Company, "slug" | "title" | "crumbs" | "html" | "sectionsHtml" | "groups"> & {
        groups?: GroupFrontmatter[];
      };

      const title = fm.team ? `${fm.name} — ${fm.team}` : fm.name;
      const { intro, sections } = splitIntro(body);

      const projects = loadCompanyProjects(slug, fm);
      const groups = groupProjects(fm.groups ?? [], projects);
      const groupIds = new Set(groups.map((g) => g.id));
      const ungrouped = projects.filter((p) => !p.group || !groupIds.has(p.group));

      return {
        ...fm,
        slug,
        title,
        crumbs: crumbsFor(slug, fm.name, fm.team, title),
        teams: (fm.teams ?? []).map((t): CompanyProject => ({ ...t, period: String(t.period), images: [] })),
        period: { start: String(fm.period.start), end: String(fm.period.end) },
        groups,
        projects: ungrouped.sort(byFeatureThenPeriod),
        hackathons: loadHackathons((fm as { hackathons?: Hackathon[] }).hackathons).sort(byPeriodDesc),
        html: renderMarkdown(intro),
        sectionsHtml: sections.trim() ? renderMarkdown(sections) : "",
      };
    })
    .sort((a, b) => a.order - b.order);

  return loaded.map((company) => {
    const teamPages = loaded.filter((c) => c.slug.startsWith(`${company.slug}/`));
    return { ...company, teams: [...company.teams, ...teamPages.map(teamCardFor)].sort(byPeriodDesc) };
  });
}

const companies = loadCompanies();

export function getCompanies(): Company[] {
  return companies;
}

// Route params -> company slug. Only ViewSonic's team routes have a `team` param.
export function companySlugFrom(params: { company?: string; team?: string }): string {
  return params.team ? `viewsonic/${params.team}` : (params.company ?? "");
}

export function getCompany(slug: string): Company | undefined {
  return companies.find((c) => c.slug === slug);
}

// A company's layer-3 pages in the order its layer-2 page lists them: group by group, then the ungrouped cards.
function pagesInCardOrder(company: Company): ProjectPage[] {
  const cards = [...company.groups.flatMap((g) => g.projects), ...company.projects];
  const pageByHref = new Map(
    projectPages
      .filter((p) => p.companySlug === company.slug)
      .map((p) => [`/experience/${p.companySlug}/${p.slug}`, p]),
  );

  return cards.flatMap((card) => pageByHref.get(card.href ?? "") ?? []);
}

// One layer-3 page, its company, and the previous/next page at the same company, in layer-2 card order.
export function getProjectPage(companySlug: string, slug: string) {
  const company = getCompany(companySlug);
  if (!company) return undefined;

  const siblings = pagesInCardOrder(company);
  const index = siblings.findIndex((p) => p.slug === slug);
  if (index < 0) return undefined;
  const link = (p?: ProjectPage) => (p ? { title: p.title, href: `/experience/${companySlug}/${p.slug}` } : undefined);
  return {
    company: { slug: company.slug, title: company.title, crumbs: company.crumbs },
    project: siblings[index],
    prev: link(siblings[index - 1]),
    next: link(siblings[index + 1]),
  };
}

// A side project: app/content/projects/<slug>.md (PAGE_DESIGN.md §5, §6).
// The /projects section a side project is listed in (PAGE_DESIGN.md §5).
export type ProjectSection = "tech-sharing" | "tech-demo" | "outsourcing";

export type SideProject = {
  slug: string;
  section: ProjectSection;
  title: string;
  summary: string;
  date: string;
  category: string;
  tags: string[];
  cover?: string;
  links?: ProjectLinks;
  html: string;
};

const sideProjectFiles = import.meta.glob<string>(["../content/projects/*.md", "!**/_*.md"], {
  query: "?raw",
  import: "default",
  eager: true,
});

function sideProjectSlug(path: string): string {
  return path.replace("../content/projects/", "").replace(/\.md$/, "");
}

function loadSideProject(path: string, raw: string): SideProject & { draft?: boolean } {
  const { data, body } = splitFrontmatter(raw);
  const fm = data as Omit<SideProject, "slug" | "html"> & { draft?: boolean };

  return {
    ...fm,
    slug: sideProjectSlug(path),
    date: String(fm.date),
    tags: fm.tags ?? [],
    html: renderMarkdown(body),
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function lastMonth(date: string): number {
  const names = date.match(/[A-Z][a-z]{2}/g) ?? [];
  const last = names[names.length - 1] ?? "";

  return MONTHS.indexOf(last);
}

function byDateDesc(a: SideProject, b: SideProject): number {
  const byYear = byPeriodDesc({ period: a.date }, { period: b.date });
  const byMonth = lastMonth(b.date) - lastMonth(a.date);

  return byYear || byMonth;
}

const sideProjects = Object.entries(sideProjectFiles)
  .map(([path, raw]) => loadSideProject(path, raw))
  .filter((project) => !project.draft)
  .sort(byDateDesc);

// One side project and its neighbours on /projects (newest first).
export function getSideProject(slug: string) {
  const index = sideProjects.findIndex((p) => p.slug === slug);
  if (index < 0) return undefined;

  const link = (p?: SideProject) => (p ? { title: p.title, href: `/projects/${p.slug}` } : undefined);

  return {
    project: sideProjects[index],
    prev: link(sideProjects[index - 1]),
    next: link(sideProjects[index + 1]),
  };
}

// The /projects card for a side project: it has its own page, so it shows as a feature card.
function sideProjectCard(project: SideProject): CompanyProject {
  const { title, date, summary, tags, cover, links } = project;

  return {
    title, summary, tags, cover, links,
    period: date,
    coverSize: cover ? withSize({ src: cover, alt: "" }) : undefined,
    images: [],
    href: `/projects/${project.slug}`,
  };
}

const gameJamsFile = import.meta.glob<string>("../content/projects/_game-jams.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function loadHackathons(list: Hackathon[] = []): Hackathon[] {
  return list.map((h) => ({ ...h, period: String(h.period), images: (h.images ?? []).map(withSize) }));
}

// Personal game jams, plus the hackathons on company pages with a link back to the company.
function loadGameJams(): { html: string; hackathons: Hackathon[] } {
  const [raw = ""] = Object.values(gameJamsFile);
  const { data, body } = splitFrontmatter(raw);
  const personal = loadHackathons((data as { hackathons?: Hackathon[] }).hackathons);

  const withColleagues = companies.flatMap((company) =>
    company.hackathons.map((h) => ({ ...h, company: { label: company.name, href: `/experience/${company.slug}` } })),
  );

  return {
    html: body.trim() ? renderMarkdown(body) : "",
    hackathons: [...withColleagues, ...personal].sort(byPeriodDesc),
  };
}

export function getProjectPages(company: Company): ProjectPage[] {
  return pagesInCardOrder(company);
}

export function getSideProjects(): SideProject[] {
  return sideProjects;
}

// The Markdown source of a page's body, by page path. Kept out of the page data, which ships to the browser.
export function getMarkdownSource(pagePath: string): { intro: string; sections: string } {
  const contentPath = `../content${pagePath}`;

  const raw =
    companyFiles[`${contentPath}/_company.md`] ??
    projectFiles[`${contentPath}.md`] ??
    sideProjectFiles[`${contentPath}.md`] ??
    gameJamsFile[`${contentPath}/_game-jams.md`] ??
    "";

  return splitIntro(splitFrontmatter(raw).body.replaceAll("\r\n", "\n"));
}

// The cards of each /projects section, newest first.
export function getSideProjectSections() {
  const cardsIn = (section: ProjectSection) =>
    sideProjects.filter((project) => project.section === section).map(sideProjectCard);

  return {
    techSharing: cardsIn("tech-sharing"),
    techDemos: cardsIn("tech-demo"),
    outsourcing: cardsIn("outsourcing"),
    gameJams: loadGameJams(),
  };
}

const HOME_PROJECTS = ["katachi", "elysium-shell"];
const HOME_HACKATHON = {
  title: "墨墨陪伴 (Momo-creation), Epson Innovation Challenge 2025",
  image: "/images/projects/game-jams/epson-2025-team-working.webp",
};

export type HomeHighlight = { title: string; meta: string; href: string; image: ContentImage };

function projectHighlight(slug: string): HomeHighlight {
  const project = sideProjects.find((p) => p.slug === slug);
  if (!project?.cover) throw new Error(`Home highlight "${slug}" has no published project with a cover`);

  return {
    title: project.title,
    meta: `${project.category} · ${project.date}`,
    href: `/projects/${slug}`,
    image: withSize({ src: project.cover, alt: "" }),
  };
}

function hackathonHighlight(hackathons: Hackathon[]): HomeHighlight {
  const { title, image: src } = HOME_HACKATHON;

  const hackathon = hackathons.find((h) => h.title === title);
  const image = hackathon?.images.find((candidate) => candidate.src === src);
  if (!hackathon || !image) throw new Error(`Home highlight "${title}" has no hackathon with the image ${src}`);

  return { title, meta: `Hackathon · ${hackathon.period}`, href: "/projects#game-jams", image };
}

// The Personal projects box on the home page, counted from the same data as /projects.
export function getHomeSideProjects() {
  const { techSharing, techDemos, outsourcing, gameJams } = getSideProjectSections();
  const { hackathons } = gameJams;

  const periods = [...techSharing, ...techDemos, ...outsourcing, ...hackathons].map((p) => p.period);
  const startYear = Math.min(...periods.flatMap((period) => period.match(/\d{4}/g) ?? []).map(Number));

  return {
    period: `${startYear} – Present`,
    stats: [
      { value: String(techSharing.length + techDemos.length), label: "tech sharing and demos" },
      { value: String(outsourcing.length), label: "outsourcing" },
      { value: String(hackathons.length), label: "game jams and hackathons" },
    ],
    highlights: [...HOME_PROJECTS.map(projectHighlight), hackathonHighlight(hackathons)],
  };
}
