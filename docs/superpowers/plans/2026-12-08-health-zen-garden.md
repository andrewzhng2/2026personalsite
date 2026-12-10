# Health Page v2 ("The temple in a zen garden") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/health` into a layered paper-cut Japanese zen garden. The glass temple (shrunk to ~60%, no title) stands inside a breathing wooden window frame on a plinth. Visitors can rake the gravel, ripple the pool, shake the cherry tree and light lanterns, and each brick opens full screen to show what I do, what's worked and what hasn't.

**Architecture:** `HealthPage` stays the client shell and owns the breath timeline, entrance and open-brick state. The scenery is inline SVG (`Garden`), and the two touchable surfaces are canvases (`Gravel`, `Pool`). Petals and koi are GSAP-driven elements, capped. A shared presentational `Temple` renders the frame and bricks twice: once live and once mirrored in the pool. `BrickPage` is a portalled frosted-glass dialog that grows out of the clicked brick (`PaintDetail` patterns). Pure logic lives in dependency-free `.ts` modules tested with `node --test`.

**Tech Stack:** Next 16.5 (app router, static params), React 19, GSAP 3.15 + `@gsap/react`, Lenis, plain CSS (`src/styles/health.css`, prefix `hp`), Node 26 built-in test runner with native type stripping.

**Spec:** `docs/superpowers/specs/2026-12-08-health-zen-garden-design.md`, which builds on `2026-12-07-health-design.md`. Read both first.

## Global Constraints

- Per AGENTS.md, skim `node_modules/next/dist/docs/` before touching fonts (`layout.tsx`) or images. `/health` must stay statically generated.
- **Keep from v1, exactly:** brick order crown → foundation `[["sports"], ["yoga", "cardio"], ["sleep", "diet", "sauna"]]`. `BREATH = 4` s per side. Clockwise from bottom-left (up = in, top = hold, down = out, bottom = hold). The 5-segment tail grows in on the first breath. The glow goes scale 0.85/opacity 0.35 → 1.1/0.85. The entrance lays bricks bottom row → crown. Bricks keep the frosted-glass look and the hover lift (CSS `translate: 0 -4px` + brighten; GSAP tweens on bricks must `clearProps: "all"`).
- **Remove:** the "Simply, The Temple" title, the `--f-spa` Cormorant font in `layout.tsx`, `Backdrop.tsx` (aurora, leaf shadows, sand rings). **Keep** the mist, the paper grain and some green leaves.
- **Sizes:** desktop frame `--s: max(220px, min(47vw, calc((100svh - 190px) * 0.6), 516px))`. The temple is centred both ways inside the frame, `--tw: calc(var(--s) * 0.86)`, brick name `calc(var(--bw) * 0.17)`. Phones (≤760px) are **my call, flagged in the spec**: 60% of today's phone frame would make bricks ~24px tall, below the spec's 44px tap minimum. Phones get `--s: min(80vw, calc(100svh - 300px))` and brick `aspect-ratio: 2`, so bricks are at least 44px tall.
- **Palette:** day sky `#EEF2EA → #F7F5EF`, ink `#1E3B2A`, light `#2FBF71`, wood `#C9A77C` with edge `#8E6B45`, blossom pinks `#F6C9D4 / #EFA9BC / #E58AA4`. Dusk sky apricot `#F3C9A0` (horizon) → lilac-blue `#9AA3C7` (top), and lantern glow `#FFC873`.
- **Time of day:** `day` from 06:00 to before 18:00 local, otherwise `dusk`. Re-check every 10 min. `?time=day|dusk` overrides. It is set as `data-time` on `<main class="hp">`, and all colour changes are CSS keyed off it.
- **Interaction numbers:** rake grooves fade over `RAKE_FADE_MS = 10000`, with 5 tines. Ripples last `RIPPLE_MS = 2000`. Petals: 1 every ~1.5 s on their own, a burst of 25 on a shake, `PETAL_CAP = 60` alive, settled petals fade after 8 s. There are 2 koi (1 on phones), with `KOI_FLEE_RADIUS = 90` px. Lanterns go out 3 s after hover ends (day only), and a tap toggles them.
- **Brick page order (← →):** sleep, diet, sauna, yoga, cardio, sports, wrapping. The grow is ~0.8 s `expo.inOut`; with reduced motion it is a fade.
- **No imports** in `src/data/health.ts` or `src/components/health/garden.ts`, so `node --test` loads them directly.
- Breakpoint `useNarrow()` (≤760px). Reduced motion via `useReducedMotion()` / `matchMedia`. Hover via `useCanHover()`.
- Every rAF loop runs only while something is animating, stops on `document.hidden`, and is cancelled on unmount. Every interval and listener is cleaned up on unmount.
- **Commits:** one per task, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. **Another session has uncommitted edits** in `src/app/layout.tsx`, `src/components/scenes/index.ts`, `src/data/pillars.ts` and `src/styles/home.css`. Never stage those files' unrelated hunks. For `layout.tsx` (Task 3), stage only the font hunk with `git diff src/app/layout.tsx > /tmp/hp.patch`, keep only the font hunk in the patch, then `git apply --cached /tmp/hp.patch`.
- **Browser checks:** headless Chrome over CDP with real waits (a script that launches Chrome with `--remote-debugging-port`, sets `Emulation.setDeviceMetricsOverride`, navigates, polls `Runtime.evaluate`, then `Page.captureScreenshot`). `--virtual-time-budget` screenshots are unreliable for GSAP timing, and plain `--window-size` can't go below ~500px wide. The dev server is usually already on `:3000`.

