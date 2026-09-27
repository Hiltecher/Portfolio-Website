// The drifting particle network behind the hero. Points wander slowly and
// link up with thin purple lines when they're close; the pointer pushes
// them away gently and draws red links to nearby points.
//
// Performance: it only animates while the hero is on screen and the tab
// is visible. With reduced motion turned on, it draws one still frame.

const PURPLE = "139, 92, 246";
const RED = "255, 45, 61";

export function initPlexus(canvas, { density = 12500, max = 110, link = 155, reach = 180 } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, nodes = [], onScreen = true;
  const mouse = { x: -1e4, y: -1e4 };

  const make = () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32,
    r: Math.random() * 1.5 + 0.8, red: Math.random() < 0.13
  });

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(max, Math.round((w * h) / density));
    while (nodes.length < n) nodes.push(make());
    nodes.length = n;
    for (const p of nodes) { p.x = Math.min(p.x, w); p.y = Math.min(p.y, h); }
    if (still) draw();
  }

  function step() {
    for (const p of nodes) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 110 && d > 0) { p.x += (dx / d) * 0.9; p.y += (dy / d) * 0.9; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) {
          ctx.strokeStyle = `rgba(${PURPLE}, ${(1 - d / link) * 0.5})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < reach) {
        ctx.strokeStyle = `rgba(${RED}, ${(1 - dm / reach) * 0.55})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = p.red ? `rgb(${RED})` : `rgba(${PURPLE}, 0.9)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function loop() {
    if (onScreen && !document.hidden) { step(); draw(); }
    requestAnimationFrame(loop);
  }

  new ResizeObserver(resize).observe(canvas);
  resize();
  if (still) return;

  addEventListener("pointermove", (e) => {
    const box = canvas.getBoundingClientRect();
    mouse.x = e.clientX - box.left; mouse.y = e.clientY - box.top;
  }, { passive: true });
  const away = () => { mouse.x = mouse.y = -1e4; };
  document.addEventListener("pointerleave", away);
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") away(); }); // touch: let go, links fade
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(canvas);
  loop();
}
