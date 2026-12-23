# RefinerAI 2.0

**The prompt refinery.** Paste a rough prompt, pick the AI it's for, and get back a production-ready prompt written in the structure that model reads best: XML for Claude, Markdown for ChatGPT, one flowing line for Midjourney.

**Live:** https://refinerai-sigma.vercel.app

Built by [Sumeet Kobarne](https://sumeetdk.me). It has a "Deep Red" landing page and a step-by-step refine studio.

## Features

- **Landing page:** deep red atmospheric hero with two 3D hands reaching for each other, fingertips almost touching (a nod to Michelangelo's *Creation of Adam*), a soft glow in the gap, film grain and dot grid; scroll-driven word reveal; tilted "how it works" cards; parallax output gallery; before/after example; pricing; feedback form.
- **Refine studio** (`/dashboard`):
  - Text, Image and Video modes, each with its own target engines (ChatGPT, Claude, Gemini, Perplexity, Midjourney, Nano Banana, DALL·E, Adobe Firefly, Sora, Veo 3, Pika, Kling)
  - 12 expert roles, plus your own custom roles (saved in the browser)
  - Token budget (Less / Balanced / More), creative liberty switch, aspect ratios for image and video
  - 3 free refinements for guests; signed-in users get server-side daily limits and a saved-prompt library
  - ⌘/Ctrl + Enter to refine, one-click copy and save
- **Auth:** Clerk (modal sign-in). The app also runs without a Clerk key; everyone is then a guest.
- Responsive with a mobile menu, honours reduced-motion settings, all images in WebP (about 0.5 MB total).

## Tech

React 19 · Vite · TypeScript · React Router · Clerk · plain CSS (no UI framework).

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run typecheck
```

### Configuration

Defaults live in `src/lib/config.ts`. Override them with a `.env.local` file (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `VITE_API_URL` | RefinerAI backend (default `https://refinerai-backend.onrender.com`) |

### Backend endpoints used

| Method & path | Used for |
| --- | --- |
| `POST /refine-guest` | Guest refinement |
| `POST /refine` | Signed-in refinement (Bearer token) |
| `GET /usage` | Plan and remaining limits |
| `GET /prompts` · `POST /save-prompt` · `DELETE /prompts/:id` | Saved-prompt library |
| `POST /feedback` | Footer feedback form |

## Project structure

```
src/
  pages/Landing.tsx      landing page sections
  pages/Dashboard.tsx    refine studio
  pages/About.tsx, Privacy.tsx
  components/Nav.tsx, Footer.tsx
  lib/prompt.ts          system-prompt builder
  lib/api.ts             backend client
  lib/auth.tsx           Clerk wrapper with guest fallback
  lib/motion.ts          scroll reveal / parallax driver
  styles.css             design tokens and all styles
public/                  images, hand renders (touch_left/right.webp), video
```

## Deploying

Any static host works. On Vercel: **Add New → Project → Import** this repo. The Vite preset is detected automatically (build `npm run build`, output `dist`), and `vercel.json` rewrites every route to `index.html` for client-side routing. Every push to `main` then redeploys.

## Credits

- Landing page style inspired by the "Deep Red" style in the Superdesign library.
- Hero composition inspired by Michelangelo's *The Creation of Adam* (public domain). Hands rendered from the [WebXR generic hand model](https://github.com/immersive-web/webxr-input-profiles) (MIT License, © 2019 Amazon).
