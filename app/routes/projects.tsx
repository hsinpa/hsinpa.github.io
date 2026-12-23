import type { ReactNode } from "react";
import type { Route } from "./+types/projects";
import { getSideProjectSections } from "../lib/content.server";
import { HackathonCard } from "../components/HackathonCard";
import { HackathonRow } from "../components/HackathonRow";
import { MarkdownBody } from "../components/MarkdownBody";
import { CardList } from "../components/ProjectCard";
import { cls } from "../components/ui";
import { pageMeta } from "../lib/site";

const SUMMARY = "Work outside my jobs: tech sharing, tech demos, outsourcing projects, and game jams and hackathons.";

// Side projects, in four sections (PAGE_DESIGN.md §5 "Projects").
export async function loader() {
  return getSideProjectSections();
}

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: "Projects — Paul Hsin",
    description: SUMMARY,
    path: "/projects",
  });
}

export default function ProjectsPage({ loaderData }: Route.ComponentProps) {
  const { techSharing, techDemos, outsourcing, gameJams } = loaderData;

  const featuredJams = gameJams.hackathons.filter((h) => h.featured);
  const otherJams = gameJams.hackathons.filter((h) => !h.featured);

  const indexItems = [
    { id: "tech-sharing", title: "Tech sharing", count: techSharing.length },
    { id: "tech-demos", title: "Tech demos", count: techDemos.length },
    { id: "outsourcing", title: "Outsourcing projects", count: outsourcing.length },
    { id: "game-jams", title: "Game jams and hackathons", count: gameJams.hackathons.length },
  ];

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <header data-component="ProjectsHeader">
        <h1 className={cls.h1}>Projects</h1>
        <p className={`mt-4 max-w-[68ch] ${cls.lead}`}>{SUMMARY}</p>
        <SectionIndex items={indexItems} />
      </header>

      <ProjectSection id="tech-sharing" title="Tech sharing" component="TechSharing" isEmpty={techSharing.length === 0}>
        <CardList cards={techSharing} />
      </ProjectSection>

      <ProjectSection id="tech-demos" title="Tech demos" component="TechDemos" isEmpty={techDemos.length === 0}>
        <CardList cards={techDemos} />
      </ProjectSection>

      <ProjectSection id="outsourcing" title="Outsourcing projects" component="Outsourcing" isEmpty={outsourcing.length === 0}>
        <CardList cards={outsourcing} />
      </ProjectSection>

      <ProjectSection id="game-jams" title="Game jams and hackathons" component="GameJams" isEmpty={gameJams.hackathons.length === 0}>
        {gameJams.html && <MarkdownBody html={gameJams.html} className={`mt-4 max-w-[68ch] ${cls.prose}`} />}

        <ul className="mt-6 flex flex-col gap-8">
          {featuredJams.map((h) => (
            <li key={h.title}>
              <HackathonCard hackathon={h} collapsed />
            </li>
          ))}
        </ul>

        <ul className={cls.rowList}>
          {otherJams.map((h) => (
            <li key={h.title}>
              <HackathonRow hackathon={h} />
            </li>
          ))}
        </ul>
      </ProjectSection>
    </main>
  );
}

type IndexItem = { id: string; title: string; count: number };

function SectionIndex({ items }: { items: IndexItem[] }) {
  return (
    <nav data-component="SectionIndex" aria-label="On this page" className="mt-4">
      <ul className="flex flex-wrap gap-x-6">
        {items.map(({ id, title, count }) => (
          <li key={id}>
            <a href={`#${id}`} className={`inline-block py-2.5 text-sm font-medium ${cls.link}`}>
              {title}
            </a>
            {count > 0 && <span className={`ml-1.5 ${cls.monoMeta}`}>{count}</span>}
          </li>
        ))}
      </ul>
    </nav>
  );
}

type ProjectSectionProps = {
  id: string;
  title: string;
  component: string;
  isEmpty: boolean;
  children: ReactNode;
};

function ProjectSection({ id, title, component, isEmpty, children }: ProjectSectionProps) {
  return (
    <section data-component={component} aria-labelledby={id} className={cls.section}>
      <h2 id={id} className={`${cls.h2} scroll-mt-20`}>
        {title}
      </h2>

      {isEmpty ? <p className={`mt-4 ${cls.meta}`}>Coming soon.</p> : children}
    </section>
  );
}
