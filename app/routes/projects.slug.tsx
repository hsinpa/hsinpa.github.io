import { data, Link } from "react-router";
import type { Route } from "./+types/projects.slug";
import { getSideProject } from "../lib/content.server";
import { Breadcrumb } from "../components/Breadcrumb";
import { MarkdownBody } from "../components/MarkdownBody";
import { ProjectLinks } from "../components/ProjectLinks";
import { cls } from "../components/ui";
import { pageMeta } from "../lib/site";

const PROJECTS_CRUMB = { label: "Projects", href: "/projects" };

// One side project (PAGE_DESIGN.md §2 "/projects/:slug").
export async function loader({ params }: Route.LoaderArgs) {
  const page = getSideProject(params.slug);
  if (!page) throw data("Not Found", { status: 404 });
  return page;
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found — Paul Hsin" }];

  const { project } = loaderData;

  return pageMeta({
    title: `${project.title} — Paul Hsin`,
    description: project.summary,
    path: `/projects/${project.slug}`,
    image: project.cover,
    type: "article",
  });
}

export default function SideProjectPage({ loaderData }: Route.ComponentProps) {
  const { project, prev, next } = loaderData;

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <Breadcrumb root={PROJECTS_CRUMB} current={project.title} />

      <article className="mt-6">
        <header data-component="SideProjectHeader">
          <h1 className={cls.h1}>{project.title}</h1>

          <p className={`mt-2 ${cls.meta}`}>
            {project.date} · {project.category}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <li key={t} className={cls.tag}>
                {t}
              </li>
            ))}
          </ul>

          {project.links && <ProjectLinks links={project.links} />}
        </header>

        <MarkdownBody html={project.html} className={`mt-8 max-w-[68ch] ${cls.prose}`} />
      </article>

      {(prev || next) && (
        <nav data-component="SideProjectNav" aria-label="More projects" className="mt-16 grid gap-4 md:grid-cols-2">
          {prev && (
            <Link to={prev.href} className={cls.prevNext}>
              <span className={cls.meta}>← Previous</span>
              <span className={cls.h3}>{prev.title}</span>
            </Link>
          )}

          {next && (
            <Link to={next.href} className={`md:col-start-2 md:text-right ${cls.prevNext}`}>
              <span className={cls.meta}>Next →</span>
              <span className={cls.h3}>{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
