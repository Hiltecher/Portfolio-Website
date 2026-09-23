// Custom cursor: a small dot that tracks the pointer exactly, plus a soft
// ring that lags behind and grows over anything clickable. Only runs on
// devices with a fine pointer that can hover (i.e. not touch screens).

const TARGETS = "a, button, .card";
const LERP = 0.2;          // 0 = ring never arrives, 1 = instant
const RING_IDLE = 26;      // px diameter at rest
const RING_LOCK = 64;      // px diameter over a target

export function initCursor() {
  if (!matchMedia("(pointer: fine) and (hover: hover)").matches) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const root = document.createElement("div");
  root.className = "cursor";
  const dot = document.createElement("div");
  dot.className = "cursor__dot";
  const ring = document.createElement("div");
  ring.className = "cursor__ring";
  root.append(dot, ring);
  document.body.append(root);
  document.documentElement.classList.add("has-cursor");

  const mouse = { x: -100, y: -100 };
  const ringPos = { x: -100, y: -100, size: RING_IDLE };
  let target = null;
  let seen = false;

  addEventListener("mousemove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!seen) { ringPos.x = mouse.x; ringPos.y = mouse.y; seen = true; root.classList.add("is-visible"); }
    dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    target = e.target.closest?.(TARGETS) || null;
    root.classList.toggle("is-locked", !!target);
  });
  document.addEventListener("mouseleave", () => root.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => seen && root.classList.add("is-visible"));
  addEventListener("mousedown", () => root.classList.add("is-down"));
  addEventListener("mouseup", () => root.classList.remove("is-down"));

  function frame() {
    const goalSize = target && target.isConnected ? RING_LOCK : RING_IDLE;
    const k = reduced ? 1 : LERP;
    ringPos.x += (mouse.x - ringPos.x) * k;
    ringPos.y += (mouse.y - ringPos.y) * k;
    ringPos.size += (goalSize - ringPos.size) * k;
    ring.style.width = ring.style.height = `${ringPos.size}px`;
    ring.style.transform = `translate(${ringPos.x - ringPos.size / 2}px, ${ringPos.y - ringPos.size / 2}px)`;
    requestAnimationFrame(frame);
  }
  frame();
}
