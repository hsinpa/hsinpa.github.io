import { CONTACT } from "../lib/site";
import { cls, focusRing } from "./ui";

const footerLink = `inline-block py-2 hover:text-ink ${focusRing}`;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer data-component="SiteFooter" className="border-t border-line py-8 text-sm text-muted">
      <div className={`${cls.container} flex flex-col gap-2 md:flex-row md:items-center md:justify-between`}>
        {/* After New Year the visitor's year differs from the one in the pre-rendered HTML. */}
        <p suppressHydrationWarning>© {year} Paul Hsin</p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <a href={`mailto:${CONTACT.email}`} className={footerLink}>
              {CONTACT.email}
            </a>
          </li>
          <li>
            <a href={CONTACT.linkedin} className={footerLink}>
              LinkedIn ↗
            </a>
          </li>
          <li>
            <a href={CONTACT.github} className={footerLink}>
              GitHub ↗
            </a>
          </li>
          <li>
            <a href="/llms.txt" className={footerLink}>
              For AI agents
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
