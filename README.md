# Portfolio

Plain HTML / CSS / JS. No build step. All content lives in `data/`.

Design: a retro desktop. An electric-blue boot screen with a CRT monitor
that types out a terminal session, a logo ticker, then a grid "desktop"
where every section is a window.

## Preview locally
Browsers block reading JSON from `file://`, so run a tiny server in this folder:

    python3 -m http.server 8000

(Windows without python3 on PATH: try `py -m http.server 8000`.)

then open http://localhost:8000

## Common edits
- **Add a project:** append an object to `data/projects.json`. `category` decides which window shows it (`software` or `motorsport`). Optional: `image`, `links`, and `file` (the name in the card's title bar; otherwise one is made from the title).
- **Add a role:** append to `data/experience.json`. It shows up as a new line in the terminal log.
- **Name, tagline, links, stats, skills:** `data/site.json`.
- **What the CRT types:** `terminal.boot` in `data/site.json` for the boot lines. The rest (whoami, role, stats) is built from your name, title and `stats`.
- **Hero buttons:** `hero.actions` in `data/site.json`.
- **Add or reorder sections:** edit the `sections` array in `data/site.json`. Menu items and numbering update automatically. Per-section options:
  - `file`: the text in the window's title bar
  - `icon`: a pixel icon name from `js/pixel.js` (`chip`, `flag`, `term`, `note`, `mail`, `floppy`, `diamond`)
  - `variant`: `terminal` (black CRT window) or `dialog` (narrower, centred)
  - `ext`: file extension used for project cards in that window
- **New category (e.g. "Photography"):** add `{ "id": "photo", "type": "projects", "label": "Photography", "category": "photography", "file": "C:\\MANO\\PHOTOS", "icon": "note", "ext": "jpg" }`, then tag projects with `"category": "photography"`.
- **New pixel icon:** add an ASCII grid to `ICONS` in `js/pixel.js` (letters are colours, `.` is transparent).
- **New kind of section:** create `js/sections/<name>.js` exporting `render(section, data)`, then register it in `RENDERERS` in `js/main.js`.
- **Recolour / retype:** `css/tokens.css`.
- **CV file:** replace `assets/cv.pdf`.

## Layout
    index.html               shell only
    css/tokens.css           colours, fonts (self-hosted), sizes
    css/base.css             reset, desktop grid, buttons, keycaps, scroll reveal
    css/components.css       menu bar, hero + monitor, ticker, windows, cards, terminal, about, contact
    css/cursor.css           pixel-art cursors (pure CSS, no JS)
    js/main.js               loads data, wraps sections in windows, wires everything up
    js/window.js             window chrome + the _ □ × buttons
    js/terminal.js           the typing effect on the CRT
    js/pixel.js              pixel-art icons from ASCII grids
    js/chrome.js             menu bar, clock, active-section highlight
    js/reveal.js             windows "draw in" as you scroll
    js/dom.js                safe element helper
    js/sections/*.js         one renderer per section type
    data/*.json              all content
    assets/fonts/            Silkscreen, VT323, IBM Plex (SIL Open Font License)

## Deploy
Pushing to the GitHub repo redeploys automatically on Cloudflare. When you change CSS or JS, bump the `?v=` number on the links in `index.html` so browsers fetch the new files.
