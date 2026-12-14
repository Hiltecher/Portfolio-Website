import { useEffect, useRef } from "react";
import { gsap, scrollToTarget } from "../lib/motion";
import { site } from "../lib/data";
import { SplitChars } from "./Split";
import workstation from "../img/web/workstation.webp";

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-char]", { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.03, ease: "power4.out" });
      gsap.from("[data-fade]", { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, delay: 0.5, ease: "power3.out" });
      gsap.to("[data-parallax-bg]", {
        yPercent: 12,
        scale: 1.08,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-parallax]", {
        yPercent: -25,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [ready]);

  const go = (e: React.MouseEvent, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      scrollToTarget(href);
    }
  };

  return (
    <section id="top" ref={root} className="relative min-h-svh flex flex-col justify-end px-6 md:px-10 pt-28 pb-10 overflow-hidden">
      {/* The desk, bleeding in from the right and fading into the page */}
      <img
        src={workstation}
        alt=""
        aria-hidden
        data-parallax-bg
        className="absolute right-0 top-0 h-[85%] w-full md:w-[62%] object-cover object-[50%_35%] opacity-35 grayscale-[35%] contrast-110 pointer-events-none [mask-image:linear-gradient(to_left,black_30%,transparent_95%),linear-gradient(to_bottom,black_55%,transparent)] [mask-composite:intersect]"
      />
      <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
      <div className="absolute -right-40 -top-40 size-[60vw] rounded-full bg-volt/10 blur-[120px] pointer-events-none" />

      <div data-fade className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 md:mb-16 border-t border-line pt-5">
        {site.hero.meta.map((m) => (
          <div key={m.label}>
            <div className="label mb-2">{m.label}</div>
            <div className="text-sm md:text-base leading-snug">{m.value}</div>
          </div>
        ))}
      </div>

      <h1 data-parallax className="font-display font-extrabold uppercase leading-[0.82] tracking-tighter text-[13.5vw] mb-8">
        <SplitChars text="Mano" className="block" />
        <SplitChars text="Manikandan" className="block text-volt" />
      </h1>

      <div data-fade className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <p className="max-w-md text-lg md:text-xl text-bone/80 leading-snug">{site.title}. Building things that sense, simulate and ship.</p>
        <div className="flex flex-wrap gap-3">
          {site.hero.actions.map((a, i) => (
            <a
              key={a.label}
              href={a.url}
              onClick={(e) => go(e, a.url)}
              {...(a.url.endsWith(".pdf") ? { download: true } : {})}
              className={`rounded-full px-6 py-3 font-mono text-xs uppercase tracking-widest transition-colors ${
                i === 0 ? "bg-volt text-black hover:bg-bone" : "border border-bone/40 hover:bg-bone hover:text-black"
              }`}
            >
              {a.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
