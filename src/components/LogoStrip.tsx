import { useLayoutEffect, useRef, useState } from "react";
import { logos } from "../lib/data";

// Scrolling strip of company and team logos, leading into "Where I've worked".
// The track holds two identical halves and slides by one half per loop, so each half has to be at least as wide as
// the screen or the end of the strip comes into view. `reps` is how many sets of logos go in each half.
export default function LogoStrip() {
  const set = useRef<HTMLDivElement>(null);
  const [reps, setReps] = useState(2);

  useLayoutEffect(() => {
    const fit = () => {
      const w = set.current?.offsetWidth ?? 0;
      if (w) setReps(Math.max(1, Math.ceil(window.innerWidth / w)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (set.current) ro.observe(set.current);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  const half = Array.from({ length: reps }, () => logos).flat();
  return (
    <div className="relative border-y border-line py-8 overflow-hidden" aria-label="Companies and teams I've worked with">
      <div className="marquee-track items-center" style={{ ["--dur" as string]: `${14 * reps}s` }}>
        {[...half, ...half].map((l, i) => (
          <img
            key={i}
            src={l.image}
            alt={i < logos.length ? l.name : ""}
            aria-hidden={i >= logos.length}
            className="h-10 md:h-14 w-auto mx-10 md:mx-16 opacity-60 hover:opacity-100 transition-opacity object-contain"
          />
        ))}
      </div>
      {/* one set, measured off-screen to work out how many repeats the screen needs */}
      <div ref={set} aria-hidden className="absolute invisible flex items-center pointer-events-none">
        {logos.map((l) => (
          <img key={l.name} src={l.image} alt="" className="h-10 md:h-14 w-auto mx-10 md:mx-16 object-contain" />
        ))}
      </div>
    </div>
  );
}
