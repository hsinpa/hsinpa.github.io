import { Link } from "react-router";
import { cls } from "./ui";

// Short frontmatter text (e.g. a card bullet) with Markdown links `[text](url)` and `**bold**`
// (PAGE_DESIGN.md §6). External links get ↗, internal ones (starting with "/") use <Link>.
// Everything else stays plain text.
export function InlineLinks({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const bold = /^\*\*([^*]+)\*\*$/.exec(part);
        if (bold) return <strong key={i} className="font-semibold">{bold[1]}</strong>;
        const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
        if (!m) return part;
        const [, label, href] = m;
        return href.startsWith("/") ? (
          <Link key={i} to={href} className={cls.link}>
            {label}
          </Link>
        ) : (
          <a key={i} href={href} className={cls.link}>
            {label} ↗
          </a>
        );
      })}
    </>
  );
}
