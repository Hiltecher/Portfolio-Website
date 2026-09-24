// Custom cursor: one element, one job. A ring follows the pointer with a
// short CSS transition (that's what gives it a smooth "catch up" feel
// instead of teleporting), and grows red over anything clickable.
//
// Kept deliberately to a single element: two elements (a dot plus a
// separately-lagging ring) each computing their own centering offset was
// the source of the last two rounds of bugs -- any tiny mismatch between
// them shows up immediately as the two drifting apart. One element, one
// position calculation, nothing to fall out of sync.

const TARGETS = "a, button, .card";
const SIZE = 26; // px -- keep in sync with the width/height in cursor.css

export function initCursor() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;

  const cursor = document.createElement("div");
  cursor.className = "cursor";
  document.body.append(cursor);
  document.documentElement.classList.add("has-cursor");

  let seen = false;

  addEventListener("mousemove", (e) => {
    cursor.style.transform = `translate(${e.clientX - SIZE / 2}px, ${e.clientY - SIZE / 2}px)`;
    if (!seen) { seen = true; cursor.classList.add("is-visible"); }
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    cursor.classList.toggle("is-locked", !!e.target.closest?.(TARGETS));
  });
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => seen && cursor.classList.add("is-visible"));
  addEventListener("mousedown", () => cursor.classList.add("is-down"));
  addEventListener("mouseup", () => cursor.classList.remove("is-down"));
}
