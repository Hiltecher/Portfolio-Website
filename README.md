# Portfolio

Plain HTML / CSS / JS. No build step. All content lives in `data/`.

Design: black and white, editorial, inspired by Palantir's Gotham page.
One type family (IBM Plex): Sans for everything you read, Mono for small
labels, big headings in the light weight with tight tracking. No accent
colour; emphasis comes from size, weight and space. The hero is a giant
wordmark over a thin oscilloscope trace, and one section ("theme": "light")
flips to black on white to break up the page.

## Preview locally
Browsers block reading JSON from `file://`, so run a tiny server in this folder:

    python3 -m http.server 8000

(Windows without python3 on PATH: try `py -m http.server 8000`.)

then open http://localhost:8000 . If you've viewed an older version, do a
hard refresh (Ctrl + Shift + R) the first time.

## Page order
Hero (meta columns + giant name), then the About intro (`tagline` in
site.json), then the `sections` array in `data/site.json` in order:
What I've built, Where I've worked, Outside the office, Contact me.
Reorder the array to reorder the page; nav links, the side index and the
01 / 02 numbering follow.

## Common edits
- **Add a project:** append to `data/projects.json`. `category` decides where it shows: `projects` (What I've built) or `outside` (Outside the office). Optional: `image` (+ `imageAlt`), `links`.
- **Move a project between sections:** change its `category`.
- **Add a role:** append to `data/experience.json` (newest first). Any role whose `period` contains "now" gets the "Current" marker.
- **Company logos:** `data/logos.json` (white PNGs; they're inverted automatically on the light section).
- **Name, intro text, links, hero buttons:** `data/site.json`.
- **Hero:** `hero.wordmark` (the giant word), `hero.meta` (the four label/value columns), `hero.figure` (the small caption above the name), `hero.actions` (buttons under the intro).
- **Section options** (in `sections`): `label` is the big heading, `nav` the shorter menu text, `intro` the line under the heading, `theme: "light"` for black on white, and for project sections `layout` (`list` rows or `grid` cells) and `columns` (grid only).
- **New kind of section:** create `js/sections/<name>.js` exporting `render(section, data)`, then register it in `RENDERERS` in `js/main.js`.
- **Recolour / retype / spacing:** `css/tokens.css`.
- **CV file:** replace `assets/cv.pdf`.
- **Link preview image:** `assets/og.png` (1200 x 630).

## Layout
    index.html               shell, meta/link-preview tags, watchdog message if the site fails to start
    _headers                 tells Cloudflare to have browsers check for updated files
    robots.txt, sitemap.xml  for search engines
    css/tokens.css           colours, fonts (self-hosted), sizes, the shared column grid
    css/base.css             reset, labels, buttons, tags, scroll reveal
    css/components.css       nav, side index, hero, sections, work rows, cells, experience, contact, footer
    js/main.js               loads data, builds sections, wires everything up
    js/signal.js             the oscilloscope trace behind the hero
    js/chrome.js             nav bar, clock, side index, footer, active-section highlight
    js/reveal.js             blocks rise into place as you scroll
    js/dom.js                safe element helper
    js/sections/*.js         one renderer per section type
    data/*.json              all content
    assets/fonts/            IBM Plex Sans and Mono (SIL Open Font License)

## Deploy
Pushing to the GitHub repo redeploys automatically on Cloudflare. When you
change CSS or JS, bump the `?v=` number on the links in `index.html`.
