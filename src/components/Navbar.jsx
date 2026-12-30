import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Moon, Sun, Menu, X } from "lucide-react";
import HemaLogo from "./HemaLogo";
import {
  LOCALE_LABELS,
  LOCALE_STORAGE_KEY,
  applyDocumentLang,
  resolveLocale,
  translate,
} from "../utils/translations";
import { prefetchRoute } from "../utils/routePrefetch";

const NAV_LINKS = [
  { to: "/",             labelKey: "home",         end: true },
  { to: "/donors",       labelKey: "findDonors",   end: true },
  { to: "/become-donor", labelKey: "becomeDonor",  end: true },
  { to: "/how-it-works", labelKey: "howItWorks",   end: true },
  { to: "/about",        labelKey: "about",        end: true },
];

export default function Navbar({ darkMode, setDarkMode, liveCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const [locale,     setLocale]     = useState(() => {
    try {
      return resolveLocale(localStorage.getItem(LOCALE_STORAGE_KEY));
    } catch {
      return resolveLocale(null);
    }
  });

  /* Persist the chosen language and keep the document language in sync */
  useEffect(() => {
    applyDocumentLang(locale);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Keep the selected locale for this session when storage is unavailable.
    }
  }, [locale]);

  const themeToggleLabel = darkMode ? "Switch to light mode" : "Switch to dark mode";

  /* Add shadow on scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close mobile menu on resize */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 768) setMobileOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* Close mobile menu on Escape and lock background scroll while it is open */
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e) => { if (e.key === "Escape") setMobileOpen(false); };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`navbar${scrolled ? " navbar-scrolled" : ""}`}>
        <div className="container">
          <div className="navbar-inner">

            {/* ── Brand ── */}
            <NavLink end to="/" className="navbar-brand" onClick={() => setMobileOpen(false)}>
              <HemaLogo size={30} />
              <span className="navbar-brand-text">Hema</span>
            </NavLink>

            {/* ── Desktop nav ── */}
            <nav className="navbar-nav-desktop" aria-label="Main navigation">
              {NAV_LINKS.map(({ to, labelKey, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onMouseEnter={() => prefetchRoute(to)}
                  onFocus={() => prefetchRoute(to)}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " nav-link-active" : ""}`
                  }
                >
                  {translate(locale, labelKey)}
                </NavLink>
              ))}
            </nav>

            {/* ── Right actions ── */}
            <div className="navbar-right">
              {liveCount !== null && (
                <NavLink end
                  to="/donors"
                  className="navbar-live-pill"
                  aria-live="polite"
                  aria-label={`${liveCount} available blood donors, view directory`}
                  title="Browse available donors"
                >
                  <span className="live-dot" />
                  {liveCount} available
                </NavLink>
              )}

              <select
                className="btn"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                aria-label="Language"
              >
                {Object.entries(LOCALE_LABELS).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-icon"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={themeToggleLabel}
                title={themeToggleLabel}
              >
                {darkMode ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
              </button>

              {/* Mobile hamburger */}
              <button
                className="navbar-hamburger"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer" role="navigation" aria-label="Mobile navigation">
          {NAV_LINKS.map(({ to, labelKey, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `mobile-nav-link${isActive ? " mobile-nav-link-active" : ""}`
              }
              onClick={() => setMobileOpen(false)}
            >
              {translate(locale, labelKey)}
            </NavLink>
          ))}
          <NavLink end
            to="/become-donor"
            className="btn btn-primary"
            style={{ marginTop: "8px", justifyContent: "center" }}
            onClick={() => setMobileOpen(false)}
          >
            {translate(locale, "becomeDonor")}
          </NavLink>
        </div>
      )}
    </>
  );
}