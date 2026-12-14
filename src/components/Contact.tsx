import { useEffect, useRef } from "react";
import { gsap, finePointer } from "../lib/motion";
import { site } from "../lib/data";
import mug from "../img/web/claudecoffeemug.webp";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const mail = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-line]", {
        yPercent: 110,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Magnetic pull on the email link
  const pull = (e: React.MouseEvent) => {
    if (!finePointer() || !mail.current) return;
    const r = mail.current.getBoundingClientRect();
    gsap.to(mail.current, { x: (e.clientX - (r.left + r.width / 2)) * 0.15, y: (e.clientY - (r.top + r.height / 2)) * 0.3, duration: 0.4, ease: "power3.out" });
  };
  const release = () => mail.current && gsap.to(mail.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" });

  return (
    <section ref={root} id="contact" className="relative px-6 md:px-10 pt-32 md:pt-48 pb-10 min-h-svh flex flex-col justify-between">
      <div>
        <div className="label mb-8">/ Contact</div>
        <h2 className="font-display font-extrabold uppercase tracking-tighter leading-[0.85] text-[17vw] md:text-[13vw]">
          <span className="block overflow-hidden"><span data-line className="block">Let's</span></span>
          <span className="block overflow-hidden"><span data-line className="block text-volt">talk.</span></span>
        </h2>
        <p className="text-bone/70 text-lg max-w-md mt-8">{site.contact.blurb}</p>
      </div>

      {/* Polaroid-style snap, tilted, hanging off the corner */}
      <figure className="hidden md:block absolute right-10 top-32 w-[19vw] -rotate-6 bg-bone p-3 pb-10 shadow-2xl hover:rotate-0 transition-transform duration-500">
        <img src={mug} alt="A flat white pouring into a mug painted with an orange pixel creature" loading="lazy" className="aspect-[4/5] w-full object-cover object-[50%_35%]" />
        <figcaption className="absolute bottom-3 inset-x-0 text-center font-mono text-[0.7rem] uppercase tracking-widest text-black">Fuelled by flat whites</figcaption>
      </figure>

      <div className="mt-20" onMouseMove={pull} onMouseLeave={release}>
        <a ref={mail} href={`mailto:${site.email}`} data-cursor="view" data-cursor-text="Email" className="inline-block font-display font-bold tracking-tighter text-[7vw] md:text-[4.2vw] leading-none break-all hover:text-volt transition-colors">
          {site.email}
        </a>
        <div className="flex flex-wrap gap-3 mt-10">
          {site.links.map((l) => (
            <a
              key={l.label}
              href={l.url}
              {...(l.url.endsWith(".pdf") ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}
              className="rounded-full border border-bone/40 px-6 py-3 font-mono text-xs uppercase tracking-widest hover:bg-volt hover:border-volt hover:text-black transition-colors"
            >
              {l.label} {l.url.endsWith(".pdf") ? "↓" : "↗"}
            </a>
          ))}
        </div>
      </div>

      <footer className="flex flex-col sm:flex-row justify-between gap-2 border-t border-line mt-20 pt-6 font-mono text-xs uppercase tracking-widest text-mute">
        <span>© {new Date().getFullYear()} {site.fullName}</span>
        <span>{site.location}</span>
      </footer>
    </section>
  );
}