## Review Focus

1. **Rapid input during the brick grow/shrink.** Double-clicking a brick, Esc or ← → mid-animation, or clicking another brick while one opens must never leave two dialogs open, a dialog stuck half-grown, or Lenis stopped. Pinned in Task 9, Step 5.
2. **Raking that escapes the gravel.** A drag that leaves the canvas, `pointercancel`, multi-touch, or a drag that starts on a brick must end cleanly. Nothing elsewhere on the page may be blocked, and the page must not scroll or select text while raking. Pinned in Task 5, Step 5.
3. **Resize and rotate.** Both canvases match their new box at the right devicePixelRatio and redraw their base pattern. Rocks and their rings still line up. Pinned in Task 5, Step 5 and Task 6, Step 5.
4. **Leaving or hiding the page.** Going home and back, or switching tabs, must leave no rAF loops, intervals (clock, petal spawner) or window listeners running, and petals mustn't pile up beyond the cap when you return. `capped` is tested in Task 2. Browser check in Task 10, Step 2.
5. **Dusk legibility.** With `?time=dusk`, brick names, the brick page text and the site header stay readable, and the lanterns and reflection read as lit. Pinned in Task 4, Step 5 and Task 9, Step 5.

## File Map

| File | Responsibility |
|---|---|
| `src/data/health.ts` | `PracticeId`, `Practice`, `PRACTICES`, `PRACTICE_BY_ID`, `TEMPLE`, `BREATH`, `practicePhoto`. No imports |
| `src/components/health/garden.ts` | pure logic + constants: `timeOfDay`, `wrap`, `capped`, `grooveAlpha`, `ripple`, `flee`, `ROCKS`. No imports |
| `tests/health/data.test.ts`, `tests/health/garden.test.ts` | node:test suites |
| `src/components/health/HealthPage.tsx` | shell: layers, breath + entrance timelines, parallax vars, `data-time`, open state |
| `src/components/health/Temple.tsx` | wooden frame SVG (box, tail, dot) + glow + bricks; `mode: "live" \| "reflection"` |
| `src/components/health/Garden.tsx` | scenery SVG layers: sky, hills, pagoda, cherry tree, bonsai, plinth, rocks |
| `src/components/health/Lantern.tsx` | one stone lantern with lit state and hover/tap behaviour |
| `src/components/health/Gravel.tsx` | gravel band canvas: base raked pattern + rock rings + rake strokes |
| `src/components/health/Pool.tsx` | pool: mirrored `Temple`, ripple filter, ripple canvas, koi |
| `src/components/health/Petals.tsx` | petal layer: spawner, bursts, settle/fade; exposes `burst(x, y)` via ref |
| `src/components/health/useTimeOfDay.ts` | hook returning `TimeOfDay` (clock + `?time=` + 10-min interval) |
| `src/components/health/BrickPage.tsx` | the full-screen brick dialog |
| `src/components/health/Backdrop.tsx` | **deleted** |
| `src/styles/health.css` | all page styles |
| `src/app/layout.tsx` | remove `Cormorant` / `--f-spa` |
| `public/media/health/practices/<id>.jpg` + `public/media/CREDITS.md` | placeholder photos |

---

### Task 1: Data model, placeholder photos, tests

**Files:**
- Modify: `src/data/health.ts`
- Create: `tests/health/data.test.ts`, `public/media/health/practices/{sleep,diet,sauna,yoga,cardio,sports}.jpg`
- Modify: `public/media/CREDITS.md`

