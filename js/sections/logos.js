import { h } from "../dom.js";

// A slow, looping strip of logos. Each entry needs a `name`; an `image`
// path (e.g. "assets/logos/adi.png") swaps in a real mark, grayscale by
// default. Without one it falls back to a bordered text wordmark so the
// belt still looks intentional before real logos are added.
//
// The loop is made seamless purely by repetition (no width measuring):
// the track holds many copies of the logo set, laid out with `display:
// contents` groups so gaps land evenly, and CSS moves it by exactly half
// the track's total width. Because REPEATS is even, half the track is
// always a whole number of copies, so the animation restarts on a frame
// that looks identical to the first -- and because there are many copies,
// the track is always far wider than the screen, so there's never a bare
// stretch of empty band while the animation catches up.
const REPEATS = 8;
const SECONDS_PER_COPY = 13; // tune belt speed here

export function render(section, { logos }) {
  if (!logos?.length) return h("div", {});
  const mark = (l) => l.image
    ? h("img", { class: "marquee__logo", src: l.image, alt: l.name })
    : h("span", { class: "marquee__wordmark mono" }, l.name);
  const set = () => h("div", { class: "marquee__set" }, logos.map((l) => h("div", { class: "marquee__item" }, mark(l))));

  const track = h("div", { class: "marquee__track" }, Array.from({ length: REPEATS }, set));
  track.style.animationDuration = `${(REPEATS / 2) * SECONDS_PER_COPY}s`;

  return h("div", {},
    section.label ? h("div", { class: "wrap" }, h("p", { class: "marquee__label mono" }, section.label)) : null,
    h("div", { class: "marquee" }, track)
  );
}
