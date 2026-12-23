import { API_URL } from "./config";

type Body = { output?: string; error?: string } & Record<string, unknown>;

async function read(res: Response): Promise<Body> {
  if ((res.headers.get("content-type") || "").includes("application/json")) return res.json();
  const text = await res.text();
  return { error: text.slice(0, 200) || "Unexpected response from the server." };
}

async function call(path: string, body: unknown) {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Can't reach the RefractAI server. Check your connection and try again.");
  }
  const data = await read(res);
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

export const api = {
  refine: (body: { input: string; systemPrompt: string; mode: string }) => call("/api/refine", body),
  feedback: (feedback: string, userEmail = "", userName = "") => call("/api/feedback", { feedback, userEmail, userName }),
};