**Interfaces:**
- Produces:
  ```ts
  export type PracticeId = "sleep" | "diet" | "sauna" | "yoga" | "cardio" | "sports";
  export type Tier = "Rest" | "Move" | "Play";
  export interface Practice {
    id: PracticeId; name: string; tier: Tier;
    routine: string; stat: { value: string; label: string };
    practice: string; worked: string[]; didnt: string[];
  }
  export const PRACTICES: Practice[];                 // ← → order
  export const PRACTICE_BY_ID: Record<PracticeId, Practice>;
  export const TEMPLE: PracticeId[][];                // crown → foundation
  export const BREATH: number;                        // 4
  export const practicePhoto: (id: PracticeId) => string; // "practices/<id>.jpg", for <Still slug="health">
  ```

- [ ] **Step 1: Write `tests/health/data.test.ts`** with these tests:
  - `PRACTICES ids are in rest → move → play order`: `PRACTICES.map(p => p.id)` deep-equals `["sleep","diet","sauna","yoga","cardio","sports"]`. Tiers are `Rest×3, Move×2, Play×1`, in order.
  - `TEMPLE keeps the v1 stack`: deep-equals `[["sports"],["yoga","cardio"],["sleep","diet","sauna"]]`, and its flattened set equals the PRACTICES ids.
  - `every practice has content to show`: non-empty `name`, `routine`, `stat.value`, `stat.label`, `practice`. `worked.length` and `didnt.length` are each between 3 and 4.
  - `BREATH is 4`.
  - `every practice photo exists`: `existsSync("public/media/health/" + practicePhoto(id))` for all ids.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (exports missing).
- [ ] **Step 3: Rewrite `src/data/health.ts`** to the interface. Display names: Sleep, Diet, Sauna, Yoga, Cardio, Sports. Placeholders use one `TODO` defaults object in the `career.ts` style: `routine: "TODO: when, e.g. Mon · Wed · Fri, 7am"`, `stat: { value: "TODO", label: "TODO: what the number is" }`, a 2-sentence `practice` TODO, and 3 `worked` / 3 `didnt` TODO lines. Keep the v1 comment about rest → move → play.
- [ ] **Step 4: Copy placeholder photos:** sleep ← `health/01.jpg`, diet ← `health/03.jpg`, sauna ← `health/poster.jpg`, yoga ← `health/02.jpg`, cardio ← `athletics/01.jpg`, sports ← `athletics/02.jpg`. Add a CREDITS line saying they are placeholder copies to be replaced.
- [ ] **Step 5:** Run `npm test`. Expected: all suites PASS, including friends.
- [ ] **Step 6:** `HealthPage.tsx` still imports the old `TEMPLE: string[][]`. Make it render `PRACTICE_BY_ID[id].name` so `npx tsc --noEmit -p .` passes.
- [ ] **Step 7: Commit** `feat(health): practice data model and placeholder photos`.

---

### Task 2: Pure garden logic

**Files:**
- Create: `src/components/health/garden.ts`, `tests/health/garden.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type TimeOfDay = "day" | "dusk";
  export type Pt = { x: number; y: number };
  export const DAY_START_H = 6, DUSK_START_H = 18;
  export function timeOfDay(now: Date, override?: string | null): TimeOfDay;
  export function wrap(i: number, n: number): number;
  export const PETAL_CAP = 60;
  export function capped<T>(list: T[], add: T[], cap?: number): T[];   // keeps the newest `cap`
  export const RAKE_FADE_MS = 10000, RAKE_TINES = 5;
  export function grooveAlpha(ageMs: number): number;                   // 1 at 0, eases to 0 at RAKE_FADE_MS, 0 after
  export const RIPPLE_MS = 2000;
  export function ripple(ageMs: number, maxR: number): { r: number; alpha: number } | null; // null once done
  export const KOI_FLEE_RADIUS = 90;
  export function flee(koi: Pt, pointer: Pt, radius?: number): Pt | null; // unit vector away, null if outside
  /** Rocks in the gravel, as fractions of the gravel band (x, y centre; rx, ry radii as fraction of band height). */
  export const ROCKS: { x: number; y: number; rx: number; ry: number }[];
  ```

- [ ] **Step 1: Write `tests/health/garden.test.ts`:**
  - `timeOfDay`: 05:59 → `"dusk"`, 06:00 → `"day"`, 17:59 → `"day"`, 18:00 → `"dusk"`, 23:30 → `"dusk"`. The override `"dusk"` at noon gives `"dusk"`, `"day"` at 22:00 gives `"day"`, and junk `"noon"` is ignored.
  - `wrap`: `wrap(-1, 6) === 5`, `wrap(6, 6) === 0`, `wrap(2, 6) === 2`.
  - `capped`: 58 existing + 5 new with cap 60 gives length 60 and the last item is the last added. The first two old items are dropped, and the inputs are not mutated.
  - `grooveAlpha`: `(0) === 1`. It is strictly decreasing at 2500/5000/7500. `(10000) === 0` and `(15000) === 0`.
  - `ripple`: at 0, `r === 0` and `alpha > 0`. At 1000 r is between 0 and maxR. At 2000 and beyond, `null`.
  - `flee`: a pointer 50px left of the koi gives `x ≈ 1, y ≈ 0` (to 1e-9). A pointer 200px away gives `null`. A pointer exactly on the koi gives a unit vector, not NaN.
  - `ROCKS`: 2–3 entries, all `x, y` in (0, 1).
