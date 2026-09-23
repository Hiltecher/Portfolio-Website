import { h } from "../dom.js";

export function render(section, { site }) {
  const { paragraphs = [], facts = [], skills = {} } = site.about || {};
  return h("div", { class: "about" },
    h("div", { class: "about__body" }, paragraphs.map((p) => h("p", {}, p))),
    h("div", {},
      h("div", { class: "facts mono" }, facts.map((f) =>
        h("div", {}, h("span", { class: "dim" }, f.label), h("span", {}, f.value))
      )),
      Object.keys(skills).length
        ? h("div", { class: "skills" }, Object.entries(skills).map(([group, items]) =>
            h("div", { class: "skills__group" },
              h("h3", { class: "mono" }, group),
              h("div", { class: "skills__chips" }, items.map((s) => h("span", { class: "chip mono" }, s))))))
        : null
    )
  );
}
