import { h } from "../dom.js";

export function render(section, { experience }) {
  return h("div", { class: "timeline" }, experience.map((r) =>
    h("div", { class: "role" },
      h("span", { class: "mono dim" }, r.period),
      h("div", {},
        h("h3", { class: "role__title" }, r.title),
        h("p", { class: "role__org mono" }, r.org),
        r.note ? h("p", { class: "dim" }, r.note) : null
      )
    )
  ));
}
