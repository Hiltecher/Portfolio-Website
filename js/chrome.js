import { h } from "./dom.js";

export function renderTopbar(site, sections) {
  const clock = h("span", { class: "topbar__clock mono" });
  const tick = () => {
    try {
      clock.textContent = `${site.location.split(",")[0]} ` + new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", timeZone: site.timezone || "UTC"
      }).format(new Date());
    } catch { clock.textContent = ""; }
  };
  tick(); setInterval(tick, 30000);

  const indicator = h("span", { class: "topbar__indicator" });
  const nav = h("nav", { class: "topbar__nav mono", "aria-label": "Sections" },
    sections.filter((s) => !s.banner).map((s) => h("a", { href: `#${s.id}`, "data-nav": s.id }, s.label)),
    indicator);

  return { brand: h("a", { class: "topbar__brand mono", href: "#top" }, site.handle, h("b", {}, "/"), "portfolio"), nav, clock, indicator };
}

export function renderFooter(site) {
  return [
    h("span", { class: "mono" }, `© ${new Date().getFullYear()} ${site.name}`),
    h("span", { class: "mono" }, "Built by hand. HTML / CSS / JS.")
  ];
}

// Slides the red indicator under a nav link (by section id).
function moveIndicator(nav, indicator, link) {
  if (!link) { indicator.classList.remove("is-set"); return; }
  const navRect = nav.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  indicator.style.width = `${linkRect.width}px`;
  indicator.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
  indicator.classList.add("is-set");
}

// Wires up: the indicator following whichever nav link is hovered (falling
// back to the active section), and active-link highlighting as you scroll.
export function initNav(nav, indicator) {
  const links = new Map([...nav.querySelectorAll("[data-nav]")].map((a) => [a.dataset.nav, a]));
  let active = null;

  nav.addEventListener("mouseover", (e) => {
    const a = e.target.closest("[data-nav]");
    if (a) moveIndicator(nav, indicator, a);
  });
  nav.addEventListener("mouseleave", () => moveIndicator(nav, indicator, active));

  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.remove("is-active"));
      const link = links.get(e.target.id);
      link?.classList.add("is-active");
      if (link) { active = link; moveIndicator(nav, indicator, active); }
    }
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}
