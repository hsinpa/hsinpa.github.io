import { Link } from "react-router";
import type { Hackathon } from "../lib/content.server";
import { InlineLinks } from "./InlineLinks";
import { cls, focusRing } from "./ui";

export function HackathonCompany({ company }: { company: Hackathon["company"] }) {
  if (!company) return null;

  return (
    <p className={`mt-1 ${cls.meta}`}>
      With colleagues at{" "}
      <Link to={company.href} className={`underline underline-offset-4 hover:text-ink ${focusRing}`}>
        {company.label}
      </Link>
    </p>
  );
}

export function HackathonBullets({ bullets = [] }: { bullets: Hackathon["bullets"] }) {
  if (bullets.length === 0) return null;

  return (
    <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
      {bullets.map((bullet) => (
        <li key={bullet}>
          <InlineLinks text={bullet} />
        </li>
      ))}
    </ul>
  );
}

export function HackathonTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className={cls.tag}>
          {tag}
        </li>
      ))}
    </ul>
  );
}
