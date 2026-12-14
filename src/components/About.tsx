import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../lib/motion";
import { site } from "../lib/data";
import { SplitWords } from "./Split";
import Photo from "./Photo";
import hackathon from "../img/web/hackathon.webp";

const stats = [
  { n: "MEng", l: "Software Engineering, Heriot-Watt" },
  { n: "2x", l: "Analog Devices embedded internships" },
  { n: "500+", l: "Discord community members" },
  { n: "700+", l: "YouTube subscribers" },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to("[data-word]", {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: "[data-about-text]", start: "top 80%", end: "bottom 45%", scrub: true },
      });
      gsap.from("[data-stat]", {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-stats]", start: "top 85%" },
      });
    }, root);
    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section ref={root} id="about" className="px-6 md:px-10 py-32 md:py-48">
      <div className="label mb-10">/ About</div>
      <div className="grid md:grid-cols-[1fr_26vw] gap-12 md:gap-16 items-start">
        <div data-about-text>
          <SplitWords text={site.tagline} className="font-display font-semibold tracking-tight leading-[1.08] text-[7vw] md:text-[3.2vw]" />
        </div>
        <figure className="md:sticky md:top-28 order-first md:order-none max-w-xs md:max-w-none">
          <Photo
            src={hackathon}
            alt="Mano at HackTheBurgh holding a laptop running the Poseidon ship-tracking app"
            className="aspect-[4/5] bg-volt group"
            imgClassName="object-[50%_25%] grayscale contrast-125 mix-blend-multiply transition-[filter] duration-500 group-hover:grayscale-0 group-hover:mix-blend-normal"
            parallax={6}
          />
          <figcaption className="label mt-3 flex justify-between"><span>Mano</span><span>Scotland, UK</span></figcaption>
        </figure>
      </div>
      <div data-stats className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line mt-24 border border-line">
        {stats.map((s) => (
          <div key={s.l} data-stat className="bg-ink p-6 md:p-8">
            <div className="font-display font-extrabold text-5xl md:text-6xl tracking-tighter text-volt">{s.n}</div>
            <div className="label mt-3 normal-case tracking-normal text-sm">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
