import { API_URL } from "./config";

export type Usage = {
  isFreePlan?: boolean;
  dailyUsage?: { refinementsUsed?: number };
  monthlyUsage?: { savedPromptsUsed?: number };
  remaining?: { refinements?: number; savedPrompts?: number };
};
export type SavedPrompt = { _id: string; prompt: string; title?: string; createdAt?: string };

type Body = { output?: string; error?: string; usage?: Usage; prompt?: SavedPrompt } & Record<string, unknown>;

async function read(res: Response): Promise<Body> {
  if ((res.headers.get("content-type") || "").includes("application/json")) return res.json();
  const text = await res.text();
  return { output: text, error: text || "Unexpected response from the server." };
}

async function call(path: string, init: RequestInit = {}, token?: string | null) {
  const headers: Record<string, string> = { ...(init.body ? { "Content-Type": "application/json" } : {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw Object.assign(new Error("Can't reach the RefinerAI server. It may be waking up, so try again in a few seconds."), { usage: undefined });
  }
  const data = await read(res);
  if (!res.ok) throw Object.assign(new Error(data.error || data.output || "Something went wrong."), { usage: data.usage });
  return data;
}

export const api = {
  refine: (body: { input: string; systemPrompt: string; mode: string }, token?: string | null) =>
    call(token ? "/refine" : "/refine-guest", { method: "POST", body: JSON.stringify(body) }, token),
  prompts: async (token: string) => {
    const data = await call("/prompts", {}, token);
    return Array.isArray(data) ? (data as unknown as SavedPrompt[]) : [];
  },
  usage: (token: string) => call("/usage", {}, token) as Promise<Usage>,
  save: (prompt: string, token: string) =>
    call("/save-prompt", { method: "POST", body: JSON.stringify({ prompt, title: "My Prompt" }) }, token),
  remove: (id: string, token: string) => call(`/prompts/${id}`, { method: "DELETE" }, token),
  feedback: (feedback: string, userEmail = "", userName = "") =>
    call("/feedback", { method: "POST", body: JSON.stringify({ feedback, userEmail, userName }) }),
};
