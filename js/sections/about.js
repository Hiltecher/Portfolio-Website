import { h } from "../dom.js";

// A barcode drawn from a string, so it's stable between visits (purely decorative).
function barcode(seed) {
  let n = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const bars = Array.from({ length: 38 }, () => {
    n = (n * 1103515245 + 12345) >>> 0;
    return h("i", { style: `width:${1 + (n % 4)}px;margin-right:${1 + ((n >> 3) % 3)}px` });
  });
  return h("span", { class: "barcode", "aria-hidden": "true" }, bars);
}

// About: the bio on the left, a profile card (facts + skills) on the right.
export function render(section, { site }) {
  const { paragraphs = [], facts = [], skills = {} } = site.about || {};
  return h("div", { class: "about" },
    h("div", { class: "about__text" }, paragraphs.map((p) => h("p", {}, p))),
    h("aside", { class: "about__card panel" },
      h("div", { class: "about__card-head" },
        h("span", { class: "hud" }, "// Profile"),
        h("span", { class: "hud about__id" }, `ID ${site.handle}-${(site.stats?.[0]?.value) || ""}`.trim())),
      facts.length
        ? h("dl", { class: "facts" }, facts.map((f) =>
            h("div", {}, h("dt", { class: "hud" }, f.label), h("dd", {}, f.value))))
        : null,
      Object.entries(skills).map(([group, items]) =>
        h("div", { class: "skills" },
          h("h3", { class: "hud" }, group),
          h("div", { class: "skills__tags" }, items.map((s) => h("span", { class: "tag" }, s))))),
      h("div", { class: "about__foot" }, barcode(site.name + site.email), h("span", { class: "hud" }, "Registered subject"))
    )
  );
}
