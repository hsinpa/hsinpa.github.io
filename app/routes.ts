import { type RouteConfig, index, route } from "@react-router/dev/routes";

// Plain-text twins of the pages, for AI agents (PAGE_DESIGN.md §5).
const TEXT_FILES = [
  "llms.txt",
  "llms-full.txt",
  "sitemap.xml",
  "projects.md",
  "projects/:slug.md",
  "experience/:company.md",
  "experience/:company/:project.md",
  "experience/viewsonic/:team.md",
  "experience/viewsonic/:team/:project.md",
];

export default [
  ...TEXT_FILES.map((path) => route(path, "routes/text-file.ts", { id: path })),

  index("routes/home.tsx"),
  route("experience/:company", "routes/experience.company.tsx"),
  route("experience/:company/:project", "routes/experience.company.project.tsx"),

  // ViewSonic is split into teams, so its pages sit one level deeper (PAGE_DESIGN.md §3).
  route("experience/viewsonic/:team", "routes/experience.company.tsx", { id: "viewsonic-team" }),
  route("experience/viewsonic/:team/:project", "routes/experience.company.project.tsx", { id: "viewsonic-project" }),

  route("projects", "routes/projects.tsx"),
  route("projects/:slug", "routes/projects.slug.tsx"),
] satisfies RouteConfig;
