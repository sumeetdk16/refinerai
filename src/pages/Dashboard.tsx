import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Account, SignIn, useOpenSignIn, useSession } from "../lib/auth";
import { CLERK_KEY, GUEST_KEY, LIMITS, ROLES_KEY } from "../lib/config";
import { bumpDaily, dailyUsed, loadLibrary, storeLibrary, type SavedPrompt } from "../lib/library";
import { buildSystemPrompt, DEFAULT_SETTINGS, ENGINES, RATIOS, ROLES, TOKENS, type Mode, type Settings } from "../lib/prompt";

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "text", label: "Text", hint: "Paste your rough draft, question or idea. Typos and half-sentences are fine…" },
  { id: "image", label: "Image", hint: "Describe the image you want: subject, mood, setting…" },
  { id: "video", label: "Video", hint: "Describe the scene you want to animate: what happens, camera, mood…" },
];

const readNumber = (key: string) => {
  try { const n = Number(localStorage.getItem(key) || "0"); return Number.isFinite(n) ? n : 0; } catch { return 0; }
};
const readRoles = (): string[] => {
  try { const r = JSON.parse(localStorage.getItem(ROLES_KEY) || "[]"); return Array.isArray(r) ? r.filter((x) => typeof x === "string") : []; } catch { return []; }
};
const ratioBox = (label: string): CSSProperties => {
  const [w, h] = label.split(":").map(Number);
  const s = 18 / Math.max(w, h);
  return { width: `${Math.round(w * s)}px`, height: `${Math.round(h * s)}px` };
};
const timeAgo = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export default function Dashboard() {
  const session = useSession();
  const openSignIn = useOpenSignIn();
  const { isSignedIn, isLoaded, id: uid } = session;
  // Give Clerk a moment to restore a session before treating the visitor as a guest,
  // so signed-in users don't spend guest refinements. If Clerk never loads (blocked), fall back to guest.
  const [authTimedOut, setAuthTimedOut] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const t = setTimeout(() => setAuthTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, [isLoaded]);
  const authReady = isLoaded || authTimedOut;

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [outputFor, setOutputFor] = useState("");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [liberty, setLiberty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [tab, setTab] = useState<"result" | "library">("result");

  const [guestUsed, setGuestUsed] = useState(() => readNumber(GUEST_KEY));
  const [dayUsed, setDayUsed] = useState(0);
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [customRoles, setCustomRoles] = useState<string[]>(readRoles);
  const [addingRole, setAddingRole] = useState(false);
  const [newRole, setNewRole] = useState("");
  const resultRef = useRef<HTMLElement>(null);

  const engines = ENGINES[settings.mode];
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!engines.includes(settings.targetAI)) set("targetAI", engines[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.mode]);

  useEffect(() => {
    if (isSignedIn && uid) { setPrompts(loadLibrary(uid)); setDayUsed(dailyUsed(uid)); }
    else { setPrompts((p) => (p.length ? [] : p)); }
  }, [isSignedIn, uid]);

  const refinesLeft = Math.max(LIMITS.refinements - (isSignedIn ? dayUsed : guestUsed), 0);
  const outOfRefines = refinesLeft === 0;
  const alreadySaved = prompts.some((p) => p.prompt === output);
  const roles = useMemo(() => [...ROLES, ...customRoles.filter((r) => !ROLES.includes(r))], [customRoles]);
  const mode = MODES.find((m) => m.id === settings.mode)!;

  async function refine() {
    if (!input.trim() || busy || !authReady) return;
    if (outOfRefines) {
      setError(isSignedIn ? `You've used today's ${LIMITS.refinements} refinements. Come back tomorrow.` : `You've used your ${LIMITS.refinements} guest refinements. Sign in to keep refining.`);
      return;
    }
    setBusy(true);
    setError("");
    setTab("result");
    if (window.matchMedia("(max-width: 1024px)").matches) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      const data = await api.refine({ input, systemPrompt: buildSystemPrompt(settings, liberty), mode: settings.mode });
      const text = typeof data.output === "string" ? data.output.trim() : "";
      if (!text) throw new Error("The server returned an empty prompt. Try again.");
      setOutput(text);
      setOutputFor(`${settings.targetAI} · ${settings.role}`);
      if (isSignedIn && uid) setDayUsed(bumpDaily(uid));
      else {
        const used = guestUsed + 1;
        setGuestUsed(used);
        try { localStorage.setItem(GUEST_KEY, String(used)); } catch { /* storage unavailable */ }
      }
    } catch (e) {
      setError((e as Error).message || "Error refining prompt.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    if (!output || alreadySaved) return;
    if (!isSignedIn || !uid) return openSignIn();
    const next = [{ id: crypto.randomUUID(), prompt: output, engine: settings.targetAI, mode: settings.mode, createdAt: Date.now() }, ...prompts];
    setPrompts(next);
    storeLibrary(uid, next);
  }

  function remove(p: SavedPrompt) {
    if (!uid || !window.confirm("Delete this saved prompt? This can't be undone.")) return;
    const next = prompts.filter((x) => x.id !== p.id);
    setPrompts(next);
    storeLibrary(uid, next);
  }

  async function copy(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1600);
    } catch {
      setError("Your browser blocked copying. Select the text and copy it manually.");
    }
  }

  function addRole() {
    const r = newRole.trim().slice(0, 40);
    if (!r) return setAddingRole(false);
    const next = roles.includes(r) ? customRoles : [...customRoles, r];
    setCustomRoles(next);
    try { localStorage.setItem(ROLES_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    set("role", r);
    setNewRole("");
    setAddingRole(false);
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) refine();
  };

  return (
    <div className="studio">
      <header className="studio__bar">
        <Link to="/" className="wordmark">RefractAI.</Link>
        <div className="segmented segmented--bar" role="group" aria-label="Mode">
          {MODES.map((m) => (
            <button key={m.id} aria-pressed={settings.mode === m.id} className={settings.mode === m.id ? "on" : ""} onClick={() => set("mode", m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <div className="studio__bar-end">
          <span className="meter" title={isSignedIn ? "Refinements left today" : "Guest refinements left"}>
            <span className="meter__dots" aria-hidden="true">
              {Array.from({ length: LIMITS.refinements }, (_, i) => <i key={i} className={i < refinesLeft ? "on" : ""} />)}
            </span>
            <b>{refinesLeft}</b> left{isSignedIn ? " today" : ""}
          </span>
          {isSignedIn ? <Account /> : CLERK_KEY && <SignIn><button className="pill">Sign in</button></SignIn>}
        </div>
      </header>

      <div className="studio__grid">
        <section className="compose" aria-label="Compose">
          <div className="compose__head">
            <p className="label">Step 1 · {mode.label} prompt for</p>
            <div className="chips" role="group" aria-label="Target engine">
              {engines.map((e) => (
                <button key={e} aria-pressed={settings.targetAI === e} className={`chip-btn${settings.targetAI === e ? " on" : ""}`} onClick={() => set("targetAI", e)}>{e}</button>
              ))}
            </div>
          </div>

          <div className="editor">
            <div className="editor__head">
              <label htmlFor="rough">Step 2 · Rough prompt</label>
              <span className="muted small">{input.length.toLocaleString("en-US")} / 8,000</span>
            </div>
            <textarea id="rough" maxLength={8000} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} placeholder={mode.hint} />
          </div>

          <div className="tune">
            <p className="label">Step 3 · Fine-tune</p>
            <div className="tune__grid">
              <div className="field field--wide">
                <span className="legend">Expert role</span>
                {addingRole ? (
                  <span className="inline-add">
                    <input autoFocus value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="e.g. Pitch Deck Coach" aria-label="New role"
                      onKeyDown={(e) => { if (e.key === "Enter") addRole(); if (e.key === "Escape") setAddingRole(false); }} />
                    <button className="pill" onClick={addRole}>Add</button>
                    <button className="ghost ghost--sm" onClick={() => setAddingRole(false)}>Cancel</button>
                  </span>
                ) : (
                  <span className="inline-add">
                    <select value={settings.role} onChange={(e) => set("role", e.target.value)} aria-label="Expert role">
                      {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button className="ghost ghost--sm" onClick={() => setAddingRole(true)}>+ Role</button>
                  </span>
                )}
              </div>

              <div className="field">
                <span className="legend">Length</span>
                <div className="seg" role="group" aria-label="Length">
                  {TOKENS.map((t) => (
                    <button key={t.value} aria-pressed={settings.tokenUtilization === t.value} className={settings.tokenUtilization === t.value ? "on" : ""} onClick={() => set("tokenUtilization", t.value)} title={`${t.label} tokens`}>
                      {t.value === "balanced" ? "Balanced" : t.desc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="legend">Creative liberty</span>
                <button className={`switch${liberty ? " on" : ""}`} role="switch" aria-checked={liberty} onClick={() => setLiberty((v) => !v)}>
                  <span /> {liberty ? "On: adds ideas" : "Off: stays literal"}
                </button>
              </div>

              {settings.mode !== "text" && (
                <div className="field field--wide">
                  <span className="legend">Aspect ratio</span>
                  <div className="seg seg--4" role="group" aria-label="Aspect ratio">
                    {RATIOS.map((r) => (
                      <button key={r.label} aria-pressed={settings.aspectRatio === r.label} className={settings.aspectRatio === r.label ? "on" : ""} onClick={() => set("aspectRatio", r.label)} title={r.desc}>
                        <i className="ratio" style={ratioBox(r.label)} aria-hidden="true" /> {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="compose__go">
            <button className="ghost ghost--sm" onClick={() => { setInput(""); setError(""); }} disabled={!input}>Clear</button>
            <span className="muted small compose__kbd">⌘/Ctrl + Enter</span>
            <button className="ember" onClick={refine} disabled={busy || !input.trim() || !authReady}>
              {busy ? "Refining…" : !authReady ? "Loading…" : "Refine prompt →"}
            </button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}{" "}
              {!isSignedIn && outOfRefines && CLERK_KEY && <button className="link" onClick={openSignIn}>Sign in</button>}
            </p>
          )}
        </section>

        <section ref={resultRef} className={`result${busy ? " result--busy" : ""}`} aria-live="polite" aria-busy={busy}>
          <div className="result__head">
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={tab === "result"} className={tab === "result" ? "on" : ""} onClick={() => setTab("result")}>Refined <em>prompt</em></button>
              <button role="tab" aria-selected={tab === "library"} className={tab === "library" ? "on" : ""} onClick={() => setTab("library")}>
                Library{prompts.length ? <span className="count">{prompts.length}</span> : null}
              </button>
            </div>
            {tab === "result" && output && !busy && (
              <div className="result__actions">
                <button className="ghost ghost--sm" onClick={save} disabled={alreadySaved}>{alreadySaved ? "Saved" : "Save"}</button>
                <button className="pill" onClick={() => copy(output, "out")}>{copied === "out" ? "Copied" : "Copy"}</button>
              </div>
            )}
          </div>

          {tab === "result" ? (
            <>
              {busy ? (
                <div className="shimmer" aria-label="Refining"><span /><span /><span /><span /><span /></div>
              ) : output ? (
                <pre className="result__text">{output}</pre>
              ) : (
                <div className="result__empty">
                  <p>Your refined prompt appears here, written the way {settings.targetAI} reads best.</p>
                  <p className="muted small">Pick an engine, paste a rough prompt and hit Refine.</p>
                </div>
              )}
              <p className="muted small result__meta">
                {output && !busy ? `${outputFor} · ${output.length.toLocaleString("en-US")} characters` : `${settings.targetAI} · ${settings.role} · ${settings.tokenUtilization}${settings.mode !== "text" ? ` · ${settings.aspectRatio}` : ""}`}
              </p>
            </>
          ) : isSignedIn ? (
            prompts.length === 0 ? (
              <div className="result__empty"><p>Nothing saved yet.</p><p className="muted small">Refine a prompt and hit Save to keep it here.</p></div>
            ) : (
              <ul className="library">
                {prompts.map((p) => (
                  <li key={p.id}>
                    <button className="library__item" onClick={() => copy(p.prompt, p.id)} title="Copy prompt">
                      <small className="library__meta">{p.engine} · {timeAgo(p.createdAt)} · {copied === p.id ? "Copied" : "Click to copy"}</small>
                      <span>{p.prompt}</span>
                    </button>
                    <button className="library__del" onClick={() => remove(p)} aria-label="Delete saved prompt">×</button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="result__empty">
              <p>Sign in to save prompts and get {LIMITS.refinements} refinements every day.</p>
              {CLERK_KEY && <SignIn><button className="ghost ghost--sm">Sign in</button></SignIn>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
