import { data, Link } from "react-router";
import type { Route } from "./+types/experience.company";
import { getCompany, type CompanyProject } from "../lib/content.server";
import { HackathonCard } from "../components/HackathonCard";
import { ImageGallery } from "../components/ImageGallery";
import { InlineLinks } from "../components/InlineLinks";
import { MarkdownBody } from "../components/MarkdownBody";
import { ProjectLinks } from "../components/ProjectLinks";
import { ZoomableImage } from "../components/ZoomableImage";
import { cls, focusRing } from "../components/ui";
import { pageMeta } from "../lib/site";

export async function loader({ params }: Route.LoaderArgs) {
  const company = getCompany(params.company);
  if (!company) throw data("Not Found", { status: 404 });
  return { company };
}

export function meta({ loaderData, params }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found — Paul Hsin" }];
  const { company } = loaderData;
  const name = company.team ? `${company.name} — ${company.team}` : company.name;
  return pageMeta({ title: `${name} — Paul Hsin`, description: company.summary, path: `/experience/${params.company}` });
}

function Tags({ project }: { project: CompanyProject }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {project.tags.map((t) => (
        <li key={t} className={cls.tag}>
          {t}
        </li>
      ))}
      {project.status && <li className={cls.tagNeutral}>{project.status}</li>}
    </ul>
  );
}

// A project with a layer-3 page: a primary "Read more" button makes the write-up the obvious next
// click; the cover sits below as a tile the size of other cards' screenshots (UI_DESIGN.md §4
// "Feature card"). Listed before the other cards.
function FeatureCard({ project, href }: { project: CompanyProject; href: string }) {
  return (
    <article data-component="FeatureCard" className={cls.cardStatic}>
      <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
        <h3 className={cls.h3}>
          <Link to={href} className={`hover:text-accent ${focusRing}`}>
            {project.title}
          </Link>
        </h3>
        <span className={`shrink-0 ${cls.monoMeta}`}>{project.period}</span>
      </div>
      {project.role && <p className={`mt-1 ${cls.meta}`}>{project.role}</p>}
      <p className={`mt-3 ${cls.body}`}>{project.summary}</p>
      <Tags project={project} />
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link to={href} className={cls.buttonPrimary}>
          Read more <span aria-hidden="true">→</span>
        </Link>
        {project.links && <ProjectLinks links={project.links} className="" />}
      </div>
      <ImageGallery
        images={[
          ...(project.cover && project.coverSize
            ? [{ ...project.coverSize, src: project.cover, alt: `${project.title} screenshot` }]
            : []),
          ...project.images,
        ]}
        tileSingle
      />
    </article>
  );
}

function ProjectCard({ project }: { project: CompanyProject }) {
  if (project.href) return <FeatureCard project={project} href={project.href} />;
  return (
    <article data-component="ProjectCard" className={`${cls.cardStatic} grid gap-5 ${project.cover ? "md:grid-cols-[1fr_200px]" : ""}`}>
      {project.cover && project.coverSize && (
        <div className="md:order-last">
          <ZoomableImage
            src={project.cover}
            alt={`${project.title} screenshot`}
            width={project.coverSize.width}
            height={project.coverSize.height}
            className={project.coverOrientation === "portrait" ? cls.thumbPortrait : cls.thumb}
          />
        </div>
      )}
      <div className="min-w-0">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className={cls.h3}>{project.title}</h3>
          <span className={`shrink-0 ${cls.monoMeta}`}>{project.period}</span>
        </div>
        {project.role && <p className={`mt-1 ${cls.meta}`}>{project.role}</p>}
        <p className={`mt-3 ${cls.body}`}>{project.summary}</p>
        {project.bullets && project.bullets.length > 0 && (
          <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
            {project.bullets.map((b) => (
              <li key={b}>
                <InlineLinks text={b} />
              </li>
            ))}
          </ul>
        )}
        <Tags project={project} />
        {project.links && <ProjectLinks links={project.links} />}
        <ImageGallery images={project.images} />
        {project.related && (
          <aside className={`mt-5 ${cls.callout}`}>
            <p className={cls.eyebrow}>Side project</p>
            <Link to={project.related.href} className={`mt-1 inline-block font-semibold ${cls.link}`}>
              {project.related.title} →
            </Link>
            <p className={`mt-1 ${cls.body}`}>{project.related.summary}</p>
          </aside>
        )}
      </div>
    </article>
  );
}

export default function CompanyPage({ loaderData }: Route.ComponentProps) {
  const { company } = loaderData;
  const name = company.team ? `${company.name} — ${company.team}` : company.name;

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/#experience" className={`hover:text-ink ${focusRing}`}>
          Experience
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span aria-current="page">{name}</span>
      </nav>

      <header data-component="CompanyHeader" className="mt-6 flex gap-4">
        {company.logo && (
          <img src={company.logo} alt="" width={40} height={40} className={`mt-1 shrink-0 ${cls.companyLogo}`} />
        )}
        <div className="min-w-0">
          <h1 className={cls.h1}>{name}</h1>
          <p className={`mt-2 ${cls.meta}`}>
            {company.role} · {company.period.start} – {company.period.end} · {company.location}
          </p>
        </div>
      </header>

      <MarkdownBody html={company.html} className={`mt-6 max-w-[68ch] ${cls.lead}`} />

      <ul className="mt-4 flex flex-wrap gap-2">
        {company.tags.map((t) => (
          <li key={t} className={cls.tag}>
            {t}
          </li>
        ))}
      </ul>

      <section data-component="CompanyProjects" aria-labelledby="projects" className={cls.section}>
        <h2 id="projects" className={cls.h2}>
          Projects
        </h2>
        <ul className="mt-6 flex flex-col gap-8">
          {company.projects.map((p) => (
            <li key={p.title}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </section>

      {company.sectionsHtml && (
        <MarkdownBody
          html={company.sectionsHtml}
          className={`${cls.section} ${cls.prose} [&>:not(.mermaid)]:max-w-[68ch]`}
        />
      )}

      {company.hackathons.length > 0 && (
        <section data-component="CompanyHackathons" aria-labelledby="hackathons" className={cls.section}>
          <h2 id="hackathons" className={cls.h2}>
            Hackathons
          </h2>
          <ul className="mt-6 flex flex-col gap-8">
            {company.hackathons.map((h) => (
              <li key={h.title}>
                <HackathonCard hackathon={h} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
