import { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";

type Props = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Wipe the frame open on scroll-in. */
  reveal?: boolean;
  /** Image drifts inside its frame as you scroll (px-ish, as % of frame). */
  parallax?: number;
};

/** Framed photo: optional clip-path reveal and inner parallax. Decorative photos can pass alt="". */
export default function Photo({ src, alt, className = "", imgClassName = "", reveal = true, parallax = 12 }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reveal) {
        gsap.fromTo(
          frame.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: frame.current, start: "top 85%" } },
        );
      }
      if (parallax) {
        gsap.fromTo(
          img.current,
          { yPercent: -parallax },
          { yPercent: parallax, ease: "none", scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      }
    }, frame);
    return () => ctx.revert();
  }, [reveal, parallax]);

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <img
        ref={img}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
