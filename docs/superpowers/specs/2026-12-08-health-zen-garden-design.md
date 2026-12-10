# Health page, v2: the temple in a zen garden

Builds on `2026-12-07-health-design.md` (the glass temple, breathing box and "Simply, The Temple" title as they exist on `/health` today).

## Why
The v1 page (glass temple, breathing box, faint texture layers) looks good, but Andrew finds it "boring compared to the other pages". Arts has a palette you paint with, and Exploration has a map you pin. Health needs a place to explore and things to do. The idea stays *the body is a temple*. Now the temple sits inside a Japanese zen garden, and each brick opens to show what Andrew actually does for that practice, what has worked and what hasn't.

## Goals
- Turn the page into an **environment**: a layered, paper-cut Japanese zen garden that the temple sits in.
- Make the garden **playful**: rake the gravel, touch the pool, shake the cherry tree, light the lanterns.
- Make the **bricks open full screen** with real content: what I do, what's worked, what hasn't.
- Keep the calm: box breathing still runs, nothing is loud, and it still fits on one screen.

## Non-goals
- No "pull a brick / temple wobbles", no "build your own temple", no heartbeat cursor, no sauna heat (offered, not chosen).
- No breath games: no breathe-along, counter, rhythm switch or sound (offered, not chosen).
- No 3D, no photo backdrop, no sumi-e ink style.
- No scrolling page below the scene.

## Anti-goals (this fails even if it works)
- The garden **overpowers the temple**. The temple must stay the clear focus.
- It reads as **busy or game-like** instead of serene. Every motion is slow, and interactions answer the visitor rather than demanding attention.
- It **stutters**: canvases, petals, koi and glass blur must stay smooth on a mid-range laptop and a phone.
- The brick pages are hard to read (text on busy glass).

## What stays from v1
- Six frosted-glass bricks stacked 3-2-1, rest → move → play: crown **Sports**, middle **Yoga, Cardio**, foundation **Sleep, Diet, Sauna**. They have the same glass look and the same hover lift and brighten.
- **Box breathing**: 4 s per side, clockwise from bottom-left (up = in, top = hold, down = out, bottom = hold). The dot has a 5-segment fading tail that grows in on the first breath, and a green glow behind the temple rises and falls with the breath. Reduced motion keeps the dot moving and holds the glow still.
- **Entrance**: bricks are laid bottom row → crown, then the frame fades in, then the first breath starts.
- Sage daylight palette, the paper grain and the slow mist.

## Decisions made with Andrew
1. **Art style: layered paper-cut.** Flat, soft-edged layers in the sage palette, with cherry-blossom pink as the accent. Drawn in code so it can move: layers shift slightly with the cursor for depth, petals fall and the water shimmers.
2. **Layout: front view, temple on a plinth.** The temple stands centred on a stone plinth in a raked-gravel bed. A still reflection pool in front shows the temple upside down. A bonsai stands on the left on a rock, a stone lantern on the right, a cherry tree arches in from the top-left corner, and a pagoda roofline and misty hills sit behind.
3. **The breathing box becomes a wooden window frame**: a square frame of wood, like a tea-house window standing in the garden, that you look through at the temple. The dot still traces it as a small glowing light travelling along the wood.
4. **Garden play (all four):**
   - **Rake the sand:** dragging across the gravel leaves parallel rake grooves that slowly smooth back (~10 s).
   - **Touch the pool:** pointer movement or a click over the pool sends ripples, the temple's reflection wobbles, and a couple of koi drift about and swim away from the cursor.
   - **Shake the cherry tree:** clicking the tree, or sweeping fast across it, shakes loose a flurry of petals that drift down and settle on the gravel and pool. A few petals fall on their own all the time.
   - **Light the lanterns:** hovering a stone lantern lights it. The garden follows the visitor's clock: **daylight** in the day and **dusk** (warm sky, lanterns lit) in the evening and at night.
5. **Opening a brick: "step through the glass".** The clicked brick grows from its place until its frosted glass fills the screen, with the garden blurred behind it. The content fades in. Closing shrinks it back into its place in the temple.
6. **Brick page layout: Practice · Keep · Let go.** A big title and short intro (what I do) at the top, then two columns: **✓ What's worked** and **✕ What hasn't**.
7. **Brick page extras: all four.** ← → arrows to the neighbouring brick, a photo, one key number (e.g. *Sleep · 7h 45m*) and a routine line (e.g. *Mon · Wed · Fri, 7am*).
8. **Size: the frame and temple shrink to ~60% of today's size** to make room for the plinth, gravel and pool on one screen. **The "Simply, The Temple" title is removed.** The six bricks are centred horizontally and vertically inside the wooden frame, and the breath glow is centred behind them. The page `h1` goes back to screen-reader-only ("Health: the body is a temple"), and the Cormorant `--f-spa` font is removed from `layout.tsx`.
9. **Content: placeholders for now.** They are clearly marked in one data file for Andrew to replace, the same way as Career and Arts.

