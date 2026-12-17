import { data, Link } from "react-router";
import type { Route } from "./+types/experience.company";
import { companySlugFrom, getCompany, type ProjectGroup } from "../lib/content.server";
import { ProjectLinks } from "../components/ProjectLinks";
import { Breadcrumb } from "../components/Breadcrumb";
import { HackathonCard } from "../components/HackathonCard";
import { MarkdownBody } from "../components/MarkdownBody";
import { CardList } from "../components/ProjectCard";
import { cls } from "../components/ui";
import { pageMeta } from "../lib/site";

export async function loader({ params }: Route.LoaderArgs) {
  const company = getCompany(companySlugFrom(params));
  if (!company) throw data("Not Found", { status: 404 });
  return { company };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found — Paul Hsin" }];
  const { company } = loaderData;
  return pageMeta({
    title: `${company.title} — Paul Hsin`,
    description: company.summary,
    path: `/experience/${company.slug}`,
  });
}

function ProjectGroupSection({ group }: { group: ProjectGroup }) {
  const headingId = `group-${group.id}`;

  return (
    <section
      data-component="ProjectGroupSection"
      aria-labelledby={headingId}
      className={cls.sectionDivided}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id={headingId} className={cls.h2}>
          {group.title}
        </h2>
        <span className={cls.meta}>{group.period}</span>
      </div>

      <p className={`mt-3 max-w-[68ch] ${cls.body}`}>{group.summary}</p>

      {group.links && <ProjectLinks links={group.links} />}

      <CardList cards={group.projects} />
    </section>
  );
}

export default function CompanyPage({ loaderData }: Route.ComponentProps) {
  const { company } = loaderData;
  const links = company.crumbs.slice(0, -1);
  const current = company.crumbs.at(-1)!.label;
  const dates = `${company.period.start} – ${company.period.end}`;

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <Breadcrumb links={links} current={current} />

      <header data-component="CompanyHeader" className="mt-6 flex gap-4">
        {company.logo && (
          <img src={company.logo} alt="" width={40} height={40} className={`mt-1 shrink-0 ${cls.companyLogo}`} />
        )}
        <div className="min-w-0">
          <h1 className={cls.h1}>{company.title}</h1>
          <p className={`mt-2 ${cls.meta}`}>
            {[company.role, dates, company.location].filter(Boolean).join(" · ")}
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

      {company.teams.length > 0 && (
        <section data-component="CompanyTeams" aria-labelledby="teams" className={cls.section}>
          <h2 id="teams" className={cls.h2}>
            Teams
          </h2>
          <CardList cards={company.teams} />
        </section>
      )}

      {company.groups.map((group) => (
        <ProjectGroupSection key={group.id} group={group} />
      ))}

      {company.projects.length > 0 && (
        <section data-component="CompanyProjects" aria-labelledby="projects" className={cls.section}>
          <h2 id="projects" className={cls.h2}>
            Projects
          </h2>
          <CardList cards={company.projects} />
        </section>
      )}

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
          <p className={`mt-2 ${cls.meta}`}>
            <Link to="/projects#game-jams" className={cls.link}>
              All my game jams and hackathons →
            </Link>
          </p>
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
