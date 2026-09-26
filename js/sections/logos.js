import { h } from "../dom.js";

// A scrolling ticker of logos. Each entry needs a `name`; an `image` path
// (e.g. "assets/logos/adi.png") shows the real mark. Without one it falls
// back to the name as text.
//
// The loop is seamless by repetition, with no width measuring: the track
// holds REPEATS copies of the logo set and CSS moves it by exactly half its
// width. REPEATS is even, so half the track is always a whole number of
// copies and the loop restarts on a frame identical to the first. Plenty of
// copies means the track is always far wider than the screen.
const REPEATS = 8;
const SECONDS_PER_COPY = 13; // tune belt speed here

export function render(section, { logos }) {
  if (!logos?.length) return h("div", {});
  const mark = (l) => l.image
    ? h("img", { class: "ticker__logo", src: l.image, alt: l.name })
    : h("span", { class: "ticker__word" }, l.name);
  const set = (i) => h("div", { class: "ticker__set", "aria-hidden": i > 0 ? "true" : null },
    logos.map((l) => h("div", { class: "ticker__item" }, mark(l))));

  const track = h("div", { class: "ticker__track" }, Array.from({ length: REPEATS }, (_, i) => set(i)));
  track.style.animationDuration = `${(REPEATS / 2) * SECONDS_PER_COPY}s`;

  return h("div", { class: "ticker" },
    section.label ? h("h2", { class: "ticker__label" }, section.label) : null,
    h("div", { class: "ticker__viewport" }, track));
}
