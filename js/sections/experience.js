import { h } from "../dom.js";

// A slow, looping strip of company logos. Seamless by repetition, with no
// width measuring: the track holds REPEATS copies and CSS moves it by exactly
// half its width. REPEATS is even, so half the track is always a whole
// number of copies and the loop restarts on an identical frame.
const REPEATS = 8;
const SECONDS_PER_COPY = 14;

function logoStrip(label, logos) {
  const mark = (l) => l.image
    ? h("img", { class: "logos__img", src: l.image, alt: l.name })
    : h("span", { class: "logos__word hud" }, l.name);
  const set = (i) => h("div", { class: "logos__set", "aria-hidden": i > 0 ? "true" : null },
    logos.map((l) => h("div", { class: "logos__item" }, mark(l))));
  const track = h("div", { class: "logos__track" }, Array.from({ length: REPEATS }, (_, i) => set(i)));
  track.style.animationDuration = `${(REPEATS / 2) * SECONDS_PER_COPY}s`;
  return h("div", { class: "logos corners" },
    label ? h("p", { class: "logos__label hud" }, `// ${label}`) : null,
    h("div", { class: "logos__viewport" }, track));
}

// Experience: the logo strip, then a timeline of roles.
export function render(section, { experience, logos }) {
  return h("div", { class: "exp" },
    logos?.length ? logoStrip(section.logosLabel, logos) : null,
    h("ol", { class: "timeline" }, experience.map((r) =>
      h("li", { class: `tl${/now/i.test(r.period) ? " tl--now" : ""}` },
        h("p", { class: "tl__when hud" }, r.period),
        h("span", { class: "tl__node", "aria-hidden": "true" }),
        h("div", { class: "tl__body" },
          h("h3", { class: "tl__title" }, r.title),
          h("p", { class: "tl__org" }, r.org),
          r.note ? h("p", { class: "tl__note" }, r.note) : null))))
  );
}
