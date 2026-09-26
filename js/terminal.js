import { h } from "./dom.js";

// Plays a little terminal session into `screen`.
// script: [{ type: "out" | "cmd", text, cls? }]
//   "out" lines appear instantly (with a short pause after, like a BIOS
//   printing), "cmd" lines are typed out a character at a time after the
//   prompt. Returns a function that restarts the session from the top.
// With reduced motion, the whole session is shown at once.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function runTerminal(screen, script, { prompt = "C:\\>" } = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let run = 0;

  async function play() {
    const id = ++run; // a newer play() call cancels this one
    const alive = () => id === run;
    screen.replaceChildren();

    for (const step of script) {
      if (!alive()) return;
      const line = h("div", { class: `term-line${step.cls ? ` term-line--${step.cls}` : ""}` });
      screen.append(line);

      if (step.type === "cmd") {
        line.append(`${prompt} `);
        if (reduce) { line.append(step.text); continue; }
        await sleep(260);
        for (const ch of step.text) {
          if (!alive()) return;
          line.append(ch);
          await sleep(45 + Math.random() * 55);
        }
        await sleep(200);
      } else {
        line.append(step.text || "\u00a0");
        if (!reduce) await sleep(step.delay ?? 110);
      }
    }
    if (alive()) screen.append(h("div", { class: "term-line" }, `${prompt} `, h("span", { class: "term-caret blink" })));
  }

  play();
  return play;
}
