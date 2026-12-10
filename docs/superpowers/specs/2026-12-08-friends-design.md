# Friends subpage: "AZ's Funland"

## Context
`/friends` still renders the temporary `PillarStub`. Andrew wants a real page themed as a carnival / amusement park at dusk, with two halves:
- **First half, the park.** A carnival picker of all the things he does with friends. Each attraction is one activity, and its name is a pun built from a person, group, place or time period ("The Dave-a-Coaster: road trips"). Clicking an attraction opens it as a themed full-screen takeover with a highlight card.
- **Second half, the photo booth.** This picks up the photobooth on the homepage Friends scene (`src/components/scenes/FriendsScene.tsx`): a curtain closes, a countdown runs, the camera flashes, and the curtain opens onto a wall of 18 photos strung in 3 rows of 6.

He wants it animated in the same spirit as Athletics: pictogram stick figures and rich SVG/CSS scenery. All names, copy and photos are placeholders he will replace.

The homepage scene's identity carries over: orange `#FF7A1A`, ink `#1F0C00`, Bowlby One (`--f-friends`), the halftone dot texture, and the booth flash.

## Decisions made with Andrew
**Whole page**
- **Intro: fireworks.** Fireworks launch and burst so that their sparks settle into the letters **FRIENDS** (Bowlby), then the smoke drifts away to reveal the park below.
- **Palette: dusk → night, with a sunset horizon.** The hero shows a deep plum/navy sky over a glowing homepage-orange `#FF7A1A` sunset line, so the fireworks have dark sky to burst in. Going down, the orange fades through plum `#7A1F4F` to navy night `#14123A`: Thrill Hill shows the last glow, and the Big 4 and booth are full night. This is one long painted gradient behind the page, not a fixed background that changes colour. Ride accents are bulb yellow `#FFE27A`, candy red `#E8323C`, teal `#1FB5A8` and popcorn cream `#FFF4E0`.
- **Figures:** Athletics-style pictograms (round head, thick rounded limbs, one colour). Riders throw their hands up. Crowd walkers carry balloons and cotton candy.
- **Ride names are pun mashups.** The person/group/place/time goes into the ride name, and a subtitle names the activity. Placeholders for now, all marked TODO.
- **Ticket counter:** a small torn-ticket badge in a corner reads "Rides ridden: n/12". Opening an attraction punches a hole for it.
- **Fireworks on click:** clicking anywhere in the night sky launches a firework at that spot. Occasional ambient bursts also go off on their own.
- **The page ends at the photo wall.** No exit gate or outro.

**The park (picker)**
- **Layout: a tall park in 3 zones**, scrolling vertically, all visible without sideways scrolling:
  1. **Thrill Hill** (back, highest, under the most fireworks sky): Drop tower, Swing ride, Tilt-a-whirl, Pirate ship.
  2. **The Midway** (middle): Ring toss, Strongman bell, Duck pond, Dunk tank, with a stick-figure crowd walking the midway.
  3. **The Big 4** (front, ground level, nearly full night): Roller coaster, Ferris wheel, Carousel, Bumper cars.
- **Each attraction animates in place.** The coaster cart runs its loop with hands-up riders, the wheel turns with its gondolas swaying, carousel horses bob, bumper cars bonk with sparks off the ceiling grid, the drop tower rises/holds/drops, swing chairs fly outward, the tilt-a-whirl cups spin, the pirate ship swings, rings arc, the strongman puck rises, ducks bob, and the dunk-tank figure wobbles on the plank.
- **Hover/focus** lights its marquee sign. **Click** opens the takeover.

**Ride takeover (detail)**
- **Same pattern as the Athletics jerseys.** The attraction grows full-screen into its own world: the ride drawn huge and animated as the backdrop, with stick-figure riders. ← → moves between attractions, and Esc / ✕ closes.
- **Highlight card:**
  - pun name + activity subtitle
  - **who's on it**: name chips, each with a tiny pictogram figure
  - **story**: a short description
  - **favourite memory**: a pull-quote
  - **photo strip**: a hero photo + 3–4 more
- **Playable games** live in the world area of these four takeovers, beside the card:
  - **Strongman:** click/tap swings the hammer. A power meter oscillates, and where you stop it sets how high the puck goes. The bell dings at the top.
  - **Ring toss:** click to toss a ring at a bottle. About 1 in 3 land.
  - **Dunk tank:** throw a ball at the target. A hit drops the stick figure into the water with a splash.
  - **Duck pond:** pick a duck and it flips to show a prize, a fun fact about a friend (placeholder facts).

**The photo booth (second half)**
- **Walk into the booth.** Scrolling past the Big 4 brings you up to a booth with a curtain. The curtain pulls shut, a 3-2-1 countdown runs, and there are **four soft white flashes**. Then the curtain opens onto the wall.
- **The wall: 3 rows × 6 photos** hanging from strings on mini clothespins, swaying a little, with fairy bulbs strung between them.
- **Click a photo and it flips on its clothespin** to show a handwritten caption + date (Caveat, `--f-hand`). Click again to flip back.

