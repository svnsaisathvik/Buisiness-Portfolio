import { useEffect, useRef, useState } from "react";
import "./Navbar.css";
import profile from "../data/profile.json";
import useActiveSection from "../hooks/useActiveSection";
import { scrollToId, setScrollLocked } from "../lib/smoothScroll";
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from "./Icons";

// Used on both pages.
//   links:     [{ id, label }]   sections on this page
//   brandHref: "#top" on the home page, "/" elsewhere
//   cta:       main button { label, href, icon, external }
//   secondary: small text link { label, href, icon, external }
function Navbar({ links, brandHref = "#top", cta, secondary, theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);
  const active = useActiveSection(links.map((link) => link.id));

  // "scrolled" state + the thin reading-progress line
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // lock page scroll while the mobile menu is open; close it with Escape
  useEffect(() => {
    if (!menuOpen) return;
    setScrollLocked(true);
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      setScrollLocked(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // in-page links glide; everything else navigates normally
  const onLinkClick = (event, href) => {
    setMenuOpen(false);
    if (!href.startsWith("#")) return;
    event.preventDefault();
    requestAnimationFrame(() => scrollToId(href.slice(1)));
  };

  const themeClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onToggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  const linkProps = (item) =>
    item.external
      ? { href: item.href, target: "_blank", rel: "noreferrer" }
      : { href: item.href, onClick: (e) => onLinkClick(e, item.href) };

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}>
      <div className="nav__inner container">
        <a
          {...linkProps({ href: brandHref })}
          className="nav__brand"
          aria-label={`${profile.name}, home`}
        >
          <img src={profile.avatar} alt="" className="nav__avatar" width="36" height="36" />
          <span className="nav__wordmark">{profile.shortName}</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={active === link.id ? "is-active" : ""}
              aria-current={active === link.id ? "true" : undefined}
              onClick={(e) => onLinkClick(e, `#${link.id}`)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          {secondary && (
            <a {...linkProps(secondary)} className="nav__secondary">
              {secondary.icon}
              {secondary.label}
            </a>
          )}
          <button
            type="button"
            className="nav__theme"
            onClick={themeClick}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <SunIcon size={18} /> : <MoonIcon size={17} />}
          </button>
          {cta && (
            <a {...linkProps(cta)} className="btn btn--solid btn--sm nav__cta">
              {cta.label}
              {cta.icon}
            </a>
          )}
          <button
            type="button"
            className="nav__burger"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <span className="nav__progress" ref={progressRef} aria-hidden="true" />

      {/* full-screen menu for small screens */}
      <div id="mobile-menu" className="nav__sheet" hidden={!menuOpen}>
        <div className="container">
          <ol className="nav__sheet-links">
            {links.map((link, i) => (
              <li key={link.id} style={{ "--i": i }}>
                <a href={`#${link.id}`} onClick={(e) => onLinkClick(e, `#${link.id}`)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ol>
          <div className="nav__sheet-foot">
            {cta && (
              <a {...linkProps(cta)} className="btn btn--solid btn--lg">
                {cta.label}
                {cta.icon}
              </a>
            )}
            {secondary && (
              <a {...linkProps(secondary)} className="btn btn--ghost btn--lg">
                {secondary.icon}
                {secondary.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
