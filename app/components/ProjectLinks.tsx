import { Link } from "react-router";
import type { ProjectLinks as Links } from "../lib/content.server";
import { cls } from "./ui";

const LABELS: Record<keyof Links, string> = {
  website: "Website",
  store: "App Store",
  video: "Video",
  github: "GitHub",
  demo: "Demo",
  slides: "Slides",
  projects: "More on Projects",
};

// External links get ↗; the internal /projects link gets →  (UI_DESIGN.md §5 "Links").
// className replaces the default top margin, e.g. when the row sits beside a "Read more" link.
export function ProjectLinks({ links, className = "mt-3" }: { links: Links; className?: string }) {
  const entries = Object.entries(links) as [keyof Links, string][];
  if (entries.length === 0) return null;
  return (
    <ul className={`${className} flex flex-wrap gap-x-6`}>
      {entries.map(([kind, href]) => (
        <li key={kind}>
          {kind === "projects" ? (
            <Link to={href} className={`inline-block py-2 text-sm font-medium ${cls.link}`}>
              {LABELS[kind]} →
            </Link>
          ) : (
            <a href={href} className={`inline-block py-2 text-sm font-medium ${cls.link}`}>
              {LABELS[kind]} ↗
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
