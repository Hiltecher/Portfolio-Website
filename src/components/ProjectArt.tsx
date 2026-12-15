import type { ReactNode } from "react";
import { MONZA, fit, smooth, toPath } from "../lib/circuits";

/* Backdrop artwork for each project's drop-down. 900x300, no text, hairline strokes, one lime motif that moves.
   The artwork lives in the right-hand ~60% so the left can fade out behind the copy. */
const ACCENT = "#ff3e62";
const GREY = "#5a5a5a";
const FAINT = "#2a2a2a";
const BONE = "#f2f2ee";
const TAU = Math.PI * 2;
const sin = Math.sin;
const cos = Math.cos;

const base = { fill: "none", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function wave(x0: number, x1: number, y: (x: number) => number, step = 2) {
  let d = "";
  for (let x = x0; x <= x1; x += step) d += `${d ? "L" : "M"}${x} ${y(x).toFixed(1)}`;
  return d;
}
const range = (a: number, b: number, step: number) => {
  const out: number[] = [];
  for (let v = a; v <= b; v += step) out.push(v);
  return out;
};

/* Each piece was drawn in the right-hand part of a 900x300 sheet. `cx` is where its content is centred, so the frame can
   show a 570-wide window around it and keep the artwork in the middle of the card. */
function Frame({ children, label, cx }: { children: ReactNode; label: string; cx: number }) {
  return (
    <svg viewBox={`${cx - 285} 0 570 300`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} className="block h-full w-full">
      {children}
    </svg>
  );
}

/* 1. PLL benchmark: scope view of a noisy signal, the recovered sine, and the estimate settling to lock */
function Pll() {
  const P = 130;
  const clean = (x: number) => 150 + 50 * sin((x / P) * TAU);
  const noisy = (x: number) => clean(x) + 9 * sin((x / P) * TAU * 7) + 5 * sin((x / P) * TAU * 13 + 1);
  const settle = (x: number) => 252 - 30 * Math.exp(-(x - 340) / 110) * cos((x - 340) / 38);
  return (
    <Frame cx={605} label="A scope view of a noisy signal, the clean sine recovered from it, and the frequency estimate settling to lock">
      {range(340, 880, 52).map((x) => (
        <line key={x} x1={x} x2={x} y1="20" y2="280" stroke={FAINT} strokeWidth="1" />
      ))}
      {[50, 100, 150, 200, 250].map((y) => (
        <line key={y} x1="340" x2="880" y1={y} y2={y} stroke={y === 150 ? "#3a3a3a" : FAINT} strokeWidth="1" />
      ))}
      <g className="art-slide-a">
        <path d={wave(330 - P, 900 + P, noisy)} stroke={GREY} {...base} strokeWidth={1} />
        <path d={wave(330 - P, 900 + P, clean)} stroke={ACCENT} {...base} strokeWidth={2.2} />
      </g>
      <line x1="340" x2="880" y1="252" y2="252" stroke="#3a3a3a" strokeWidth="1" strokeDasharray="3 5" />
      <path d={wave(340, 880, settle, 4)} stroke={ACCENT} {...base} strokeWidth={1.4} strokeOpacity="0.8" />
      <line x1="640" x2="640" y1="20" y2="280" stroke={ACCENT} strokeWidth="1" strokeDasharray="2 6" opacity="0.7" />
      <circle cx="640" cy={settle(640)} r="4" fill={ACCENT} className="art-pulse" />
    </Frame>
  );
}

/* 2. ITECH pipeline: a bench instrument front panel with a verified read-back */
function Bench() {
  return (
    <Frame cx={621} label="A bench instrument front panel with a waveform on screen and a verified tick">
      <rect x="380" y="30" width="460" height="240" rx="16" stroke={GREY} {...base} />
      <rect x="402" y="52" width="260" height="140" rx="6" stroke={FAINT} {...base} />
      {range(1, 4, 1).map((k) => (
        <line key={`v${k}`} x1={402 + k * 52} x2={402 + k * 52} y1="52" y2="192" stroke={FAINT} strokeWidth="1" />
      ))}
      {range(1, 3, 1).map((k) => (
        <line key={`h${k}`} x1="402" x2="662" y1={52 + k * 35} y2={52 + k * 35} stroke={k === 2 ? "#3a3a3a" : FAINT} strokeWidth="1" />
      ))}
      <svg x="402" y="52" width="260" height="140" viewBox="402 52 260 140">
        <g className="art-slide-b">
          <path d={wave(350, 730, (x) => 122 + 34 * sin(((x - 402) / 52) * TAU), 1)} stroke={ACCENT} {...base} strokeWidth={2.2} />
        </g>
      </svg>
      {/* knobs */}
      <circle cx="725" cy="90" r="22" stroke={GREY} {...base} />
      <path d="M725 90 V74" stroke={BONE} {...base} />
      <circle cx="790" cy="90" r="13" stroke={GREY} {...base} />
      <circle cx="725" cy="152" r="13" stroke={GREY} {...base} />
      <circle cx="790" cy="152" r="22" stroke={GREY} {...base} />
      <path d="M790 152 L802 140" stroke={BONE} {...base} />
      {/* buttons and indicators */}
      {range(0, 5, 1).map((i) => (
        <rect key={i} x={402 + i * 42} y="216" width="30" height="16" rx="4" stroke={GREY} {...base} strokeWidth={1.2} />
      ))}
      <circle cx="690" cy="224" r="3" fill={ACCENT} className="art-blink" />
      <circle cx="706" cy="224" r="3" fill={FAINT} />
      {/* output terminals */}
      {[748, 778, 808].map((x) => (
        <circle key={x} cx={x} cy="238" r="7" stroke={GREY} {...base} strokeWidth={1.2} />
      ))}
      {/* verified badge */}
      <circle cx="838" cy="266" r="24" stroke={ACCENT} {...base} fill="#0a0a0a" strokeWidth={2} />
      <path d="M827 266 L835 275 L850 256" stroke={ACCENT} {...base} strokeWidth={2.4} />
    </Frame>
  );
}

/* 3. Automotive simulation: a car, its sensor cone, and detected objects on a three-lane road */
function Road() {
  return (
    <Frame cx={615} label="A car with a sensor cone detecting objects ahead on a three-lane road">
      <line x1="330" x2="900" y1="60" y2="60" stroke={GREY} {...base} strokeWidth={1.2} />
      <line x1="330" x2="900" y1="240" y2="240" stroke={GREY} {...base} strokeWidth={1.2} />
      {[120, 180].map((y) => (
        <line key={y} x1="330" x2="900" y1={y} y2={y} stroke={FAINT} {...base} strokeDasharray="16 14" className="art-road" />
      ))}
      {range(470, 860, 39).map((x, i) => (
        <line key={x} x1={x} x2={x} y1="262" y2={i % 5 === 0 ? 278 : 270} stroke={FAINT} strokeWidth="1" />
      ))}
      <path d="M468 150 L820 70 L820 230 Z" fill={ACCENT} opacity="0.06" />
      <path d="M468 150 L820 70 M468 150 L820 230" stroke={ACCENT} {...base} strokeWidth={1.2} strokeOpacity="0.55" strokeDasharray="2 6" />
      <path d="M468 150 H610 C650 150 660 170 700 170 H850" stroke={ACCENT} {...base} strokeWidth={1.4} strokeDasharray="6 6" strokeOpacity="0.8" />
      <rect x="640" y="76" width="56" height="28" rx="8" stroke={GREY} {...base} />
      <rect x="630" y="66" width="76" height="48" rx="10" stroke={ACCENT} {...base} strokeWidth={1.2} strokeDasharray="4 4" className="art-pulse" />
      <rect x="762" y="196" width="56" height="28" rx="8" stroke={GREY} {...base} />
      <rect x="752" y="186" width="76" height="48" rx="10" stroke={ACCENT} {...base} strokeWidth={1.2} strokeDasharray="4 4" className="art-pulse" />
      <rect x="410" y="136" width="58" height="28" rx="8" stroke={BONE} {...base} />
      <path d="M440 140 V160 M424 143 L430 143 M424 157 L430 157" stroke={BONE} {...base} strokeOpacity="0.5" />
    </Frame>
  );
}

/* 4. Poseidon: radar over vessels with short tracks, one gone dark */
function Radar() {
  const cx = 640;
  const cy = 150;
  const at = (deg: number, r: number) => [cx + r * sin((deg * Math.PI) / 180), cy - r * cos((deg * Math.PI) / 180)] as const;
  const ships: [number, number, number][] = [
    [30, 70, 40], [75, 105, 100], [120, 60, 200], [160, 115, 170], [200, 90, 20],
    [250, 110, 300], [290, 55, 250], [320, 100, 350], [345, 45, 10],
  ];
  const [dx, dy] = at(135, 85);
  return (
    <Frame cx={640} label="A radar over vessels with short tracks, with one vessel gone dark">
      {[32, 64, 97, 130].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r} stroke={FAINT} {...base} strokeWidth={1} />
      ))}
      <line x1={cx - 130} x2={cx + 130} y1={cy} y2={cy} stroke={FAINT} strokeWidth="1" />
      <line x1={cx} x2={cx} y1={cy - 130} y2={cy + 130} stroke={FAINT} strokeWidth="1" />
      {range(0, 350, 10).map((deg) => {
        const [x1, y1] = at(deg, 130);
        const [x2, y2] = at(deg, deg % 30 === 0 ? 142 : 136);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth="1" />;
      })}
      <g className="art-sweep" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <path d={`M${cx} ${cy} L${cx} ${cy - 130} A130 130 0 0 1 695 118 Z`} fill={ACCENT} opacity="0.13" />
        <line x1={cx} x2={cx} y1={cy} y2={cy - 130} stroke={ACCENT} {...base} strokeWidth={2} />
      </g>
      {ships.map(([deg, r, hd], i) => {
        const [x, y] = at(deg, r);
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x - 16 * sin((hd * Math.PI) / 180)} y2={y + 16 * cos((hd * Math.PI) / 180)} stroke={GREY} strokeWidth="1" strokeDasharray="2 3" />
            <g transform={`translate(${x} ${y}) rotate(${hd})`}>
              <path d="M0 -6 L4 5 L0 3 L-4 5 Z" fill={BONE} opacity="0.85" />
            </g>
          </g>
        );
      })}
      <line x1={dx} y1={dy} x2={dx + 54} y2={dy + 28} stroke={ACCENT} strokeWidth="1.2" strokeDasharray="3 5" opacity="0.7" />
      <circle cx={dx} cy={dy} r="22" stroke={FAINT} {...base} strokeWidth={1} />
      <circle cx={dx} cy={dy} r="13" stroke={ACCENT} {...base} strokeWidth={1.2} strokeDasharray="3 4" className="art-pulse" />
      <circle cx={dx} cy={dy} r="2.6" fill={ACCENT} />
    </Frame>
  );
}

