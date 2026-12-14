import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/motion";
import { projects } from "../lib/data";

const list = projects.filter((p) => p.category === "projects");

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-row]", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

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
                onClick={() => setOpen(isOpen ? null : i)}
                onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(i)}
                data-cursor="view"
                data-cursor-text={isOpen ? "Close" : "Open"}
                className="group w-full text-left grid grid-cols-[auto_1fr_auto] md:grid-cols-[5rem_1fr_14rem_8rem] items-baseline gap-x-4 md:gap-x-8 py-6 md:py-8 relative"
              >
                <span aria-hidden className="absolute inset-0 -mx-6 md:-mx-10 bg-volt origin-bottom scale-y-0 group-hover:scale-y-100 group-aria-expanded:scale-y-100 transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]" />
                <span className="relative font-mono text-xs text-mute group-hover:text-black group-aria-expanded:text-black transition-colors">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative font-display font-bold tracking-tighter text-3xl md:text-6xl leading-none group-hover:text-black group-aria-expanded:text-black transition-colors">{p.title}</span>
                <span className="relative hidden md:block font-mono text-xs uppercase text-mute group-hover:text-black group-aria-expanded:text-black transition-colors">{p.status}</span>
                <span className="relative font-mono text-xs text-mute text-right group-hover:text-black group-aria-expanded:text-black transition-colors">{p.year}</span>
              </button>

              <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <div className="grid md:grid-cols-[5rem_1fr_1fr] gap-x-8 gap-y-6 pb-10 pt-4">
                    <div className="hidden md:block" />
                    <div>
                      <div className="label mb-2">{p.role}</div>
                      <p className="text-bone/80 leading-relaxed max-w-prose">{p.description}</p>
                    </div>
                    <div className="flex flex-col gap-4 md:items-end">
                      <ul className="flex flex-wrap gap-2 md:justify-end">
                        {p.tags.map((t) => (
                          <li key={t} className="font-mono text-[0.7rem] uppercase tracking-wider border border-line rounded-full px-3 py-1">{t}</li>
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
