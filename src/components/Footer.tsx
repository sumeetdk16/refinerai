import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useSession } from "../lib/auth";
import { SOCIALS } from "../lib/config";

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
      <div className="footer__top">
        <div className="footer__feedback">
          <h3>Tell us what to refine next.</h3>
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
        <ul className="footer__links">
          <li><a href={SOCIALS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href={SOCIALS.github} target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href={SOCIALS.x} target="_blank" rel="noreferrer">X</a></li>
          <li><a href={SOCIALS.peerlist} target="_blank" rel="noreferrer">Peerlist</a></li>
        </ul>
        <ul className="footer__links">
          <li><Link to="/about">About</Link></li>
          <li><Link to="/privacy">Privacy</Link></li>
          <li><Link to="/dashboard">Dashboard</Link></li>
        </ul>
      </div>
      <div className="footer__giant" aria-hidden="true">REFRACTAI.</div>
      <p className="footer__legal">© 2026 RefractAI. All rights reserved. Made by <a href="https://sumeetdk.me" target="_blank" rel="noopener noreferrer">Sumeet Kobarne</a></p>
    </footer>
  );
}
