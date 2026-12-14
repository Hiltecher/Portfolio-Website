import { useEffect, useRef } from "react";
import { gsap, finePointer } from "../lib/motion";
import { projects, logos } from "../lib/data";
import desktop from "../img/web/desktop.webp";

const list = projects.filter((p) => p.category === "outside");

export default function Outside() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-card]", {
        y: 80,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-cards]", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const tilt = (e: React.MouseEvent<HTMLElement>) => {
    if (!finePointer()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: x * 10, rotateX: -y * 10, transformPerspective: 900, duration: 0.4, ease: "power2.out" });
  };
  const reset = (e: React.MouseEvent<HTMLElement>) => gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });

  return (
    <section ref={root} id="outside" className="relative px-6 md:px-10 py-24 md:py-40 overflow-hidden">
      {/* The battle station, glowing behind the heading */}
      <div
        aria-hidden
        className="absolute top-0 right-0 w-full md:w-[70%] h-[60%] bg-volt opacity-45 pointer-events-none [mask-image:linear-gradient(to_left,black_25%,transparent_90%),linear-gradient(to_bottom,black_40%,transparent)] [mask-composite:intersect]"
      >
        <img src={desktop} alt="" loading="lazy" className="size-full object-cover object-[50%_60%] grayscale contrast-125 mix-blend-multiply" />
      </div>
      <h2 className="font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[14vw] md:text-[9vw] mb-6">
        Outside the <span className="text-volt">office</span>
      </h2>
      <p className="text-bone/70 max-w-xl text-lg mb-16">What keeps me busy outside the day job: a sim racing league, a YouTube channel and a design agency.</p>

      <div data-cards className="grid md:grid-cols-3 gap-5">
        {list.map((p, i) => (
          <article key={p.title} data-card onMouseMove={tilt} onMouseLeave={reset} className="group relative bg-panel border border-line rounded-2xl p-7 flex flex-col min-h-[26rem] will-change-transform hover:border-volt transition-colors">
            <div className="flex justify-between font-mono text-xs text-mute mb-auto">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{p.status}</span>
            </div>
            <h3 className="font-display font-bold tracking-tighter text-4xl leading-none mt-16 mb-3">{p.title}</h3>
            <div className="label mb-4">{p.role}</div>
            <p className="text-bone/70 text-[0.95rem] leading-relaxed mb-6">{p.description}</p>
            <div className="flex flex-wrap gap-2 mt-auto">
              {p.tags.map((t) => (
                <span key={t} className="font-mono text-[0.68rem] uppercase tracking-wider border border-line rounded-full px-3 py-1">{t}</span>
              ))}
            </div>
            {p.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="mt-5 font-mono text-xs uppercase tracking-widest text-volt">{l.label} ↗</a>
            ))}
          </article>
        ))}
      </div>

      <div className="mt-28 border-y border-line py-8 overflow-hidden" aria-label="Companies and teams I've worked with">
        <div className="marquee-track items-center" style={{ ["--dur" as string]: "28s" }}>
          {[...logos, ...logos, ...logos, ...logos].map((l, i) => (
            <img key={i} src={l.image} alt={i < logos.length ? l.name : ""} aria-hidden={i >= logos.length} className="h-10 md:h-14 w-auto mx-10 md:mx-16 opacity-60 hover:opacity-100 transition-opacity object-contain" />
          ))}
        </div>
      </div>
    </section>
  );
}
