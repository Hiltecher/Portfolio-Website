/* Boot-screen scenes, one per project. Each is a canvas animation driven by progress p (0 to 1) plus a short "lock" pulse
   at the end. A scene supplies its own boot log and readouts; the Loader component supplies the shared frame. */

import { BAHRAIN, fit, smooth, type Pt } from "./circuits";

export type Frame = { g: CanvasRenderingContext2D; w: number; h: number; t: number; p: number; lock: number };

export type Scene = {
  id: string;
  /** Bottom-right line naming what is being "loaded". */
  caption: string;
  log: { at: number; text: string }[];
  /** Three live readouts; the last one is the status and shows in lime. */
  readouts: { label: string; text: (p: number, t: number) => string }[];
  /** Called once per mount so a scene can keep its own state in a closure. */
  create: () => (f: Frame) => void;
};

const ACCENT = "#ff3e62";
const TAU = Math.PI * 2;
const MONO = "12px 'IBM Plex Mono', ui-monospace, monospace";
const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const pad = (n: number, len = 2) => String(n).padStart(len, "0");
const rng = (seed: number) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

function graticule({ g, w, h }: Frame) {
  const cell = 64;
  g.lineWidth = 1;
  g.strokeStyle = "rgba(255,255,255,0.06)";
  g.beginPath();
  for (let x = (w % cell) / 2; x < w; x += cell) { g.moveTo(x, 0); g.lineTo(x, h); }
  for (let y = (h % cell) / 2; y < h; y += cell) { g.moveTo(0, y); g.lineTo(w, y); }
  g.stroke();
}

/* 1. PLL frequency-tracking benchmark: a tracker locking onto a noisy 50 Hz grid signal */
const phaseErr = (p: number, t: number) => Math.pow(1 - p, 2) * 1.6 * Math.sin(t * 1.3);

const pll: Scene = {
  id: "pll",
  caption: "Locking onto a noisy 50 Hz signal",
  log: [
    { at: 0.04, text: "sampling grid input" },
    { at: 0.28, text: "estimating frequency and phase" },
    { at: 0.55, text: "rejecting harmonics" },
    { at: 0.82, text: "phase error within tolerance" },
  ],
  readouts: [
    { label: "Freq", text: (p, t) => `${(50 + (1 - p) * 1.4 * Math.sin(t * 3.1 + p * 6)).toFixed(3)} Hz` },
    { label: "Phase err", text: (p, t) => `${((Math.abs(phaseErr(p, t)) * 180) / Math.PI).toFixed(1)}°` },
    { label: "Status", text: (p) => (p >= 1 ? "LOCKED" : "ACQUIRING") },
  ],
  create: () => (f) => {
    const { g, w, h, t, p, lock } = f;
    graticule(f);
    const mid = h * 0.5;
    g.strokeStyle = "rgba(255,255,255,0.2)";
    g.beginPath();
    g.moveTo(0, mid);
    g.lineTo(w, mid);
    g.stroke();

    const amp = Math.min(h * 0.17, 150);
    const k = (TAU * Math.max(2, w / 280)) / w;
    const drift = t * 2.2;
    const noise = Math.pow(1 - p, 1.4);
    const perr = phaseErr(p, t);

    g.lineWidth = 1.5;
    g.strokeStyle = `rgba(242,242,238,${0.4 - lock * 0.25})`;
    g.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const n = noise * (0.55 * Math.sin(x * 0.19 + t * 17) + 0.4 * Math.sin(x * 0.47 - t * 29) + (Math.random() - 0.5) * 0.9);
      const y = mid - amp * (Math.sin(k * x - drift) + n);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();

    g.save();
    g.lineWidth = 2 + lock * 2;
    g.strokeStyle = ACCENT;
    g.shadowColor = ACCENT;
    g.shadowBlur = 4 + p * 6 + lock * 14;
    g.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const y = mid - amp * (0.3 + 0.7 * p) * Math.sin(k * x - drift + perr);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.restore();

    g.fillStyle = ACCENT;
    g.strokeStyle = "rgba(255,62,98,0.25)";
    g.lineWidth = 1;
    for (let n = Math.ceil((perr - drift) / Math.PI); ; n++) {
      const x = (n * Math.PI + drift - perr) / k;
      if (x > w) break;
      g.beginPath();
      g.moveTo(x, mid - amp * 0.55);
      g.lineTo(x, mid + amp * 0.55);
      g.stroke();
      g.beginPath();
      g.arc(x, mid, 4, 0, TAU);
      g.fill();
    }

    const sx = ((t * 0.28) % 1) * w;
    const sweep = g.createLinearGradient(sx - 90, 0, sx, 0);
    sweep.addColorStop(0, "rgba(255,62,98,0)");
    sweep.addColorStop(1, "rgba(255,62,98,0.12)");
    g.fillStyle = sweep;
    g.fillRect(sx - 90, 0, 90, h);
  },
};

