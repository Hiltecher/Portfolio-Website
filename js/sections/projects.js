import { h, pad } from "../dom.js";

// "PLL frequency-tracking benchmark" -> "pll_frequency_tracking_benchmark"
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// One project card, drawn as a little app window. Edit this to change how
// every card looks. A project can set its own `file` name; otherwise one
// is made from the title plus the section's `ext`.
function card(p, i, ext) {
  const external = (url) => /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return h("article", { class: "card" },
    h("div", { class: "card__bar", "aria-hidden": "true" },
      h("span", { class: "card__dots" }, h("i"), h("i")),
      h("span", { class: "card__file" }, p.file || `${slug(p.title)}.${ext}`)),
    h("div", { class: "card__body" },
      h("div", { class: "card__meta" },
        h("span", { class: "card__idx mono" }, `/${pad(i + 1)}`),
        p.status ? h("span", { class: "card__status" }, p.status) : null),
      p.image ? h("div", { class: "card__img-wrap" }, h("img", { class: "card__img", src: p.image, alt: "", loading: "lazy" })) : null,
      h("h3", { class: "card__title" }, p.title),
      p.role ? h("p", { class: "card__role mono" }, [p.role, p.year].filter(Boolean).join(" · ")) : null,
      h("p", { class: "card__desc" }, p.description),
      p.tags?.length ? h("div", { class: "card__tags" }, p.tags.map((t) => h("span", { class: "key" }, t))) : null,
      p.links?.length
        ? h("div", { class: "card__links" }, p.links.map((l) => h("a", { href: l.url, ...external(l.url) }, `${l.label} ↗`)))
        : null)
  );
}

// Renders every project whose `category` matches the section's `category`.
export function render(section, { projects }) {
  const items = projects.filter((p) => p.category === section.category);
  const ext = section.ext || "txt";
  return {
    body: items.length
      ? h("div", { class: "grid" }, items.map((p, i) => card(p, i, ext)))
      : h("p", { class: "mono" }, "This folder is empty."),
    status: [`${items.length} object(s)`, section.file || section.label]
  };
}
