// Tiny DOM helper. h("a", { href: "/x", class: "btn" }, "text", childNode)
// Uses textContent only, so data from JSON can never inject markup.

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === false || value == null) continue;
    if (key === "class") node.className = value;
    else if (key === "href" || key === "src") node.setAttribute(key, safeUrl(value));
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

// Allow only relative paths, http(s), and mailto links.
export function safeUrl(url) {
  const s = String(url).trim();
  if (/^(https?:|mailto:|#|\/|\.{0,2}\/|[\w-]+[\w./-]*$)/i.test(s) && !/^\s*javascript:/i.test(s)) return s;
  return "#";
}

export const pad = (n) => String(n).padStart(2, "0");
