import { h } from "./dom.js";
import { pixelIcon } from "./pixel.js";

// The fixed menu bar across the top: logo, one menu item per section,
// and a clock for wherever you're based.
export function renderMenubar(site, sections) {
  const clock = h("span", { class: "menubar__clock" });
  const tick = () => {
    try {
      const time = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", timeZone: site.timezone || "UTC"
      }).format(new Date());
      clock.textContent = `${site.location.split(",")[0]} ${time}`;
    } catch { clock.textContent = ""; }
  };
  tick(); setInterval(tick, 30000);

  const brand = h("a", { class: "menubar__brand", href: "#top", "aria-label": `${site.name}, back to top` },
    pixelIcon("diamond", { scale: 2 }), h("span", {}, site.handle));

  const nav = h("nav", { class: "menubar__nav", "aria-label": "Sections" },
    sections.filter((s) => !s.banner).map((s) => h("a", { href: `#${s.id}`, "data-nav": s.id }, s.label)));

  return { brand, nav, clock };
}

// Highlights the menu item for whichever section is on screen, and marks
// that section's window as the focused one (blue title bar).
export function initNav(nav) {
  if (!("IntersectionObserver" in window)) return;
  const links = new Map([...nav.querySelectorAll("[data-nav]")].map((a) => [a.dataset.nav, a]));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.remove("is-active"));
      document.querySelectorAll(".window.is-active").forEach((w) => w.classList.remove("is-active"));
      const link = links.get(e.target.id);
      if (!link) nav.scrollLeft = 0; // back at the hero: nothing highlighted
      if (link) {
        link.classList.add("is-active");
        // On phones the menu scrolls sideways: keep the active item in view.
        // (Set scrollLeft directly rather than scrollIntoView, which can
        // interrupt the page's own smooth scroll.)
        const l = link.offsetLeft, r = l + link.offsetWidth;
        if (l < nav.scrollLeft) nav.scrollLeft = l - 8;
        else if (r > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = r - nav.clientWidth + 8;
      }
      e.target.querySelector(".window")?.classList.add("is-active");
    }
  }, { rootMargin: "-45% 0px -50% 0px" });

  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}
