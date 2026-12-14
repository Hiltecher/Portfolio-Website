import { useEffect, useRef, useState } from "react";
import { gsap, scrollToTarget } from "../lib/motion";
import { projects } from "../lib/data";
import ProjectArt from "./ProjectArt";

const list = projects.filter((p) => p.category === "projects");

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  // Each row reveals as it scrolls in, instead of the whole list at once.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        gsap.from(row, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 92%" },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const toggle = (i: number, el: HTMLElement) => {
    const next = open === i ? null : i;
    setOpen(next);
    if (next === null) return;
    // once the neighbouring panel has finished collapsing, nudge the row to a comfortable spot
    window.setTimeout(() => {
      const top = el.getBoundingClientRect().top;
      if (top > window.innerHeight * 0.55 || top < 90) scrollToTarget(window.scrollY + top - 140);
    }, 620);
  };

  return (
    <section ref={root} id="work" className="px-6 md:px-10 py-24 md:py-40">
      <div className="flex items-end justify-between mb-12 md:mb-20">
        <h2 className="font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[16vw] md:text-[11vw]">
          Selected <span className="outline-text">work</span>
        </h2>
        <div className="label hidden md:block">({String(list.length).padStart(2, "0")})</div>
      </div>

      <ul className="border-t border-line">
        {list.map((p, i) => {
          const isOpen = open === i;
          return (
            <li key={p.title} data-row className="border-b border-line">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(e) => toggle(i, e.currentTarget.parentElement as HTMLElement)}
                data-cursor="view"
                data-cursor-text={isOpen ? "Close" : "Open"}
                className="group w-full text-left grid grid-cols-[auto_1fr_auto] md:grid-cols-[5rem_1fr_14rem_8rem] items-baseline gap-x-4 md:gap-x-8 py-6 md:py-8 relative"
              >
                <span aria-hidden className="absolute inset-0 -mx-6 md:-mx-10 bg-volt origin-bottom scale-y-0 group-hover:scale-y-100 group-aria-expanded:scale-y-100 transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]" />
                <span className="relative font-mono text-xs text-mute group-hover:text-black group-aria-expanded:text-black transition-colors">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative font-display font-bold tracking-tighter text-3xl md:text-6xl leading-none transition-[color,transform] duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:text-black group-aria-expanded:text-black md:group-hover:translate-x-3">{p.title}</span>
                <span className="relative hidden md:block font-mono text-xs uppercase text-mute group-hover:text-black group-aria-expanded:text-black transition-colors">{p.status}</span>
                <span className="relative font-mono text-xs text-mute text-right group-hover:text-black group-aria-expanded:text-black transition-colors">{p.year}</span>
              </button>

              <div className={`grid transition-[grid-template-rows] duration-[600ms] ease-[cubic-bezier(.7,0,.2,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="relative overflow-hidden">
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-y-0 right-0 w-full md:w-[78%] opacity-30 md:opacity-[0.55] transition-opacity duration-700 [mask-image:linear-gradient(to_left,black_45%,transparent_100%),linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)] [mask-composite:intersect] ${isOpen ? "" : "!opacity-0"}`}
                  >
                    <ProjectArt project={p.title} />
                  </div>
                  <div
                    className={`relative isolate mx-auto flex max-w-2xl flex-col gap-5 pb-8 pt-6 [text-shadow:0_0_14px_#0a0a0a,0_1px_3px_#0a0a0a] transition-[opacity,transform] duration-500 ease-out ${
                      isOpen ? "opacity-100 translate-y-0 delay-200" : "opacity-0 translate-y-3"
                    }`}
                  >
                    <div aria-hidden className="pointer-events-none absolute -inset-x-8 -inset-y-2 -z-10 rounded-[2rem] bg-ink/65 blur-2xl" />
                    <div>
                      <div className="label mb-2">{p.role}</div>
                      <p className="text-bone/80 leading-relaxed">{p.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                      <ul className="flex flex-wrap gap-2">
                        {p.tags.map((t) => (
                          <li key={t} className="font-mono text-[0.7rem] uppercase tracking-wider border border-line bg-ink/70 rounded-full px-3 py-1">{t}</li>
                        ))}
                      </ul>
                      <div className="flex gap-4">
                        {p.links.map((l) => (
                          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="font-mono text-xs uppercase tracking-widest text-volt underline underline-offset-4">
                            {l.label} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

    </section>
  );
}
