import { h, pad } from "./dom.js";
import { render as hero } from "./sections/hero.js";
import { render as projects } from "./sections/projects.js";
import { render as experience } from "./sections/experience.js";
import { render as contact } from "./sections/contact.js";
import { renderNav, initNav } from "./chrome.js";
import { initReveal } from "./reveal.js";

/* SECTION REGISTRY
   Each entry in data/site.json -> "sections" has a `type`, looked up here.
   To add a new kind of section: create js/sections/<name>.js exporting
   render(section, data), import it above, and add it to this object. */
const RENDERERS = { projects, experience, contact };

const load = (path) =>
  fetch(path).then((r) => {
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json();
  });

// The heading every section gets: big title and an optional intro line.
function sectionHead(s) {
  return h("header", { class: "sec-head" },
    h("h2", { class: "sec-head__title" }, s.label),
    s.intro ? h("p", { class: "sec-head__intro" }, s.intro) : null);
}

// Each section is a "band": its top edge has a raised, angle-cut tab
// carrying the section number, and bands alternate between black and a
// purple-tinted black so every section reads as its own block.
// (Shape and colours live in components.css under BANDS.)
function band(s, num, content) {
  const n = pad(num);
  return h("section", { class: `section section--${s.type} band band--${num % 2 ? "alt" : "base"}`, id: s.id },
    h("div", { class: "band__tab hud", "aria-hidden": "true" },
      h("span", { class: "band__num" }, n), `// ${s.nav || s.label}`),
    h("span", { class: "band__accent", "aria-hidden": "true" }),
    h("span", { class: "band__ghost", "aria-hidden": "true" }, n),
    h("div", { class: "wrap band__inner" }, sectionHead(s), content));
}

async function boot() {
  const app = document.getElementById("app");
  try {
    const [site, projectList, experienceList, logoList] = await Promise.all([
      load("data/site.json"),
      load("data/projects.json"),
      load("data/experience.json"),
      load("data/logos.json")
    ]);
    const data = { site, projects: projectList, experience: experienceList, logos: logoList };

    const navEl = document.getElementById("nav");
    navEl.replaceChildren(renderNav(site, site.sections));

    const sectionNodes = site.sections.map((s, i) => {
      const renderer = RENDERERS[s.type];
      if (!renderer) { console.warn(`Unknown section type "${s.type}"`); return null; }
      return band(s, i + 1, renderer(s, data));
    });

    app.replaceChildren(hero(site), ...sectionNodes);

    initNav(navEl);
    initReveal();
  } catch (err) {
    console.error(err);
    app.replaceChildren(h("div", { class: "error wrap" },
      h("p", { class: "hud" }, "Error // could not load site data"),
      h("p", {}, "If you opened index.html by double-clicking, browsers block reading local JSON. Run ",
        h("code", {}, "python3 -m http.server 8000"), " in this folder and visit ",
        h("code", {}, "http://localhost:8000"), ".")));
  }
}

boot();
