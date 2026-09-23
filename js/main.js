import { h, pad } from "./dom.js";
import { render as hero } from "./sections/hero.js";
import { render as projects } from "./sections/projects.js";
import { render as experience } from "./sections/experience.js";
import { render as about } from "./sections/about.js";
import { render as contact } from "./sections/contact.js";
import { render as logos } from "./sections/logos.js";
import { renderTopbar, renderFooter, initNav } from "./chrome.js";
import { initCursor } from "./cursor.js";
import { initReveal } from "./reveal.js";
import { initMagnetic } from "./magnetic.js";

/* SECTION REGISTRY
   Each entry in data/site.json -> "sections" has a `type`. That type is looked up here.
   To add a new kind of section: create js/sections/<name>.js exporting render(section, data),
   import it above, and add it to this object. */
const RENDERERS = { projects, experience, about, contact, logos };

const load = (path) =>
  fetch(path).then((r) => {
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json();
  });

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

    const topbar = renderTopbar(site, site.sections);
    document.getElementById("topbar").replaceChildren(topbar.brand, topbar.nav, topbar.clock);
    document.getElementById("footer").replaceChildren(...renderFooter(site));

    // Sections marked `banner: true` (e.g. the logo strip) render full-width,
    // with no number or heading, and don't consume a number from the count.
    let num = 0;
    const sectionNodes = site.sections.map((s) => {
      const renderer = RENDERERS[s.type];
      if (!renderer) { console.warn(`Unknown section type "${s.type}"`); return null; }
      if (s.banner) return h("section", { class: "section section--banner", id: s.id }, renderer(s, data));
      num += 1;
      return h("section", { class: "section wrap", id: s.id },
        h("div", { class: "section__head" },
          h("span", { class: "section__num mono" }, `${pad(num)} //`),
          h("h2", { class: "section__title" }, s.label)),
        renderer(s, data));
    });

    app.replaceChildren(hero(site), ...sectionNodes);

    initNav(topbar.nav, topbar.indicator);
    initReveal();
    initMagnetic();
  } catch (err) {
    console.error(err);
    app.replaceChildren(h("div", { class: "error" },
      h("p", { class: "mono" }, "Could not load site data."),
      h("p", {}, "If you opened index.html by double-clicking, browsers block reading local JSON. Run ",
        h("code", {}, "python3 -m http.server 8000"), " in this folder and visit ",
        h("code", {}, "http://localhost:8000"), ".")));
  }
}

initCursor();
boot();