**Mobile (≤760px)**
- Each zone becomes a sideways scroll-snap row of its 4 attractions (like the Athletics roster), and the crowd gets smaller.
- The photo wall becomes 3 columns × 6 rows (6 strings of 3).

## My calls (flag any you disagree with)
- **One data file is the source of truth.** `src/data/friends.ts` holds:
  - `PEOPLE` `{ id, name, color }`: each friend entered once
  - `ZONES`
  - `RIDES[]` `{ id, kind, zone, name, activity, who: personId[], story, memory, photos[], game? }`
  - `DUCK_FACTS[]` `{ person: personId, fact }`
  - `WALL[]`: 18 × `{ file, caption, date }`

  Unknowns use the `TODO` pattern from `src/data/career.ts`.
- **Each friend is the same person everywhere.** Their chip and tiny figure use their own `color` on every ride and duck fact. Renaming them in `PEOPLE` updates every ride at once.
- **No links to other pillars at the end.** Like Athletics, the page ends on the wall with no `PillarNeighbours` footer. The last pin releases onto the finished wall.
- **Placeholder rides** (Andrew swaps these):

  | Zone | Ride | Placeholder name | Activity |
  |---|---|---|---|
  | Thrill | Drop tower | The Drop Tower of Senior Spring | last-minute trips |
  | Thrill | Swing ride | The Swingin' Roommates | house dinners |
  | Thrill | Tilt-a-whirl | Tilt-A-Whirlando | theme-park trips |
  | Thrill | Pirate ship | The S.S. Group Chat | group-chat chaos |
  | Midway | Ring toss | Ring Toss Ricky | board-game nights |
  | Midway | Strongman | Strongman Sam | gym sessions |
  | Midway | Duck pond | The Downtown Duck Pond | coffee walks |
  | Midway | Dunk tank | The Dunk Tank of Summer '23 | beach & pool days |
  | Big 4 | Coaster | The Dave-a-Coaster | road trips |
  | Big 4 | Ferris wheel | The Ferris Wheel of Freshman Year | late-night diner runs |
  | Big 4 | Carousel | The Cabin '24 Carousel | lake weekends |
  | Big 4 | Bumper cars | The Boys' Bumper Cars | go-karting & game nights |

- **The intro never holds the page.** The hero is an ordinary section that you can scroll past at any time. There is no pin and no scroll lock. The fireworks sequence starts once the site's page-transition wipe (`src/components/ui/Transition.tsx`) has lifted. The smoke is decorative and drifts over the bottom of the hero only, so it never hides the park.
- **Fireworks in canvas.** A single fixed full-screen `<canvas>` sits behind the park content and handles the FRIENDS sparks, ambient bursts and click bursts. Click-to-launch works on empty sky across the whole park (hero through the Big 4), but not in the booth or on the wall. Clicks on rides, signs, crowd, the ticket counter or any button never launch a firework. Particles are pooled and capped. The loop pauses when the park is off screen or the tab is hidden. The FRIENDS letters are real text faded in under the sparks (for accessibility and crispness). The particles only form the letter shapes, sampled from the text drawn offscreen.
- **Rides are SVG + GSAP.** Each attraction is its own component drawn once and reused at two scales: small on the map, huge as the takeover backdrop. Loops are GSAP timelines and only run while visible (`ScrollTrigger` toggles). The coaster cart follows its track with `MotionPathPlugin` (already registered in `src/lib/gsap.ts`).
- **Takeover** reuses the portal / clip-path grow / Esc / focus / `getLenis()?.stop()` pattern from `src/components/athletics/SportTakeover.tsx`. The four game takeovers lay out the game on the left and the card on the right. On phones the game sits on top and the card scrolls below it.
- **Ticket counter** is in-memory only: it resets when the page reloads and does not use localStorage. It sits fixed bottom-right, clears the site header, and hides while the photo booth is on screen.
- **Booth sequence is scroll-scrubbed, not timed.** A pinned `ScrollTrigger` with `scrub` runs curtain close → 3 → 2 → 1 → flashes → curtain open, so scrolling never gets locked. Each flash fires once when its threshold is passed going down.
- **Flash safety.** The flash is a white overlay at most ~0.8 opacity, ≥0.4s apart (under 3 flashes per second). It is fully skipped with reduced motion.
- **Games:**
  - Outcomes are simple randomness, with no physics engine. Throws use hand-rolled quadratic arcs, as in the Athletics court.
  - Each game keeps a tiny local tally ("3/7 rings").
  - The strongman meter is a sine-driven needle, and a hit near the top always rings the bell.
