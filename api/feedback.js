import { cors, readBody } from "./_shared.js";

// Feedback shows up in the Vercel project's runtime logs (Logs tab), tagged [feedback].
export default async function handler(req, res) {
  if (!cors(req, res)) return;
  const { feedback, userEmail, userName } = readBody(req);
  if (typeof feedback !== "string" || !feedback.trim()) return res.status(400).json({ error: "Write something first." });
  console.log("[feedback]", JSON.stringify({
    feedback: feedback.trim().slice(0, 1000),
    userEmail: typeof userEmail === "string" ? userEmail.slice(0, 200) : "",
    userName: typeof userName === "string" ? userName.slice(0, 200) : "",
    at: new Date().toISOString(),
  }));
  return res.status(200).json({ ok: true });
}
