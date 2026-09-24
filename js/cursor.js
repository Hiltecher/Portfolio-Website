// Custom cursor, deliberately kept as simple as it can be while still
// feeling alive: one element, one piece of state, one function that paints
// it. There is no CSS transition-based "lag" element and no standalone
// `scale` CSS property mixed with a JS transform -- both of those were the
// source of every previous bug in this file. Position AND scale are always
// written together as a single `transform` string, so there is exactly one
// source of truth and nothing that can drift apart or fight itself.

const TARGETS = "a, button, .card";
const SIZE = 20; // px -- keep in sync with the width/height in cursor.css

export function initCursor() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;

  const cursor = document.createElement("div");
  cursor.className = "cursor";
  document.body.append(cursor);
  document.documentElement.classList.add("has-cursor");

  let x = 0, y = 0, locked = false, down = false, seen = false;

  function paint() {
    const scale = down ? 0.7 : locked ? 1.8 : 1;
    cursor.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${scale})`;
    cursor.classList.toggle("is-locked", locked);
  }

  addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    paint();
    if (!seen) { seen = true; cursor.classList.add("is-visible"); }
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    locked = !!e.target.closest?.(TARGETS);
    paint();
  });
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => seen && cursor.classList.add("is-visible"));
  addEventListener("mousedown", () => { down = true; paint(); });
  addEventListener("mouseup", () => { down = false; paint(); });
}