## Approaches considered (for how it's built)
- **A. Code-drawn SVG scenery plus canvas for the touchable surfaces (chosen, my call).** The hills, tree, bonsai, lanterns, pagoda, rocks, plinth and frame are inline SVG components. The gravel (raking) and pool ripples are `<canvas>`. Petals and koi are lightweight animated elements. Arts and Exploration are built the same way, everything can react to the pointer and time of day, nothing is a heavy download, and it stays sharp at any size.
- **B. Illustrated raster layers** (paper-cut artwork exported as PNG/WebP). This could look more hand-made, but the art would need to be commissioned or drawn. It's harder to recolour for dusk and fixed to one composition, and the pieces still need code for interaction.
- **C. A 3D diorama (three.js).** Rejected: Andrew picked paper-cut, and it would be the heaviest option and the furthest from the site's style.

## The scene
**Composition (desktop, one screen, back to front):**
1. **Sky**: soft gradient. Day: pale sage to cream (today's colours). Dusk: peach-apricot near the horizon to dusty lilac-blue above.
2. **Far hills**: 2–3 misty paper-cut ridges, palest at the back. The current mist bands drift across them.
3. **Pagoda roofline**: a single soft silhouette, right of centre, behind the hills' front ridge. Quiet, as if far away.
4. **Cherry tree**: the trunk enters from the top-left edge and arches over toward the frame, with clouds of blossom (layered pink circles/blobs in 3 tones). It may overlap the top-left corner of the frame slightly but never the bricks.
5. **Wooden window frame**: the breathing box, ~60% of today's size (`--s` ≈ 0.6 × the current clamp). It stands on the plinth with the glass temple centred inside it. The wood is warm light hinoki (around `#C9A77C`) with a darker edge line and simple corner joints *(my call)*.
6. **Plinth**: 2–3 low stone steps under the frame.
7. **Bonsai**: left of the plinth, on a flat rock, with a twisted trunk and cloud-pruned foliage pads.
8. **Stone lanterns (tōrō)**: one right of the plinth, one smaller further back on the left. They have a warm glow when lit.
9. **Gravel bed**: a full-width band from the plinth's foot to the pool edge. Its base pattern is raked parallel lines, with ring ripples around 2–3 rocks (this replaces v1's sand rings).
10. **Reflection pool**: across the bottom of the screen, with a stone edge. It holds a mirrored, faded, slightly rippled reflection of the frame, temple and breath glow (glow in step with the real one; the travelling dot is not reflected, *my call*), and 2 koi.
11. **Foreground**: falling petals and a few of today's green leaves.

**Depth:** layers shift by a few px with the pointer (back layers least, foreground most). This is off on touch and with reduced motion.

