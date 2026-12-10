import { useState } from "react";
import { Link, useLocation } from "react-router";
import { cls, focusRing } from "./ui";

// `section` is the path prefix that marks the item as the current section.
// Experience has no list page of its own: it links to the home timeline and is
// active on the company and project pages under /experience/.
const NAV = [
  { to: "/#experience", section: "/experience/", label: "Experience" },
  { to: "/projects", section: "/projects", label: "Projects" },
  { to: "/sharing", section: "/sharing", label: "Sharing" },
];

const navLink = (active: boolean) =>
  `py-2 text-sm font-medium transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"} ${focusRing}`;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isActive = (section: string) => pathname.startsWith(section);

  return (
    <header className="sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-line pt-[env(safe-area-inset-top)]">
      <div className={`${cls.container} flex h-14 items-center justify-between`}>
        <Link to="/" className={`font-bold tracking-tight text-ink ${focusRing}`}>
          Paul Hsin
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-6">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item.section) ? "page" : undefined}
              className={navLink(isActive(item.section))}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className={`md:hidden inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-ink/4 ${focusRing}`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="md:hidden border-b border-line bg-paper px-5 pb-4 max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              aria-current={isActive(item.section) ? "page" : undefined}
              className={`block py-3 text-base font-medium ${isActive(item.section) ? "text-ink" : "text-muted"} ${focusRing}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
