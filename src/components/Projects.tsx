import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "../lib/motion";
import { projects } from "../lib/data";
import ProjectArt from "./ProjectArt";

const list = projects.filter((p) => p.category === "projects");
const N = list.length;
// Opens on the middle project so there are cards either side to explore
const START = Math.floor((N - 1) / 2);
const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (i: number) => Math.max(0, Math.min(N - 1, i));

const arrow =
  "group/arrow relative size-14 md:size-16 grid place-items-center rounded-full border border-bone/40 bg-ink/80 backdrop-blur font-mono text-xl overflow-hidden hover:border-accent hover:text-black transition-[color,border-color,opacity] disabled:opacity-0 disabled:pointer-events-none";

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0, lastX: 0, lastT: 0, v: 0 });
  const glide = useRef<gsap.core.Tween | null>(null);
  const raf = useRef(0);
  const current = useRef(START);
  const target = useRef(START);
  const [index, setIndex] = useState(START);
  const [dragging, setDragging] = useState(false);

  const stepSize = () => {
    const kids = track.current?.children;
    if (!kids || kids.length < 2) return 1;
    return (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft;
  };

  // One pass per frame: counter and the depth effect on each card
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    current.current = clamp(Math.round(el.scrollLeft / stepSize()));
    setIndex(current.current);

    const box = el.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    Array.from(el.children).forEach((node) => {
      const slide = node as HTMLElement;
      const card = slide.firstElementChild as HTMLElement;
      const r = slide.getBoundingClientRect();
      const d = Math.max(-1, Math.min(1, (r.left + r.width / 2 - mid) / (box.width / 2 + r.width / 2)));
      const a = Math.abs(d);
      card.style.transform = `scale(${1 - 0.07 * a})`;
      card.style.opacity = String(1 - 0.5 * a);
      const art = card.querySelector<HTMLElement>("[data-art]");
      if (art) art.style.transform = `translateX(${(-d * 14).toFixed(1)}px) scale(1.08)`;
    });
  }, []);

  const schedule = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(update);
  }, [update]);

  // Start on the middle project, and keep the place on resize
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const place = () => {
      el.style.scrollSnapType = "none";
      el.scrollLeft = current.current * stepSize();
      el.style.scrollSnapType = "";
      update();
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [update]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      glide.current?.kill();
    },
    [],
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-card]", {
        xPercent: 18,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-track]", start: "top 85%" },
        onComplete: update,
      });
    }, root);
    return () => ctx.revert();
  }, [update]);

  // Arrows and keys glide one card on from wherever the last press was heading, stopping at either end
  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const s = stepSize();
    const from = glide.current?.isActive() ? target.current : Math.round(el.scrollLeft / s);
    const next = clamp(from + dir);
    if (next === from) return;
    glide.current?.kill();
    el.style.scrollSnapType = "none";
    target.current = next;
    const proxy = { x: el.scrollLeft };
    glide.current = gsap.to(proxy, {
      x: target.current * s,
      duration: reducedMotion() ? 0 : 0.6,
      ease: "power3.out",
      onUpdate: () => { el.scrollLeft = proxy.x; },
      onComplete: () => {
        el.style.scrollSnapType = "";
        schedule();
      },
    });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
  };

  // Mouse drag-to-scroll (touch and trackpads already scroll natively)
  const onDown = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    glide.current?.kill();
    e.currentTarget.style.scrollSnapType = "";
    drag.current = { down: true, moved: false, x: e.clientX, left: e.currentTarget.scrollLeft, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  };
  const onMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
    // pointer speed (px per ms), smoothed so one jittery sample doesn't throw the card
    const dtMs = e.timeStamp - d.lastT;
    if (dtMs > 0) d.v = 0.7 * d.v + 0.3 * ((e.clientX - d.lastX) / dtMs);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };
  const onUp = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    d.down = false;
    if (!d.moved) return;
    const el = e.currentTarget;
    el.releasePointerCapture(e.pointerId);
    // Let it drift on the speed of the throw, then ease onto the nearest card (snap stays off until it lands)
    const s = stepSize();
    const flick = e.timeStamp - d.lastT < 80 ? d.v : 0; // a pause before release means no throw
    const projected = el.scrollLeft + Math.max(-s, Math.min(s, -flick * 380)); // a hard flick carries at most one more card
    const target = clamp(Math.round(projected / s)) * s;
    const proxy = { x: el.scrollLeft };
    glide.current?.kill();
    glide.current = gsap.to(proxy, {
      x: target,
      duration: reducedMotion() ? 0 : 0.7 + Math.min(0.7, (Math.abs(target - el.scrollLeft) / s) * 0.25),
      ease: "power3.out",
      onUpdate: () => { el.scrollLeft = proxy.x; },
      onComplete: () => {
        setDragging(false);
        schedule();
      },
    });
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <section ref={root} id="work" className="pt-24 md:pt-40 pb-10 md:pb-14 overflow-hidden">
      <h2 className="px-6 md:px-10 mb-12 md:mb-16 font-display uppercase tracking-tight leading-[1.05] text-[10vw] md:text-[5.6vw]">
        What I've <span className="outline-text">built</span>
      </h2>

      <div data-track role="region" aria-roledescription="carousel" aria-label="Projects I've built" className="relative">
        <ul
          ref={track}
          tabIndex={0}
          onScroll={schedule}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClickCapture={onClickCapture}
          data-cursor="view"
          data-cursor-text="Drag"
          className={`flex gap-5 overflow-x-auto snap-mandatory [--cw:82vw] sm:[--cw:26rem] md:[--cw:30rem] 2xl:[--cw:34rem] px-[calc(50%-var(--cw)/2)] py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
            dragging ? "snap-none select-none" : "snap-x"
          }`}
        >
          {list.map((p, i) => (
            <li
              key={p.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${N}`}
              className="snap-center shrink-0 w-[var(--cw)] flex"
            >
              {/* the depth transform lives on this inner card: scaling the snapped <li> would shift its snap point */}
              <div data-card className="group w-full flex flex-col bg-panel border border-line rounded-2xl overflow-hidden will-change-transform hover:border-accent transition-colors duration-300">
                <div className="relative h-32 2xl:h-52 bg-ink border-b border-line overflow-hidden">
                  <div data-art className="size-full opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                    <ProjectArt project={p.title} />
                  </div>
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100" />
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6 2xl:p-8">
                  <div className="flex justify-between font-mono text-xs uppercase tracking-wider text-mute mb-3">
                    <span className="text-accent">{p.status}</span>
                    <span>{p.year}</span>
                  </div>
                  <h3 className="font-display uppercase text-lg md:text-xl 2xl:text-2xl leading-tight mb-2 transition-transform duration-500 group-hover:translate-x-1">{p.title}</h3>
                  <div className="label mb-3">{p.role}</div>
                  <p className="text-bone/70 text-sm 2xl:text-[0.95rem] leading-relaxed mb-5 line-clamp-4 2xl:line-clamp-none">{p.description}</p>
                  <ul className="flex flex-wrap gap-2 mt-auto">
                    {p.tags.map((t) => (
                      <li key={t} className="font-mono text-[0.68rem] uppercase tracking-wider border border-line rounded-full px-3 py-1 transition-colors group-hover:border-bone/40">{t}</li>
                        ))}
                      </ul>
                      {p.links.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 mt-4 -mb-3">
                          {p.links.map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-3 pr-4 font-mono text-xs uppercase tracking-widest text-accent underline underline-offset-4"
                            >
                              {l.label} ↗
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
          ))}
        </ul>

        {/* Arrows sit on the carousel's edges and fade out at either end; touch screens swipe instead */}
        <div className="hidden sm:block absolute left-6 md:left-10 top-1/2 -translate-y-1/2 z-10">
          <button type="button" className={arrow} onClick={() => move(-1)} disabled={index === 0} aria-label="Previous project">
            <span aria-hidden className="absolute inset-0 bg-accent -translate-x-full group-hover/arrow:translate-x-0 transition-transform duration-300" />
            <span aria-hidden className="relative">←</span>
          </button>
        </div>
        <div className="hidden sm:block absolute right-6 md:right-10 top-1/2 -translate-y-1/2 z-10">
          <button type="button" className={arrow} onClick={() => move(1)} disabled={index === N - 1} aria-label="Next project">
            <span aria-hidden className="absolute inset-0 bg-accent translate-x-full group-hover/arrow:translate-x-0 transition-transform duration-300" />
            <span aria-hidden className="relative">→</span>
          </button>
        </div>
      </div>

      <p className="label tabular-nums text-center mt-4 md:mt-6" aria-live="polite">
        <span className="text-bone text-xl md:text-2xl font-display">{pad(index + 1)}</span> / {pad(N)}
      </p>
    </section>
  );
}
