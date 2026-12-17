// Cloudflare Worker in front of the static site (deployed with Workers Builds, which ignores Pages Functions).
// Only the homepage runs through it: `Accept: text/markdown` gets the markdown version, everything else is the static asset.
export default {
  async fetch(request, env) {
    if (!/text\/markdown/i.test(request.headers.get("Accept") ?? "")) return env.ASSETS.fetch(request);

    const res = await env.ASSETS.fetch(new URL("/index.md", request.url));
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        // rough count, about four characters per token
        "x-markdown-tokens": String(Math.ceil(body.length / 4)),
      },
    });
  },
};