/* 2. ITECH verification pipeline: every capture is checked against what was requested before it is accepted */
const ROWS = 8;
const itech: Scene = {
  id: "itech",
  caption: "Checking every capture against its request",
  log: [
    { at: 0.04, text: "reading settings back from the instrument" },
    { at: 0.3, text: "writing the settings log" },
    { at: 0.58, text: "checking waveform and harmonics" },
    { at: 0.85, text: "capture accepted" },
  ],
  readouts: [
    { label: "Checks", text: (p) => `${Math.min(ROWS, Math.floor(p * (ROWS + 1)))} / ${ROWS}` },
    { label: "Rejected", text: () => "0" },
    { label: "Status", text: (p) => (p >= 1 ? "ALL PASS" : "VERIFYING") },
  ],
  create: () => (f) => {
    const { g, w, h, t, p } = f;
    graticule(f);
    const top = h * 0.2;
    const rh = (h * 0.5) / ROWS;
    const ww = Math.min(w * 0.55, 760);
    const gapX = Math.max(20, w * 0.04);
    const x0 = Math.max(16, (w - (ww + gapX + 90)) / 2);
    const bx = x0 + ww + gapX;
    g.font = MONO;
    g.textBaseline = "middle";

    for (let i = 0; i < ROWS; i++) {
      const y = top + rh * (i + 0.5);
      const done = p >= (i + 1) / (ROWS + 1);
      const active = !done && p >= i / (ROWS + 1);
      const amp = rh * 0.3;
      const cycles = 3 + (i % 3);

      g.strokeStyle = "rgba(255,255,255,0.07)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x0, y + rh / 2);
      g.lineTo(bx + 90, y + rh / 2);
      g.stroke();

      // requested waveform (dashed) and what was read back
      g.setLineDash([4, 5]);
      g.strokeStyle = "rgba(242,242,238,0.35)";
      g.beginPath();
      for (let x = 0; x <= ww; x += 4) {
        const yy = y - amp * Math.sin((x / ww) * TAU * cycles);
        if (x === 0) g.moveTo(x0 + x, yy);
        else g.lineTo(x0 + x, yy);
      }
      g.stroke();
      g.setLineDash([]);

      g.strokeStyle = done ? ACCENT : "rgba(242,242,238,0.55)";
      g.lineWidth = done ? 2 : 1.3;
      g.beginPath();
      const off = done ? 0 : 0.9 * Math.sin(t * 2 + i * 1.7) * (active ? 1 : 0.6);
      const gain = done ? 1 : 0.7 + 0.35 * Math.sin(i * 2.3);
      for (let x = 0; x <= ww; x += 4) {
        const yy = y - amp * gain * Math.sin((x / ww) * TAU * cycles + off) + (done ? 0 : 1.6 * Math.sin(x * 0.7 + t * 9 + i));
        if (x === 0) g.moveTo(x0 + x, yy);
        else g.lineTo(x0 + x, yy);
      }
      g.stroke();

      // verdict box
      const s = 16;
      const by = y - s / 2;
      if (done) {
        g.fillStyle = ACCENT;
        g.fillRect(bx, by, s, s);
        g.strokeStyle = "#0a0a0a";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx + 3.5, by + 8.5);
        g.lineTo(bx + 7, by + 12);
        g.lineTo(bx + 12.5, by + 4.5);
        g.stroke();
      } else {
        g.strokeStyle = active && Math.sin(t * 12) > 0 ? ACCENT : "rgba(255,255,255,0.3)";
        g.lineWidth = 1.5;
        g.strokeRect(bx + 0.5, by + 0.5, s - 1, s - 1);
      }
      g.fillStyle = done ? ACCENT : active ? "#f2f2ee" : "#8a8a8a";
      g.fillText(done ? "PASS" : active ? "READING" : "QUEUED", bx + s + 12, y);
    }
  },
};

