// Custom cursor: a dot that snaps exactly to the pointer, plus a ring that
// trails behind it and grows red over anything clickable. Only runs on
// devices with a fine pointer that can hover (i.e. not touch screens).
//
// Deliberately simple: both elements just get their transform set on every
// mousemove. The dot has no CSS transition, so it tracks instantly; the
// ring DOES have a transition on transform, so the browser eases it toward
// each new target itself. That's what makes it "lag" behind, with no
// per-frame JS loop and no animating width/height (which is what made the
// earlier version janky -- width/height changes force layout on every
// frame; transform/scale changes don't).

const TARGETS = "a, button, .card";

export function initCursor() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;

  const root = document.createElement("div");
  root.className = "cursor";
  const dot = document.createElement("div");
  dot.className = "cursor__dot";
  const ring = document.createElement("div");
  ring.className = "cursor__ring";
  root.append(dot, ring);
  document.body.append(root);
  document.documentElement.classList.add("has-cursor");

  let seen = false;

  addEventListener("mousemove", (e) => {
    const pos = `translate(${e.clientX}px, ${e.clientY}px)`;
    dot.style.transform = pos;
    ring.style.transform = pos;
    if (!seen) { seen = true; root.classList.add("is-visible"); }
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    root.classList.toggle("is-locked", !!e.target.closest?.(TARGETS));
  });
  document.addEventListener("mouseleave", () => root.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => seen && root.classList.add("is-visible"));
  addEventListener("mousedown", () => root.classList.add("is-down"));
  addEventListener("mouseup", () => root.classList.remove("is-down"));
}