- [ ] **Step 2:** `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `garden.ts`** (no imports). `grooveAlpha` uses an ease-out (e.g. `(1 - t)^2`). `ripple` grows `r` with ease-out to `maxR` while alpha fades linearly. `flee` on a zero-length vector returns `{ x: 1, y: 0 }`. Place 3 rocks: left of the plinth, right-centre and far right.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(health): garden logic (time of day, rake fade, ripples, koi, petal cap)`.

---

### Task 3: Smaller frame, no title, wooden window, scene skeleton

**Files:**
- Create: `src/components/health/Temple.tsx`
- Modify: `src/components/health/HealthPage.tsx`, `src/styles/health.css`, `src/app/layout.tsx`
- Delete: `src/components/health/Backdrop.tsx`

**Interfaces:**
- Consumes: `TEMPLE`, `PRACTICE_BY_ID`, `PracticeId` (Task 1).
- Produces:
  ```ts
  // Temple.tsx
  export const BOX: string;            // "M0 100 V0 H100 V100 Z" (moved from HealthPage)
  export const TAIL: { len: number; opacity: number }[];  // unchanged 5 segments
  export default function Temple(props: {
    mode: "live" | "reflection";
    onOpen?: (id: PracticeId, el: HTMLElement) => void;   // live only
  }): JSX.Element;
  ```
  Live mode renders the glow `.hp__glow`, the `ol.hp__temple` with `button.hp__brick[data-practice=id][data-cursor="Open"]`, and the frame SVG (`.hp__wood` + `.hp__box` + `.hp__tail` + `.hp__dot`). Reflection mode renders the glow, the bricks as `span.hp__brick` (no `backdrop-filter`) and `.hp__wood`, with no tail or dot, all `aria-hidden`. The breath timeline in `HealthPage` keeps selecting `.hp__glow`, so both glows stay in step.
  - Page layout skeleton (consumed by Tasks 4–8): `<main class="hp" data-time>` holds `.hp__scene` (Garden goes here, Task 4), then `.hp__stage` (Temple live), then `.hp__plinth-slot`, then `.hp__gravel-slot` (Task 5), then `.hp__pool-slot` (Task 6), then `.hp__petals-slot` (Task 7). It is a CSS grid of rows sized to the one-screen budget: header ~90px, frame `--s`, plinth ~4vh, gravel ≥ 70px, pool `1fr` (≥ 90px).

- [ ] **Step 1:** Move the frame SVG, tail, dot and bricks out of `HealthPage` into `Temple.tsx`. Remove the title markup and `.hp__title*` CSS, and restore `<h1 className="sr-only">Health: the body is a temple</h1>`. Remove the title tween from the entrance.
- [ ] **Step 2:** Apply the Global Constraints sizes. The temple is centred in the frame (`top: 50%; left: 50%; translate: -50% -50%`) and the glow is centred on it. Add `.hp__wood`: the same `BOX` path stroked in `#C9A77C`, `stroke-width: 3.2` (viewBox units), with a 0.4-unit `#8E6B45` edge line drawn as two offset rects (inside and outside), and the top beam extending 3 units past each side like a kasagi. The tail and dot sit on the wood's centre line, drawn above it.
- [ ] **Step 3:** Delete `Backdrop.tsx`, its import, and the `.hp__aurora/.hp__cloud/.hp__shadow/.hp__sand` CSS. **Keep the rice-paper grain:** move `<div className="hp__paper" aria-hidden />` into `HealthPage` (inside `.hp__scene`, above the sky) and keep its `.hp__paper` CSS unchanged. Keep the mist and the green leaves, cut to the 8 most spread-out entries. Remove `Cormorant` and `cormorantSpa` from `layout.tsx` (only that hunk is staged; see Global Constraints).
- [ ] **Step 4:** Add the grid skeleton with temporary flat fills: plinth `#d9d6cc`, gravel `#ece8dc`, pool `#c9dcd4`.
- [ ] **Step 5: Verify:** `npm run lint`, `npx tsc --noEmit -p .`, `npm test`, `npm run build` (`● /health`). Browser check at 1280×720, 1920×1080 and 390×844 mobile:
  - The page doesn't scroll (`document.scrollingElement.scrollHeight <= innerHeight + 1`).
  - The frame's height is ~318px at 720p.
  - At 10 s the dot's `cy === "0.000"` (top side).
  - Bricks are ≥ 44px tall on mobile.
  - Hovering a brick gives computed `translate: 0px -4px`.
