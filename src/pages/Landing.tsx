import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Nav from "../components/Nav";
import { useScrollMotion } from "../lib/motion";

// Hero imagery from Superdesign's "Deep Red Style" template, loaded from its own image host as the template does.
const ATMOSPHERE = "https://framerusercontent.com/images/9zvwRJAavKKacVyhFCwHyXW1U.png?width=1536&height=1024";
const HAND_REACHING = "https://framerusercontent.com/images/KNhiA5A2ykNYqNkj04Hk6BVg5A.png?width=1540&height=1320";
const HAND_RECEIVING = "https://framerusercontent.com/images/X89VFCABCEjjZ4oLGa3PjbOmsA.png?width=1542&height=1002";

const STATEMENT = "We refine the space between what you meant and what you typed.";
const ENGINES = ["ChatGPT", "Claude", "Gemini", "Perplexity", "Midjourney", "Nano Banana", "Sora", "Veo 3"];

const STEPS = [
  { n: "01", title: ["Paste your", "rough prompt"], text: "Half-sentences, typos and vague ideas welcome. Drop it in the input box as it is.", img: "/step1.webp", icon: "✦" },
  { n: "02", title: ["Tune it for", "the engine"], text: "Pick the target AI, an expert role, a token budget and how much creative liberty to take.", img: "/step2.webp", icon: "↗" },
  { n: "03", title: ["Hit refine.", "Copy, save, ship."], text: "Get a production-ready prompt in the syntax that model reads best, then keep it in your library.", img: "/step3.webp", icon: "✓" },
];

const SHOWCASE = [
  { src: "/boy.webp", label: "Storybook portrait", engine: "Midjourney", speed: 0.06 },
  { src: "/armor.webp", label: "Armor concept", engine: "Nano Banana", speed: -0.05 },
  { src: "/best.webp", label: "Editorial light study", engine: "Midjourney", speed: 0.1 },
  { src: "/figma.webp", label: "UI poster", engine: "ChatGPT", speed: -0.08 },
  { src: "/product.webp", label: "Product render", engine: "Adobe Firefly", speed: 0.04 },
];

const AUDIENCE = [
  { who: "Content creators & students", tags: ["Blogs", "Threads", "Scripts", "Brand tone", "Notes", "Research"] },
  { who: "Developers", tags: ["Better code", "Fewer bugs", "Cleaner prompts"] },
  { who: "Designers", tags: ["UI prompts", "Midjourney", "Style control", "Image & video generation"] },
];

const PLANS = [
  { name: "Starter", price: "Free", blurb: "Perfect for trying the prompt refiner.", features: ["3 refinements a day", "Basic prompt optimization", "1 saved prompt", "Copy optimized prompt"], cta: "Start free", live: true },
  { name: "Pro", price: "$8", per: "/ month", blurb: "Best for creators and developers.", features: ["Unlimited prompt refinements", "Advanced prompt optimization", "Multi-model support", "Role + instruction tuning", "Prompt history", "Export prompts"], cta: "Coming soon", featured: true },
  { name: "Team", price: "$12", per: "/ month", blurb: "For teams building with AI.", features: ["Everything in Pro", "Shared prompt workspace", "Team prompt library", "Prompt version control", "Team usage analytics", "Priority support"], cta: "Coming soon" },
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return <>{now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</>;
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--mx", ((e.clientX / window.innerWidth) - 0.5).toFixed(3));
        el.style.setProperty("--my", ((e.clientY / window.innerHeight) - 0.5).toFixed(3));
      });
    };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, []);

  return (
    <header className="hero" ref={ref} data-scroll="top">
      <div className="hero__sky" aria-hidden="true">
        <svg className="hero__ridges" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="soft"><feGaussianBlur stdDeviation="18" /></filter>
          </defs>
          <path className="ridge r1" d="M0 260 C 180 200 300 300 470 250 S 760 140 930 210 S 1240 300 1440 200 V0 H0Z" />
          <path className="ridge r2" d="M0 420 C 220 340 380 470 600 400 S 900 300 1100 380 S 1320 440 1440 360 V0 H0Z" />
          <path className="ridge r3" d="M0 600 C 260 520 420 640 680 560 S 1000 480 1220 560 S 1380 600 1440 560 V900 H0Z" />
        </svg>
        <div className="hero__dots" />
        <div className="hero__grain" />
      </div>

      <div className="hero__atmo" aria-hidden="true">
        <img src={ATMOSPHERE} alt="" />
      </div>
      <div className="hero__hand hero__hand--l" aria-hidden="true">
        <img src={HAND_REACHING} alt="" width="1540" height="1320" fetchPriority="high" />
      </div>
      <div className="hero__hand hero__hand--r" aria-hidden="true">
        <img src={HAND_RECEIVING} alt="" width="1542" height="1002" fetchPriority="high" />
      </div>

      <div className="hero__content">
        <h1 className="hero__title">
          <span className="rise" style={{ "--i": 0 } as CSSProperties}>RefinerAI.</span>
          <em className="rise" style={{ "--i": 1 } as CSSProperties}>The prompt refinery.</em>
        </h1>
        <p className="hero__lede rise" style={{ "--i": 2 } as CSSProperties}>
          Paste your rough prompt. We refine it for clarity, structure and results, tuned for the model you&apos;re using.
        </p>
        <Link to="/dashboard" className="ghost rise" style={{ "--i": 3 } as CSSProperties}>Refine a prompt</Link>
        <p className="hero__meta rise" style={{ "--i": 4 } as CSSProperties}>
          <Clock /> <span>|</span> 3 free refinements · no sign-up
        </p>
      </div>
    </header>
  );
}

