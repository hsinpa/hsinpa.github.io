import { Link } from "react-router";
import { focusRing } from "./ui";

export type Crumb = { label: string; href: string };

const EXPERIENCE: Crumb = { label: "Experience", href: "/#experience" };

// Pass the links between the root crumb and the current page.
export function Breadcrumb({
  links = [],
  current,
  root = EXPERIENCE,
}: {
  links?: Crumb[];
  current: string;
  root?: Crumb;
}) {
  const allLinks = [root, ...links];

  return (
    <nav data-component="Breadcrumb" aria-label="Breadcrumb" className="text-sm text-muted">
      {allLinks.map(({ label, href }) => (
        <span key={href}>
          <Link to={href} className={`hover:text-ink ${focusRing}`}>
            {label}
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
        </span>
      ))}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
