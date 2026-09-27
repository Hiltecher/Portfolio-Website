// Scroll reveal: blocks rise softly into place as they enter the viewport
// (styles in base.css). Nothing is hidden until this runs, so if JS fails
// the page is still fully visible.

const SELECTOR = ".hero__inner > *, .sec-head, .pcard, .logos, .tl, .contact";

export function initReveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const els = [...document.querySelectorAll(SELECTOR)];

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    }
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });

  // stagger siblings so a row of cards arrives one after another
  els.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.matches(SELECTOR));
    el.style.setProperty("--rd", `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
    el.classList.add("reveal");
    io.observe(el);
  });
}
