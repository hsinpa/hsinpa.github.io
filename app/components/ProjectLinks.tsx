import { Link } from "react-router";
import type { ProjectLinks as Links } from "../lib/content.server";
import { cls } from "./ui";

type LinkKind = keyof Links;

const LABELS: Record<LinkKind, string> = {
  website: "Website",
  store: "App Store",
  video: "Video",
  github: "GitHub",
  demo: "Demo",
  slides: "Slides",
  projects: "More on Projects",
};

export function ProjectLinks({ links, className = "mt-3" }: { links: Links; className?: string }) {
  const entries = Object.entries(links) as [LinkKind, string][];
  if (entries.length === 0) return null;

  return (
    <ul data-component="ProjectLinks" className={`${className} flex flex-wrap gap-x-6`}>
      {entries.map(([kind, href]) => (
        <li key={kind}>
          <ProjectLink kind={kind} href={href} />
        </li>
      ))}
    </ul>
  );
}

function ProjectLink({ kind, href }: { kind: LinkKind; href: string }) {
  const label = LABELS[kind];
  const linkClass = `inline-block py-2 text-sm font-medium ${cls.link}`;
  const isInternal = kind === "projects";

  if (isInternal) {
    return (
      <Link to={href} className={linkClass}>
        {label} →
      </Link>
    );
  }

  return (
    <a href={href} className={linkClass}>
      {label} ↗
    </a>
  );
}


