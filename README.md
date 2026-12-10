# website
Testing Fable and Comparing/Other Models

A personal portfolio told through seven pillars: Health, Family, Friends, Career, Arts, Athletics, Exploration.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Built with Next.js 16 (App Router), GSAP (ScrollTrigger, Draggable, MotionPath), Lenis smooth scrolling and cobe (the globe).

The exploration map (`src/data/world-path.ts`) is generated from Natural Earth by `node scripts/build-world-map.mjs`; only rerun it if the map's size or crop changes.

## Where things live

| What | Where |
|---|---|
| Pillar names, colours, fonts, one-liners | `src/data/pillars.ts` |
| Career page roles (titles, dates, descriptions, tags) | `src/data/career.ts` |
| Exploration cities (places, when, why, story; also feeds the homepage globe) | `src/data/exploration.ts` |
| Homepage stage (intro, hero, scroll scenes, bar index) | `src/components/home/` |
| One scene per pillar (reused by the pillar pages) | `src/components/scenes/` |
| Transitions, cursor, smooth scroll, media helpers | `src/components/ui/` |
| Styles | `src/app/globals.css`, `src/styles/` |

## Replacing placeholder media

Every photo and clip is a free stock placeholder (sources in `public/media/CREDITS.md`).
Drop your own file into `public/media/<pillar>/` with the **same name** to replace it:

- `loop.mp4`: the clip shown when a pillar is hovered (muted, looping; keep it short and under ~4 MB)
- `poster.jpg`: a still of that clip, shown while it loads and on the bar index
- `01.jpg`, `02.jpg`, …: stills used in that pillar's scene (Friends uses `01`–`08`)
- `career/jobs/<id>.jpg`: the photo for each role on the career page (ids are in `src/data/career.ts`)
- `exploration/cities/<id>.jpg`: the instax photo for each city (its ASCII version is generated from it); `<id>-2.jpg` and `<id>-3.jpg` are the extra photos in the city's details (ids are in `src/data/exploration.ts`)

Placeholder numbers, captions, places and stats sit at the top of each scene file in `src/components/scenes/`, marked `// Placeholder`.
