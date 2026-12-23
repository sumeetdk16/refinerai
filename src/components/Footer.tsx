import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer" id="feedback">
      <div className="footer__top">
        <div className="footer__brand">
          <Link to="/" className="wordmark">RefractAI.</Link>
          <p>The prompt refinery. Rough ideas in, prompts every model understands out.</p>
          <Link to="/dashboard" className="nav__cta">Start refining <span aria-hidden="true">→</span></Link>
        </div>
        <nav className="footer__cols" aria-label="Footer">
          <div>
            <h4>Product</h4>
            <a href="/#how">How it works</a>
            <a href="/#showcase">Showcase</a>
            <Link to="/dashboard">Dashboard</Link>
          </div>
          <div>
            <h4>Info</h4>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy</Link>
            <a href="https://sumeetdk.me" target="_blank" rel="noopener noreferrer">Portfolio</a>
          </div>
        </nav>
      </div>
      <div className="footer__giant" aria-hidden="true">REFRACTAI.</div>
      <div className="footer__bottom">
        <span>© 2026 RefractAI</span>
        <span className="footer__made">Made with <span className="footer__heart" aria-label="love">♥</span> by <a href="https://sumeetdk.me" target="_blank" rel="noopener noreferrer">Sumeet Kobarne</a></span>
      </div>
    </footer>
  );
}
