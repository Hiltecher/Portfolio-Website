import { h } from "../dom.js";
import { initSignal } from "../signal.js";

const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

// Returns two blocks: the full-screen hero (meta columns, signal trace,
// giant name) and the short intro paragraph that follows it.
export function render(site) {
  const hero = site.hero || {};
  const canvas = h("canvas", { class: "hero__signal", "aria-hidden": "true" });

  const top = h("section", { class: "hero", id: "top" },
    canvas,
    hero.meta?.length
      ? h("div", { class: "hero__top wrap" },
          h("dl", { class: "hero__meta" }, hero.meta.map((m) =>
            h("div", { class: "hero__meta-item" },
              h("dt", { class: "mono" }, m.label),
              h("dd", {}, m.value)))))
      : null,
    hero.figure ? h("p", { class: "hero__fig mono wrap", "aria-hidden": "true" }, hero.figure) : null,
    h("h1", { class: "hero__word wrap" },
      h("span", { class: "sr-only" }, `${site.fullName || site.name}, ${site.title}`),
      h("span", { "aria-hidden": "true" }, hero.wordmark || site.name))
  );

  const intro = h("section", { class: "intro", "aria-label": "About" },
    h("div", { class: "intro__inner wrap" },
      h("p", { class: "intro__label mono" }, hero.introLabel || "About"),
      h("div", { class: "intro__body" },
        h("p", { class: "intro__text" }, site.tagline),
        hero.actions?.length
          ? h("div", { class: "intro__actions" }, hero.actions.map((a) =>
              h("a", { class: `btn${a.style === "primary" ? "" : " btn--ghost"}`, href: a.url, ...external(a.url) },
                a.label, h("span", { class: "btn__arrow", "aria-hidden": "true" }, a.url.startsWith("#") ? "↓" : "↗"))))
          : null)));

  requestAnimationFrame(() => initSignal(canvas, top));
  return [top, intro];
}
