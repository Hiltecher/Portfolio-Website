import { h } from "../dom.js";

// Experience: a static row of logos, then a ruled list of roles (newest
// first). Any role whose `period` contains "now" is marked as current.
export function render(section, { experience, logos }) {
  const logoRow = logos?.length
    ? h("div", { class: "logos" },
        section.logosLabel ? h("p", { class: "mono" }, section.logosLabel) : h("span"),
        h("ul", { class: "logos__list", "aria-label": section.logosLabel || "Organisations" },
          logos.map((l) => h("li", {},
            l.image ? h("img", { src: l.image, alt: l.name, title: l.name }) : h("span", { class: "mono" }, l.name)))))
    : null;

  return h("div", { class: "exp" },
    logoRow,
    h("ol", { class: "xp" }, experience.map((r) => {
      const now = /now/i.test(r.period);
      return h("li", { class: `xp__row${now ? " is-now" : ""}` },
        h("p", { class: "xp__when mono" },
          h("span", {}, r.period),
          now ? h("span", { class: "xp__now" }, "Current") : null),
        h("div", { class: "xp__head" },
          h("h3", { class: "xp__title" }, r.title),
          h("p", { class: "xp__org mono" }, r.org)),
        r.note ? h("p", { class: "xp__note" }, r.note) : h("span"));
    })));
}
