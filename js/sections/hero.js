import { h } from "../dom.js";
import { pixelIcon } from "../pixel.js";
import { runTerminal } from "../terminal.js";

// "LABEL ......... value", padded so the values line up on the CRT.
const leader = (label, value, width = 26) => {
  const l = label.toUpperCase();
  return `${l} ${".".repeat(Math.max(2, width - l.length - String(value).length - 2))} ${value}`;
};

export function render(site) {
  const hero = site.hero || {};
  const external = (url) => /^https?:|\.pdf$/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

  // What the monitor types out. Boot lines come from data/site.json.
  const script = [
    ...(site.terminal?.boot || []).map((text) => ({ type: "out", text })),
    { type: "cmd", text: "whoami" },
    { type: "out", text: site.name.toLowerCase(), cls: "hi" },
    { type: "cmd", text: "type role.txt" },
    { type: "out", text: site.title.toLowerCase() },
    { type: "cmd", text: "type stats.txt" },
    ...(site.stats || []).map((s) => ({ type: "out", text: leader(s.label, s.value), delay: 160 }))
  ];

  const screenText = h("div", { class: "monitor__text" });
  const monitor = h("div", {
      class: "monitor", role: "button", tabindex: "0",
      "aria-label": "Reboot the terminal animation"
    },
    h("div", { class: "monitor__case" },
      h("div", { class: "monitor__screen", "aria-hidden": "true" }, screenText),
      h("div", { class: "monitor__chin" },
        h("span", { class: "monitor__brand" }, `${site.handle}-TRON`),
        h("span", { class: "monitor__vents" }, h("i"), h("i"), h("i")),
        h("span", { class: "monitor__led" }))),
    h("div", { class: "monitor__neck" }),
    h("div", { class: "monitor__base" }));

  const replay = runTerminal(screenText, script);
  monitor.addEventListener("click", replay);
  monitor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); replay(); }
  });

  return h("section", { class: "hero", id: "top" },
    h("div", { class: "hero__floor", "aria-hidden": "true" }),
    h("div", { class: "hero__inner wrap" },
      h("div", { class: "hero__copy" },
        h("p", { class: "hero__path mono" }, `C:\\${site.handle}\\PORTFOLIO>`, h("span", { class: "blink" }, "_")),
        h("h1", { class: "hero__name" },
          h("span", {}, hero.greeting || "Hello,"),
          h("span", {}, "I'm ", h("em", {}, site.name), ".")),
        h("div", { class: "hero__sticker" },
          h("p", { class: "sticker" }, pixelIcon("floppy", { scale: 2 }), h("span", {}, site.title))),
        h("p", { class: "hero__tagline" }, site.tagline),
        hero.actions?.length
          ? h("div", { class: "hero__actions" }, hero.actions.map((a) =>
              h("a", { class: `btn${a.style === "primary" ? " btn--primary" : ""}`, href: a.url, ...external(a.url) }, a.label)))
          : null,
        // the stats are typed onto the monitor, which screen readers skip, so list them here too
        site.stats?.length
          ? h("ul", { class: "sr-only" }, site.stats.map((s) => h("li", {}, `${s.value} ${s.label}`)))
          : null
      ),
      h("div", { class: "monitor-wrap" },
        monitor,
        h("p", { class: "monitor__hint mono" }, "Click the screen to reboot"))
    )
  );
}
