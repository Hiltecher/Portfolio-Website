import { h, pad } from "../dom.js";

const external = (url) => /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

// One project card. Edit this to change how every card looks.
function card(p, i, code) {
  return h("article", { class: "pcard panel" },
    h("div", { class: "pcard__top" },
      h("span", { class: "pcard__idx hud" }, `${code}-${pad(i + 1)}`),
      p.status ? h("span", { class: "pcard__status hud" }, p.status) : null),
    p.image ? h("div", { class: "pcard__img" }, h("img", { src: p.image, alt: "", loading: "lazy" })) : null,
    h("h3", { class: "pcard__title" }, p.title),
    p.role ? h("p", { class: "pcard__role hud" }, [p.role, p.year].filter(Boolean).join("  //  ")) : null,
    h("p", { class: "pcard__desc" }, p.description),
    p.tags?.length ? h("div", { class: "pcard__tags" }, p.tags.map((t) => h("span", { class: "tag" }, t))) : null,
    p.links?.length
      ? h("div", { class: "pcard__links" }, p.links.map((l) => h("a", { class: "hud", href: l.url, ...external(l.url) }, `${l.label} ↗`)))
      : null
  );
}

// Renders every project whose `category` matches the section's `category`.
// `columns` in the section sets how many cards sit side by side on desktop.
export function render(section, { projects }) {
  const items = projects.filter((p) => p.category === section.category);
  const code = section.code || section.id.slice(0, 3).toUpperCase();
  if (!items.length) return h("p", { class: "hud" }, "Nothing here yet.");
  const grid = h("div", { class: "pgrid" }, items.map((p, i) => card(p, i, code)));
  grid.style.setProperty("--cols", section.columns || 2);
  return grid;
}
