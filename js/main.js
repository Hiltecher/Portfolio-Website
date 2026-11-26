import { h, pad } from "./dom.js";
import { render as hero } from "./sections/hero.js";
import { render as projects } from "./sections/projects.js";
import { render as experience } from "./sections/experience.js";
import { render as contact } from "./sections/contact.js";
import { renderNav, renderIndex, renderFooter, initNav } from "./chrome.js";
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

// Every section shares one frame: a small "01 / Label" on the left, the big
// heading and optional intro on the right, then the section's own content.
// "theme": "light" in site.json flips a section to black on white.
function frame(s, num, content) {
  return h("section", {
      class: `section section--${s.type}${s.theme === "light" ? " section--light" : ""}`,
      id: s.id, "aria-labelledby": `${s.id}-title`
    },
    h("div", { class: "wrap" },
      h("header", { class: "sec-head" },
        h("p", { class: "sec-head__label mono" }, `${pad(num)} / ${s.nav || s.label}`),
        h("h2", { class: "sec-head__title", id: `${s.id}-title` }, s.label),
        s.intro ? h("p", { class: "sec-head__intro" }, s.intro) : null),
      content));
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
    const indexEl = document.getElementById("index");
    navEl.replaceChildren(renderNav(site, site.sections));
    indexEl?.replaceChildren(...renderIndex(site.sections));
    document.getElementById("foot")?.replaceChildren(renderFooter(site));

    const sectionNodes = site.sections.map((s, i) => {
      const renderer = RENDERERS[s.type];
      if (!renderer) { console.warn(`Unknown section type "${s.type}"`); return null; }
      return frame(s, i + 1, renderer(s, data));
    }).filter(Boolean);

    app.replaceChildren(...hero(site), ...sectionNodes);

    initNav(navEl, indexEl);
    initReveal();
  } catch (err) {
    console.error(err);
    app.replaceChildren(h("div", { class: "error wrap" },
      h("p", { class: "mono" }, "Error / could not load site data"),
      h("p", {}, "If you opened index.html by double-clicking, browsers block reading local JSON. Run ",
        h("code", {}, "python3 -m http.server 8000"), " in this folder and visit ",
        h("code", {}, "http://localhost:8000"), ".")));
  }
}

boot();
