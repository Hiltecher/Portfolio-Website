import { useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "../lib/motion";
import { scenes, type Scene } from "../lib/loaderScenes";

/* Boot screen. Each visit shows one of several canvas scenes, one per project (see lib/loaderScenes.ts): a PLL locking onto
   a noisy signal, a verification run, a lidar drive, ships going dark, a race replay and a curve fit. The frame around the
   scene (name, boot log, readouts, counter, progress bar, lock flash) is shared. */

const KEY = "loader-scene";

function pick(): Scene {
  try {
    const wanted = new URLSearchParams(window.location.search).get("loader"); // ?loader=poseidon to preview one
    const forced = scenes.find((s) => s.id === wanted);
    if (forced) return forced;
  } catch { /* no URL access: fall through to random */ }
  let last: string | null = null;
  try { last = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  const pool = scenes.filter((s) => s.id !== last);
  const scene = pool[Math.floor(Math.random() * pool.length)];
  try { localStorage.setItem(KEY, scene.id); } catch { /* storage blocked */ }
  return scene;
}

export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [scene] = useState(pick);

  useEffect(() => {
    const short = reducedMotion();
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    const el = root.current;
    if (!cv || !g || !el) return;

    const state = { p: 0, lock: 0 };
    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const drawScene = scene.create();
    const lines = Array.from(el.querySelectorAll<HTMLElement>("[data-log]"));
    const readouts = Array.from(el.querySelectorAll<HTMLElement>("[data-ro]"));

    const draw = () => {
      const t = performance.now() / 1000;
      const { p, lock } = state;
      g.clearRect(0, 0, w, h);
      drawScene({ g, w, h, t, p, lock });

      if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      readouts.forEach((node, i) => { node.textContent = scene.readouts[i].text(p, t); });
      lines.forEach((node, i) => node.classList.toggle("is-on", p >= scene.log[i].at));
    };
    gsap.ticker.add(draw);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone });
      tl.from("[data-ld]", { yPercent: 110, duration: 0.8, stagger: 0.05, ease: "power4.out" }, 0)
        .from(cv, { opacity: 0, duration: 0.6 }, 0)
        .to(state, { p: 1, duration: short ? 0.3 : 2.8, ease: "power2.inOut" }, 0)
        .to(state, { lock: 1, duration: 0.35 }, short ? 0.3 : 2.7)
        .fromTo("[data-flash]", { opacity: 0.85 }, { opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, short ? 0.3 : 2.8)
        .to("[data-ld]", { yPercent: -110, duration: 0.5, stagger: 0.03, ease: "power3.in" }, short ? 0.4 : 3.45)
        .to(cv, { opacity: 0, duration: 0.4 }, short ? 0.4 : 3.45)
        .to(el, { yPercent: -100, duration: short ? 0.2 : 0.9, ease: "expo.inOut" }, short ? 0.5 : 3.75);
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", size);
    };
  }, [onDone, scene]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-ink text-bone overflow-hidden" role="status" aria-label="Loading">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div data-flash aria-hidden className="absolute inset-0 bg-accent opacity-0 pointer-events-none" />

      <div className="relative flex h-full flex-col justify-between p-6 md:p-10">
        <div className="flex justify-between gap-6 font-mono text-xs uppercase tracking-widest">
          <div>
            <div className="overflow-hidden"><span data-ld className="inline-block">Mano Manikandan</span></div>
            <ul className="mt-5 space-y-1.5 normal-case tracking-normal text-mute">
              {scene.log.map((l) => (
                <li key={l.text} data-log className="loader-log">
                  <span className="text-accent">&gt; </span>{l.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="text-right">
            <div className="overflow-hidden"><span data-ld className="inline-block">Portfolio / 2026</span></div>
            <dl className="mt-5 space-y-1.5 text-mute tabular-nums">
              {scene.readouts.map((r, i) => (
                <div key={r.label} className="flex justify-end gap-3">
                  <dt>{r.label}</dt>
                  <dd className={`w-28 ${i === scene.readouts.length - 1 ? "text-accent" : "text-bone"}`}><span data-ro /></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-6">
            <div className="overflow-hidden">
              <div data-ld className="font-display font-extrabold leading-[0.8] tracking-tighter text-[30vw] md:text-[20vw] tabular-nums text-accent">
                <span ref={pct}>00</span>
              </div>
            </div>
            <div className="hidden sm:block overflow-hidden pb-2 text-right font-mono text-xs uppercase tracking-widest text-mute">
              <span data-ld className="inline-block">{scene.caption}</span>
            </div>
          </div>
          <div aria-hidden className="mt-4 h-px bg-line">
            <div ref={bar} className="h-[3px] -translate-y-px origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
