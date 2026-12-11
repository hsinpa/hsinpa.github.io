import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { cls, focusRing } from "./ui";

// Experience has no list page: it links to the home timeline but is current on every /experience/ page.
const NAV = [
  { to: "/#experience", section: "/experience/", label: "Experience" },
  { to: "/projects", section: "/projects", label: "Projects" },
  { to: "/sharing", section: "/sharing", label: "Sharing" },
];

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen((wasOpen) => !wasOpen);

  // The header stays mounted across pages, so any navigation (also browser Back) must close the menu.
  useEffect(closeMenu, [location.key]);

  return (
    <header data-component="SiteHeader" className="sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-line pt-[env(safe-area-inset-top)]">
      <div className={`${cls.container} flex h-14 items-center justify-between`}>
        <Link to="/" onClick={closeMenu} className={`font-bold tracking-tight text-ink ${focusRing}`}>
          Paul Hsin
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-6">
          <NavLinks pathname={location.pathname} linkClass={desktopLinkClass} />
        </nav>

        <MenuButton isOpen={isMenuOpen} onClick={toggleMenu} />
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="md:hidden border-b border-line bg-paper px-5 pb-4 max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
        >
          <NavLinks pathname={location.pathname} linkClass={mobileLinkClass} onClick={closeMenu} />
        </nav>
      )}
    </header>
  );
}

type NavLinksProps = {
  pathname: string;
  linkClass: (isCurrent: boolean) => string;
  onClick?: () => void;
};

function NavLinks({ pathname, linkClass, onClick }: NavLinksProps) {
  return NAV.map(({ to, section, label }) => {
    const isCurrent = pathname.startsWith(section);
    const ariaCurrent = isCurrent ? "page" : undefined;

    return (
      <Link key={to} to={to} onClick={onClick} aria-current={ariaCurrent} className={linkClass(isCurrent)}>
        {label}
      </Link>
    );
  });
}

function desktopLinkClass(isCurrent: boolean) {
  const color = isCurrent ? "text-ink" : "text-muted hover:text-ink";

  return `py-2 text-sm font-medium transition-colors ${color} ${focusRing}`;
}

function mobileLinkClass(isCurrent: boolean) {
  const color = isCurrent ? "text-ink" : "text-muted";

  return `block py-3 text-base font-medium ${color} ${focusRing}`;
}

const MENU_ICON = "M3 6h14M3 10h14M3 14h14";
const CLOSE_ICON = "M5 5l10 10M15 5L5 15";

function MenuButton({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) {
  const label = isOpen ? "Close menu" : "Open menu";
  const icon = isOpen ? CLOSE_ICON : MENU_ICON;

  return (
    <button
      type="button"
      className={`md:hidden inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-ink/4 ${focusRing}`}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
      aria-label={label}
      onClick={onClick}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d={icon} />
      </svg>
    </button>
  );
}
