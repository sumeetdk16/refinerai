# RefractAI

**The prompt refinery.** Paste a rough prompt, pick the AI it's for, and get back a production-ready prompt written in the structure that model reads best: XML for Claude, Markdown for ChatGPT, one flowing line for Midjourney.

**Live:** https://refractai-app.vercel.app

Built by [Sumeet Kobarne](https://sumeetdk.me). It has a "Deep Red" landing page, a step-by-step refine studio and its own serverless backend on Groq.

## Features

- **Landing page:** Superdesign "Deep Red" hero: red atmospheric backdrop, two floating hands reaching in from the corners, glowing serif headline, film grain and dot grid; scroll-driven word reveal; tilted "how it works" cards; parallax output gallery; before/after example.
- **Refine studio** (`/dashboard`):
  - Text, Image and Video modes, each with its own target engines (ChatGPT, Claude, Gemini, Perplexity, Midjourney, Nano Banana, DALL·E, Adobe Firefly, Sora, Veo 3, Pika, Kling)
  - 12 expert roles, plus your own custom roles (saved in the browser)
  - Token budget (Less / Balanced / More), creative liberty switch, aspect ratios for image and video
  - 5 free refinements for guests; signed-in users get 5 a day and a saved-prompt library (both kept in the browser)
  - Step-by-step layout: engine, rough prompt, fine-tune; result and library tabs side by side
  - ⌘/Ctrl + Enter to refine, one-click copy and save
- **Auth:** Clerk (modal sign-in). The app also runs without a Clerk key; everyone is then a guest.
- Responsive with a mobile menu, honours reduced-motion settings, all images in WebP (about 0.5 MB total).

## Tech

React 19 · Vite · TypeScript · React Router · Clerk · plain CSS (no UI framework) · Vercel serverless functions · Groq API.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run typecheck
```

### Configuration

Server settings go in **Vercel → Project → Settings → Environment Variables**:

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | **Required.** Free key from [console.groq.com/keys](https://console.groq.com/keys) |
| `GROQ_MODEL` | Optional. Groq model to try first (default `llama-3.3-70b-versatile`, falls back to others if it's retired) |

Front-end settings (optional) go in `.env.local` (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `VITE_API_URL` | Where the API lives. Empty in production (same site); in `npm run dev` it defaults to the live deployment |

### API (in `/api`)

| Method & path | Used for |
| --- | --- |
| `POST /api/refine` | Refines a prompt: `{ input, systemPrompt, mode }` → `{ output }` |
| `POST /api/feedback` | Feedback endpoint (form currently hidden); entries appear in the Vercel Logs tab tagged `[feedback]` |

## Project structure

```
src/
  pages/Landing.tsx      landing page sections
  pages/Dashboard.tsx    refine studio
  pages/About.tsx, Privacy.tsx
  components/Nav.tsx, Footer.tsx
  lib/prompt.ts          system-prompt builder
  lib/api.ts             API client
  lib/library.ts         saved prompts and daily usage (localStorage)
  lib/auth.tsx           Clerk wrapper with guest fallback
  lib/motion.ts          scroll reveal / parallax driver
  styles.css             design tokens and all styles
public/                  showcase images, video, hero/ images
api/                     serverless functions: refine (Groq), feedback
```

## Deploying

Any static host works. On Vercel: **Add New → Project → Import** this repo. The Vite preset is detected automatically (build `npm run build`, output `dist`), `vercel.json` rewrites every non-API route to `index.html` for client-side routing, and the files in `api/` deploy as serverless functions. Add `GROQ_API_KEY` under Environment Variables, then every push to `main` redeploys.

## Credits

- Landing page built on the "Deep Red Style" template from the Superdesign library.
- Hero hands and atmosphere image come from Superdesign's "Deep Red Style" template (saved in `public/hero`).
