// The site as plain text, generated at build time (PAGE_DESIGN.md §5 "Text files for AI agents").
import {
  getCompanies,
  getMarkdownSource,
  getProjectPages,
  getSideProjects,
  getSideProjectSections,
  type Company,
  type CompanyProject,
  type ContentImage,
  type Hackathon,
  type ProjectLinks,
  type ProjectPage,
  type SideProject,
} from "./content.server";
import { CONTACT, PROFILE, PROJECTS_SUMMARY, SITE_URL, textPath } from "./site";

type TextPage = { path: string; title: string; summary: string; markdown: string };

type TextFile = { type: string; body: string };

function joinBlocks(blocks: (string | undefined | false)[]): string {
  return blocks.filter(Boolean).join("\n\n");
}

function bulletList(lines: string[]): string {
  return lines.map((line) => `- ${line}`).join("\n");
}

function absoluteUrl(url: string): string {
  return url.startsWith("/") ? SITE_URL + url : url;
}

function withAbsoluteLinks(markdown: string): string {
  return markdown.replaceAll("](/", `](${SITE_URL}/`);
}

function attributesOf(text: string): Record<string, string> {
  return Object.fromEntries([...text.matchAll(/(\w+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
}

// The site's own directives (PAGE_DESIGN.md §6) as standard Markdown.
function toPlainMarkdown(source: string): string {
  const markdown = source
    .replace(/^::embed\{(.*)\}$/gm, (_, text) => {
      const { title, src } = attributesOf(text);
      return `[${title}](${src})`;
    })
    .replace(/^::metric\{(.*)\}$/gm, (_, text) => {
      const { value, label } = attributesOf(text);
      return `- ${value} ${label}`;
    })
    .replace(/^::part\{(.*)\}$/gm, (_, text) => {
      const { title, lead } = attributesOf(text);
      return joinBlocks([`## ${title}`, lead]);
    })
    .replace(/^:::(?:note|tip)\s*\n([\s\S]*?)\n:::$/gm, (_, text: string) => text.trim().replace(/^/gm, "> "));

  return withAbsoluteLinks(markdown).trim();
}

function linkLines(links: ProjectLinks = {}): string[] {
  return Object.entries(links).map(([label, url]) => `${label}: ${absoluteUrl(url)}`);
}

function imageLines(images: ContentImage[]): string[] {
  return images.map((image) => `![${image.alt}](${absoluteUrl(image.src)})`);
}

function pageHeader(path: string, title: string, facts: (string | undefined | false)[]): string {
  const lines = [`Web page: ${absoluteUrl(path)}`, ...facts].filter((line) => typeof line === "string");

  return joinBlocks([`# ${title}`, bulletList(lines)]);
}

type CardContent = Pick<CompanyProject | Hackathon, "title" | "summary" | "bullets" | "images">;

function card(content: CardContent, facts: (string | undefined | false)[]): string {
  const { title, summary, bullets = [], images } = content;
  const lines = facts.filter((fact) => typeof fact === "string");

  return joinBlocks([
    `### ${title}`,
    bulletList(lines),
    summary,
    bullets.length > 0 && withAbsoluteLinks(bulletList(bullets)),
    imageLines(images).join("\n"),
  ]);
}

function projectCard(project: CompanyProject): string {
  const { period, role, tags, links, status, related, href } = project;

  return card(project, [
    `Period: ${period}`,
    role && `Role: ${role}`,
    `Tags: ${tags.join(", ")}`,
    status && `Status: ${status}`,
    href && `Full write-up: ${absoluteUrl(textPath(href))}`,
    ...linkLines(links),
    related && `Related side project: [${related.title}](${absoluteUrl(related.href)}). ${related.summary}`,
  ]);
}

function hackathonCard(hackathon: Hackathon): string {
  const { period, tags, links, company } = hackathon;

  return card(hackathon, [
    `Date: ${period}`,
    `Tags: ${tags.join(", ")}`,
    company && `With colleagues at ${company.label}`,
    ...linkLines(links),
  ]);
}

function cardSection(title: string, cards: string[], intro?: string): string | false {
  return cards.length > 0 && joinBlocks([`## ${title}`, intro, ...cards]);
}

function periodOf(company: Company): string {
  return `${company.period.start} – ${company.period.end}`;
}

function companyPage(company: Company): TextPage {
  const { title, role, location, summary, tags, teams, groups, projects, hackathons } = company;
  const path = `/experience/${company.slug}`;
  const source = getMarkdownSource(path);

  const header = pageHeader(path, title, [
    role && `Role: ${role}`,
    `Period: ${periodOf(company)}`,
    `Location: ${location}`,
    `Tags: ${tags.join(", ")}`,
  ]);

  const groupSections = groups.map((group) => {
    const intro = joinBlocks([`${group.period}. ${group.summary}`, bulletList(linkLines(group.links))]);
    return cardSection(group.title, group.projects.map(projectCard), intro);
  });

  const markdown = joinBlocks([
    header,
    summary,
    toPlainMarkdown(source.intro),
    cardSection("Teams", teams.map(projectCard)),
    ...groupSections,
    cardSection("Projects", projects.map(projectCard)),
    toPlainMarkdown(source.sections),
    cardSection("Hackathons", hackathons.map(hackathonCard)),
  ]);

  return { path, title, summary, markdown };
}

function projectPage(company: Company, project: ProjectPage): TextPage {
  const { title, summary, period, role, tags, status, links, tldr, metrics } = project;
  const path = `/experience/${project.companySlug}/${project.slug}`;
  const source = getMarkdownSource(path);

  const header = pageHeader(path, title, [
    `Company: ${company.title}`,
    `Period: ${period}`,
    `Role: ${role}`,
    `Tags: ${tags.join(", ")}`,
    status && `Status: ${status}`,
    ...linkLines(links),
  ]);

  const metricLines = metrics.map((metric) => `${metric.value} ${metric.label}`);

  const markdown = joinBlocks([
    header,
    summary,
    tldr.length > 0 && joinBlocks(["## TL;DR", bulletList(tldr)]),
    bulletList(metricLines),
    toPlainMarkdown(source.intro),
    toPlainMarkdown(source.sections),
  ]);

  return { path, title, summary, markdown };
}

function projectsPage(): TextPage {
  const { techSharing, techDemos, outsourcing, gameJams } = getSideProjectSections();
  const path = "/projects";
  const title = "Projects";

  const markdown = joinBlocks([
    pageHeader(path, title, []),
    PROJECTS_SUMMARY,
    cardSection("Tech sharing", techSharing.map(projectCard)),
    cardSection("Tech demos", techDemos.map(projectCard)),
    cardSection("Outsourcing projects", outsourcing.map(projectCard)),
    cardSection(
      "Game jams and hackathons",
      gameJams.hackathons.map(hackathonCard),
      toPlainMarkdown(getMarkdownSource(path).intro),
    ),
  ]);

  return { path, title, summary: PROJECTS_SUMMARY, markdown };
}

function sideProjectPage(project: SideProject): TextPage {
  const { title, summary, date, category, tags, links } = project;
  const path = `/projects/${project.slug}`;
  const source = getMarkdownSource(path);

  const header = pageHeader(path, title, [
    `Date: ${date}`,
    `Category: ${category}`,
    `Tags: ${tags.join(", ")}`,
    ...linkLines(links),
  ]);

  const markdown = joinBlocks([
    header,
    summary,
    toPlainMarkdown(source.intro),
    toPlainMarkdown(source.sections),
  ]);

  return { path, title, summary, markdown };
}

function companyPages(company: Company): TextPage[] {
  const projects = getProjectPages(company).map((project) => projectPage(company, project));

  return [companyPage(company), ...projects];
}

function pageLink(page: TextPage): string {
  return `[${page.title}](${absoluteUrl(textPath(page.path))}): ${page.summary}`;
}

function careerEntry(company: Company): string {
  const { title, role, location, summary, tags } = company;

  return joinBlocks([
    `### ${title}`,
    bulletList([`Role: ${role}`, `Period: ${periodOf(company)}`, `Location: ${location}`, `Tags: ${tags.join(", ")}`]),
    summary,
  ]);
}

function llmsTxt(): string {
  const { name, nativeName, role, summary, about, education, languages } = PROFILE;

  const contact = [
    `Email: ${CONTACT.email}`,
    `LinkedIn: ${CONTACT.linkedin}`,
    `GitHub: ${CONTACT.github}`,
    `Résumé: ${CONTACT.resume}`,
    `Résumé as plain text: ${CONTACT.resumeText}`,
  ];

  return joinBlocks([
    `# ${name} (${nativeName})`,
    `> ${role}. ${summary}`,
    `This is the text version of ${SITE_URL}. Every page is also available as Markdown, linked below. All of them in one file: ${SITE_URL}/llms-full.txt`,
    joinBlocks(["## Contact", bulletList(contact)]),
    joinBlocks(["## About", about]),
    joinBlocks(["## Career", ...careerCompanies.map(careerEntry)]),
    joinBlocks(["## Education", `${education.degree}, ${education.school}, ${education.period}`]),
    joinBlocks(["## Languages", bulletList(languages.map((language) => `${language.name}: ${language.level}`))]),
    joinBlocks(["## Experience pages", bulletList(experiencePages.map(pageLink))]),
    joinBlocks(["## Side project pages", bulletList(sidePages.map(pageLink))]),
  ]);
}

function llmsFullTxt(): string {
  return [llmsTxt(), ...pages.map((page) => page.markdown)].join("\n\n---\n\n");
}

function sitemapXml(): string {
  const urls = ["/", ...pages.map((page) => page.path)].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");
}

const companies = getCompanies();
const careerCompanies = companies.filter((company) => company.role);
const experiencePages = companies.flatMap(companyPages);
const sidePages = [projectsPage(), ...getSideProjects().map(sideProjectPage)];
const pages = [...experiencePages, ...sidePages];

const FILES = new Map<string, TextFile>([
  ["/llms.txt", { type: "text/plain", body: llmsTxt() }],
  ["/llms-full.txt", { type: "text/plain", body: llmsFullTxt() }],
  ["/sitemap.xml", { type: "application/xml", body: sitemapXml() }],
  ...pages.map((page): [string, TextFile] => [textPath(page.path), { type: "text/markdown", body: page.markdown }]),
]);

export function getTextFile(path: string): TextFile | undefined {
  const file = FILES.get(path);

  return file && { ...file, body: `${file.body}\n` };
}
