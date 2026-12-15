import { useEffect, useRef } from "react";
import { gsap, finePointer } from "../lib/motion";

/** Dot + ring follower. Elements opt in with data-cursor="link" | "view" and data-cursor-text="Open". */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!finePointer()) return;
    document.documentElement.classList.add("has-cursor");
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.05 });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.05 });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.35, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.35, ease: "power3" });
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50, opacity: 0 });

    const move = (e: MouseEvent) => {
      gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.2, overwrite: "auto" });
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      const kind = el?.dataset.cursor ?? (el ? "link" : "");
      const label = el?.dataset.cursorText ?? "";
      if (text.current) text.current.textContent = label;
      gsap.to(ring.current, {
        scale: kind === "view" ? 2.6 : kind === "link" ? 1.7 : 1,
        backgroundColor: kind === "view" ? "#ff3e62" : "rgba(255,62,98,0)",
        duration: 0.3,
        overwrite: "auto",
      });
      gsap.to(dot.current, { scale: kind ? 0 : 1, duration: 0.2 });
      gsap.to(text.current, { opacity: label ? 1 : 0, duration: 0.2 });
    };
    const leave = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.2 });
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    document.addEventListener("mouseleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.removeEventListener("mouseleave", leave);
    };
  }, []);

  if (!finePointer()) return null;
  return (
    <>
      <div ref={ring} className="fixed top-0 left-0 z-[90] pointer-events-none size-10 rounded-full border border-accent flex items-center justify-center">
        <span ref={text} className="font-mono text-[0.28rem] uppercase text-black opacity-0 whitespace-nowrap" />
      </div>
      <div ref={dot} className="fixed top-0 left-0 z-[91] pointer-events-none size-1.5 rounded-full bg-accent" />
    </>
  );
}
