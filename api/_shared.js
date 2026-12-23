// Shared helpers for RefractAI's serverless functions (files starting with _ are not routes).
const ALLOWED = [
  /^https:\/\/refractai-app\.vercel\.app$/,
  /^https:\/\/refinerai-sigma\.vercel\.app$/,
  /^https:\/\/refractai(-[a-z0-9-]+)?\.vercel\.app$/,
  /^https:\/\/refractai-[a-z0-9-]+-sumeetdk16s-projects\.vercel\.app$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
];

export function originAllowed(origin) {
  return !origin || ALLOWED.some((re) => re.test(origin));
}

/** Sets CORS headers. Returns false (and ends the response) when the request should stop here. */
export function cors(req, res) {
  const origin = req.headers.origin || "";
  if (origin && originAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") { res.status(204).end(); return false; }
  if (!originAllowed(origin)) { res.status(403).json({ error: "This site isn't allowed to use the RefractAI server." }); return false; }
  if (req.method !== "POST") { res.status(405).json({ error: "Use POST." }); return false; }
  return true;
}

export function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}
