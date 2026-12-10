# Athletics subpage: "Four Quarters"

## Context
`/athletics` still renders the temporary `PillarStub`. Andrew wants a real page themed as a basketball game in four quarters, with a sticky LED scoreboard tracking where you are:
- **Q1 Basketball:** 3-point shooters on both sides firing into a centre hoop, and lockers holding his favourites.
- **Q2 Climbing:** an outdoor crag where climbers lead up as you scroll.
- **Q3 Lifting:** a barbell loads as you scroll.
- **Q4 everything else:** a bench/roster of 7 sports, each opening into a themed takeover.
- **Ending:** the page ends after Q4. (A "FINAL" box score was built, then removed at Andrew's request.)

The homepage kicker ("Basketball · Sport Climbing · Bodybuilding") already matches Q1–Q3.

## Decisions made with Andrew
**Whole page**
- **Structure:** a sticky top LED bar, slim and black, sitting under the site header. It shows `AZ <score> · [Q1][Q2][Q3][Q4] · <clock>` in yellow dot-matrix. The current quarter is lit, and clicking a quarter scrolls to it with Lenis.
- **Colour:** homepage yellow `#FFD21F` and black for all chrome (scoreboard, quarter titles in Anton). Each quarter has its own world: Q1 a yellow poster court, Q2 a golden-hour crag, Q3 a dark iron gym, Q4 a dark locker room with a coloured jersey per sport.
- **Live game clock:** each quarter counts 12:00 → 0:00 as you scroll through it.
- **Score:** goes up +3 for every make, both the automatic shots and your own.
- **Highlight reel:** one muted looping video slot per quarter, to be replaced with real clips later.

**Q1 Basketball**
- **Shooters:** flat black poster silhouettes on yellow, on both sides of a centre hoop.
- **Motion:** an intro barrage first. Shooters fire left/right alternately for ~3s while the "BASKETBALL" title drops in. Then it settles into a calm loop, one shot every ~2–3s, while Q1 is on screen.
- **Each make:** motion trail, net swish, and a big Anton "+3" pop.
- **Shoot it yourself:** clicking or tapping the court shoots from the nearest side. Shots can make or rim out. Your FG% shows on the court.
- **Lockers:** 4 doors with nameplates, the whole locker-room section centre-aligned. Click one to swing it open and see the favourite inside with a photo and a why line.
  - Team: **Miami Heat**
  - Player: **Dwyane Wade**
  - Shoe: **Kyrie 4**
  - Shot: **Turnaround fadeaway**
  - Basketball: **9 years**

**Q2 Climbing**
- **Motion:** pinned, scroll down = climb up. The rope trails behind and clips into quickdraws as climbers pass each bolt. Scrolling up lowers them off.
- **The race:** the left climber (pink rope, red head) is faster. They top out at about 72% of the pin and get a red "1st" badge. The right climber (orange rope, yellow head) tops out at the end and gets "2nd".
- **Look:** golden-hour crag. Layered SVG sandstone/granite in ochre, rust and grey, with cracks and lichen, pine silhouettes and a sunset sky.
- **The moves:** five cards, each showing the rock a move happens on. On hover or tap, a pictogram climber does the move.
  - **Double Knee Bar:** a roof above a rock block. Feet on the block, knees jammed under the roof; the climber starts with hands on the block, then lets go and drops back to hang hands-free.
  - **Crimp Deadpoint:** two crimps. The body pops up and the reaching arm slaps the high crimp at the top of the move, with a small burst.
  - **Slab Lache:** a slab with two holds. The climber flies sideways along a dotted arc to the far hold, catches it and swings.
  - **Dyno** (his favourite; chalk-circled, with a TODO why note): the climber leaps from a low rail with speed lines and catches the top jug, feet swinging.
  - **Bat Hang:** a roof strip with a jug on its lip. The climber swings down like a pendulum and hangs upside down by toe hooks, arms dangling, then sways gently.
- **Grade ladders:** every grade, in columns of 10 that read bottom to top and continue in the next column.
  - Boulder: V0–V17 (Burden of Dreams).
  - Sport (Lead): 5.6–5.15d (Silence).
  - Max **V7** and **5.11d**; rungs fill in up to the max. Climbing for **2 years**.
- **Types-of-climbing section removed** at Andrew's request.
- **No favourite-climber card.** Andrew didn't pick it in the options.

**Q3 Lifting**
- **Animation, "load the bar":** pinned. Scroll slams plates onto both ends of a barbell, with a weight counter ticking up to **405**. A silhouette lifter then locks out the rep, with a chalk puff.
- **Look:** dark iron gym. Charcoal rubber floor, black plates with yellow accents, white chalk dust.
- **PR board:** black and yellow (like the scoreboard), in one row with the split and inspiration cards. Yellow Anton numbers; the SBD total sits in a yellow bar.
  - Squat **255**
  - Bench **225**
  - Deadlift **405**
  - OHP **155**
  - Curl **105**
  - Total (computed)
- **Other blocks:** "Favourite Training Split (FST-7)" (7-day strip with today highlighted, TODO days, plus a line on what FST-7 is) and an inspiration card (TODO). The favourite-lift card was removed.
- Lifting for **10 years**.

**Q4 Roster**
- **Layout:** jerseys hanging on hooks, each with a number and the sport's name.
- **Order:** Track & Field, Ultimate, Volleyball, Sunday League, Equestrian, Swimming, Golf.
- **Detail = themed takeover:** the jersey grows full-screen into its sport's mini-world. It shows a hero photo, title, description and 3–4 more photos. ← → move between sports, Esc / ✕ closes.
  - Every skin except Swimming has a strip of pictogram athletes along the bottom, below the card (84px tall on phones).
  - Track: red lanes, a row of hurdles, and hurdlers clearing three of them.
  - Ultimate: a thrower, a marker, a layout catch with the disc on a dashed arc, and two cutters.
  - Volleyball: sky and sun, sand dunes along the bottom, a net with a spiker in front and a blocker behind it, a digger and a server.
  - Sunday League: striped pitch, a kicker shooting at a goal with a diving keeper, and three runners.
  - Equestrian: rail fence/jump, plus a horse and rider clearing a red-and-white fence.
  - **Swimming: pool-from-below**, with caustics, bubbles and lane lines. Content: **Freestyle**, **8 years**, coaching note (his career page lists swim coach).
  - Golf: fairway + flag, a golfer in follow-through with the ball's dashed flight, and a playing partner watching it.

## My calls (flag any you disagree with)
- **One data file is the source of truth.** All copy, numbers and photo paths live in `src/data/athletics.ts`, and unknowns use the `TODO` pattern from `src/data/career.ts`. Box-score years: Basketball 9, Climbing 2, Lifting 10, Swimming 8, the rest TODO.
- **No logos or brand marks drawn.** The Heat locker uses team-ish red/black and text only, and the shoe/player/team images are photo slots. Placeholder photos are copies of existing stills (as career/arts did), noted in `public/media/CREDITS.md`.
- **Shots:** each ball follows a hand-rolled quadratic arc (no plugin needed) from the shooter's hand to the rim. Auto shots always go in. Your shots go in ~45% of the time; a miss bounces off the rim along a second short path. Balls are pooled (max ~8 in flight). The loop pauses when Q1 is off screen or the tab is hidden.
- **Score, clock and current quarter in a small React context** (`AthleticsGame`). The clock is derived from the scroll progress of each quarter's `ScrollTrigger`, written straight to the DOM (no re-render per frame).
- **Climbing:** pinned `ScrollTrigger` with `scrub`. 2 climbers, each paired with a belayer, each with ~6 bolts. Each quickdraw flips to "clipped" when the climber's progress passes it, and the rope path is redrawn from belayer → clipped draws → climber.
- **Lifting:** a pinned scrub timeline with four 45 lb plates per side plus the 45 lb bar = 405. Plates load inside-out, alternating sides, and the counter is tied to the timeline.
- **Takeover** reuses the portal / Esc / focus / `getLenis()?.stop()` pattern and the FLIP grow from `src/components/exploration/CityModal.tsx`. Each skin is a CSS/SVG background component keyed by sport id.
- **Highlight reels:** each quarter's `reel` in `src/data/athletics.ts` points at the existing `athletics/loop.mp4` for now (no 2 MB copies). Drop a clip at e.g. `reels/q1.mp4` and point `reel` at it. `Loop` in `src/components/ui/Media.tsx` gained an optional `file` prop (backwards-compatible).
- **Homepage scene** (`src/components/scenes/AthleticsScene.tsx`): fill the trading-card backs with the real numbers (Basketball 9 yrs / Turnaround fadeaway; Climbing V7 · 5.11d; Lifting 255/225/405). The kicker is unchanged.
- **Mobile (≤760px):**
  - Q1: 2 shooters per side, smaller; lockers in a 2×2 grid; tap to shoot.
  - Q2: one climber.
  - Q3: the bar scales down.
  - Q4: the roster scrolls sideways with scroll-snap.
  - Scoreboard: compact (score · Q pills · clock).
- **Reduced motion:** no barrage, loop or pinning. Climbers show at the top, the bar shows fully loaded, the takeover fades, and click-to-shoot places the ball in the net instantly. All content stays readable.
- **Semantics:** quarters are `<section aria-labelledby>`, with a page `h1` "Athletics" (sr-only). The scoreboard is a `<nav>` with buttons, and the score sits in an `aria-live="polite"` region updated only on user makes. Lockers and jerseys are `<button>`s with labels, and the decorative SVG is `aria-hidden`.

## Files
**New**
- `src/data/athletics.ts`: `QUARTERS`, `HOOPS` (favourites, years), `CLIMB` (holds, fav, boulder and sport ladders with bracket notes), `LIFT` (PRs, fav, split, inspiration), `ROSTER[]` `{ id, name, number, color, ink, description, photos }`, plus a `BOX_SCORE` derived from those.
- `src/components/athletics/AthleticsPage.tsx`: the page shell and quarter/clock triggers.
- `src/components/athletics/game.ts`: the score/quarter/clock store and its context.
- `src/components/athletics/QHead.tsx`, `Reel.tsx`: shared quarter title and highlight-reel slot.
- `src/components/athletics/Scoreboard.tsx`: the LED bar.
- `src/components/athletics/Court.tsx` + `Lockers.tsx`: Q1.
- `src/components/athletics/Crag.tsx` (+ `Holds.tsx`, `GradeLadder.tsx`): Q2.
- `src/components/athletics/Gym.tsx`: Q3.
- `src/components/athletics/Roster.tsx` + `SportTakeover.tsx` + `skins.tsx`: Q4.
- `src/styles/athletics.css`: class prefix `ax-` (`ap` is already taken by the Arts page).
- `public/media/athletics/{favs,roster,lift}/…`: resized placeholder copies of existing stills, noted in `public/media/CREDITS.md`.
- `docs/superpowers/specs/2026-12-07-athletics-design.md`: this design, committed.

**Modified**

- `src/app/[pillar]/page.tsx`: `if (pillar === "athletics") return <AthleticsPage />;`.
- `src/app/layout.tsx`: import `@/styles/athletics.css`.
- `src/components/ui/Media.tsx`: optional `file` on `Loop`.
- `src/components/scenes/AthleticsScene.tsx`: real stats on the cards.

**Reused as-is:**
- `gsap` / `ScrollTrigger` / `useGSAP` from `src/lib/gsap.ts`
- `getLenis` from `src/components/ui/SmoothScroll.tsx`
- `useNarrow` / `useReducedMotion` / `useCanHover` from `src/lib/hooks.ts`
- `Still` from `src/components/ui/Media.tsx`
- `pillarVars` / `PILLAR_BY_SLUG` from `src/data/pillars.ts`
- `--f-athletics` (Anton), plus the chalk filter idea from the homepage scene

## Before coding
Per AGENTS.md, skim `node_modules/next/dist/docs/` (routing / `next/image`) before touching `page.tsx` and media.

## Build order
1. Data + shell + scoreboard.
2. Q1 court + lockers.
3. Q2 crag.
4. Q3 gym.
5. Q4 roster + takeover skins.
6. Mobile and reduced-motion passes.
7. Homepage card stats.

## Verification
1. `npm run lint` and `npm run build` pass, and `/athletics` is still statically generated.
2. `npm run dev`, then click Athletics on the homepage.
   - The wipe plays, then the barrage fires from both sides with "+3" pops and the score climbing.
   - The loop then continues, and clicking the court shoots (makes and misses, FG% updates).
3. Lockers open and close one at a time and show Heat / Wade / Kyrie 4 / Turnaround fadeaway.
4. The scoreboard lights the right quarter, the clock runs 12:00 → 0:00 within each quarter, and clicking Q3 jumps there.
5. Q2: scrolling down raises the climbers, quickdraws clip in order and the rope follows. Scrolling up lowers them. Pinch is circled, and the ladder marks V7 / 5.11d.
6. Q3: plates load to 405 with the counter, the lifter locks out, and the PR board shows all 5 lifts plus the total.
7. Q4: each of the 7 jerseys opens its own skin (Swimming is underwater). ← → cycle through the sports, and Esc closes back onto the jersey.
8. At ≤760px nothing overflows and the pinned sections still work. With reduced motion everything is static and readable.
9. Swap one photo or reel file and confirm it updates everywhere it is used.
