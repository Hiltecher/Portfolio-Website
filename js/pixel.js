// Pixel-art icons, drawn from little ASCII grids so they're easy to edit.
// Each letter is a colour (see PALETTE); "." is transparent.
// To add an icon: add a grid to ICONS, then use pixelIcon("name").

const PALETTE = {
  B: "var(--ink)", W: "var(--paper)", G: "var(--green)",
  U: "var(--blue)", K: "var(--chrome-dark)", S: "var(--chrome)"
};

const ICONS = {
  diamond: `
....B....
...BBB...
..BBUBB..
.BBUUUBB.
BBUUUUUBB
.BBUUUBB.
..BBUBB..
...BBB...
....B....`,
  floppy: `
BBBBBBBBBBBBBB..
BBBSSSSSSSSBBBB.
BBBSSSSBBSSBBBBB
BBBSSSSBBSSBBBBB
BBBSSSSBBSSBBBBB
BBBSSSSSSSSBBBBB
BBBBBBBBBBBBBBBB
BBWWWWWWWWWWWWBB
BBWKKKKKKKKKKWBB
BBWWWWWWWWWWWWBB
BBWKKKKKKKKKKWBB
BBWWWWWWWWWWWWBB
BBWWWWWWWWWWWWBB
BBBBBBBBBBBBBBBB`,
  chip: `
...B.B.B.B...
..BBBBBBBBB..
BBBWWWWWWWBBB
..BWUUUUUWB..
BBBWUUUUUWBBB
..BWUUUUUWB..
BBBWUUUUUWBBB
..BWUUUUUWB..
BBBWWWWWWWBBB
..BBBBBBBBB..
...B.B.B.B...`,
  flag: `
BBBBBBBBBBBB
BWWBBWWBBWWB
BWWBBWWBBWWB
BBBWWBBWWBBB
BBBWWBBWWBBB
BWWBBWWBBWWB
BWWBBWWBBWWB
BBBBBBBBBBBB
B...........
B...........
B...........`,
  term: `
BBBBBBBBBBBB
BUUUUUUUUUUB
BBBBBBBBBBBB
BBGBBBBBBBBB
BBBGBBBBBBBB
BBGBBBBBBBBB
BBBBBGGGBBBB
BBBBBBBBBBBB`,
  note: `
BBBBBBB...
BWWWWWBB..
BWWWWWBWB.
BWWWWWBBBB
BWWWWWWWWB
BWKKKKKKWB
BWWWWWWWWB
BWKKKKKKWB
BWWWWWWWWB
BWKKKKWWWB
BWWWWWWWWB
BBBBBBBBBB`,
  mail: `
BBBBBBBBBBBBBBBB
BBWWWWWWWWWWWWBB
BWBWWWWWWWWWWBWB
BWWBWWWWWWWWBWWB
BWWWBWWWWWWBWWWB
BWWWWBWWWWBWWWWB
BWWWWWBBBBWWWWWB
BWWWWWWWWWWWWWWB
BWWWWWWWWWWWWWWB
BWWWWWWWWWWWWWWB
BWWWWWWWWWWWWWWB
BBBBBBBBBBBBBBBB`
};

const SVG = "http://www.w3.org/2000/svg";

export function pixelIcon(name, { scale = 2, className = "px-icon" } = {}) {
  const rows = (ICONS[name] || "").trim().split("\n");
  const w = Math.max(...rows.map((r) => r.length));
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${rows.length}`);
  svg.setAttribute("width", w * scale);
  svg.setAttribute("height", rows.length * scale);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);
  rows.forEach((row, y) => {
    // one <rect> per run of same-coloured pixels keeps the markup small
    for (const m of row.matchAll(/([A-Z])\1*/g)) {
      const r = document.createElementNS(SVG, "rect");
      r.setAttribute("x", m.index);
      r.setAttribute("y", y);
      r.setAttribute("width", m[0].length);
      r.setAttribute("height", 1);
      r.setAttribute("style", `fill:${PALETTE[m[1]] || "currentColor"}`);
      svg.append(r);
    }
  });
  return svg;
}