- **Placeholder photos** are resized copies of existing stills (`public/media/friends/*.jpg` and other pillars'), stored under `public/media/friends/{rides,wall}/…` and noted in `public/media/CREDITS.md`, as Athletics did.
- **Homepage scene unchanged.** Its booth strips already set up the page, and its kicker "Community is Key" stays.
- **Reduced motion:**
  - no fireworks animation: a static starburst drawn behind FRIENDS
  - no ride loops: rides are drawn mid-motion
  - no booth flashes: the curtain sequence becomes a simple fade onto the wall
  - no sway on the wall
  - the takeover fades instead of growing
  - games resolve instantly
- **Semantics:**
  - page `h1` "Friends" (sr-only), and each zone is a `<section aria-labelledby>`
  - attractions, wall photos and ducks are `<button>`s with labels
  - flipped wall photos set `aria-pressed`, and the caption is readable when flipped
  - the ticket counter is `aria-live="polite"`
  - decorative SVG/canvas is `aria-hidden`

## Approaches considered
- **Picker layout:**
  - **Tall 3-zone park (picked).** All 12 are visible and it reads well while scrolling.
  - Pinned horizontal panorama: cinematic, but you only see 3–4 rides at a time.
  - Isometric map: the most drawing work, and the rides come out small.
  - Ticket-booth grid or prize wheel: less of a scene.
- **Detail:**
  - **Full-screen ride takeover (picked).** It matches Athletics and lets each activity have its own world.
  - "Ride the ride" zoom: adds a 1–2s wait on every open.
  - Inline expand: the background barely changes.
- **Booth:**
  - **Curtain walk-in (picked).**
  - Strings drawing in and photos developing.
  - Strips printing from a slot: too close to the homepage.
  - Take-your-own: the wall stays empty until visitors click.

## Files
**New**
- `src/data/friends.ts`: rides, zones, duck facts, wall photos.
- `src/components/friends/FriendsPage.tsx`: page shell and dusk→night sky gradient driven by scroll.
- `src/components/friends/Fireworks.tsx`: canvas intro + ambient + click bursts.
- `src/components/friends/Park.tsx` + `Zone.tsx`: zones, crowd, map layout, mobile rows.
- `src/components/friends/rides/*.tsx`: one SVG component per attraction kind (12), each accepting a `scale`/`mode` (`map` | `world`).
- `src/components/friends/Crowd.tsx`: walking pictogram crowd.
- `src/components/friends/RideTakeover.tsx`: takeover + card.
- `src/components/friends/games/{Strongman,RingToss,DunkTank,DuckPond}.tsx`.
- `src/components/friends/TicketCounter.tsx` (+ a small context for ridden ids).
- `src/components/friends/PhotoBooth.tsx` + `PhotoWall.tsx`.
- `src/styles/friends.css`: class prefix `fr-`.
- `public/media/friends/{rides,wall}/…`: placeholder copies, noted in `public/media/CREDITS.md`.
- `docs/superpowers/specs/2026-12-08-friends-design.md`: this design, committed.

**Modified**
- `src/app/[pillar]/page.tsx`: `if (pillar === "friends") return <FriendsPage />;`.
- `src/app/layout.tsx`: import `@/styles/friends.css`.

**Reused as-is:**
- `gsap` / `ScrollTrigger` / `MotionPathPlugin` / `useGSAP` from `src/lib/gsap.ts`
- `getLenis` from `src/components/ui/SmoothScroll.tsx`
- `useNarrow` / `useReducedMotion` / `useCanHover` from `src/lib/hooks.ts`
- `Still` from `src/components/ui/Media.tsx`
- `pillarVars` / `PILLAR_BY_SLUG` from `src/data/pillars.ts`
- fonts `--f-friends` (Bowlby One) and `--f-hand` (Caveat)
- the Athletics pictogram figure drawing approach (`src/components/athletics/skins.tsx`)

## Before coding
Per AGENTS.md, skim `node_modules/next/dist/docs/` (routing / `next/image`) before touching `page.tsx` and media.

## Build order
1. Data + shell + sky gradient + ticket counter.
2. Fireworks intro.
3. Park layout + crowd + the 12 ride components (map mode).
4. Takeover + card + world mode for each ride.
5. The four games.
6. Photo booth sequence + wall with flip.
7. Mobile and reduced-motion passes.

## Verification
1. `npm run lint` and `npm run build` pass, and `/friends` is still statically generated.
2. `npm run dev`, then click Friends on the homepage.
   - The fireworks spell FRIENDS, the smoke clears to the park, and clicking the sky launches a firework.
3. All 12 attractions animate on the map.
   - Hover lights the sign, and clicking opens that ride's world with the card (name, who, story, memory, photos).
   - ← → cycle all 12, Esc closes back onto the ride, and the ticket counter goes up once per ride.
4. Strongman rings the bell on a strong hit, ring toss lands sometimes, the dunk tank dunks, and ducks flip to show facts.
5. The sky darkens dusk → night down the park.
6. Scroll into the booth: the curtain closes, 3-2-1 counts down, four soft flashes go off, and it opens onto 3 × 6 strung photos that sway. A photo flips to its caption and back.
7. At ≤760px zones swipe sideways, the wall is 3 wide, and nothing overflows. With reduced motion there are no flashes or loops and everything is readable.
8. Swap one ride photo and one wall photo in the data file and confirm they update.
