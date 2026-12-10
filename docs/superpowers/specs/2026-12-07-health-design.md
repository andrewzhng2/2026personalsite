# Health subpage: "The body is a temple"

## Context
`/health` still renders the temporary `PillarStub` (homepage Health scene + "being built next"). The homepage says *health is my wealth*; the subpage's idea is *the body is a temple*. Six frosted-glass bricks stack 3-2-1 into a temple, framed by a square that a glowing dot traces at the pace of box breathing (4s in · 4s hold · 4s out · 4s hold). The page is one calm screen. It has no title text, because the picture carries the idea, and the bricks hold only their names, with no click-through.

## Decisions made with Andrew
- **Palette:** "sage morning". Pale sage-to-cream background (`#EEF2EA → #F7F5EF`), deep forest-green ink `#1E3B2A`, homepage green `#2FBF71` as the light/accent.
- **Bricks:** frosted glass, all the same pale sage tint. Title only, on the face.
- **Order (rest → move → play):** crown = Sports · middle = Yoga, Cardio · foundation = Sleep, Diet, Sauna.
- **Title (added after the first build):** "Simply," on one line and "The Temple" on the next, centred in the top half of the breath box. Green (`#2E8A58`), Cormorant italic (loaded as `--f-spa` in `layout.tsx`): "Simply," light (300), "The Temple" bold (700). Andrew tried a calligraphic script (Great Vibes) first and found it too curvy. It fades up after the temple is built. It is the page `h1`, with a screen-reader-only "Health:" prefix.
- **Breathing:** (1) a faint full square around the temple, with a dot gliding along it that leaves a short bright tail; no phase labels or words, just the dot. (2) A soft green light behind the temple brightens on the inhale, holds, dims on the exhale and holds dim. It shows through the frosted glass.
- **Entrance:** built brick by brick: bottom row, then middle, then crown, each settling softly (~3s). Then the first breath begins.
- **Hover:** a brick's glass gets clearer and brighter and lifts a few px. Nothing is clickable.
- **Atmosphere:** faint floating leaves (15; 3 in front of the glass; 7 on phones) drifting a little faster than the homepage scene (3.5–6s sways), and slow mist bands behind the glass.
- **Background layers (added after the first build, all four picked by Andrew, drifting on their own slow clock and not with the breath):** a shifting sage aurora (mint/sage/sand clouds, 46–68s), rice-paper grain (sparse speckle + faint fibres, background only), dappled leaf shadows (eucalyptus top-left and bottom-right, palm top-right, ~6–7% opacity, slow sway), and raked sand: hairline rings around the box, square close in and rounding to circles further out, static. On phones the sand stays close to the box and the shadows are larger. Code: `src/components/health/Backdrop.tsx`.
- **Page:** one screen, nothing below. The site header is the way home.

## My calls (flag any you disagree with)
- **Square direction:** starts bottom-left. Up the left side = in, across the top = hold, down the right = out, back along the bottom = hold (clockwise). One 16s GSAP timeline, `repeat: -1`, `sine.inOut` on each side so the dot eases into every corner.
- **Square + dot as one inline SVG** laid over the temple stage. The faint box is a `<rect>`. The dot is a `<circle>` with a soft glow filter. The tail is 5 stacked dash segments on a `<path>` copy of the box with `pathLength="100"` (longest = faintest). Their length grows from 0 over the first in-breath, so no tail appears before the dot moves. They share one progress value with the dot, so they never drift apart.
- **Glow:** a blurred radial `#2FBF71` disc centred behind the temple. Inhale goes from scale 0.85 / opacity 0.35 to 1.1 / 0.8 over 4s, then hold, then reverse. It runs on the same timeline as the dot.
- **Bricks are HTML, not SVG,** so `backdrop-filter: blur(14px) saturate(1.2)` blurs the glow, mist and leaves behind them. Each brick has an `rgba(255,255,255,.3)` fill, a 1px white edge, a lighter top edge highlight and a soft sage drop shadow. All bricks are the same width and the rows are centred (a 3-2-1 pyramid). Gaps are ~10px. Names are in Fraunces italic 300 with `"SOFT" 100` (`--f-health`), matching the homepage scene.
- **Leaves:** 6 leaf shapes like `.health__leaf` in `src/styles/scenes.css`, recoloured darker and faint for the light background. They drift with the same `random()` yoyo tween that `HealthScene.tsx` uses.
- **Mist:** 3 wide, heavily blurred white/sage bands behind the temple, drifting sideways with CSS keyframes (40–70s, alternate).
- **Layering, back to front:** background, mist, glow, leaves (some in front, very faint), bricks, square/dot.
- **Semantics:** `<h1 class="sr-only">Health: the body is a temple</h1>`, with the bricks as a `<ul>` (rows as nested lists or `aria-label`s). The square/glow/leaves/mist are `aria-hidden`.
- **Reduced motion:** no entrance, no leaf drift, no mist drift, static glow. The dot still travels around the square, because it is the slow core content. Leaf and mist positions stay static.
- **Mobile (≤760px):** the temple scales to ~86vw, the square hugs it with less padding, brick text gets smaller, and only 3 leaves show. The shape is unchanged.

## Files
**New**
- `src/data/health.ts`: `TEMPLE` rows top → bottom: `[["Sports"], ["Yoga", "Cardio"], ["Sleep", "Diet", "Sauna"]]` plus `BREATH = 4` (seconds per side). This is the single source of truth.
- `src/components/health/HealthPage.tsx`: client page. Renders the stage (mist, glow, leaves, temple, square SVG). One `useGSAP` sets up the entrance timeline, then starts the breath timeline (dot + tail + glow) and the leaf drift. The pattern is copied from `src/components/scenes/HealthScene.tsx` and `src/components/arts/ArtsPage.tsx`.
- `src/styles/health.css`: `.hp` page styles (BEM prefix `hp__`).
- `docs/superpowers/specs/2026-12-07-health-design.md`: this design, alongside the arts/exploration specs.

**Modified**
- `src/app/[pillar]/page.tsx`: add `if (pillar === "health") return <HealthPage />;`, mirroring arts/career/exploration.
- `src/app/layout.tsx`: import `@/styles/health.css`.

**Reused as-is:** `gsap` / `useGSAP` (`src/lib/gsap.ts`), `useNarrow` / `useReducedMotion` (`src/lib/hooks.ts`), `pillarVars` / `PILLAR_BY_SLUG` (`src/data/pillars.ts`), and the `.sr-only` utility already used by Arts.

## Before coding
Per AGENTS.md, skim the relevant guides in `node_modules/next/dist/docs/` (routing/static params) before touching `page.tsx`.

## Verification
1. `npm run lint` and `npm run build` pass, and `/health` is still statically generated.
2. `npm run dev`, then click Health on the homepage. The page wipe plays, then the bricks lower in bottom row → crown, then the square fades in and the dot starts at bottom-left.
3. Time the loop with a stopwatch. Each side takes 4s and a full box takes 16s. The glow brightens on the left side (in), holds across the top, dims down the right (out), and holds dim along the bottom. The tail stays attached to the dot.
4. The glow, mist and leaves visibly blur through the glass bricks. Hovering a brick brightens and lifts it, and clicking does nothing.
5. The header is readable on the sage background.
6. At ≤760px the temple fits the width, the square hugs it and nothing overflows.
7. With reduced motion on, there is no entrance and no drifting, the dot still traces the square, and the page is fully readable.
