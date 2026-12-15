import { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";
import { projects, logos } from "../lib/data";
import desktop from "../img/web/desktop.webp";

const list = projects.filter((p) => p.category === "outside");

// Screenshots live in src/img/outside/<shot>.(webp|png|jpg); a tile without one falls back to a plain panel.
const shots = import.meta.glob<string>("../img/outside/*.{webp,png,jpg}", { eager: true, query: "?url", import: "default" });
const shotFor = (name?: string) => !name ? undefined : Object.entries(shots).find(([path]) => path.split("/").pop()?.startsWith(`${name}.`))?.[1];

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
        {list.map((p) => {
          const href = p.links[0]?.url;
          const shot = shotFor(p.shot);
          const Tag = href ? "a" : "div";
          return (
            <Tag
              key={p.title}
              data-card
              {...(href ? { href, target: "_blank", rel: "noopener noreferrer", "data-cursor": "view", "data-cursor-text": "Visit" } : {})}
              className="group relative bg-panel border border-line rounded-2xl overflow-hidden flex flex-col hover:border-volt focus-visible:border-volt transition-colors"
            >
              {/* greyscale at rest; the original colours come through on hover */}
              <div className="aspect-[16/10] bg-ink border-b border-line overflow-hidden">
                {shot && (
                  <img
                    src={shot}
                    alt={`Screenshot of ${p.title}`}
                    loading="lazy"
                    className="size-full object-cover object-center grayscale transition-[filter,transform] duration-700 group-hover:grayscale-0 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-7">
                <div className="flex justify-between font-mono text-xs text-mute mb-6">
                  <span>{p.status}</span>
                  {href && <span aria-hidden className="text-volt transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>}
                </div>
                <h3 className="font-display font-bold tracking-tighter text-4xl leading-none mb-3">{p.title}</h3>
                <div className="label mb-4">{p.role}</div>
                <p className="text-bone/70 text-[0.95rem] leading-relaxed mb-6">{p.description}</p>
                <ul className="flex flex-wrap gap-2 mt-auto">
                  {p.tags.map((t) => (
                    <li key={t} className="font-mono text-[0.68rem] uppercase tracking-wider border border-line rounded-full px-3 py-1">{t}</li>
                  ))}
                </ul>
              </div>
            </Tag>
          );
        })}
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
