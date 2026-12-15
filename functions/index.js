// Cloudflare Pages Function: the homepage answers `Accept: text/markdown` with the markdown version of the site.
export async function onRequestGet({ request, env, next }) {
  if (!/text\/markdown/i.test(request.headers.get("Accept") ?? "")) return next();

  const res = await env.ASSETS.fetch(new URL("/index.md", request.url));
  return new Response(res.body, {
    status: res.status,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  });
}
