import { data, Link } from "react-router";
import type { Route } from "./+types/experience.company.project";
import { getProjectPage } from "../lib/content.server";
import { MarkdownBody } from "../components/MarkdownBody";
import { ProjectLinks } from "../components/ProjectLinks";
import { cls, focusRing } from "../components/ui";
import { pageMeta } from "../lib/site";

// Layer 3: one project at one company (PAGE_DESIGN.md §3).
export async function loader({ params }: Route.LoaderArgs) {
  const page = getProjectPage(params.company, params.project);
  if (!page) throw data("Not Found", { status: 404 });
  return page;
}

export function meta({ loaderData, params }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found — Paul Hsin" }];
  const { project, company } = loaderData;
  return pageMeta({
    title: `${project.title} — ${company.name} — Paul Hsin`,
    description: project.summary,
    path: `/experience/${params.company}/${params.project}`,
    image: project.cover,
    type: "article",
  });
}

export default function ProjectPage({ loaderData }: Route.ComponentProps) {
  const { company, project, prev, next } = loaderData;
  const crumb = `hover:text-ink ${focusRing}`;

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/#experience" className={crumb}>
          Experience
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <Link to={`/experience/${company.slug}`} className={crumb}>
          {company.name}
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span aria-current="page">{project.title}</span>
      </nav>

      <article className="mt-6">
        <header data-component="ProjectHeader">
          <h1 className={cls.h1}>{project.title}</h1>
          <p className={`mt-2 ${cls.meta}`}>
            {company.name} · {project.period} · {project.role}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <li key={t} className={cls.tag}>
                {t}
              </li>
            ))}
            {project.status && <li className={cls.tagNeutral}>{project.status}</li>}
          </ul>
          {project.links && <ProjectLinks links={project.links} />}
        </header>

        {project.tldr.length > 0 && (
          <section data-component="ProjectTldr" aria-label="TL;DR" className={`mt-8 ${cls.tldr}`}>
            <p className={cls.eyebrow}>TL;DR</p>
            <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
              {project.tldr.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        )}

        {project.metrics.length > 0 && (
          <dl data-component="ProjectMetrics" className="mt-8 grid grid-cols-3 gap-4">
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end">
                <dt className={cls.caption}>{m.label}</dt>
                <dd className={cls.metric}>{m.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <MarkdownBody html={project.html} className={`mt-8 max-w-[68ch] ${cls.prose}`} />
      </article>

      {(prev || next) && (
        <nav data-component="ProjectNav" aria-label="More projects" className="mt-16 grid gap-4 md:grid-cols-2">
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
