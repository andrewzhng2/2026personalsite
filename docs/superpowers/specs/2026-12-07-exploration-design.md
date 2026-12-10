# Exploration subpage: "Pin where I've been"

## Context
`/exploration` still renders the temporary `PillarStub`. Andrew wants a real page that is a small game: a flat world map on the left, 9 instax-style cards (photo + handwritten "City, Country") on the right. Drag a card to the right spot to pin it; wrong drops say how far off and fly back. Photos start as ASCII art and fade into the real photo once pinned (for that visit only — reload resets). Pinned cards open into a details view. Planes and trains animate on arrival. The homepage Exploration scene's placeholder city list is also replaced with the real 9 cities.

Cities: Dubai, Tokyo, Chongqing, Paris, Edinburgh, Chandigarh, Quito, New York City, Nanaimo (9 cities, 9 countries). Toronto stays as "home" (route origin) but is not one of the cards or listed cities.

## Decisions made with Andrew
- **Animation:** opening burst of planes + trains (~2.5s) while map/cards settle in, then ambient: an occasional plane/train passes *behind* the game. None with reduced motion.
- **Difficulty:** blank map, no markers. A drop is correct if this card's city is the nearest of the 9 cities to the drop point *and* within a forgiving radius (~6–8% of map width; constant `PIN_RADIUS`).
- **Map look:** clean dark vector — solid purple land on a dark night background with subtle lat/long grid.
- **Card pile:** messy, fanned pile, each card slightly rotated; lifts/straightens on grab; wrong drop returns to its own pile spot.
- **Pinned look:** shrinks to a mini polaroid with a pushpin at the city; ASCII fades to photo; a dotted flight arc draws from Toronto to it. Clickable.
- **Details:** clicking a pinned card grows it into a large modal polaroid: big photo, handwritten caption, when, why I was there, short story, 2–3 extra photos (all placeholder).
- **Wrong drop:** distance-aware stamp, e.g. "Not quite — ~1,200 km off", card shakes and flies back.
- **Help:** each unpinned card has a small "show me" button that auto-pins it (photo still reveals).
- **Completion:** planes fly every route, then recap "09 cities · 09 countries · ∞ to go" + "Play again" + Previous/Next pillar links.
- **Mobile (≤760px):** no game. Pre-pinned map with all photos revealed; tap a polaroid to open details.
- **Homepage:** Toronto = home origin of arcs, not listed; list + counts show the 9 cities ("09 cities · 09 countries", computed).

