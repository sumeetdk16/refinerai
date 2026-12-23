import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useSession } from "../lib/auth";

export default function Footer() {
  const { email, name } = useSession();
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || state === "sending") return;
    setState("sending");
    setError("");
    try {
      await api.feedback(text.trim(), email, name);
      setText("");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send that.");
      setState("idle");
    }
  }

  return (
    <footer className="footer" id="feedback">
      <div className="footer__glow" aria-hidden="true" />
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
        <div className="footer__feedback">
          <h3>Tell us what to <em>refine</em> next.</h3>
          {state === "sent" ? (
            <p className="footer__thanks">Thank you. We read every note.</p>
          ) : (
            <form onSubmit={send}>
              <label htmlFor="fb" className="sr-only">Your feedback</label>
              <input id="fb" value={text} onChange={(e) => setText(e.target.value)} placeholder="Your feedback…" maxLength={1000} />
              <button className="pill" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
            </form>
          )}
          {error && <p className="error">{error}</p>}
        </div>
      </div>
      <div className="footer__giant" aria-hidden="true">REFRACTAI.</div>
      <div className="footer__bottom">
        <span>© 2026 RefractAI</span>
        <span className="footer__made">Made with <span className="footer__heart" aria-label="love">♥</span> by <a href="https://sumeetdk.me" target="_blank" rel="noopener noreferrer">Sumeet Kobarne</a></span>
      </div>
    </footer>
  );
}
