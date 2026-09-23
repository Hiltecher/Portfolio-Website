// Fades and lifts content into place as it enters the viewport.
// Call once after the page's content is in the DOM. Safe to call again
// (e.g. after adding content later) -- already-observed elements are skipped.

const SELECTOR = ".hero > *, .section__head, .section__intro, .card, .role, .about__body > *, .facts, .skills__group, .contact > *";

export function initReveal() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const els = document.querySelectorAll(SELECTOR);
  if (reduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("reveal", "is-in"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  els.forEach((el, i) => {
    if (el.classList.contains("reveal")) return;
    el.classList.add("reveal");
    el.style.setProperty("--rd", `${(i % 6) * 70}ms`);
    io.observe(el);
  });
}
