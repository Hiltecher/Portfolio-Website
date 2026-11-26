// The hero background: a thin oscilloscope-style trace. A noisy signal
// (dim) with a clean sine locked onto it (bright), drifting slowly, plus a
// scan line. It nods to the frequency-tracking work without shouting.
// Pauses when the hero is off screen or the tab is hidden, and draws a
// single still frame for people who prefer reduced motion.

export function initSignal(canvas, host) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // fixed pseudo-random noise so the trace looks the same on every visit
  const N = 4096;
  const noise = new Float32Array(N);
  let seed = 7;
  for (let i = 0; i < N; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    noise[i] = seed / 4294967296 - 0.5;
  }

  let w = 0, h = 0, mid = 0, amp = 0;
  // The trace sits in the clear band between the meta columns and the big
  // name, so it never runs through text.
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box = canvas.getBoundingClientRect();
    const topEl = host?.querySelector(".hero__top");
    const lowEl = host?.querySelector(".hero__fig") || host?.querySelector(".hero__word");
    const top = topEl ? topEl.getBoundingClientRect().bottom - box.top : h * 0.25;
    const low = lowEl ? lowEl.getBoundingClientRect().top - box.top : h * 0.65;
    const gap = Math.max(low - top, 60);
    mid = Math.round(top + gap / 2) + 0.5;
    amp = Math.min(gap * 0.3, 90);
  }

  function line(color, width, step, yAt) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    for (let x = 0; x <= w + step; x += step) {
      const y = yAt(x);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const k = (Math.PI * 2) / Math.max(w / 2.6, 260);   // a little under three cycles across
    const phase = t * 0.00055;
    const shift = phase / k;                              // noise travels with the wave

    // faint graticule
    ctx.strokeStyle = "rgba(255,255,255,.045)"; ctx.lineWidth = 1;
    const cols = w < 760 ? 6 : 12;
    for (let i = 1; i < cols; i++) {
      const x = Math.round((w / cols) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();

    // noisy input
    line("rgba(255,255,255,.2)", 1, 3, (x) => {
      const i = Math.floor((x - shift) / 3);
      return mid + Math.sin(x * k - phase) * amp
        + noise[((i % N) + N) % N] * amp * 0.85
        + Math.sin(x * k * 6.7 - phase * 2.2) * amp * 0.1;
    });
    // locked estimate
    line("rgba(255,255,255,.7)", 1.25, 2, (x) => mid + Math.sin(x * k - phase) * amp);

    // scan line with a marker where it meets the clean trace
    const cx = (t * 0.045) % w;
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Math.round(cx) + 0.5, 0); ctx.lineTo(Math.round(cx) + 0.5, h); ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fillRect(cx - 2.5, mid + Math.sin(cx * k - phase) * amp - 2.5, 5, 5);
  }

  size();
  document.fonts?.ready.then(() => { size(); draw(reduce ? 9000 : performance.now()); });
  if (reduce) { draw(9000); addEventListener("resize", () => { size(); draw(9000); }); return; }

  let running = false, raf = 0, last = 0;
  const frame = (t) => {
    if (!running) return;
    if (t - last > 32) { draw(t); last = t; }   // ~30 fps is plenty
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  addEventListener("resize", () => { size(); draw(performance.now()); });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(host || canvas);
  } else start();
  draw(performance.now());
}
