import { h } from "../dom.js";

export function render(section, { site }) {
  const external = (url) => /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return h("div", { class: "contact" },
    h("a", { class: "contact__mail", href: `mailto:${site.email}` }, site.email),
    site.phone ? h("p", { class: "contact__phone mono" }, site.phone) : null,
    h("div", { class: "contact__links mono" }, (site.links || []).map((l) =>
      h("a", { class: "btn", href: l.url, ...external(l.url) }, l.label)
    ))
  );
}