## Approaches considered (my calls — flag any you disagree with)
1. **Drag & drop:** GSAP `Draggable` (already in the installed `gsap` 3.15, free) — chosen. Matches the existing GSAP stack; handles touch/mouse, bounds, and tweened returns. Rejected: HTML5 drag API (ghost image can't be styled, no smooth return), dnd-kit (new dependency for what GSAP already does).
2. **World map:** pre-generated equirectangular (plate carrée) SVG path from Natural Earth 110m land (public domain), committed as a TS module — chosen. Equirectangular makes lat/lng ↔ x/y a linear formula, so hit-testing is trivial and there's no runtime map library. Generated once by `scripts/build-world-map.mjs` using dev-only `world-atlas` + `topojson-client`. Rejected: d3-geo at runtime (bundle weight for no gain).
3. **ASCII art:** generated at runtime in the browser from the actual photo (canvas luminance → character ramp) — chosen, so when Andrew swaps in real photos the ASCII updates automatically with no extra step. Rejected: pre-rendered ASCII text files (must be regenerated per photo).

## Files
**New**
- `src/data/exploration.ts` — single source of truth: `HOME_BASE` (Toronto lat/lng), `CITIES[]` `{ id, city, country, loc: [lat,lng], when, why, story, photos }` with placeholder text (same `TODO` pattern as `src/data/career.ts`), `COUNTRY_COUNT` computed, `PIN_RADIUS`, helpers `project(lat,lng)` / `unproject(x,y)` / `haversineKm`.
- `src/data/world-path.ts` — generated SVG path string + its lat range (crop ~83°N to ~56°S).
- `scripts/build-world-map.mjs` — one-off generator (devDeps `world-atlas`, `topojson-client`).
- `src/components/exploration/ExplorationPage.tsx` — client page: header (title in Unbounded, "Pin where I've been", `n / 9 pinned`), layout, game state (`pinned: Set<id>`, `misses`), completion, mobile branch via a new `useMedia("(max-width: 760px)")` export in `src/lib/hooks.ts`.
- `src/components/exploration/WorldMap.tsx` — SVG map (land path, graticule, Toronto home dot, flight arcs, pinned mini-polaroids layer). Exposes its element for hit-testing.
- `src/components/exploration/PolaroidCard.tsx` — instax frame (white, thick bottom border, ~54:86), `AsciiPhoto` on top, handwritten caption, "show me" button. Variants: pile / pinned-mini / modal.
- `src/components/exploration/AsciiPhoto.tsx` — loads `/media/exploration/cities/<id>.jpg` into an offscreen canvas, renders ASCII `<pre>` over the `Still` image; `revealed` prop crossfades (ASCII scrambles out, photo fades in). Fallback ASCII pattern if the image is missing.
- `src/components/exploration/CityModal.tsx` — details modal, portalled to `<body>` so it sits above the site header; grows out of the mini print (a hand-rolled FLIP tween), focus-trapped, Esc / backdrop to close.
- `src/components/exploration/TravelLayer.tsx` — fixed full-viewport layer behind the game: original SVG plane silhouettes on random curved `MotionPathPlugin` paths that enter and exit the screen; trains (engine + carriages) rolling along a track at the bottom and off. `burst()` for opening/completion, ambient timer otherwise; paused when tab hidden; off with reduced motion.
- `src/styles/exploration.css` — page styles (imported in `src/app/layout.tsx` like `career.css`).
- `public/media/exploration/cities/<id>.jpg` (+ `<id>-2.jpg`, `<id>-3.jpg`) — placeholder copies of existing stills (as career did); note in `public/media/CREDITS.md`.
- `docs/superpowers/specs/2026-12-07-exploration-design.md` — this design, committed.

**Modified**
- `src/app/[pillar]/page.tsx` — `if (pillar === "exploration") return <ExplorationPage />;` (mirrors career).
- `src/components/scenes/ExplorationScene.tsx` — drop local `HOME`/`PLACES`; read `HOME_BASE` + `CITIES` from `src/data/exploration.ts`; markers/arcs/list from the 9 cities; counts computed ("09 cities", "09 countries").
- `src/lib/gsap.ts` — also register `Draggable`, `MotionPathPlugin`.
- `src/app/layout.tsx` — add a handwriting font (`Caveat` via `next/font/google`, `--f-hand`, `preload: false`) and import `exploration.css`.
- `src/components/PillarStub.tsx` — extract the prev/next pillar links into `src/components/ui/PillarNeighbours.tsx`, reused by the completion recap.

## Game mechanics (detail)
- Pile: 9 cards, deterministic scatter (fixed rotations/offsets per slot for SSR), order shuffled on mount.
- Drag: on press, the card lifts (scale 1.05, rotation → 0, shadow). On release, if the pointer is over the map: `unproject` the pointer → lat/lng, find the nearest city; correct if nearest === this card and the map-space distance ≤ `PIN_RADIUS`. Correct → tween the card to the city's projected point while shrinking to mini, then reveal the photo and draw the arc. Wrong → stamp with `haversineKm(drop, target)` rounded ("~1,200 km off"), shake, tween back to its pile slot. Dropped outside the map → quietly return.
- While dragging, the site cursor hides, the print goes see-through over the map, and a fixed crosshair (above the print) marks the drop point with its lat/lng.
- Close neighbours (Paris/Edinburgh): mini polaroids get a small fixed offset/rotation per city so they don't fully cover each other; the pin stays on the true location.
- Reload resets everything (state is in memory only).
- Accessibility: cards are buttons with labels; a fully keyboard-playable game is out of scope (mobile/no-game path and "show me" give a non-drag route); the modal is keyboard-accessible.

## Before coding
Read the relevant guides in `node_modules/next/dist/docs/` (per AGENTS.md), especially for `next/font` and `next/image` usage in Next 16.5.

## Verification
1. `npm run lint` and `npm run build` pass (static params still generate `/exploration`).
2. `npm run dev`, open `/exploration` on desktop: opening planes/trains burst, then ambient passes behind the game; drag a card to the wrong continent → distance stamp + return; drag to the right spot → pins, ASCII → photo, arc from Toronto; click the pin → modal opens/closes (Esc too); "show me" auto-pins; pin all 9 → celebration + recap + Play again resets.
3. Edge cases: Paris vs Edinburgh, Chongqing vs Chandigarh resolve to the nearest city; dropping off-map returns quietly.
4. Narrow the window to ≤760px → pre-pinned map, photos revealed, tapping opens details.
5. Enable reduced motion → no planes/trains, instant transitions, game still works.
6. Homepage: Exploration scene shows the 9 new cities, routes from Toronto, "09 cities · 09 countries".
7. Swap one `cities/<id>.jpg` → its ASCII and photo both update without other changes.
