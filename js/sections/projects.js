import { h, pad } from "../dom.js";

const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

const tags = (p) => p.tags?.length ? h("div", { class: "tags" }, p.tags.map((t) => h("span", { class: "tag" }, t))) : null;
const links = (p) => p.links?.length
  ? h("div", { class: "links mono" }, p.links.map((l) => h("a", { href: l.url, ...external(l.url) }, `${l.label} ↗`)))
  : null;

// "list" layout: one full-width row per project (meta | title | description).
// An optional `image` sits underneath, spanning the title and text columns.
function row(p, i) {
  return h("li", { class: "work__row" },
    h("div", { class: "work__meta mono" },
      h("span", {}, pad(i + 1)),
      p.status ? h("span", {}, p.status) : null,
      p.year ? h("span", {}, p.year) : null),
    h("div", { class: "work__head" },
      h("h3", { class: "work__title" }, p.title),
      p.role ? h("p", { class: "work__role" }, p.role) : null),
    h("div", { class: "work__body" }, h("p", {}, p.description), tags(p), links(p)),
    p.image
      ? h("figure", { class: "work__media" }, h("img", { src: p.image, alt: p.imageAlt || "", loading: "lazy" }))
      : null);
}

// "grid" layout: ruled cells, `columns` across on desktop.
function cell(p, i) {
  return h("article", { class: "cell" },
    h("div", { class: "cell__top mono" }, h("span", {}, pad(i + 1)), p.status ? h("span", {}, p.status) : null),
    h("h3", { class: "cell__title" }, p.title),
    p.role ? h("p", { class: "cell__role mono" }, p.role) : null,
    h("p", { class: "cell__desc" }, p.description),
    tags(p), links(p));
}

// Renders every project whose `category` matches the section's `category`.
export function render(section, { projects }) {
  const items = projects.filter((p) => p.category === section.category);
  if (!items.length) return h("p", { class: "mono" }, "Nothing here yet.");
  if ((section.layout || "list") === "grid") {
    const grid = h("div", { class: "cells" }, items.map(cell));
    grid.style.setProperty("--cols", section.columns || 3);
    return grid;
  }
  return h("ol", { class: "work" }, items.map(row));
}
