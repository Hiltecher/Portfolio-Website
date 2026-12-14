# Portfolio

Vite + React + TypeScript + Tailwind v4. Motion: GSAP (ScrollTrigger) and Lenis smooth scroll.
Design: near-black with one neon accent (`--color-volt` in `src/index.css`), huge display type
(Bricolage Grotesque), IBM Plex Mono labels, loader, custom cursor, scroll-scrubbed text, magnetic contact link.
Motion is reduced or skipped when the visitor has `prefers-reduced-motion` set; the custom cursor only runs on mouse devices.

## Run
    npm install
    npm run dev       # http://localhost:5173
    npm run build     # outputs to dist/

## Content
All content is in `src/data/*.json`:
- `site.json`: name, tagline, email, links, hero meta and buttons, contact blurb
- `projects.json`: `category` is `projects` (Selected work) or `outside` (Outside the office)
- `experience.json`: newest first
- `logos.json`: marquee logos (files in `public/assets/logos`)
- CV: replace `public/assets/cv.pdf`. Link preview image: `public/assets/og.png`

## Structure
    src/App.tsx              page order, loader -> hero handoff
    src/lib/motion.ts        GSAP/Lenis setup, reduced-motion helpers
    src/components/          Loader, Cursor, Nav, Hero, About, Projects, Experience, Outside, Contact
    src/index.css            theme tokens (colours, fonts) and global styles

## Deploy (Cloudflare)
The site now needs a build step. In the Cloudflare project settings use:
build command `npm run build`, output directory `dist`.
