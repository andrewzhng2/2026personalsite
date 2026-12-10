# Arts subpage: "The Palette"

## Context
`/arts` still renders the temporary `PillarStub` (homepage Arts scene + "being built next"). Andrew wants a real page: a single white screen with a short quote at the top and, below it, a soft-wood artist's palette. Each of the 8 paint colours is one creative practice. Click a colour to see more. The page is playful but light: the paint gets on everything and then dries away.

Categories (all 8, in palette order): Acting, Screenwriting, Producing, Content Creation, Painting, Pottery, Substack, Cooking.

## Decisions made with Andrew
- **Background:** white. **No curtain animation.**
- **Header:** just the quote, no attribution. Text: "He who works with his hands is a labourer. He who works with his hands and his head is a craftsman. He who works with his hands, his head and his heart is an artist." (Andrew remembered it as Nietzsche's. It is usually credited to St. Francis of Assisi, so we leave the credit off.)
- **Palette:** a classic kidney palette with a thumb hole, in soft wood. Each category is an organic wet-paint blob around the rim. Its photo sits inside the blob as a circular window, with the title under it.
- **Paints:** old-master pigments, deep and painterly, unlike the homepage's flat brights.
- **Entrance:** "squeezed from tubes". The quote fades up line by line, the palette slides up, then the 8 blobs squeeze out one after another with a small wet wobble (~1.8s).
- **Detail:** "paint flood". The blob's colour floods the screen from the click point, then the detail sits on that colour: big image, title, description, close. Closing washes the colour back into the blob.
- **Fun interactions (all four):**
  1. *Cursor dips in paint:* clicking a blob loads the cursor with that colour for the rest of the page. Hovering a blob previews its colour.
  2. *Background wash:* the white page takes a very pale tint of the loaded colour.
  3. *Brush trail:* with a colour loaded, the cursor leaves a soft stroke that fades in ~1s.
  4. *Click splatter:* clicking empty white space flicks a small splat in the loaded colour that fades in ~4s.
- **Mess:** everything fades on its own. The wash stays until another colour is picked.
- **Below the palette:** nothing. One screen. (The site header still gives a way home.)
- **Mobile (≤760px):** the palette turns tall/portrait, with blobs down both edges.

## My calls (flag any you disagree with)
- **Pigment mapping** (colour, then ink for text on it):
  Acting: Alizarin crimson `#9E1B32` (ink white) · Screenwriting: Payne's grey `#3D4852` (white) · Producing: Yellow ochre `#C8962E` (`#1E1404`) · Content Creation: Cobalt violet `#7E4A93` (white) · Painting: Prussian blue `#1E3A5C` (white) · Pottery: Burnt sienna `#9C4F2C` (white) · Substack: Naples yellow `#E6C46E` (`#2A1F05`) · Cooking: Viridian `#2D7A62` (white).
  The pale wash comes from CSS `color-mix(in oklab, var(--paint) 10%, white)`, so it needs no extra data.
- **Palette drawn as inline SVG.** The kidney shape and thumb hole are paths. The wood is a soft gradient plus a static `feTurbulence` grain, and the blobs are 8 hand-drawn organic paths, each with a `clipPath` circle for its photo and a glossy highlight. I chose SVG over a raster palette image (would blur at size and is fixed to one layout) and over pure CSS (cannot do the kidney shape or wet blobs well). There are two blob-position sets, one wide and one tall, chosen by `useNarrow()`.
- **Titles** in Playfair italic (`--f-arts`), matching the homepage Arts scene. The quote is in Playfair too, large and quiet.
- **Detail view** also has small ← → arrows to move to the neighbouring colour without closing. The flood re-tints as you move. Esc or ✕ closes.
- **Trail is a single fixed `<canvas>` behind the content.** It runs a rAF loop only while strokes are visible and fades with `destination-out`. It is off on touch devices and with reduced motion.
- **Splats** are absolutely positioned SVG blobs (4 shape variants, random rotation and scale), capped at 12, and removed after fading.
- **Reduced motion:** no entrance, trail or splats. The flood becomes a plain fade. The cursor tint and wash still work.
- **Content** is placeholder text in the same `TODO` pattern as `src/data/career.ts`. The placeholder photos are copies of existing stills, as career and exploration did.

## Files
**New**
- `src/data/arts.ts`: `CRAFTS[]` `{ id, name, pigment, color, ink, description, image }` with placeholder descriptions, plus `QUOTE` and a `craftPhoto(id)` helper. This is the single source of truth.
- `src/components/arts/ArtsPage.tsx`: the client page. It holds state (`loaded` colour, `openId`) and the entrance timeline. It sets `--wash` on `<main>` and `data-cursor-color` / `data-cursor-ink` on `<main>` from the loaded colour, which makes the whole page tint the cursor. It also handles the splat clicks on empty space.
- `src/components/arts/Palette.tsx`: the SVG palette and the 8 blob `<button>`s (each with `aria-label`, its photo via `Still`, its title, hover swell, and `data-cursor-color` for preview).
- `src/components/arts/PaintDetail.tsx`: the flood overlay, portalled to `<body>`. It reuses the clip-path circle approach from `src/components/ui/Transition.tsx` and the portal / Esc / focus / `getLenis()?.stop()` pattern from `src/components/exploration/CityModal.tsx`.
- `src/components/arts/PaintLayer.tsx`: the trail canvas and the splat layer, driven by the `loaded` colour.
- `src/styles/arts.css`: imported in `src/app/layout.tsx` alongside `career.css` / `exploration.css`.
- `public/media/arts/crafts/<id>.jpg`: placeholder copies of existing stills, with a note in `public/media/CREDITS.md`.
- `docs/superpowers/specs/2026-12-07-arts-design.md`: this design, written alongside the exploration spec.

**Modified**
- `src/app/[pillar]/page.tsx`: add `if (pillar === "arts") return <ArtsPage />;`, mirroring career and exploration.
- `src/app/layout.tsx`: import `@/styles/arts.css`.
- `src/components/ui/Cursor.tsx`: small change. Today the tint only updates on `pointerover`, so changing `data-cursor-color` under a still pointer does nothing. Keep the last hovered target and re-apply the tint on a `cursor:refresh` window event, which `ArtsPage` dispatches after loading a colour.

**Reused as-is:** `useNarrow`, `useReducedMotion`, `useCanHover` (`src/lib/hooks.ts`), `gsap` / `useGSAP` (`src/lib/gsap.ts`), `Still` (`src/components/ui/Media.tsx`), `pillarVars` / `PILLAR_BY_SLUG` (`src/data/pillars.ts`).

## Before coding
Per AGENTS.md, read the relevant guides in `node_modules/next/dist/docs/` (Next 16.5) for anything touching routing, `next/image` or fonts.

## Verification
1. `npm run lint` and `npm run build` pass, and `/arts` still generates statically.
2. `npm run dev`, open `/arts` from the homepage. The page wipe plays, then the quote fades up, the palette slides in and the 8 blobs squeeze out in turn.
3. Hover a blob: it swells and the cursor previews its colour. Click it: the colour floods from the click point and the detail shows image, title and description. ← → move between colours; Esc and ✕ close, and the colour washes back.
4. After closing, the cursor stays in that colour and the page has a pale wash. Moving leaves a fading brush stroke. Clicking white space leaves a splat that fades in ~4s. Picking another colour switches all of these.
5. Check that the site header is readable on the white page and on each wash.
6. Narrow to ≤760px: the palette goes tall, blobs run down both edges and tapping opens the detail. No trail on touch.
7. Turn on reduced motion: no entrance, trail or splats, the detail fades, and everything is still usable.
8. Swap one `crafts/<id>.jpg`: it updates in both the blob and the detail.
