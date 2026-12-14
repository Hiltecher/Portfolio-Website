import { useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "../lib/motion";

export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const short = reducedMotion();
    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone });
      tl.to(counter, { v: 100, duration: short ? 0.3 : 2, ease: "power2.inOut", onUpdate: () => setCount(Math.round(counter.v)) })
        .from("[data-ld]", { yPercent: 110, duration: 0.8, stagger: 0.05, ease: "power4.out" }, 0)
        .to("[data-ld]", { yPercent: -110, duration: 0.5, stagger: 0.03, ease: "power3.in" }, short ? 0.35 : 2.1)
        .to(root.current, { yPercent: -100, duration: short ? 0.2 : 0.9, ease: "expo.inOut" }, short ? 0.4 : 2.45);
    }, root);
    return () => ctx.revert();
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-volt text-black flex flex-col justify-between p-6 md:p-10" role="status" aria-label="Loading">
      <div className="flex justify-between font-mono text-xs uppercase tracking-widest">
        <span className="overflow-hidden"><span data-ld className="inline-block">Mano Manikandan</span></span>
        <span className="overflow-hidden"><span data-ld className="inline-block">Portfolio / 2026</span></span>
      </div>
      <div className="overflow-hidden">
        <div data-ld className="font-display font-extrabold leading-[0.8] tracking-tighter text-[32vw] md:text-[22vw] tabular-nums">
          {String(count).padStart(2, "0")}
        </div>
      </div>
    </div>
  );
}
