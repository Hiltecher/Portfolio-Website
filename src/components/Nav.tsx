import { useEffect, useState } from "react";
import { site } from "../lib/data";
import { scrollToTarget } from "../lib/motion";

const links = [
  { label: "Work", href: "#work" },
  { label: "Toolkit", href: "#toolkit" },
  { label: "Experience", href: "#experience" },
  { label: "Outside", href: "#outside" },
  { label: "Contact", href: "#contact" },
];

export default function Nav() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const f = () =>
      setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: site.timezone }).format(new Date()));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-3 md:px-7 py-2 mix-blend-difference text-white">
      <a href="#top" onClick={(e) => go(e, "#top")} className="font-display font-bold tracking-tight text-lg px-3 py-3 -my-1">
        Mano<span className="text-accent">.</span>
      </a>
      <nav className="hidden md:flex gap-1 font-mono text-xs uppercase tracking-widest" aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} className="px-5 py-4 rounded-full hover:text-accent hover:bg-white/10 focus-visible:bg-white/10 transition-colors">
            {l.label}
          </a>
        ))}
      </nav>
      <div className="px-3 font-mono text-xs tracking-widest tabular-nums">
        <span className="hidden sm:inline text-white/60">LON </span>
        {time}
      </div>
    </header>
  );
}