/* 3. Automotive simulation framework: an ego vehicle driving a road with a lidar fan, running scenario after scenario */
const SCENARIOS = 24;
const carla: Scene = {
  id: "carla",
  caption: "Running road safety scenarios in simulation",
  log: [
    { at: 0.04, text: "spawning the ego vehicle" },
    { at: 0.3, text: "loading road scenarios" },
    { at: 0.58, text: "checking against safety standards" },
    { at: 0.85, text: "report written" },
  ],
  readouts: [
    { label: "Scenarios", text: (p) => `${pad(Math.min(SCENARIOS, Math.floor(p * (SCENARIOS + 1))))} / ${SCENARIOS}` },
    { label: "Collisions", text: () => "0" },
    { label: "Status", text: (p) => (p >= 1 ? "ALL CLEAR" : "RUNNING") },
  ],
  create: () => {
    const rand = rng(7);
    const obstacles = Array.from({ length: 9 }, (_, i) => ({ at: 260 + i * 270 + rand() * 120, side: (rand() - 0.5) * 1.3 }));
    const LOOP = 2700;
    return (f) => {
      const { g, w, h, t, p } = f;
      graticule(f);
      const mid = h * 0.45;
      const amp = Math.min(h * 0.14, 120);
      const scroll = t * 230;
      const road = (x: number) => mid + amp * Math.sin((x + scroll) * 0.0042) + amp * 0.4 * Math.sin((x + scroll) * 0.011);
      const rw = 44;

      for (const off of [-rw, rw]) {
        g.strokeStyle = "rgba(242,242,238,0.4)";
        g.lineWidth = 2;
        g.beginPath();
        for (let x = 0; x <= w; x += 6) (x === 0 ? g.moveTo(x, road(x) + off) : g.lineTo(x, road(x) + off));
        g.stroke();
      }
      g.setLineDash([16, 14]);
      g.lineDashOffset = scroll;
      g.strokeStyle = "rgba(255,62,98,0.35)";
      g.lineWidth = 1.5;
      g.beginPath();
      for (let x = 0; x <= w; x += 6) (x === 0 ? g.moveTo(x, road(x)) : g.lineTo(x, road(x)));
      g.stroke();
      g.setLineDash([]);
      g.lineDashOffset = 0;

      const cx = w * 0.28;
      const cy = road(cx);
      const heading = Math.atan2(road(cx + 3) - road(cx - 3), 6);

      const pts = obstacles.map((o) => {
        const x = mod(o.at - scroll, LOOP) - 200;
        return { x, y: road(x) + o.side * rw * 0.6 };
      });

      // lidar fan
      const R = Math.max(160, w * 0.22);
      g.lineWidth = 1;
      for (let a = -72; a <= 72; a += 6) {
        const ang = heading + (a * Math.PI) / 180;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        let len = R;
        for (const o of pts) {
          const ox = o.x - cx;
          const oy = o.y - cy;
          const proj = ox * dx + oy * dy;
          if (proj <= 0) continue;
          const perp2 = ox * ox + oy * oy - proj * proj;
          if (perp2 < 81) len = Math.min(len, proj - Math.sqrt(81 - perp2));
        }
        g.strokeStyle = len < R ? "rgba(255,62,98,0.5)" : "rgba(255,62,98,0.14)";
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + dx * len, cy + dy * len);
        g.stroke();
        if (len < R) {
          g.fillStyle = ACCENT;
          g.fillRect(cx + dx * len - 1.5, cy + dy * len - 1.5, 3, 3);
        }
      }

      g.fillStyle = "#f2f2ee";
      for (const o of pts) {
        g.beginPath();
        g.arc(o.x, o.y, 6, 0, TAU);
        g.fill();
      }

      g.save();
      g.translate(cx, cy);
      g.rotate(heading);
      g.shadowColor = ACCENT;
      g.shadowBlur = 12;
      g.fillStyle = ACCENT;
      g.fillRect(-18, -8, 36, 16);
      g.restore();

      // scenario progress strip
      const sw = Math.min(w * 0.6, 640);
      const sx = (w - sw) / 2;
      const cell = sw / SCENARIOS;
      const sy = h * 0.74;
      const filled = Math.floor(p * (SCENARIOS + 1));
      for (let i = 0; i < SCENARIOS; i++) {
        g.fillStyle = i < filled ? ACCENT : "rgba(255,255,255,0.12)";
        g.fillRect(sx + i * cell + 2, sy, cell - 4, 8);
      }
    };
  },
};

