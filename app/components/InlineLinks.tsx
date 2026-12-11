import { Link } from "react-router";
import { cls } from "./ui";

const LINK_OR_BOLD = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/;
const BOLD = /^\*\*([^*]+)\*\*$/;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

// Supports only `[text](url)` and `**bold**` (PAGE_DESIGN.md §6).
export function InlineLinks({ text }: { text: string }) {
  const parts = text.split(LINK_OR_BOLD);

  return parts.map((part, index) => <InlinePart key={index} text={part} />);
}

function InlinePart({ text }: { text: string }) {
  const bold = BOLD.exec(text);
  if (bold) return <strong className="font-semibold">{bold[1]}</strong>;

  const link = LINK.exec(text);
  if (link) return <InlineLink label={link[1]} href={link[2]} />;

  return text;
}

function InlineLink({ label, href }: { label: string; href: string }) {
  const isInternal = href.startsWith("/");

  if (isInternal) {
    return (
      <Link to={href} className={cls.link}>
        {label}
      </Link>
    );
  }

  return (
    <a href={href} className={cls.link}>
      {label} ↗
    </a>
  );
}
