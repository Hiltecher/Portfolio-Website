import { h } from "../dom.js";
import { pixelIcon } from "../pixel.js";

// About: the bio as a readme, with a "System Properties" panel beside it
// holding the quick facts and skills (skills drawn as keyboard keys).
export function render(section, { site }) {
  const { paragraphs = [], facts = [], skills = {} } = site.about || {};
  return h("div", { class: "about" },
    h("div", { class: "about__text" }, paragraphs.map((p) => h("p", {}, p))),
    h("aside", { class: "props" },
      h("p", { class: "props__title mono" }, pixelIcon("chip", { scale: 2 }), "System properties"),
      facts.length
        ? h("dl", { class: "props__facts" }, facts.map((f) =>
            h("div", {}, h("dt", { class: "mono" }, f.label), h("dd", {}, f.value))))
        : null,
      Object.entries(skills).map(([group, items]) =>
        h("div", { class: "props__group" },
          h("h3", { class: "mono" }, group),
          h("div", { class: "props__keys" }, items.map((s) => h("span", { class: "key" }, s)))))
    )
  );
}
