import { useEffect } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Drives the landing page's scroll effects with one listener:
 * [data-reveal] gets .in when it enters the viewport,
 * [data-scroll] gets --p (0 → 1 as it travels through the viewport),
 * [data-speed] is translated for parallax.
 */
export function useScrollMotion(deps: unknown[] = []) {
  useEffect(() => {
    const reveals = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (reduced()) {
      reveals.forEach((el) => el.classList.add("in"));
      document.querySelectorAll<HTMLElement>("[data-scroll]").forEach((el) => el.style.setProperty("--p", "1"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { rootMargin: "0px 0px -12% 0px" },
    );
    reveals.forEach((el) => io.observe(el));

    const scrollEls = [...document.querySelectorAll<HTMLElement>("[data-scroll]")];
    const speedEls = [...document.querySelectorAll<HTMLElement>("[data-speed]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of scrollEls) {
        const r = el.getBoundingClientRect();
        const raw = el.dataset.scroll === "top" ? -r.top / r.height : (vh - r.top) / (vh + r.height);
        const p = Math.min(1, Math.max(0, raw));
        el.style.setProperty("--p", p.toFixed(4));
      }
      for (const el of speedEls) {
        const r = el.getBoundingClientRect();
        const center = r.top + r.height / 2 - vh / 2;
        el.style.setProperty("--y", `${(-center * Number(el.dataset.speed)).toFixed(1)}px`);
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
