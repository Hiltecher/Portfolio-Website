/* Simplified, hand-drawn outlines of two circuits (not survey-accurate): enough to read as Monza and Bahrain.
   Points run clockwise in a landscape box, y down, and are smoothed into a closed loop. */

export type Pt = [number, number];

/** Monza: long main straight, the Rettifilo chicane, Curva Grande, Roggia, the Lesmos, the Serraglio straight, Ascari, Parabolica. */
export const MONZA: Pt[] = [
  [10, 46], [30, 46], [48, 46],
  [53, 46], [57, 41], [61, 45], [66, 44],
  [76, 42], [86, 36], [92, 28],
  [93, 22], [89, 19], [92, 15],
  [91, 10], [85, 6],
  [76, 6], [70, 9],
  [60, 12], [40, 14], [24, 14],
  [18, 15], [14, 19], [17, 22], [12, 26],
  [6, 32], [3, 40],
];

/** Bahrain: start straight, the heavy braking into turn 1, a twisty infield, a long run, then the final hairpin. */
export const BAHRAIN: Pt[] = [
  [10, 50], [34, 50], [52, 50],
  [58, 48], [58, 43],
  [53, 40], [57, 35],
  [64, 32], [72, 36], [78, 31],
  [86, 26], [92, 20],
  [90, 13], [82, 10],
  [74, 12], [68, 8], [60, 10],
  [52, 14], [42, 13], [34, 17],
  [26, 20], [18, 18], [12, 22],
  [8, 28], [14, 34], [8, 40],
  [6, 46],
];

/** Closed Catmull-Rom smoothing: `per` samples between each pair of control points. */
export function smooth(pts: Pt[], per = 12): Pt[] {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < per; s++) {
      const t = s / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k: 0 | 1) =>
        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}

/** Scale and centre points into the box (x, y, w, h) keeping their proportions. */
export function fit(pts: Pt[], x: number, y: number, w: number, h: number): Pt[] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const bw = Math.max(...xs) - minX;
  const bh = Math.max(...ys) - minY;
  const k = Math.min(w / bw, h / bh);
  const ox = x + (w - bw * k) / 2 - minX * k;
  const oy = y + (h - bh * k) / 2 - minY * k;
  return pts.map(([px, py]) => [ox + px * k, oy + py * k]);
}

export const toPath = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
