import { h } from "../dom.js";

const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

// Contact: a short line, the email large, then each link as a ruled row.
export function render(section, { site }) {
  return h("div", { class: "contact" },
    h("div", { class: "contact__main" },
      site.contact?.blurb ? h("p", { class: "contact__blurb" }, site.contact.blurb) : null,
      h("a", { class: "contact__mail", href: `mailto:${site.email}` },
        site.email, h("span", { "aria-hidden": "true" }, "↗")),
      site.links?.length
        ? h("ul", { class: "contact__links" }, site.links.map((l) =>
            h("li", {}, h("a", { class: "contact__link", href: l.url, ...external(l.url) },
              h("span", {}, l.label), h("span", { class: "mono", "aria-hidden": "true" }, "↗")))))
        : null));
}
