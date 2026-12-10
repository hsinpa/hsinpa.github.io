import { readdirSync, readFileSync } from "node:fs";
import type { Config } from "@react-router/dev/config";

// One layer-2 page per folder in app/content/experience/ that has a _company.md.
function companySlugs(): string[] {
  return readdirSync("app/content/experience", { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .filter((d) => readdirSync(`app/content/experience/${d.name}`).includes("_company.md"))
    .map((d) => d.name);
}

// One layer-3 page per other .md file in a company folder (draft files are not built).
function projectPaths(): string[] {
  return companySlugs().flatMap((c) =>
    readdirSync(`app/content/experience/${c}`)
      .filter((f) => f.endsWith(".md") && f !== "_company.md")
      .filter((f) => !/^draft:\s*true\s*$/m.test(readFileSync(`app/content/experience/${c}/${f}`, "utf8")))
      .map((f) => `/experience/${c}/${f.replace(/\.md$/, "")}`),
  );
}

export default {
  // Static site for GitHub Pages: no runtime server.
  // Every path below is pre-rendered to HTML at build time and written to
  // build/client. Routes must not export `action` or `headers`.
  ssr: false,
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...companySlugs().map((s) => `/experience/${s}`), ...projectPaths()];
  },
} satisfies Config;
