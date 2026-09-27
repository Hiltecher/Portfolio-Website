import { h } from "../dom.js";
import { initPlexus } from "../plexus.js";

const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function render(site) {
  const hero = site.hero || {};
  const canvas = h("canvas", { class: "hero__net", "aria-hidden": "true" });

  const node = h("section", { class: "hero", id: "top" },
    canvas,
    h("div", { class: "hero__frame corners", "aria-hidden": "true" }),
    hero.sideText?.length
      ? h("p", { class: "hero__side hud", "aria-hidden": "true" }, hero.sideText.join("  /  "))
      : null,
    h("div", { class: "hero__inner wrap" },
      h("div", { class: "hero__meta" },
        h("span", { class: "hud" }, "// Portfolio"),
        h("span", { class: "hud" }, site.location)),
      h("h1", { class: "hero__title" },
        h("span", { class: "hero__outline" }, hero.greeting || "Hello,"), " ",
        h("span", {}, "I'm ", h("em", {}, site.name), ".")),
      h("p", { class: "hero__role" }, h("span", { "aria-hidden": "true" }, "// "), site.title),
      h("p", { class: "hero__tagline" }, site.tagline),
      hero.actions?.length
        ? h("div", { class: "hero__actions" }, hero.actions.map((a) =>
            h("a", { class: `btn${a.style === "primary" ? "" : " btn--ghost"}`, href: a.url, ...external(a.url) },
              a.label, h("span", { class: "btn__arrow", "aria-hidden": "true" }, a.url.startsWith("#") ? "↓" : "↗"))))
        : null,
      site.stats?.length
        ? h("dl", { class: "hero__stats" }, site.stats.map((s) =>
            h("div", { class: "stat" }, h("dt", { class: "hud" }, s.label), h("dd", {}, s.value))))
        : null
    ),
    h("a", { class: "hero__scroll hud", href: `#${site.sections?.[0]?.id || "about"}` }, "Scroll", h("span", { "aria-hidden": "true" }, "↓"))
  );

  // start once the canvas is in the page and has a size
  requestAnimationFrame(() => initPlexus(canvas));
  return node;
}
