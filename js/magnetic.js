// Nudges an element a few pixels toward the pointer while hovered, then
// eases back. Gives buttons and links a light, responsive feel.

const SELECTOR = ".btn, .card__links a";
const STRENGTH = 0.3;

export function initMagnetic() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(SELECTOR).forEach((el) => {
    if (el.dataset.magnetic) return;
    el.dataset.magnetic = "1";
    el.style.transition = "transform .25s var(--ease-flow)";
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * STRENGTH;
      const y = (e.clientY - r.top - r.height / 2) * STRENGTH;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });
}
