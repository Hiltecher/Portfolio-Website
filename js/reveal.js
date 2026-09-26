// Scroll reveal: windows and cards "draw in" line by line as they enter
// the viewport (the stepped clip-path lives in base.css). Nothing is
// hidden until this runs, so if JS fails the page is still fully visible.

const SELECTOR = ".hero__copy > *, .monitor-wrap, .window, .card, .term__row";

export function initReveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const els = [...document.querySelectorAll(SELECTOR)];

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    }
  }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });

  // stagger siblings so a row of cards paints in one after another
  els.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.matches(SELECTOR));
    el.style.setProperty("--rd", `${Math.min(siblings.indexOf(el), 6) * 90}ms`);
    el.classList.add("reveal");
    io.observe(el);
  });
}
