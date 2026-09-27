# Portfolio

Plain HTML / CSS / JS. No build step. All content lives in `data/`.

Design: dark sci-fi HUD. Black base, purple for structure (lines, glows,
the particle network in the hero), red for the things that matter. Display
type (Tektur) is only used for big headings; everything you read is in
IBM Plex Sans, with Chakra Petch for labels and titles.

## Preview locally
Browsers block reading JSON from `file://`, so run a tiny server in this folder:

    python3 -m http.server 8000

(Windows without python3 on PATH: try `py -m http.server 8000`.)

then open http://localhost:8000 . If you've viewed an older version, do a
hard refresh (Ctrl + Shift + R) the first time.

## Page order
Set by the `sections` array in `data/site.json`:
Hero (with a short intro, which is `tagline` in site.json), What I've built,
Where I've worked, Outside the office, Contact me.
Reorder the array to reorder the page; nav links and numbering follow.

## Common edits
- **Add a project:** append to `data/projects.json`. `category` decides where it shows: `projects` (What I've built) or `outside` (Outside the office). Optional: `image`, `links`.
- **Move a project between sections:** change its `category`.
- **Add a role:** append to `data/experience.json` (newest first). Any role whose `period` contains "now" gets the red "current" marker.
- **Company logos:** `data/logos.json`; they scroll above the Where I've worked timeline.
- **Name, intro text, links, stats, hero buttons:** `data/site.json`.
- **Section options** (in `sections`): `label` is the big heading, `nav` the shorter menu text, `intro` the line under the heading, and for project sections `columns` (cards per row on desktop).
- **New kind of section:** create `js/sections/<name>.js` exporting `render(section, data)`, then register it in `RENDERERS` in `js/main.js`.
- **Recolour / retype:** `css/tokens.css`.
- **CV file:** replace `assets/cv.pdf`.

## Layout
    index.html               shell + a watchdog message if the site fails to start
    _headers                 tells Cloudflare to have browsers check for updated files
    css/tokens.css           colours, fonts (self-hosted), sizes
    css/base.css             reset, panels, corner brackets, buttons, tags, scroll reveal
    css/components.css       nav, hero, section headings, cards, experience, contact
    css/cursor.css           custom cursors (pure CSS, no JS)
    js/main.js               loads data, builds sections, wires everything up
    js/plexus.js             the particle network behind the hero
    js/chrome.js             nav bar, clock, active-section highlight
    js/reveal.js             blocks rise into place as you scroll
    js/dom.js                safe element helper
    js/sections/*.js         one renderer per section type
    data/*.json              all content
    assets/fonts/            Tektur, Chakra Petch, IBM Plex Sans (SIL Open Font License)

## Deploy
Pushing to the GitHub repo redeploys automatically on Cloudflare. When you
change CSS or JS, bump the `?v=` number on the links in `index.html`.