- [ ] **Step 6: Commit** `feat(health): wooden breathing frame, smaller temple, garden skeleton`.

---

### Task 4: Garden scenery, parallax and dusk

**Files:**
- Create: `src/components/health/Garden.tsx`, `src/components/health/Lantern.tsx`, `src/components/health/useTimeOfDay.ts`
- Modify: `HealthPage.tsx`, `health.css`

**Interfaces:**
- Consumes: `timeOfDay`, `TimeOfDay`, `ROCKS` (Task 2); the slots (Task 3).
- Produces:
  ```ts
  export function useTimeOfDay(): TimeOfDay;       // "day" on the server; resolves on mount
  export default function Garden(props: { onTreeShake: (x: number, y: number) => void }): JSX.Element;
  export default function Lantern(props: { size: "large" | "small"; dusk: boolean }): JSX.Element;
  ```
  `Garden` renders absolutely positioned SVG layers, each with `data-depth` (0–1): sky, hills ×3, pagoda, cherry tree (with a transparent hit path, `data-cursor="Shake"`), bonsai on its rock, the plinth steps (into `.hp__plinth-slot`), and two `Lantern`s (large right of the plinth, small back-left; the small one is hidden on narrow screens). `HealthPage` sets `--px/--py` (-1…1) on `<main>` from `pointermove`, throttled with rAF. Each layer uses `translate: calc(var(--px) * var(--depth) * 12px) calc(var(--py) * var(--depth) * 6px)`. This is off when `!useCanHover()` or reduced motion is on.

- [ ] **Step 1:** Implement `useTimeOfDay` (reads `location.search` `time` param, then `timeOfDay(new Date(), param)`, plus a 10-min interval with cleanup). Set `data-time` on `<main>`.
- [ ] **Step 2:** Implement `Garden` layers in the paper-cut style: flat fills with a soft 1–2px darker underside edge per layer. The cherry tree trunk enters from the top-left and blossom clouds are built from overlapping circles in the 3 pinks; it must not cover any brick. The pagoda is a small silhouette right of centre behind the front ridge. Clicking the tree hit path, or a pointer sweep across it faster than 1.2 px/ms (throttled to once per second), calls `onTreeShake(clientX, clientY)`. The tree sways ±1° when shaken.
- [ ] **Step 3:** Implement `Lantern`: a stone tōrō SVG with a firebox `.hp__lantern-light`. Lit state is `data-lit`: a warm radial glow `#FFC873` plus a GSAP flicker (opacity 0.85–1, random 0.08–0.2 s, only while lit). Hover lights it, and leaving starts a 3 s timer to unlight (day only). A tap (`pointerType === "touch"`) toggles it. `dusk` forces it lit.
- [ ] **Step 4:** Add the dusk CSS keyed on `[data-time="dusk"]`: sky gradient, hill tints, warm brick rim (`box-shadow` inset with a lantern tint), mist warmer and dimmer. Check that the brick name colour still reads (raise the text to `#183224` if needed).
- [ ] **Step 5: Verify:** lint, tsc, test, build. Browser check:
  - Default (day) and `?time=dusk` at 1280×720, with screenshots.
  - `data-time` is correct.
  - Hovering the large lantern sets `data-lit`; 3.5 s after leaving it clears (day); at dusk it stays lit.
  - Parallax moves the hills by less than 12px.
  - The bricks and the frame are not covered by the tree (`document.elementFromPoint` at each brick centre returns the brick).
- [ ] **Step 6: Commit** `feat(health): paper-cut zen garden, lanterns, dusk by local time`.

---

### Task 5: Rake the gravel

**Files:**
- Create: `src/components/health/Gravel.tsx`
- Modify: `HealthPage.tsx` (mount in `.hp__gravel-slot`), `health.css`

**Interfaces:**
- Consumes: `ROCKS`, `RAKE_FADE_MS`, `RAKE_TINES`, `grooveAlpha` (Task 2).
- Produces: `export default function Gravel(): JSX.Element`. It renders the rock SVGs over the canvas at the `ROCKS` positions and a `<canvas class="hp__gravel">` with `data-cursor="Rake"` and `touch-action: none`.

