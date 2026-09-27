import { h } from "./dom.js";

// The fixed navigation bar: name, one link per section, and a clock for
// wherever you're based.
export function renderNav(site, sections) {
  const clock = h("span", { class: "nav__clock hud" });
  const tick = () => {
    try {
      const time = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", timeZone: site.timezone || "UTC"
      }).format(new Date());
      clock.textContent = `${site.location.split(",")[0]} // ${time}`;
    } catch { clock.textContent = ""; }
  };
  tick(); setInterval(tick, 30000);

  const brand = h("a", { class: "nav__brand", href: "#top", "aria-label": `${site.name}, back to top` },
    h("span", { class: "nav__mark", "aria-hidden": "true" }), site.handle);

  const links = h("nav", { class: "nav__links", "aria-label": "Sections" },
    sections.map((s) => h("a", { class: "hud", href: `#${s.id}`, "data-nav": s.id }, s.nav || s.label)));

  return h("div", { class: "nav__inner wrap" }, brand, links, clock);
}

// Highlights the link for whichever section is on screen.
export function initNav(root) {
  if (!("IntersectionObserver" in window)) return;
  const nav = root.querySelector(".nav__links");
  const links = new Map([...nav.querySelectorAll("[data-nav]")].map((a) => [a.dataset.nav, a]));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.remove("is-active"));
      const link = links.get(e.target.id);
      if (!link) { nav.scrollLeft = 0; continue; } // back at the top
      link.classList.add("is-active");
      // On phones the links scroll sideways: keep the active one in view.
      // (scrollLeft rather than scrollIntoView, which can interrupt the
      // page's own smooth scrolling.)
      const l = link.offsetLeft, r = l + link.offsetWidth;
      if (l < nav.scrollLeft) nav.scrollLeft = l - 12;
      else if (r > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = r - nav.clientWidth + 12;
    }
  }, { rootMargin: "-45% 0px -50% 0px" });

  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}
