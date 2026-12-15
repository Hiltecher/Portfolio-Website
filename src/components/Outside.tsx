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
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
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
        className="absolute top-0 right-0 w-full md:w-[70%] h-[60%] bg-accent opacity-45 pointer-events-none [mask-image:linear-gradient(to_left,black_25%,transparent_90%),linear-gradient(to_bottom,black_40%,transparent)] [mask-composite:intersect]"
      >
        <img src={desktop} alt="" loading="lazy" className="size-full object-cover object-[50%_60%] grayscale contrast-125 mix-blend-multiply" />
      </div>
      <h2 className="font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[14vw] md:text-[9vw] mb-6">
        Outside the <span className="text-accent">office</span>
      </h2>
      <p className="text-bone/70 max-w-xl text-lg mb-16">What keeps me busy outside the day job: a sim racing league, a YouTube channel and a design agency.</p>

      <ul data-cards className="border-t border-line">
        {list.map((p) => {
          const href = p.links[0]?.url;
          const shot = shotFor(p.shot);
          const Tag = href ? "a" : "div";
          return (
            <li key={p.title} data-card>
              <Tag
                {...(href ? { href, target: "_blank", rel: "noopener noreferrer", "data-cursor": "view", "data-cursor-text": "Visit" } : {})}
                className="group grid grid-cols-[6.5rem_1fr] md:grid-cols-[12rem_1fr_auto] items-center gap-x-5 md:gap-x-10 py-6 md:py-7 border-b border-line hover:bg-white/[0.03] focus-visible:bg-white/[0.03] transition-colors"
              >
                {/* greyscale at rest; the original colours come through on hover */}
                <div className="md:row-span-2 aspect-[16/10] bg-panel border border-line rounded-lg overflow-hidden">
                  {shot && (
                    <img
                      src={shot}
                      alt={`Screenshot of ${p.title}`}
                      loading="lazy"
                      className="size-full object-cover object-center grayscale transition-[filter,transform] duration-700 group-hover:grayscale-0 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="min-w-0 md:self-end">
                  <div className="label mb-2">{p.status} · {p.role}</div>
                  <h3 className="font-display font-bold tracking-tighter text-2xl md:text-4xl leading-none transition-colors group-hover:text-accent">{p.title}</h3>
                </div>
                <p className="col-span-2 md:col-span-1 md:col-start-2 md:self-start text-bone/60 text-[0.95rem] leading-relaxed mt-4 md:mt-3 max-w-2xl">{p.description}</p>
                <div className="hidden md:flex md:col-start-3 md:row-start-1 md:row-span-2 items-center gap-6">
                  <ul className="flex gap-2">
                    {p.tags.map((t) => (
                      <li key={t} className="font-mono text-[0.68rem] uppercase tracking-wider border border-line rounded-full px-3 py-1 whitespace-nowrap">{t}</li>
                    ))}
                  </ul>
                  {href && <span aria-hidden className="text-accent text-2xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>}
                </div>
              </Tag>
            </li>
          );
        })}
      </ul>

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