/* 4. Poseidon: ships reporting on AIS, one of which goes dark */
const poseidon: Scene = {
  id: "poseidon",
  caption: "Watching for vessels that go dark on AIS",
  log: [
    { at: 0.04, text: "ingesting the AIS feed" },
    { at: 0.28, text: "tracking vessels" },
    { at: 0.55, text: "gap detected on one vessel" },
    { at: 0.85, text: "briefing ready" },
  ],
  readouts: [
    { label: "Vessels", text: (p) => String(Math.round(40 + 174 * ease(clamp(p * 1.3)))) },
    { label: "Dark", text: (p) => (p > 0.3 ? "1" : "0") },
    { label: "Status", text: (p) => (p >= 1 ? "FLAGGED" : p > 0.3 ? "GAP FOUND" : "SCANNING") },
  ],
  create: () => {
    const rand = rng(21);
    const ships = Array.from({ length: 120 }, () => ({ x: rand(), y: rand(), a: rand() * TAU, v: 0.006 + rand() * 0.014 }));
    const cand = { x: 0.6, y: 0.4, a: 0.5, v: 0.008 };
    let darkAt = -1;
    return (f) => {
      const { g, w, h, t, p } = f;
      graticule(f);
      const cx = w / 2;
      const cy = h * 0.46;

      // radar sweep
      const R = Math.hypot(w, h) / 2;
      const a0 = t * 1.1;
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(255,62,98,${0.045 * (1 - k / 14)})`;
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, R, a0 - (k + 1) * 0.05, a0 - k * 0.05);
        g.fill();
      }
      g.strokeStyle = "rgba(255,62,98,0.35)";
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
      g.stroke();

      const visible = Math.round(ships.length * clamp(p * 1.3 + 0.2));
      const at = (s: typeof cand) => ({ x: mod(s.x + Math.cos(s.a) * s.v * t, 1) * w, y: mod(s.y + Math.sin(s.a) * s.v * t, 1) * h });

      ships.slice(0, visible).forEach((s, i) => {
        const { x, y } = at(s);
        g.strokeStyle = "rgba(242,242,238,0.25)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - Math.cos(s.a) * 36, y - Math.sin(s.a) * 36);
        g.stroke();
        g.fillStyle = "rgba(242,242,238,0.9)";
        g.fillRect(x - 2, y - 2, 4, 4);
        const ph = mod(t * 0.45 + i * 0.37, 1);
        g.strokeStyle = `rgba(242,242,238,${(1 - ph) * 0.4})`;
        g.beginPath();
        g.arc(x, y, ph * 18, 0, TAU);
        g.stroke();
      });

      // the candidate: reports normally, then stops
      const dark = p > 0.3;
      if (dark && darkAt < 0) darkAt = t;
      const c = at(cand);
      if (!dark) {
        g.fillStyle = "rgba(242,242,238,0.9)";
        g.fillRect(c.x - 2.5, c.y - 2.5, 5, 5);
        const ph = mod(t * 0.45, 1);
        g.strokeStyle = `rgba(242,242,238,${(1 - ph) * 0.4})`;
        g.beginPath();
        g.arc(c.x, c.y, ph * 16, 0, TAU);
        g.stroke();
      } else {
        const gap = t - darkAt;
        const flicker = Math.sin(gap * 14) > -0.2 ? 1 : 0.3;
        g.strokeStyle = `rgba(255,62,98,${flicker})`;
        g.lineWidth = 1.5;
        g.strokeRect(c.x - 3.5, c.y - 3.5, 7, 7);
        g.setLineDash([5, 5]);
        g.lineDashOffset = -t * 20;
        g.beginPath();
        g.arc(c.x, c.y, 26 + Math.min(gap, 3) * 6, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        g.lineDashOffset = 0;
        g.font = MONO;
        g.fillStyle = ACCENT;
        g.textBaseline = "alphabetic";
        const secs = Math.floor(gap * 90);
        g.fillText(`AIS GAP ${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`, c.x + 42, c.y - 6);
        if (p > 0.7) g.fillText(`RISK ${(0.87 * ease(clamp((p - 0.7) / 0.3))).toFixed(2)}`, c.x + 42, c.y + 10);
      }
    };
  },
};

/* 5. Assetto Formula Open website: a race replay driving the standings */
const afo: Scene = {
  id: "afo",
  caption: "Replaying the league's ratings, race by race",
  log: [
    { at: 0.04, text: "loading the standings" },
    { at: 0.3, text: "replaying ELO ratings" },
    { at: 0.58, text: "matching the sheet exactly" },
    { at: 0.85, text: "results published" },
  ],
  readouts: [
    { label: "Race", text: (p) => `${pad(Math.min(10, Math.floor(p * 10) + 1))} / 10` },
    { label: "Drivers", text: () => "06" },
    { label: "Status", text: (p) => (p >= 1 ? "PUBLISHED" : "REPLAYING") },
  ],
  create: () => {
    const base = [1.0, 0.94, 0.88, 0.97, 0.91, 0.85];
    const theta = base.map((_, i) => -i * 0.35);
    const rowY = base.map((_, i) => i);
    let last = 0;
    const loop: Pt[] = smooth(BAHRAIN, 10);
    const lens = [0]; // distance along the lap at each point, closing back to the start
    loop.forEach((q, i) => {
      const nx = loop[(i + 1) % loop.length];
      lens.push(lens[i] + Math.hypot(nx[0] - q[0], nx[1] - q[1]));
    });
    return (f) => {
      const { g, w, h, t, p } = f;
      graticule(f);
      const dt = last ? Math.min(0.05, t - last) : 0;
      last = t;
      theta.forEach((_, i) => {
        theta[i] += dt * 1.4 * (base[i] + 0.22 * Math.sin(t * 0.8 + i * 1.9));
      });

      const wide = w > 760;
      const lap = fit(loop, wide ? w * 0.08 : w * 0.06, h * 0.14, wide ? w * 0.56 : w * 0.88, h * 0.5);
      const at = (angle: number) => {
        // position a fraction of the way round the lap, by distance rather than by point index
        const d = mod(angle / TAU, 1) * lens[lens.length - 1];
        let lo = 0;
        let hi = lens.length - 1;
        while (hi - lo > 1) {
          const m = (lo + hi) >> 1;
          if (lens[m] <= d) lo = m;
          else hi = m;
        }
        const k = (d - lens[lo]) / ((lens[hi] - lens[lo]) || 1);
        const A = lap[lo];
        const B = lap[hi % lap.length];
        return { x: lerp(A[0], B[0], k), y: lerp(A[1], B[1], k) };
      };

      const trace = () => {
        g.beginPath();
        lap.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
        g.closePath();
      };
      g.lineJoin = "round";
      g.strokeStyle = "rgba(255,255,255,0.06)";
      g.lineWidth = 22;
      trace();
      g.stroke();
      g.strokeStyle = "rgba(255,62,98,0.4)";
      g.lineWidth = 1.5;
      g.setLineDash([8, 8]);
      trace();
      g.stroke();
      g.setLineDash([]);
      g.font = MONO;
      g.fillStyle = "#8a8a8a";
      g.textBaseline = "middle";
      g.fillText("BAHRAIN INTERNATIONAL CIRCUIT", lap[0][0], Math.max(...lap.map((q) => q[1])) + 30);

      const order = theta.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      const rank = new Map(order.map((o, r) => [o.i, r]));
      g.font = MONO;
      g.textBaseline = "middle";
      theta.forEach((a, i) => {
        const q = at(a);
        const lead = rank.get(i) === 0;
        g.fillStyle = lead ? ACCENT : "#f2f2ee";
        g.shadowColor = ACCENT;
        g.shadowBlur = lead ? 14 : 0;
        g.beginPath();
        g.arc(q.x, q.y, lead ? 9 : 6.5, 0, TAU);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = lead ? ACCENT : "#8a8a8a";
        g.fillText(`#${i + 1}`, q.x + 11, q.y - 11);
      });

      if (wide) {
        const lx = w * 0.7;
        const ly = h * 0.3;
        g.fillStyle = "#8a8a8a";
        g.fillText("CLASSIFICATION", lx, ly - 28);
        order.forEach((o, r) => {
          rowY[o.i] = lerp(rowY[o.i], r, 0.14);
          const y = ly + rowY[o.i] * 30;
          const lead = r === 0;
          g.fillStyle = lead ? ACCENT : "#f2f2ee";
          g.fillText(`P${r + 1}`, lx, y);
          g.fillText(`#${o.i + 1}`, lx + 34, y);
          g.fillStyle = "rgba(255,255,255,0.12)";
          g.fillRect(lx + 76, y - 3, 140, 6);
          g.fillStyle = lead ? ACCENT : "rgba(242,242,238,0.7)";
          g.fillRect(lx + 76, y - 3, 140 * (base[o.i] - 0.6) * 2.4, 6);
        });
      }
    };
  },
};

