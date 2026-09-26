// Custom cursor, deliberately kept as simple as it can be while still
// feeling alive: one element, one piece of state, one function that paints
// it. There is no CSS transition-based "lag" element and no standalone
// `scale` CSS property mixed with a JS transform -- both of those were the
// source of every previous bug in this file. Position AND scale are always
// written together as a single `transform` string, so there is exactly one
// source of truth and nothing that can drift apart or fight itself.

const TARGETS = "a, button, .card";
const SIZE = 16; // px -- keep in sync with the width/height in cursor.css

export function initCursor() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;

  const cursor = document.createElement("div");
  cursor.className = "cursor";
  document.body.append(cursor);
  document.documentElement.classList.add("has-cursor");

  // Position and click-scale are the only things this function writes to
  // the transform, and it always writes both together as one string --
  // the "locked" (hover) state is handled purely in CSS via a class, so
  // it can never fight with the transform this sets.
  let x = 0, y = 0, down = false, seen = false;

  function paint() {
    const scale = down ? 0.7 : 1;
    cursor.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${scale})`;
  }

  addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    paint();
    if (!seen) { seen = true; cursor.classList.add("is-visible"); }
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    cursor.classList.toggle("is-locked", !!e.target.closest?.(TARGETS));
  });
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => seen && cursor.classList.add("is-visible"));
  addEventListener("mousedown", () => { down = true; paint(); });
  addEventListener("mouseup", () => { down = false; paint(); });
}