- [ ] **Step 1: Base pattern.** On mount and on resize (`ResizeObserver`), size the canvas to its box × `devicePixelRatio`. Draw to an offscreen canvas: horizontal raked lines every ~7 CSS px, each a shadow line `rgba(30,59,42,.10)` plus a 1px-lower highlight `rgba(255,255,255,.5)`, with a gentle sine wave. Around each rock, draw 4 concentric ellipse rings (same line pair) and clear the straight lines inside the outer ring.
- [ ] **Step 2: Strokes.** On `pointerdown` on the canvas, `setPointerCapture` and start `{ points: [], t0 }`. On `pointermove`, while captured, append points (skip any under 3px from the last). On `pointerup`, `pointercancel` or `lostpointercapture`, end the stroke. Ignore any extra simultaneous pointers.
- [ ] **Step 3: Render loop.** While any stroke is younger than `RAKE_FADE_MS`, rAF: blit the base, then for each stroke draw `RAKE_TINES` offset polylines (perpendicular spacing ~6px) as line pairs at `grooveAlpha(age)`. Drop expired strokes and stop the loop when none are left. Pause on `document.hidden`.
- [ ] **Step 4:** Rocks are SVG paper-cut stones with a shadow, positioned with `left: x*100%; top: y*100%; width: rx*bandHeight*2`.
- [ ] **Step 5: Verify:** lint, tsc, test, build. Browser check using CDP `Input.dispatchMouseEvent` (press, move across the gravel, release):
  - Canvas pixels along the path differ from the base right after, and match the base 11 s later.
  - The rAF loop stops (log a counter on `window.__hpRakeFrames` in dev and check it stops increasing).
  - A drag starting on the gravel and leaving the canvas ends cleanly: the next click on a brick still opens it from Task 9 (until then, still reaches the brick via `elementFromPoint`).
  - After resizing from 1280×720 to 900×700, `canvas.width === box.width * dpr` and the rock rings are centred on the rock elements (±2px).
  - Touch emulation: a drag rakes and `scrollY` stays 0.
- [ ] **Step 6: Commit** `feat(health): rakeable gravel with rock rings`.

---

### Task 6: Reflection pool, ripples, koi

**Files:**
- Create: `src/components/health/Pool.tsx`
- Modify: `HealthPage.tsx` (mount in `.hp__pool-slot`), `health.css`

**Interfaces:**
- Consumes: `Temple` with `mode="reflection"` (Task 3); `ripple`, `RIPPLE_MS`, `flee`, `KOI_FLEE_RADIUS` (Task 2); `useNarrow`.
- Produces:
  ```ts
  export interface PoolHandle { drop(x: number, y: number, big?: boolean): void } // client coords; used by Petals
  export default forwardRef<PoolHandle, {}>(Pool);
  ```

- [ ] **Step 1: Reflection.** Inside the pool, render `Temple mode="reflection"` scaled `scaleY(-1)`, positioned so its top edge meets the pool's top edge under the plinth. Fade it with a `mask-image: linear-gradient(#000 0%, transparent 85%)`, at opacity 0.45 with a slight blue-green tint. Apply an SVG filter `#hp-ripple` (`feTurbulence` baseFrequency `0.012 0.06` + `feDisplacementMap` scale 4 at rest). GSAP slowly drifts the turbulence `seed`/`baseFrequency` (off with reduced motion).
- [ ] **Step 2: Ripples.** Use a `<canvas class="hp__ripples">` over the pool. `pointermove` adds a small ring (`maxR` 28px, throttled to 1 per 120ms). A click, or `drop(x, y, true)`, adds a big one (`maxR` 70px). Draw ellipses (ry = r × 0.35) with `ripple(age, maxR)`. While any ring is alive, tween the displacement `scale` up to 14, then back to 4. Run rAF only while rings are alive.
- [ ] **Step 3: Koi.** Two paper-cut koi SVGs (one on narrow screens): white with orange patches, a tail that flicks via a GSAP yoyo. Each wanders: GSAP tweens to random points inside the pool, 6–10 s each, facing the direction of travel. On `pointermove` within `KOI_FLEE_RADIUS`, kill the current tween and dart 120px along `flee(...)` in 0.6 s (`power3.out`, clamped to the pool), then resume wandering. With reduced motion they are static.
- [ ] **Step 4:** Add the pool's stone edge (a paper-cut rim along the top) and the water gradient (day `#cfe1d9 → #b9d1c8`; dusk deeper, with a warm streak under the lantern).
- [ ] **Step 5: Verify:** lint, tsc, test, build. Browser check:
  - The reflection's bricks are mirrored (the reflection's `.hp__brick` for sports is the lowest one).
  - The reflected glow's opacity matches the live glow ±0.02 at 6 s and 10 s.
  - Moving the pointer over the pool: the ripple canvas draws, and the koi nearest the pointer moves away (its distance increases within 0.7 s).
  - After 2.5 s with no input the ripple loop has stopped.
  - After a resize the ripple canvas matches its box × dpr.
