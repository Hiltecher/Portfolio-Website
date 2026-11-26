import { h, pad } from "./dom.js";

// The fixed top bar: name, one link per section, local time, contact button.
export function renderNav(site, sections) {
  const clock = h("span", { class: "nav__clock mono" });
  const tick = () => {
    try {
      const time = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", timeZone: site.timezone || "UTC"
      }).format(new Date());
      clock.textContent = `${site.location.split(",")[0]} ${time}`;
    } catch { clock.textContent = ""; }
  };
  tick(); setInterval(tick, 30000);

  return h("div", { class: "nav__inner wrap" },
    h("a", { class: "nav__brand", href: "#top" }, site.fullName || site.name),
    h("nav", { class: "nav__links", "aria-label": "Sections" },
      sections.map((s) => h("a", { class: "mono", href: `#${s.id}`, "data-nav": s.id }, s.nav || s.label))),
    clock,
    h("a", { class: "btn btn--sm btn--ghost nav__cta", href: `mailto:${site.email}` }, "Get in touch"));
}

// The [01] 02 03 index pinned to the left edge on wide screens.
export function renderIndex(sections) {
  return sections.map((s, i) =>
    h("a", { href: `#${s.id}`, "data-nav": s.id, "aria-label": s.label }, pad(i + 1)));
}

export function renderFooter(site) {
  return h("div", { class: "foot__inner wrap" },
    h("span", { class: "mono" }, `© ${new Date().getFullYear()} ${site.fullName || site.name}`),
    h("span", { class: "mono" }, site.footerNote || "Built by hand in HTML, CSS and JavaScript"),
    h("a", { class: "mono", href: "#top" }, "Back to top ↑"));
}

// Solid bar after scrolling, and highlights whichever section is on screen
// in both the top bar and the side index.
export function initNav(navEl, indexEl) {
  const onScroll = () => navEl.classList.toggle("is-solid", window.scrollY > 24);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  if (!("IntersectionObserver" in window)) return;
  const all = [...navEl.querySelectorAll("[data-nav]"), ...(indexEl ? indexEl.querySelectorAll("[data-nav]") : [])];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      all.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === e.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}
