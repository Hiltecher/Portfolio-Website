import { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";
import { experience, logos } from "../lib/data";

const logoFor = (org: string) => logos.find((l) => l.name === org)?.image;

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-progress]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-timeline]", start: "top 60%", end: "bottom 60%", scrub: true } },
      );
      gsap.utils.toArray<HTMLElement>("[data-job]").forEach((el) => {
        gsap.from(el, { x: 60, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="experience" className="bg-bone text-black px-6 md:px-10 py-24 md:py-40">
      <div className="grid md:grid-cols-[1fr_1.4fr] gap-16">
        <div className="md:sticky md:top-28 self-start">
          <div className="label !text-black/50 mb-6">/ Experience</div>
          <h2 className="font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[16vw] md:text-[8vw]">Where I've worked</h2>
        </div>

        <div data-timeline className="relative pl-8 md:pl-12">
          <div className="absolute left-0 top-0 bottom-0 w-px bg-black/15" />
          <div data-progress className="absolute left-0 top-0 bottom-0 w-px bg-black origin-top" />
          {experience.map((job, i) => (
            <article key={i} data-job className="relative pb-14 last:pb-0">
              <span className="absolute -left-8 md:-left-12 top-2 -translate-x-1/2 size-3 rounded-full bg-black ring-4 ring-bone" style={{ left: "calc(-2rem + 0px)" }} aria-hidden />
              <div className="flex gap-4 md:gap-5 items-start">
                {logoFor(job.org) && (
                  <div className="shrink-0 size-14 md:size-16 rounded-xl border border-black/15 bg-black/[0.03] grid place-items-center">
                    <img src={logoFor(job.org)} alt="" aria-hidden loading="lazy" className="size-10 md:size-11 object-contain brightness-0" />
                  </div>
                )}
                <div>
                  <div className="font-mono text-xs uppercase tracking-widest text-black/55 mb-2">{job.period}</div>
                  <h3 className="font-display font-bold tracking-tight text-3xl md:text-4xl leading-tight">{job.title}</h3>
                  <div className="font-display text-xl mb-3"><span className="bg-volt px-2 -mx-2">{job.org}</span></div>
                  <p className="text-black/70 leading-relaxed max-w-prose">{job.note}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
