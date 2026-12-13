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
  projects: CompanyProject[];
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

function textOf(node: HastNode): string {
  return node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");
}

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
        const thumbFile = YOUTUBE_THUMBS[attrs.thumb ?? "hd"] ?? YOUTUBE_THUMBS.hd;
        const thumb = el("img", { src: `https://i.ytimg.com/vi/${id}/${thumbFile}.jpg`, alt: "", loading: "lazy" }, []);
        const play = el("span", { className: ["embed-play"], ariaHidden: "true" }, []);
        const link = el(
          "a",
          { href: `https://www.youtube.com/watch?v=${id}`, dataYoutube: id, dataTitle: title, ariaLabel: `Play video: ${title}` },
          [thumb, play],
        );
        return el("div", { className: ["embed"], style }, [link]);
      }
      if (url && EMBED_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))) {
        return el("div", { className: ["embed"], style }, [el("iframe", { src, title, loading: "lazy" }, [])]);
      }
      return el("p", {}, [el("a", { href: src }, [{ type: "text", value: `${title} ↗` }])]);
    });
  };
  return (tree: HastNode) => walk(tree);
}

// Raw HTML in Markdown is not allowed (PAGE_DESIGN.md §6): remark-rehype drops it by default.
function renderMarkdown(body: string): string {
  return String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeFigures)
      .use(rehypeMermaid)
      .use(rehypeEmbeds)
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
  const { title, period, summary, role, tags, cover, coverSize, links, status } = page;
  return {
    title, period, summary, role, tags, cover, coverSize, links, status,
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

function loadCompanies(): Company[] {
  const loaded = Object.entries(companyFiles)
    .map(([path, raw]) => {
      const [slug] = splitContentPath(path);
      const { data, body } = splitFrontmatter(raw);
      const fm = data as Omit<Company, "slug" | "title" | "crumbs" | "html" | "sectionsHtml">;
      const title = fm.team ? `${fm.name} — ${fm.team}` : fm.name;
      const split = body.search(/^## /m); // intro | write-up sections (PAGE_DESIGN.md §3 layer 2)
      const intro = split < 0 ? body : body.slice(0, split);
      const sections = split < 0 ? "" : body.slice(split);
      return {
        ...fm,
        slug,
        title,
        crumbs: crumbsFor(slug, fm.name, fm.team, title),
        teams: (fm.teams ?? []).map((t): CompanyProject => ({ ...t, period: String(t.period), images: [] })),
        period: { start: String(fm.period.start), end: String(fm.period.end) },
        projects: (fm.projects ?? [])
          .map((p): CompanyProject => ({
            ...p,
            period: String(p.period),
            coverSize: p.cover ? withSize({ src: p.cover, alt: "" }) : undefined,
            images: (p.images ?? []).map(withSize),
          }))
          .concat(projectPages.filter((pp) => pp.companySlug === slug).map(cardFor))
          // A card shows its role only when it differs from the company role (PAGE_DESIGN.md §6).
          .map((p) => (p.role === fm.role ? { ...p, role: undefined } : p))
          // Projects with a layer-3 page first (feature cards), then the rest; each newest first.
          .sort((a, b) => Number(!!b.href) - Number(!!a.href) || byPeriodDesc(a, b)),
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

// One layer-3 page, its company, and the previous/next page at the same company (newest first).
export function getProjectPage(companySlug: string, slug: string) {
  const company = getCompany(companySlug);
  const siblings = projectPages.filter((p) => p.companySlug === companySlug);
  const index = siblings.findIndex((p) => p.slug === slug);
  if (!company || index < 0) return undefined;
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
export type ProjectSection = "tech-demo" | "outsourcing";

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

function byDateDesc(a: SideProject, b: SideProject): number {
  return byPeriodDesc({ period: a.date }, { period: b.date });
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

// The cards of each /projects section, newest first.
export function getSideProjectSections() {
  const cardsIn = (section: ProjectSection) =>
    sideProjects.filter((project) => project.section === section).map(sideProjectCard);

  return {
    techDemos: cardsIn("tech-demo"),
    outsourcing: cardsIn("outsourcing"),
    gameJams: loadGameJams(),
  };
}
