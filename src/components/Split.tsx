import type { ElementType } from "react";

/** Splits text into masked words/characters so GSAP can animate [data-char]. */
export function SplitChars({ text, className = "", as: Tag = "span" }: { text: string; className?: string; as?: ElementType }) {
  return (
    <Tag className={className} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden className="inline-block whitespace-nowrap overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.22em] last:mr-0">
          {word.split("").map((c, i) => (
            <span key={i} data-char className="inline-block will-change-transform">{c}</span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

/** Words that light up as you scroll (scrubbed by About). */
export function SplitWords({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-word className="inline-block mr-[0.28em] opacity-15">{w}</span>
      ))}
    </p>
  );
}