/* 6. Curve-fitting library block: a best-fit curve settling onto a very large, noisy dataset */
const SAMPLES = 900;
const truth = (u: number) => 0.5 + 0.27 * Math.sin(u * TAU * 1.15 + 0.5) * (1 - 0.35 * u);
const curve: Scene = {
  id: "curve",
  caption: "Fitting a curve to a very large dataset",
  log: [
    { at: 0.04, text: "streaming the dataset" },
    { at: 0.3, text: "fitting the best-fit curve" },
    { at: 0.58, text: "optimising the compile pipeline" },
    { at: 0.85, text: "block added to the library" },
  ],
  readouts: [
    { label: "Samples", text: (p) => (Math.round(clamp(p * 1.15) * 1_240_000)).toLocaleString("en-GB") },
    { label: "RMSE", text: (p) => (0.012 + 0.85 * Math.pow(1 - p, 1.6)).toFixed(3) },
    { label: "Status", text: (p) => (p >= 1 ? "CONVERGED" : "FITTING") },
  ],
  create: () => {
    const rand = rng(3);
    const noise = Array.from({ length: SAMPLES }, () => (rand() + rand() + rand() - 1.5) * 0.22);
    return (f) => {
      const { g, w, h, p, lock } = f;
      graticule(f);
      const x0 = w * 0.07;
      const ww = w * 0.86;
      const top = h * 0.16;
      const hh = h * 0.5;
      const X = (u: number) => x0 + u * ww;
      const Y = (v: number) => top + (1 - v) * hh;

      const reach = clamp(p * 1.15);
      const shown = Math.floor(reach * SAMPLES);
      for (let i = 0; i < shown; i++) {
        const u = i / SAMPLES;
        const recent = shown - i < 36;
        g.fillStyle = recent ? ACCENT : "rgba(242,242,238,0.6)";
        g.fillRect(X(u) - 1.5, Y(truth(u) + noise[i]) - 1.5, recent ? 4 : 3, recent ? 4 : 3);
      }

      // the fit starts as a straight line and bends onto the underlying curve
      const e = ease(p);
      g.save();
      g.lineWidth = 3 + lock * 1.5;
      g.strokeStyle = ACCENT;
      g.shadowColor = ACCENT;
      g.shadowBlur = 6 + lock * 14;
      g.beginPath();
      for (let s = 0; s <= 200; s++) {
        const u = s / 200;
        const v = lerp(0.5 + 0.12 * (u - 0.5), truth(u), e);
        if (s === 0) g.moveTo(X(u), Y(v));
        else g.lineTo(X(u), Y(v));
      }
      g.stroke();
      g.restore();

      if (reach < 1) {
        g.strokeStyle = "rgba(255,62,98,0.3)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(X(reach), top - 10);
        g.lineTo(X(reach), top + hh + 10);
        g.stroke();
      }
    };
  },
};

export const scenes: Scene[] = [pll, itech, carla, poseidon, afo, curve];