**Dusk** (18:00–06:00 by the visitor's local clock, checked on load and every 10 min): the sky and hills shift warm, the lanterns are lit, the glass bricks pick up a faint warm rim, and the pool reflects the lantern light. Brick text stays readable (builder checks the contrast). Daylight runs 06:00–18:00. A `?time=day|dusk` query parameter forces either look for previewing and testing *(my call)*.

**Removed from v1:** the aurora clouds, leaf shadows and sand rings (`Backdrop.tsx`). The garden replaces them. The paper grain and mist stay.

## Interactions in detail
- **Rake:** on desktop, press and drag over the gravel, with the cursor label "Rake" on hover via the existing `data-cursor`. On touch, drag. The rake has 5 tines drawn as groove pairs (shadow line plus light line) along the pointer path. The grooves fade back to the base pattern over ~10 s. Only the gravel band captures the gesture; everything else still clicks.
- **Pool:** moving over the pool leaves small rings, and a click leaves one large ring. Rings expand and fade (~2 s), and while rings are active the reflection's ripple distortion grows briefly. The 2 koi wander slowly and dart away when the pointer comes near, then settle. Petals that land on the pool float and drift, then fade.
- **Cherry tree:** 1 petal falls every ~1.5 s on its own. A click on the tree, or a fast sweep across it, releases a burst of ~25 petals. Petals tumble down and settle on the gravel or pool, fading after ~8 s. Total petals are capped (~60).
- **Lanterns:** hover lights a lantern with a warm glow and a gentle flicker. In daylight it goes out again ~3 s after the pointer leaves. On touch, a tap toggles it *(my call)*. At dusk all lanterns are lit.
- **Bricks:** they are now buttons (keyboard-focusable, cursor label "Open"). Hover is as today. A click opens the brick page.

## Brick pages
**Opening ("step through the glass"):** a full-screen overlay (portalled to `<body>`) starts exactly over the clicked brick's rectangle and expands to fill the viewport (~0.8 s, expo.inOut). It is frosted glass: a strong backdrop blur of the garden, a sage-tinted fill and the same white edge as a brick. The content fades and staggers in after. Closing reverses it into that brick's rectangle. **← →** move between bricks without closing, with the content sliding over. **Esc** and **✕** close.

**Order for ← →:** foundation first, following rest → move → play: Sleep → Diet → Sauna → Yoga → Cardio → Sports, then wrapping around. *(My call.)*

**Layout (desktop):** the photo is on the left, in a rounded frame on a gentle arch to echo the homepage scene. The info is on the right:
- small label: `01 · Rest` (tier: Rest / Move / Play)
- title (Fraunces italic, matching the brick names, *my call*, since the Cormorant title font is removed)
- routine line
- key number, large, with its label
- "What I do": 2–3 sentences
- two columns, **✓ What's worked** and **✕ What hasn't**, 3–4 short items each
- ← prev / next → at the bottom

On phones it stacks into one column and scrolls inside the overlay.

**Behaviour reused from Arts** (`src/components/arts/PaintDetail.tsx`): the portal, focus moving to close on open, the Tab trap, Esc and arrow keys, `getLenis()?.stop()` while open, and focus returning to the brick on close.

## Content model
`src/data/health.ts` becomes the single source:
- `PRACTICES[]`: `{ id, name, tier: "Rest" | "Move" | "Play", routine, stat: { value, label }, practice, worked: string[], didnt: string[] }`, in the ← → order above.
- `TEMPLE` rows derive from the ids (crown → foundation, as now).
- Every text field is a clearly marked placeholder (`TODO` pattern from `src/data/career.ts` / `arts.ts`).
- Photos go in `public/media/health/practices/<id>.jpg`, as placeholder copies of existing stills (the three health stills plus others already in `public/media`, *my call*), with a note in `public/media/CREDITS.md`. Replacing a file updates the page.
- `BREATH = 4` stays.

## Constraints
- Next 16.5 (see AGENTS.md): read `node_modules/next/dist/docs/` for anything touching routing, fonts or images.
- Reuse: `gsap` / `useGSAP` (`src/lib/gsap.ts`), `useNarrow` / `useReducedMotion` / `useCanHover` (`src/lib/hooks.ts`), `Still` (`src/components/ui/Media.tsx`), `Cursor` labels (`data-cursor`, `data-cursor-color`), `getLenis` (`src/components/ui/SmoothScroll.tsx`).
- One screen at all common sizes (1280×720 up to 1920×1080, plus phones). Rough desktop budget at 720p: header ~90px, frame ~330–380px, plinth ~30px, gravel ~70px or more, pool for the rest.
- **Performance:** canvases run rAF only while something is animating and pause when the tab is hidden. The reflection is a static re-render of the temple with no `backdrop-filter`. Petals are capped.
- **Reduced motion:** no parallax, petals don't fall on their own (a few rest on the gravel), koi are still, ripples are minimal, brick pages fade instead of growing, and the breath dot still moves. Raking still works because the visitor drives it.
- **Accessibility:** bricks are buttons and the brick page is a labelled dialog. The scenery is `aria-hidden`. The screen-reader-only `h1` stays.
- **Mobile (≤760 px):** the same scene, simplified. The pagoda and the far lantern are hidden, the cherry tree is smaller, there is one koi, the pool is shorter, and the frame is ~60% of today's phone size, with bricks still at least 44px tall as tap targets. Raking and pool ripples work by touch.
  - *Builder's call on phone size:* 60% of the old phone frame left bricks under 44px. So on phones the frame is `min(80vw, 100svh − 300px)` (≈312px at 390×844, ≈288px at 360×740), with the temple at 90% of it and bricks at a 1.85:1 ratio: about 49px tall at 390 wide and 45px at 360. The phone frame is too wide to have the bonsai and near lantern beside it, so they stand on the gravel instead. Rocks are sized by min(gravel band height, 14% of its width) so they stay small on a narrow screen.

## Left to the builder
- Exact SVG shapes, colours within the palette, and layer offsets.
- Canvas rendering details (groove look, ripple maths, koi paths).
- Exact sizes and breakpoints, as long as it fits one screen and the temple stays the focus.
- How petals are rendered (DOM, SVG or canvas), within the cap.
- File split under `src/components/health/` (e.g. `Garden`, `Gravel`, `Pool`, `Petals`, `Lantern`, `BrickPage`).
