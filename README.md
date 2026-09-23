# Portfolio

Plain HTML / CSS / JS. No build step. All content lives in `data/`.

## Preview locally
Browsers block reading JSON from `file://`, so run a tiny server in this folder:

    python3 -m http.server 8000

(Windows without python3 on PATH: try `py -m http.server 8000`.)

then open http://localhost:8000

## Common edits
- **Add a project:** append an object to `data/projects.json`. `category` decides which section shows it (`software` or `motorsport`). Optional: `image` (path such as `assets/ufsi.png`) and `links`.
- **Add a role:** append to `data/experience.json`.
- **Change name, bio, links, stats, skills:** `data/site.json`.
- **Add or reorder sections:** edit the `sections` array in `data/site.json`. Nav links and numbering update automatically.
- **New category (e.g. "Photography"):** add a section `{ "id": "photo", "type": "projects", "label": "Photography", "category": "photography" }`, then tag projects with `"category": "photography"`.
- **New kind of section:** create `js/sections/<name>.js` exporting `render(section, data)`, then register it in `RENDERERS` in `js/main.js`.
- **Recolour / retype:** `css/tokens.css` (the red is `--accent`).
- **CV file:** replace `assets/cv.pdf` and it's already linked from the Contact section.

## Layout
    index.html          shell only
    css/tokens.css      colours, fonts, spacing
    css/base.css        reset, page defaults, scroll-reveal styles
    css/components.css  topbar, hero, cards, timeline, about, contact
    css/cursor.css       custom cursor styles
    js/main.js           loads data, builds sections, wires everything up
    js/dom.js             safe element helper
    js/chrome.js           topbar, footer, sliding nav indicator, active-section highlight
    js/cursor.js            custom cursor (dot + trailing ring)
    js/reveal.js             scroll-triggered fade/lift-in for sections, cards, rows
    js/magnetic.js            subtle pointer-follow effect on buttons and card links
    js/sections/*.js           one renderer per section type
    data/*.json                 all content
    assets/cv.pdf                downloadable CV, linked from Contact

## Deploy
Push the folder to a GitHub repo and connect it to Cloudflare Pages (build command: none, output directory: `/`), or use GitHub Pages. Then attach your domain.
