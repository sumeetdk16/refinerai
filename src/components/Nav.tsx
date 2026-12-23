import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Account, useSession } from "../lib/auth";

const LINKS = [
  ["How it works", "/#how"],
  ["Showcase", "/#showcase"],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isSignedIn } = useSession();
  const location = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <nav className={`nav${scrolled || open ? " nav--solid" : ""}${open ? " nav--open" : ""}`} aria-label="Main">
      <div className="nav__inner">
        <Link to="/" className="wordmark">RefractAI.</Link>
        <div className="nav__links" id="nav-links">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </div>
        <div className="nav__end">
          {isSignedIn && <Account />}
          <Link to="/dashboard" className="nav__cta">{isSignedIn ? "Dashboard" : "Start refining"} <span aria-hidden="true">→</span></Link>
          <button className="nav__toggle" aria-expanded={open} aria-controls="nav-links" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            <span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
}
