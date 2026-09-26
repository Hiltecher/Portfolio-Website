import { h } from "../dom.js";
import { pixelIcon } from "../pixel.js";

// Contact, drawn as a dialog box.
export function render(section, { site }) {
  const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return h("div", { class: "dialog" },
    h("div", { class: "dialog__icon" }, pixelIcon("mail", { scale: 5 })),
    h("div", {},
      site.contact?.blurb ? h("p", { class: "dialog__blurb" }, site.contact.blurb) : null,
      h("a", { class: "dialog__mail", href: `mailto:${site.email}` }, site.email),
      h("div", { class: "dialog__actions" },
        h("a", { class: "btn btn--primary", href: `mailto:${site.email}` }, "Send email"),
        (site.links || []).map((l) => h("a", { class: "btn", href: l.url, ...external(l.url) }, l.label))))
  );
}
