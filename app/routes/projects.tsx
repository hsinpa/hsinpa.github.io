import type { ReactNode } from "react";
import type { Route } from "./+types/projects";
import { getSideProjectSections } from "../lib/content.server";
import { HackathonCard } from "../components/HackathonCard";
import { MarkdownBody } from "../components/MarkdownBody";
import { CardList } from "../components/ProjectCard";
import { cls } from "../components/ui";
import { pageMeta } from "../lib/site";

const SUMMARY = "Work outside my jobs: tech demos, outsourcing projects, and game jams and hackathons.";

// Side projects, in three sections (PAGE_DESIGN.md §5 "Projects").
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
  const { techDemos, outsourcing, gameJams } = loaderData;

  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      <header data-component="ProjectsHeader">
        <h1 className={cls.h1}>Projects</h1>
        <p className={`mt-4 max-w-[68ch] ${cls.lead}`}>{SUMMARY}</p>
      </header>

      <ProjectSection id="tech-demos" title="Tech demos" component="TechDemos" isEmpty={techDemos.length === 0}>
        <CardList cards={techDemos} />
      </ProjectSection>

      <ProjectSection id="outsourcing" title="Outsourcing projects" component="Outsourcing" isEmpty={outsourcing.length === 0}>
        <CardList cards={outsourcing} />
      </ProjectSection>

      <ProjectSection id="game-jams" title="Game jams and hackathons" component="GameJams" isEmpty={gameJams.hackathons.length === 0}>
        {gameJams.html && <MarkdownBody html={gameJams.html} className={`mt-4 max-w-[68ch] ${cls.prose}`} />}

        <ul className="mt-6 flex flex-col gap-8">
          {gameJams.hackathons.map((h) => (
            <li key={h.title}>
              <HackathonCard hackathon={h} />
            </li>
          ))}
        </ul>
      </ProjectSection>
    </main>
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
