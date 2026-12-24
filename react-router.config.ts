import { readdirSync, readFileSync } from "node:fs";
import type { Config } from "@react-router/dev/config";

const CONTENT = "app/content/experience";

// "htc/viveport-video.md", "viewsonic/universe/_company.md", …
const contentFiles = readdirSync(CONTENT, { recursive: true })
  .map((file) => String(file).replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".md"));

// One page per folder that has a _company.md: a company, or a team of a company split into teams.
function companyPaths(): string[] {
  return contentFiles
    .filter((file) => file.endsWith("/_company.md"))
    .map((file) => `/experience/${file.replace("/_company.md", "")}`);
}

// One layer-3 page per other .md file (draft files are not built).
function projectPaths(): string[] {
  return contentFiles
    .filter((file) => !file.endsWith("/_company.md"))
    .filter((file) => !/^draft:\s*true\s*$/m.test(readFileSync(`${CONTENT}/${file}`, "utf8")))
    .map((file) => `/experience/${file.replace(/\.md$/, "")}`);
}

// One page per side project in app/content/projects (draft files are not built).
function sideProjectPaths(): string[] {
  const folder = "app/content/projects";

  return readdirSync(folder)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_")) // _game-jams.md is data for /projects
    .filter((file) => !/^draft:\s*true\s*$/m.test(readFileSync(`${folder}/${file}`, "utf8")))
    .map((file) => `/projects/${file.replace(/\.md$/, "")}`);
}

export default {
  // Static site for GitHub Pages: no runtime server.
  // Every path below is pre-rendered to HTML at build time and written to
  // build/client. Routes must not export `action` or `headers`.
  ssr: false,
  async prerender({ getStaticPaths }) {
    const isTextFile = (path: string) => /\.(txt|xml|md)$/.test(path);

    const contentPaths = [...companyPaths(), ...projectPaths(), ...sideProjectPaths()];
    const paths = [...getStaticPaths().filter((path) => !isTextFile(path)), ...contentPaths];

    const textFiles = [...getStaticPaths().filter(isTextFile), ...contentPaths.map((path) => `${path}.md`)];

    // GitHub Pages adds a trailing slash, and the router then loads `<path>/_.data` instead of `<path>.data`.
    const pathsWithSlash = paths.filter((path) => path !== "/").map((path) => `${path}/`);

    return [...paths, ...pathsWithSlash, ...textFiles];
  },
} satisfies Config;
