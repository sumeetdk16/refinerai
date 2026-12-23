# RefractAI: future work

Things to do next, roughly in order of importance.

## 1. Real refinement limits (server-side)
Right now the free limit (5) is counted in the browser, so clearing browser data resets it and the server never refuses.
- Add a free Upstash Redis database through Vercel (Storage → Upstash).
- In `api/refine.js`, check and increment a counter before calling Groq: by Clerk user ID for signed-in users (5 a day), by IP for guests.
- Return 429 with a clear message once the limit is hit; keep the browser meter as a display only.

## 2. Saved prompts that follow the user
The Library is stored in `localStorage`, so saved prompts don't move between devices or browsers.
- Store saved prompts in a database (Upstash Redis or Supabase), keyed by Clerk user ID.
- Add `api/prompts.js` (list, save, delete) and verify the Clerk session token on the server.

## 3. Sign-in for production
Clerk runs in development mode (shows a "Development mode" tag, has usage limits).
- Get a custom domain (e.g. refractai.app), add it in Vercel.
- Switch the Clerk app to production with that domain and update `VITE_CLERK_PUBLISHABLE_KEY`.

## 4. Showcase with real outputs
The "Some outputs after refinement" images are from the original RefinerAI.
- Run 6 refined prompts through Gemini (Nano Banana) or Midjourney, save the images to `public/`, and label each with the engine used.
- Update the before/after example with a real refined prompt from RefractAI.

## 5. Abuse protection for the Groq key
- Basic rate limit per IP on `/api/refine` (part of item 1).
- Optional: Vercel Firewall rule or Cloudflare Turnstile on the refine button.

## 6. Feedback box
The footer feedback box was removed for now. The endpoint `api/feedback.js` still exists (it logs to Vercel's Logs tab, tagged `[feedback]`).
- Bring the box back and save feedback to the database, or forward it to email (Resend free tier) or a Discord/Slack webhook.

## 7. Polish and housekeeping
- Update `og.jpg` (link preview image) with the RefractAI name and the new hero.
- Add simple analytics (Vercel Web Analytics, free).
- Run the Playwright checks in GitHub Actions on every push.
- Rename the local folder from `refinerai` to `refractai`.