/* 5. AFO website: a simplified Monza with a racing line, sector markers and a speed trace */
const monza = fit(smooth(MONZA, 10), 26, 40, 108, 62); // laid out in the 0..160 space the group below scales up by 2.4
const monzaPath = toPath(monza);
const sector = (i: number) => monza[Math.floor((monza.length * i) / 100)];

function Circuit() {
  const ne = { vectorEffect: "non-scaling-stroke" } as const;
  const start = monza[Math.floor(monza.length * 0.04)];
  return (
    <Frame cx={610} label="A simplified outline of Monza with a highlighted racing line, sector markers and a speed trace">
      <g transform="translate(448 -20) scale(2.4)">
        <path d={monzaPath} fill="none" stroke="#2c2c2c" strokeWidth="14" strokeLinejoin="round" {...ne} />
        <path d={monzaPath} fill="none" stroke="#0a0a0a" strokeWidth="12" strokeLinejoin="round" {...ne} />
        <path d={monzaPath} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 8" className="art-dash" {...ne} />
        <path d={`M${start[0]} ${start[1] - 6} V${start[1] + 6}`} stroke={BONE} strokeWidth="2.5" strokeLinecap="round" {...ne} />
        {[28, 52, 76].map((i) => (
          <circle key={i} cx={sector(i)[0]} cy={sector(i)[1]} r="1.8" fill={ACCENT} opacity="0.8" />
        ))}
      </g>
      <line x1="340" x2="880" y1="272" y2="272" stroke={FAINT} strokeWidth="1" />
      <path d={wave(340, 880, (x) => 272 - 12 - 9 * sin(x / 22) * sin(x / 71) - 5 * sin(x / 9), 3)} stroke={GREY} {...base} strokeWidth={1} />
    </Frame>
  );
}

const art: Record<string, () => ReactNode> = {
  "PLL frequency-tracking benchmark": Pll,
  "ITECH verification pipeline": Bench,
  "Automotive Simulation Framework": Road,
  Poseidon: Radar,
  "Assetto Formula Open website": Circuit,
};

/** Backdrop illustration that fills its (positioned) parent. Returns null for projects without artwork. */
export default function ProjectArt({ project }: { project: string }) {
  const Art = art[project];
  return Art ? <Art /> : null;
}
