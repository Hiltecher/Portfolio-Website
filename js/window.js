import { h } from "./dom.js";
import { pixelIcon } from "./pixel.js";

// Wraps a section's content in a retro desktop window:
//   title bar (icon, filename, _ □ × buttons), a body with the section
//   heading, and an optional status bar along the bottom.
export function makeWindow({ title, icon, variant, num, label, intro }, body, status) {
  const btn = (act, glyph, name) =>
    h("button", { class: `win-btn win-btn--${act}`, type: "button", "data-act": act, "aria-label": name }, glyph);

  return h("div", { class: `window${variant ? ` window--${variant}` : ""}` },
    h("div", { class: "window__bar" },
      icon ? h("span", { class: "window__icon" }, pixelIcon(icon, { scale: 2 })) : null,
      h("span", { class: "window__title" }, title),
      h("span", { class: "window__btns" },
        btn("min", "_", `Minimise ${label}`),
        btn("max", "□", `Restore ${label}`),
        btn("close", "×", `Close ${label}`))),
    h("div", { class: "window__body" },
      label ? h("header", { class: "window__head" },
        num ? h("span", { class: "window__num pixel" }, `[${num}]`) : null,
        h("h2", { class: "window__heading" }, label),
        intro ? h("p", { class: "window__intro" }, intro) : null) : null,
      body),
    status?.length ? h("div", { class: "window__status mono" }, status.map((s) => h("span", {}, s))) : null
  );
}

// One delegated listener handles every window's buttons.
//   _  collapses the window to just its title bar
//   □  opens it back up
//   ×  shakes and refuses, because closing your own portfolio is bad for business
export function initWindows(root = document) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest?.(".win-btn");
    if (!b) return;
    const win = b.closest(".window");
    const act = b.dataset.act;

    if (act === "min" || act === "max") {
      win.classList.toggle("is-min", act === "min");
      return;
    }

    const title = win.querySelector(".window__title");
    if (!title.dataset.original) title.dataset.original = title.textContent;
    title.textContent = "ERROR 403: NICE TRY";
    win.classList.remove("is-shaking");
    void win.offsetWidth; // restart the animation if clicked again
    win.classList.add("is-shaking");
    clearTimeout(win._titleTimer);
    win._titleTimer = setTimeout(() => { title.textContent = title.dataset.original; }, 1400);
  });
}
