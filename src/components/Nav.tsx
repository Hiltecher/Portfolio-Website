import { useEffect, useState } from "react";
import { site } from "../lib/data";
import { scrollToTarget } from "../lib/motion";

const links = [
  { label: "Work", href: "#work" },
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
    <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 md:px-10 py-5 mix-blend-difference text-white">
      <a href="#top" onClick={(e) => go(e, "#top")} className="font-display font-bold tracking-tight text-lg">
        Mano<span className="text-volt">.</span>
      </a>
      <nav className="hidden md:flex gap-8 font-mono text-xs uppercase tracking-widest" aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} className="hover:text-volt transition-colors">
            {l.label}
          </a>
        ))}
      </nav>
      <div className="font-mono text-xs tracking-widest tabular-nums">
        <span className="hidden sm:inline text-white/60">LON </span>
        {time}
      </div>
    </header>
  );
}