- [ ] **Step 6: Commit** `feat(health): reflection pool with ripples and koi`.

---

### Task 7: Cherry petals

**Files:**
- Create: `src/components/health/Petals.tsx`
- Modify: `HealthPage.tsx` (mount in `.hp__petals-slot`; wire `Garden onTreeShake` → `petals.burst`, and petals landing in the pool → `pool.drop(x, y)`), `health.css`

**Interfaces:**
- Consumes: `capped`, `PETAL_CAP` (Task 2); `PoolHandle` (Task 6).
- Produces:
  ```ts
  export interface PetalsHandle { burst(x: number, y: number): void }
  export default forwardRef<PetalsHandle, { onLandInPool: (x: number, y: number) => void }>(Petals);
  ```

- [ ] **Step 1:** Keep petal state as an array of `{ id, x0, y0, landY, inPool }`, always set through `capped(prev, added, PETAL_CAP)`. Each petal is a small SVG (two-lobed, one of the 3 pinks, random size 8–14px) in a fixed, `pointer-events: none` layer.
- [ ] **Step 2:** GSAP per petal: fall from its spawn to `landY` (a random point in the gravel or pool band, read from the slots' rects) over 5–8 s, with a sideways sine sway (±30px) and 2–3 turns. On landing: in the pool, call `onLandInPool` and drift 20–40px; on gravel, stay put. Then fade over 1 s after 8 s, and remove from state on complete.
- [ ] **Step 3:** A spawner (setInterval ~1500 ms ± jitter) spawns 1 petal from a random point in the cherry canopy. It pauses on `document.hidden` and when reduced motion is on. With reduced motion, render 6 static petals resting on the gravel instead. `burst(x, y)` spawns 25 petals around that point, staggered over 0.4 s.
- [ ] **Step 4: Verify:** lint, tsc, test, build. Browser check:
  - Clicking the tree hit path increases the petal count by about 25, and it never exceeds 60 (poll for 10 s while clicking 5 times).
  - Within ~8 s at least one petal lands in the pool and a ripple appears.
  - Switching visibility (`Emulation.setFocusEmulationEnabled` / evaluate `document.dispatchEvent(new Event('visibilitychange'))` with `hidden` stubbed) pauses spawning.
- [ ] **Step 5: Commit** `feat(health): falling cherry petals and tree shake`.

---

### Task 8: Entrance and breath in the garden

**Files:**
- Modify: `HealthPage.tsx`, `health.css`

- [ ] **Step 1:** The entrance becomes: garden layers fade and rise in from the back (0–1.2 s, staggered by depth), then the plinth, then the bricks as v1 (bottom row → crown, `clearProps: "all"`), then the wood frame fades in, then the breath starts (the tail grows in). The pool reflection's bricks appear with the live ones (target both by `.hp__brick` within each `Temple`). The koi and petal spawner start after the entrance.
- [ ] **Step 2:** The dot on the wood is warm-white `#FFF6E0` with a `#2FBF71` halo in day and a `#FFC873` halo at dusk.
- [ ] **Step 3: Verify:** browser check at real time:
  - At 0.5 s the bricks are not yet visible and the hills are.
  - By ~4 s all bricks are opaque.
  - The dot's `cy` reaches 0 at ~10 s and the loop period is 16 s (as in v1).
  - With reduced motion there is no entrance, the dot moves, and the glow is static.
- [ ] **Step 4: Commit** `feat(health): garden entrance and lantern-lit breath dot`.

---

### Task 9: Brick pages ("step through the glass")

**Files:**
- Create: `src/components/health/BrickPage.tsx`
- Modify: `HealthPage.tsx` (state `open: { index: number } | null`; `Temple onOpen`), `health.css`

**Interfaces:**
- Consumes: `PRACTICES`, `practicePhoto` (Task 1); `wrap` (Task 2); `Still` (`src/components/ui/Media.tsx`); `getLenis` (`src/components/ui/SmoothScroll.tsx`).
- Produces:
  ```ts
  export default function BrickPage(props: {
    index: number;
    onMove: (index: number) => void;
    onClose: () => void;      // called after the shrink finishes
  }): JSX.Element;            // portalled to document.body
  ```
  It finds the brick on screen with `document.querySelector('.hp__stage [data-practice="<id>"]')`.

- [ ] **Step 1: Shell.** Build it from `src/components/arts/PaintDetail.tsx`: portal, `role="dialog" aria-modal aria-labelledby`, focus on close when opened, Tab trap, Esc/←/→ via a ref-held handler, `getLenis()?.stop()`/`start()`, and focus returned to `[data-practice=id]` on unmount. `data-lenis-prevent` on the scrolling body.
- [ ] **Step 2: Grow and shrink.** On open, read the brick's `getBoundingClientRect()` and tween the overlay's `clipPath` from `inset(top px right px bottom px left px round 6px)` (right = innerWidth - r.right, bottom = innerHeight - r.bottom) to `inset(0px 0px 0px 0px round 0px)` over 0.8 s `expo.inOut`. The content staggers in from 0.45 s. Close runs the reverse into the **current** practice's brick rect, then calls `onClose`. A `closing` ref ignores repeat closes. Opening while one is open is impossible: `HealthPage` ignores `onOpen` while `open !== null`. ← → swap the content with a 0.5 s slide (`PaintDetail` style). With reduced motion it's a 0.25 s fade in and out.
- [ ] **Step 3: Content and layout** (desktop two columns, phone stacked):
  - Photo on the left: `Still slug="health" file={practicePhoto(id)}` in an arched frame (`border-radius: 999px 999px 18px 18px`).
  - Info on the right:
    - label `{01–06} · {tier}`
    - `h2#hp-brick-title` with the name in Fraunces italic
    - the routine line
    - the key number (large Fraunces, `stat.value`) with `stat.label`
    - "What I do" + `practice`
    - two lists side by side, `✓ What's worked` (`worked`) and `✕ What hasn't` (`didnt`)
    - ← prev name / next name → buttons
  - Close button `×` top-right (`data-cursor="Close"`).
  - The overlay surface is frosted glass: `backdrop-filter: blur(24px) saturate(1.2)`, fill `rgba(238,242,234,.72)` (day) or `rgba(40,36,48,.72)` with cream text (dusk), and a white 1px edge.
- [ ] **Step 4:** In `Temple` live mode, bricks call `onOpen(id, el)` on click. `HealthPage` maps the id to its `PRACTICES` index.
- [ ] **Step 5: Verify:** lint, tsc, test, build. Browser check:
  - Clicking Diet: after 1 s, `[role=dialog]` exists, its title reads "Diet", and its clipPath is none or full.
  - → three times gives "Cardio", ← from Sleep gives "Sports".
  - Esc: after 1 s no dialog, focus is on `[data-practice="cardio"]`, Lenis is running.
  - **Rapid input:** double-click a brick, and send Esc 100ms after opening, then → mid-grow. There must always be ≤ 1 dialog, and 2 s later either a clean open dialog or none, with Lenis running when none.
  - `?time=dusk`: the dialog text contrast is readable (screenshot).
  - Mobile 390×844: tap Sleep, the content scrolls inside the overlay and the page behind doesn't move.
- [ ] **Step 6: Commit** `feat(health): bricks open full screen (what I do, what's worked, what hasn't)`.

---

### Task 10: Mobile, reduced motion, cleanup, final verification

**Files:**
- Modify: `health.css`, the health components as needed, `docs/superpowers/specs/2026-12-08-health-zen-garden-design.md` (note the phone-size call)

- [ ] **Step 1: Mobile pass (≤760px).**
  - Pagoda and small lantern hidden, cherry tree ~60% size, 1 koi.
  - The pool is shorter, but at least 90px.
  - The one-screen budget holds at 390×844 and 360×740 (no page scroll).
  - Bricks are ≥ 44px tall.
  - Raking and ripples work by touch.
- [ ] **Step 2: Lifecycle check.** Open `/health`, navigate home via the header, then back, three times. Afterwards there is one petal layer, the petal count ≤ 60, `window.__hpRakeFrames` doesn't grow while idle, and no console errors. Hide the tab for 20 s: there's no petal backlog when it returns.
- [ ] **Step 3: Reduced motion.** No entrance, parallax, spawner, koi swimming or turbulence drift. Static petals on the gravel. The dot still moves. Raking still works. Brick pages fade.
- [ ] **Step 4: Full suite.** Run `npm run lint`, `npm test`, `npm run build` (`● /health`). Screenshots at 1280×720, 1920×1080, 390×844 (day and `?time=dusk`), with one brick page open in each mode.
- [ ] **Step 5:** Add the phone-size call to the spec under "Constraints → Mobile".
- [ ] **Step 6: Commit** `feat(health): mobile and reduced-motion polish`.
