import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { api, type SavedPrompt, type Usage } from "../lib/api";
import { Account, SignIn, useOpenSignIn, useSession } from "../lib/auth";
import { CLERK_KEY, GUEST_KEY, LIMITS, ROLES_KEY } from "../lib/config";
import { buildSystemPrompt, DEFAULT_SETTINGS, ENGINES, RATIOS, ROLES, TOKENS, type Mode, type Settings } from "../lib/prompt";

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "text", label: "Text", hint: "Enter your rough draft or logic here…" },
  { id: "image", label: "Image", hint: "Describe the image you want to create…" },
  { id: "video", label: "Video", hint: "Describe the scene you want to animate…" },
];

const readNumber = (key: string) => {
  try { const n = Number(localStorage.getItem(key) || "0"); return Number.isFinite(n) ? n : 0; } catch { return 0; }
};
const readRoles = (): string[] => {
  try { const r = JSON.parse(localStorage.getItem(ROLES_KEY) || "[]"); return Array.isArray(r) ? r.filter((x) => typeof x === "string") : []; } catch { return []; }
};

export default function Dashboard() {
  const session = useSession();
  const openSignIn = useOpenSignIn();
  const { isSignedIn, getToken, isLoaded } = session;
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
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [liberty, setLiberty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const [guestUsed, setGuestUsed] = useState(() => readNumber(GUEST_KEY));
  const [usage, setUsage] = useState<Usage | null>(null);
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [saving, setSaving] = useState(false);
  const [customRoles, setCustomRoles] = useState<string[]>(readRoles);
  const [addingRole, setAddingRole] = useState(false);
  const [newRole, setNewRole] = useState("");

  const engines = ENGINES[settings.mode];
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!engines.includes(settings.targetAI)) set("targetAI", engines[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.mode]);

  const loadAccount = useCallback(async () => {
    const token = await getToken();
    if (!token) { setUsage(null); setPrompts((p) => (p.length ? [] : p)); return; }
    try {
      const [list, u] = await Promise.all([api.prompts(token), api.usage(token)]);
      setPrompts(list.filter((p) => p && typeof p.prompt === "string" && p._id));
      setUsage(u);
    } catch (e) {
      console.error("Failed to load dashboard data", e);
    }
  }, [getToken]);

  useEffect(() => { loadAccount(); }, [isSignedIn, loadAccount]);

  const freePlan = usage?.isFreePlan ?? true;
  const refinesLeft = isSignedIn
    ? usage?.remaining?.refinements ?? Math.max(LIMITS.refinements - (usage?.dailyUsage?.refinementsUsed ?? 0), 0)
    : Math.max(LIMITS.refinements - guestUsed, 0);
  const savesLeft = usage?.remaining?.savedPrompts ?? Math.max(LIMITS.savedPrompts - (usage?.monthlyUsage?.savedPromptsUsed ?? 0), 0);
  const outOfRefines = freePlan && refinesLeft === 0;
  const alreadySaved = prompts.some((p) => p.prompt === output);
  const roles = useMemo(() => [...ROLES, ...customRoles.filter((r) => !ROLES.includes(r))], [customRoles]);

  async function refine() {
    if (!input.trim() || busy || !authReady) return;
    if (outOfRefines) {
      setError(isSignedIn ? "Daily free refinement limit reached. Please try again tomorrow." : "Your 3 free demo refinements are finished. Sign in to keep refining.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const token = await getToken();
      const data = await api.refine({ input, systemPrompt: buildSystemPrompt(settings, liberty), mode: settings.mode }, token);
      const text = typeof data.output === "string" ? data.output.trim() : "";
      if (!text) throw new Error("The server returned an empty prompt. Try again.");
      setOutput(text);
      if (token) { if (data.usage) setUsage(data.usage); }
      else {
        const used = guestUsed + 1;
        setGuestUsed(used);
        try { localStorage.setItem(GUEST_KEY, String(used)); } catch { /* storage unavailable */ }
      }
    } catch (e) {
      const err = e as Error & { usage?: Usage };
      if (err.usage) setUsage(err.usage);
      setError(err.message || "Error refining prompt.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!output || alreadySaved || saving) return;
    const token = await getToken();
    if (!token) return openSignIn();
    setSaving(true);
    setError("");
    try {
      const data = await api.save(output, token);
      if (data.prompt) setPrompts((p) => [data.prompt!, ...p]);
      if (data.usage) setUsage(data.usage);
    } catch (e) {
      const err = e as Error & { usage?: Usage };
      if (err.usage) setUsage(err.usage);
      setError(err.message || "Failed to save prompt.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: SavedPrompt) {
    if (!window.confirm("Delete this saved prompt? This can't be undone.")) return;
    const token = await getToken();
    if (!token) return;
    const before = prompts;
    setPrompts((list) => list.filter((x) => x._id !== p._id));
    try { await api.remove(p._id, token); loadAccount(); }
    catch (e) { setPrompts(before); setError((e as Error).message || "Couldn't delete that prompt."); }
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
        <Link to="/" className="wordmark">RefinerAI.</Link>
        <div className="studio__bar-end">
          <span className="meter" title={isSignedIn ? "Refinements left today" : "Free demo refinements left"}>
            <b>{freePlan ? refinesLeft : "∞"}</b> {freePlan ? `of ${LIMITS.refinements} ${isSignedIn ? "left today" : "free refinements left"}` : "refinements"}
          </span>
          {isSignedIn ? <Account /> : CLERK_KEY && <SignIn><button className="pill">Sign in</button></SignIn>}
        </div>
      </header>

      <div className="studio__grid">
        <aside className="library">
          <h2>Library</h2>
          {isSignedIn ? (
            <>
              <p className="muted small">{freePlan ? `${savesLeft} of ${LIMITS.savedPrompts} saves left this month` : "Unlimited saves"}</p>
              {prompts.length === 0 ? (
                <p className="muted">Saved prompts show up here.</p>
              ) : (
                <ul>
                  {prompts.map((p) => (
                    <li key={p._id}>
                      <button className="library__item" onClick={() => copy(p.prompt, p._id)} title="Copy prompt">
                        <span>{p.prompt}</span>
                        <small>{copied === p._id ? "Copied" : "Copy"}</small>
                      </button>
                      <button className="library__del" onClick={() => remove(p)} aria-label="Delete saved prompt">×</button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="library__guest">
              <p>Sign in to save prompts and get {LIMITS.refinements} refinements every day.</p>
              {CLERK_KEY && <SignIn><button className="ghost ghost--sm">Sign in</button></SignIn>}
            </div>
          )}
        </aside>

        <section className="compose">
          <div className="segmented" role="group" aria-label="Mode">
            {MODES.map((m) => (
              <button key={m.id} aria-pressed={settings.mode === m.id} className={settings.mode === m.id ? "on" : ""} onClick={() => set("mode", m.id)}>
                {m.label}
              </button>
            ))}
          </div>

          <fieldset className="group">
            <legend>Target engine</legend>
            <div className="chips">
              {engines.map((e) => (
                <button key={e} aria-pressed={settings.targetAI === e} className={`chip-btn${settings.targetAI === e ? " on" : ""}`} onClick={() => set("targetAI", e)}>{e}</button>
              ))}
            </div>
          </fieldset>

          <div className="row">
            <label className="group group--grow">
              <span className="legend">Expert role</span>
              {addingRole ? (
                <span className="inline-add">
                  <input autoFocus value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="e.g. Pitch Deck Coach"
                    onKeyDown={(e) => { if (e.key === "Enter") addRole(); if (e.key === "Escape") setAddingRole(false); }} />
                  <button className="pill" onClick={addRole}>Add</button>
                </span>
              ) : (
                <span className="inline-add">
                  <select value={settings.role} onChange={(e) => set("role", e.target.value)}>
                    {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button className="ghost ghost--sm" onClick={() => setAddingRole(true)}>+ Role</button>
                </span>
              )}
            </label>
            <div className="group">
              <span className="legend">Creative liberty</span>
              <button className={`switch${liberty ? " on" : ""}`} role="switch" aria-checked={liberty} onClick={() => setLiberty((v) => !v)}>
                <span /> {liberty ? "On" : "Off"}
              </button>
            </div>
          </div>

          <fieldset className="group">
            <legend>Token utilization</legend>
            <div className="tiles">
              {TOKENS.map((t) => (
                <button key={t.value} aria-pressed={settings.tokenUtilization === t.value} className={`tile${settings.tokenUtilization === t.value ? " on" : ""}`} onClick={() => set("tokenUtilization", t.value)}>
                  <b>{t.label}</b><small>{t.desc}</small>
                </button>
              ))}
            </div>
          </fieldset>

          {settings.mode !== "text" && (
            <fieldset className="group">
              <legend>Aspect ratio</legend>
              <div className="tiles tiles--4">
                {RATIOS.map((r) => (
                  <button key={r.label} aria-pressed={settings.aspectRatio === r.label} className={`tile${settings.aspectRatio === r.label ? " on" : ""}`} onClick={() => set("aspectRatio", r.label)}>
                    <b>{r.label}</b><small>{r.desc}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="editor">
            <div className="editor__head">
              <label htmlFor="rough">Rough prompt</label>
              <span className="muted small">{input.length} chr</span>
            </div>
            <textarea id="rough" maxLength={8000} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
              placeholder={MODES.find((m) => m.id === settings.mode)!.hint} />
            <div className="editor__foot">
              <button className="ghost ghost--sm" onClick={() => { setInput(""); setError(""); }} disabled={!input}>Clear</button>
              <button className="ember" onClick={refine} disabled={busy || !input.trim() || !authReady}>{busy ? "Refining…" : !authReady ? "Loading…" : "Refine prompt"}</button>
            </div>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}{" "}
              {!isSignedIn && outOfRefines && CLERK_KEY && <button className="link" onClick={openSignIn}>Sign in</button>}
            </p>
          )}
        </section>

        <section className={`result${busy ? " result--busy" : ""}`} aria-live="polite" aria-busy={busy}>
          <div className="result__head">
            <h2>Refined <em>prompt</em></h2>
            {output && (
              <div className="result__actions">
                <button className="ghost ghost--sm" onClick={save} disabled={alreadySaved || saving}>
                  {alreadySaved ? "Saved" : saving ? "Saving…" : "Save"}
                </button>
                <button className="ghost ghost--sm" onClick={() => copy(output, "out")}>{copied === "out" ? "Copied" : "Copy"}</button>
              </div>
            )}
          </div>
          {busy ? (
            <div className="shimmer" aria-label="Refining"><span /><span /><span /><span /></div>
          ) : output ? (
            <pre className="result__text">{output}</pre>
          ) : (
            <div className="result__empty">
              <p>Your refined prompt appears here, in the syntax {settings.targetAI} reads best.</p>
              <p className="muted small">Tip: press ⌘/Ctrl + Enter to refine.</p>
            </div>
          )}
          <p className="muted small result__meta">{settings.targetAI} · {settings.role} · {settings.tokenUtilization}{settings.mode !== "text" ? ` · ${settings.aspectRatio}` : ""}</p>
        </section>
      </div>
    </div>
  );
}
