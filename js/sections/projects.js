import { h, pad } from "../dom.js";

// One project card. Edit this to change how every card looks.
function card(p, i) {
  const external = (url) => /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return h("article", { class: "card" },
    h("div", { class: "card__top mono" },
      h("span", { class: "dim" }, `/${pad(i + 1)}`),
      h("span", { class: "card__status" }, p.status || "")
    ),
    p.image ? h("div", { class: "card__img-wrap" }, h("img", { class: "card__img", src: p.image, alt: "", loading: "lazy" })) : null,
    h("h3", { class: "card__title" }, p.title),
    p.role ? h("p", { class: "card__role mono dim" }, [p.role, p.year].filter(Boolean).join(" · ")) : null,
    h("p", { class: "card__desc" }, p.description),
    p.tags?.length ? h("div", { class: "tags mono" }, p.tags.map((t) => h("span", { class: "tag" }, t))) : null,
    p.links?.length
      ? h("div", { class: "card__links mono" }, p.links.map((l) => h("a", { href: l.url, ...external(l.url) }, `${l.label} ↗`)))
      : null
  );
}

// Renders every project whose `category` matches the section's `category`.
export function render(section, { projects }) {
  const items = projects.filter((p) => p.category === section.category);
  return h("div", {},
    section.intro ? h("p", { class: "section__intro" }, section.intro) : null,
    items.length
      ? h("div", { class: "grid" }, items.map(card))
      : h("p", { class: "dim mono" }, "Nothing here yet.")
  );
}