function Statement() {
  const words = STATEMENT.split(" ");
  return (
    <section className="statement" data-scroll>
      <h2 className="statement__text" aria-label={STATEMENT}>
        {words.map((w, i) => (
          <span key={i} aria-hidden="true" style={{ "--i": i, "--n": words.length } as CSSProperties}>{w} </span>
        ))}
      </h2>
      <p className="statement__sub" data-reveal>
        Vague in, precise out. RefinerAI rewrites your draft in the structure each model reads best: XML for Claude,
        Markdown for ChatGPT, one flowing line for Midjourney.
      </p>
      <ul className="engines">
        {ENGINES.map((e, i) => (
          <li key={e} data-reveal style={{ "--i": i } as CSSProperties}>{e}</li>
        ))}
      </ul>
    </section>
  );
}

function How() {
  return (
    <section className="how" id="how" data-scroll>
      <h2 className="section-title" data-reveal>
        Refine
        <em>every prompt</em>
      </h2>
      <div className="cards">
        {STEPS.map((s, i) => (
          <article key={s.n} className={`card${i === 0 ? " card--ember" : ""}`} style={{ "--k": i } as CSSProperties}>
            <div className="card__head">
              <span className="card__icon" aria-hidden="true">{s.icon}</span>
              <span className="card__num">{s.n}</span>
            </div>
            <img src={s.img} alt="" loading="lazy" className="card__shot" />
            <h3>{s.title[0]}<br />{s.title[1]}</h3>
            <p>{s.text}</p>
            <span className="card__rule" />
          </article>
        ))}
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section className="showcase" id="showcase">
      <h2 className="section-title" data-reveal>
        Some outputs
        <em>after refinement</em>
      </h2>
      <div className="gallery">
        {SHOWCASE.map((s) => (
          <figure key={s.src} className="shot" data-speed={s.speed}>
            <img src={s.src} alt={s.label} loading="lazy" />
            <figcaption><span>{s.label}</span><span>{s.engine}</span></figcaption>
          </figure>
        ))}
        <figure className="shot shot--video" data-speed={-0.03}>
          <video src="/flower.mp4" autoPlay muted loop playsInline preload="metadata" aria-label="Lotus flower video generated from a refined prompt" />
          <figcaption><span>Lotus in motion</span><span>Veo 3</span></figcaption>
        </figure>
      </div>

      <div className="compare" data-reveal>
        <div className="compare__col">
          <span className="label">Rough</span>
          <p className="compare__rough">a cat doing sigma expression, front facing shot. cat having jawline, realism style take reference from the rock eyebrow raising meme</p>
        </div>
        <img src="/cat.webp" alt="Photorealistic cat with a raised eyebrow, generated from the refined prompt" className="compare__img" loading="lazy" />
        <div className="compare__col">
          <span className="label label--ember">Refined</span>
          <p className="compare__refined">
            Photorealistic cinematic still. A sleek, short-haired domestic cat, full-frame centered medium close-up headshot.
            The cat possesses a strikingly defined, chiseled jawline and sculpted facial contours. Its expression is a nuanced,
            stoic &lsquo;sigma&rsquo; look, directly referencing the iconic eyebrow raise…
          </p>
        </div>
      </div>
    </section>
  );
}

function Audience() {
  return (
    <section className="audience">
      <p className="eyebrow" data-reveal>Made for</p>
      <ul>
        {AUDIENCE.map((a) => (
          <li key={a.who} data-reveal>
            <h3>{a.who}</h3>
            <p>{a.tags.map((t) => `#${t}`).join("  ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <h2 className="section-title" data-reveal>
        Create perfect prompts
        <em>instantly</em>
      </h2>
      <div className="plans">
        {PLANS.map((p) => (
          <article key={p.name} className={`plan${p.featured ? " plan--featured" : ""}`} data-reveal>
            <div className="plan__head">
              <h3>{p.name}</h3>
              {!p.live && <span className="chip">Coming soon</span>}
            </div>
            <p className="plan__price">{p.price}<small>{p.per}</small></p>
            <p className="plan__blurb">{p.blurb}</p>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {p.live ? (
              <Link to="/dashboard" className="pill pill--block">{p.cta}</Link>
            ) : (
              <button className="pill pill--block" disabled>{p.cta}</button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  useScrollMotion();
  return (
    <div className="landing">
      <Nav />
      <Hero />
      <main>
        <Statement />
        <How />
        <Showcase />
        <Audience />
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
