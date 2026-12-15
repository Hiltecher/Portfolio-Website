import { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";
import { toolkit } from "../lib/data";

export default function Toolkit() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-row]", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-rows]", start: "top 85%" },
      });
      gsap.from("[data-chip]", {
        y: 10,
        opacity: 0,
        duration: 0.45,
        stagger: { each: 0.012, from: "start" },
        ease: "power2.out",
        scrollTrigger: { trigger: "[data-rows]", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="toolkit" className="pt-10 md:pt-14 pb-24 md:pb-40 overflow-hidden">
      <h2 className="px-6 md:px-10 font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[16vw] md:text-[9vw] mb-12 md:mb-16">
        Tool<span className="outline-text">kit</span>
      </h2>

      <dl data-rows className="px-6 md:px-10 border-t border-bone/70">
        {toolkit.map((g) => (
          <div key={g.group} data-row className="grid md:grid-cols-[14rem_1fr] gap-x-8 gap-y-4 py-6 border-b border-bone/70">
            <dt className="font-mono text-xs uppercase tracking-widest text-accent pt-2">{g.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((t) => (
                  <li
                    key={t}
                    data-chip
                    className="border border-bone/60 px-3 py-2 font-mono text-xs md:text-[0.8rem] uppercase tracking-wider leading-none transition-colors hover:bg-accent hover:border-accent hover:text-black"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
