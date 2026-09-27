import { h } from "../dom.js";

const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

// Contact: a panel with the email front and centre, plus a small orbit graphic.
export function render(section, { site }) {
  return h("div", { class: "contact panel" },
    h("div", { class: "contact__main" },
      site.contact?.blurb ? h("p", { class: "contact__blurb" }, site.contact.blurb) : null,
      h("a", { class: "contact__mail", href: `mailto:${site.email}` }, site.email),
      h("div", { class: "contact__actions" },
        h("a", { class: "btn", href: `mailto:${site.email}` }, "Send email", h("span", { class: "btn__arrow", "aria-hidden": "true" }, "→")),
        (site.links || []).map((l) =>
          h("a", { class: "btn btn--ghost", href: l.url, ...external(l.url) }, l.label, h("span", { class: "btn__arrow", "aria-hidden": "true" }, "↗"))))),
    h("div", { class: "orbit", "aria-hidden": "true" },
      h("span", { class: "orbit__ring" }), h("span", { class: "orbit__ring orbit__ring--2" }),
      h("span", { class: "orbit__core" }), h("span", { class: "orbit__star" }, h("i"), h("i"), h("i"), h("i")))
  );
}
