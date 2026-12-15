import { logos } from "../lib/data";

// Scrolling strip of company and team logos, leading into "Where I've worked"
export default function LogoStrip() {
  return (
    <div className="border-y border-line py-8 overflow-hidden" aria-label="Companies and teams I've worked with">
      <div className="marquee-track items-center" style={{ ["--dur" as string]: "28s" }}>
        {[...logos, ...logos, ...logos, ...logos].map((l, i) => (
          <img key={i} src={l.image} alt={i < logos.length ? l.name : ""} aria-hidden={i >= logos.length} className="h-10 md:h-14 w-auto mx-10 md:mx-16 opacity-60 hover:opacity-100 transition-opacity object-contain" />
        ))}
      </div>
    </div>
  );
}
