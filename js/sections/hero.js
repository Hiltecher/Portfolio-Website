import { h } from "../dom.js";

export function render(site) {
  return h("section", { class: "hero wrap", id: "top" },
    h("div", { class: "hero__meta mono dim" },
      h("span", {}, "// Portfolio"),
      h("span", {}, site.location)
    ),
    h("h1", { class: "hero__name" }, site.name, h("span", {}, ".")),
    h("p", { class: "hero__bar" }, site.title),
    h("p", { class: "hero__tagline" }, site.tagline),
    site.stats?.length
      ? h("div", { class: "hero__stats mono" }, site.stats.map((s) =>
          h("div", {}, h("strong", {}, s.value), h("span", { class: "dim" }, s.label))))
      : null
  );
}
