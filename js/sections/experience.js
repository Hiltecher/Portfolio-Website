import { h } from "../dom.js";

// Experience as a log file printed in a terminal window.
export function render(section, { experience }) {
  const file = section.file || "experience.log";
  return {
    body: h("div", { class: "term" },
      h("p", { class: "term__cmd" }, `C:\\MANO> type ${file}`),
      h("ol", { class: "term__log" }, experience.map((r) =>
        h("li", { class: "term__row" },
          h("span", { class: "term__period" }, `[${r.period.toUpperCase()}]`),
          h("div", {},
            h("h3", { class: "term__title" }, r.title),
            h("p", { class: "term__org" }, `@ ${r.org}`),
            r.note ? h("p", { class: "term__note" }, r.note) : null)))),
      h("p", { class: "term__cmd" }, "C:\\MANO> ", h("span", { class: "term-caret blink" }))),
    status: [`${experience.length} entries`, file]
  };
}
