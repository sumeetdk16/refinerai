import { cors, readBody } from "./_shared.js";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// Tried in order; a model Groq has retired is skipped. Set GROQ_MODEL in Vercel to put your own first.
const MODELS = [...new Set([process.env.GROQ_MODEL, "llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"].filter(Boolean))];

const clean = (text) => String(text || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

export default async function handler(req, res) {
  if (!cors(req, res)) return;
  const { input, systemPrompt, mode } = readBody(req);

  if (typeof input !== "string" || !input.trim()) return res.status(400).json({ error: "Write a prompt to refine first." });
  if (input.length > 8000) return res.status(400).json({ error: "That prompt is too long. Keep it under 8,000 characters." });
  if (typeof systemPrompt !== "string" || !systemPrompt.trim() || systemPrompt.length > 20000) return res.status(400).json({ error: "Missing refine settings. Reload the page and try again." });
  if (mode && !["text", "image", "video"].includes(mode)) return res.status(400).json({ error: "Unknown mode." });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: "The refine server isn't set up yet: add GROQ_API_KEY in the Vercel project settings." });

  let lastError = "The AI service didn't respond. Try again.";
  for (const model of MODELS) {
    let r;
    try {
      r = await fetch(GROQ_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.6,
          max_tokens: 2048,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: input },
          ],
        }),
      });
    } catch {
      lastError = "Couldn't reach the AI service. Try again in a moment.";
      continue;
    }
    const data = await r.json().catch(() => ({}));
    if (r.ok) {
      const output = clean(data?.choices?.[0]?.message?.content);
      if (output) return res.status(200).json({ output, model });
      lastError = "The AI returned an empty prompt. Try again.";
      continue;
    }
    const code = data?.error?.code || "";
    const msg = data?.error?.message || "";
    if (r.status === 401) return res.status(500).json({ error: "The server's Groq API key is invalid. Update GROQ_API_KEY in Vercel." });
    if (r.status === 429) return res.status(429).json({ error: "Too many refinements right now. Wait a few seconds and try again." });
    if (r.status === 404 || /model/i.test(code) || /model/i.test(msg)) { lastError = "None of the AI models are available right now. Try again in a little while."; continue; }
    lastError = msg || `AI service error (${r.status}).`;
    if (r.status >= 500) continue;
    break;
  }
  return res.status(502).json({ error: lastError });
}
