import { h, pad } from "./dom.js";
import { render as hero } from "./sections/hero.js";
import { render as projects } from "./sections/projects.js";
import { render as experience } from "./sections/experience.js";
import { render as about } from "./sections/about.js";
import { render as contact } from "./sections/contact.js";
import { render as logos } from "./sections/logos.js";
import { renderMenubar, initNav } from "./chrome.js";
import { makeWindow, initWindows } from "./window.js";
import { initReveal } from "./reveal.js";

/* SECTION REGISTRY
   Each entry in data/site.json -> "sections" has a `type`, looked up here.
   To add a new kind of section: create js/sections/<name>.js exporting
   render(section, data), import it above, and add it to this object.
   A renderer returns either a DOM node, or { body, status } where status
   is a list of short strings for the window's bottom status bar. */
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

    const bar = renderMenubar(site, site.sections);
    document.getElementById("menubar").replaceChildren(bar.brand, bar.nav, bar.clock);

    // Sections marked `banner: true` (the logo ticker) run full width with
    // no window around them and don't take a number. Everything else is
    // wrapped in a window: `file` is the title-bar text, `icon` a name from
    // js/pixel.js, and `variant` ("terminal" or "dialog") changes its style.
    let num = 0;
    const sectionNodes = site.sections.map((s) => {
      const renderer = RENDERERS[s.type];
      if (!renderer) { console.warn(`Unknown section type "${s.type}"`); return null; }
      const out = renderer(s, data);
      if (s.banner) return h("section", { class: "section section--banner", id: s.id }, out);

      const { body, status } = out instanceof Node ? { body: out } : out;
      num += 1;
      const win = makeWindow(
        { title: s.file || `${s.id}.exe`, icon: s.icon, variant: s.variant, num: pad(num), label: s.label, intro: s.intro },
        body, status);
      return h("section", { class: `section wrap${s.variant ? ` section--${s.variant}` : ""}`, id: s.id }, win);
    });

    app.replaceChildren(hero(site), ...sectionNodes);

    initNav(bar.nav);
    initWindows(app);
    initReveal();
  } catch (err) {
    console.error(err);
    app.replaceChildren(h("div", { class: "error" },
      h("p", { class: "mono" }, "Fatal error: could not load site data."),
      h("p", {}, "If you opened index.html by double-clicking, browsers block reading local JSON. Run ",
        h("code", {}, "python3 -m http.server 8000"), " in this folder and visit ",
        h("code", {}, "http://localhost:8000"), ".")));
  }
}

boot();
