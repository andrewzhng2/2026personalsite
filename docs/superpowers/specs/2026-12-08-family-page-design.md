# Family page: "Home is where the heart is"

## Context
Family (`/family`) is the last pillar still on `PillarStub`. Andrew wants it to be his family home in Markham, Ontario, seen from the side with the side wall removed, like a dollhouse. Each room stands for a person, a tradition or a part of growing up. "Less in, but the details tell the story." It has to be playable (see memory: subpages need play). All design choices below are his, picked over 7 rounds of options.

## Decisions (Andrew's)
- **Style:** warm illustrated dollhouse cutaway: flat vector with soft shadows and amber lamplight. Not paper-cut (Health already is).
- **House:** a real Markham two-storey (brick, attached garage on the left, basement, fenced backyard on the right) with Chinese touches: 春联 couplets by the red door, an upside-down 福, red lanterns.
- **Setting:** Lunar New Year night, **Year of the Horse** (his year). Snow, navy sky, every window glowing.
- **Palette:** sky `#14203A`, snow/UI `#F4F1EA` (pillar colour), lamplight `#FFC66B`, red `#C8241C`, gold `#D9A441`, ink `#1A1612`. Type: Cormorant (`--f-family`).
- **Horse:** paper-cut horse 窗花 on his bedroom window, a horse lantern on the porch, and a horse in the finale fireworks with 马到成功.
- **Navigation:** the whole house fits on screen. Hovering a room brightens it; clicking pushes the camera in until the room fills the screen; Back or Esc pulls out.
- **Intro:** start on the closed house in the snow; the side wall lifts off; lights flick on room by room.
- **People:** stick-figure pictograms (the Friends/Athletics `Fig` style), each living in their room on a gentle loop, told apart by one prop: Dad's glasses, Mom's hair bun and paintbrush, brother taller with a headset, Andrew in a chef's hat in the kitchen.
- **Story:** told by object tooltips only, with no paragraph card. Story objects carry a soft pulsing dot; hover or tap pins a small paper note beside the object. Toys work on click.
- **Labels:** English + Chinese ("Dad's office · 爸爸的书房"); 爸爸 / 妈妈 / 哥哥 in notes.
- **Progress:** 9 red seal stamps in a corner, stamped once each room has been visited (zoomed into).
- **Finale (all 9 visited):** every figure leaves their room and gathers at the kitchen table for 团圆饭 (reunion dinner). Fireworks go off over Markham and settle into a horse, then "马到成功" and "家 · home is where the heart is". The house stays in that state, progress is saved in localStorage, and a Replay button sits by the seals.
- **Mobile:** the house is drawn large; drag sideways to pan (garage ←→ yard); a chip bar of rooms sits at the bottom; tap to zoom.
- **Sound:** none.

## Rooms and what they do
| Room (seal) | Where | Figures | Toys | Tooltip objects |
|---|---|---|---|---|
| Garage 车 | left, ground | none | **Road-trip odometer**: counts up and lists trips (placeholder), links to /exploration | **Dark-grey 2018 VW Golf (Mk7)**, keys, snow on the tyres |
| Chess room 棋 (downstairs office) | ground | Andrew/guest at the board | **Chess clock** you slap (it ticks) | **Standings sheet** pinned on the wall from the one tournament so far (name, W-L-D, points, champion circled in red, trophy), placeholder data; built so another tournament just adds a sheet |
| Mom's living room 妈 | ground, centre | Mom, swaying/dancing | **Watercolour easel**: drag to paint soft watercolour strokes; **her paintings on the wall**: tap to open (placeholder images) | mic/speaker (singing), dance fan |
| Kitchen 厨 | ground, right | Andrew in chef hat | **Dinner-party menu cards**: swipe through past menus (placeholder) | **knife roll + formal culinary course certificate** (placeholder details), table set for guests |
| Backyard 烤 | right, outside | friends' figures in summer | zoom in and the **snow melts to summer**; **flip skewers/burgers** on the grill (flare + smoke); **string lights** toggle; **guest-count sign by year** on the fence (placeholder) | covered grill in winter view |
| Dad's office 爸 | upstairs | Dad reading, glasses | **Whiteboard mental arithmetic**: a random 2-digit × 2-digit, type the answer, Dad's tick or "try again"; **desk lamp** toggle + tea steam | books, reading glasses |
| Andrew's room 我 | upstairs | — | — | basketball, film posters, Kendrick Lamar-era rap poster (generic art, no album covers), paper-cut horse in the window |
| Brother's room 哥 | upstairs | — | — | philosophy books, dumbbells/lifting, Jay-Z-era rap poster (generic) |
| Basement 玩 | below ground | Andrew + brother on the couch with controllers | **TV channel flip**: NBA 2K ↔ Raptors (2019 run), each with a one-line memory; **mini hoop**: flick a foam ball, wall tally You vs 哥哥 | jerseys, controllers |

Layout (SVG viewBox about 1600×1000):
```
                 roof (lanterns on eaves, horse lantern on porch)
          | MY ROOM | BRO'S ROOM | DAD'S OFFICE |
 ________ |--------------------------------------|
| GARAGE  | CHESS  |  MOM'S LIVING  |  KITCHEN   |── BACKYARD (BBQ)
|_________|________|________________|____________|
          |              BASEMENT                |
```

## Approach (my calls)
One large inline **SVG house**, with each room its own `<g>` component. The **camera is a GSAP tween of the SVG `viewBox`** to the room's rect, padded and fitted to the screen's aspect ratio. One coordinate system keeps the drawing crisp at any zoom, and it matches how Health and Friends draw scenes in SVG with GSAP. Rejected: DOM rooms with CSS `scale` (blurry text and strokes when zoomed, harder to line up the art), and canvas (loses hover, accessibility and easy art editing). Notes are an **HTML overlay** placed from SVG coordinates via `getScreenCTM()`, so text stays sharp and the notes can be focused.

## Files
New:
- `src/data/family.ts`: `ROOMS` (id, name, zh, seal char, rect, hotspots `{id,x,y,title,note,placeholder?}`), plus content: `TV_CHANNELS`, `CHESS_TOURNAMENTS`, `MENUS`, `BBQ_YEARS`, `TRIPS`, `PAINTINGS`, `CULINARY`. Placeholders are marked `placeholder: true` with `TODO(Andrew)`.
- `src/components/family/FamilyPage.tsx`: state (open room, visited set in localStorage `az-family-visited`, finale), the intro timeline, the Esc/back handlers.
- `src/components/family/House.tsx`: sky, snow, ground, shell, roof, lanterns, facade (for the intro), room slots, hover/click targets.
- `src/components/family/camera.ts`: fit a rect to the viewport aspect, and tween the `viewBox` (instant with reduced motion).
- `src/components/family/rooms/*.tsx`: one per room (Garage, Chess, Mom, Kitchen, Backyard, DadOffice, MyRoom, BroRoom, Basement), holding the art, figure and toys.
- `src/components/family/Hotspots.tsx`: glowing dots + paper notes overlay.
- `src/components/family/Seals.tsx`: 9 seal stamps + Replay.
- `src/components/family/Finale.tsx`: the gathering animation + fireworks canvas that spells a horse, then 马到成功.
- Toys that need their own logic: `Easel.tsx` (canvas watercolour), `Hoop.tsx` (flick physics + tally), `Whiteboard.tsx`, `Odometer.tsx`.
- `src/styles/family.css` (`fm-` class prefix), imported in `src/app/layout.tsx`.

Modified:
- `src/app/[pillar]/page.tsx`: route `family` → `<FamilyPage />`.
- `src/components/friends/Fig.tsx`: add poses (read, sitGame, dance, paint, chef/stir, flip) to `POSES`, used as-is from Family. Props (glasses, bun, headset, chef hat) are passed as `children`.

Reuse:
- `Fig` / `POSES` in `src/components/friends/Fig.tsx`.
- `createPool` in `src/components/friends/particles.ts` (spark pool with target easing), and the glyph-spelling technique in `Fireworks.tsx` `spell()`, for the horse/马 finale. Use a lighter, fixed, non-scroll canvas of Family's own rather than the scroll-bound Friends `Fireworks` provider.
- `useReducedMotion`, `useCanHover`, `useNarrow` from `src/lib/hooks.ts`; `gsap`/`useGSAP` from `src/lib/gsap.ts`; `PILLAR_BY_SLUG`, `pillarVars`, `media()` from `src/data/pillars.ts`.
- Health's overlay pattern (`BrickPage.tsx`: focus handling, Esc) for the painting viewer.
- Read `node_modules/next/dist/docs/` before touching routing/layout (per AGENTS.md).

## Steps
1. Data file + route + empty page shell + CSS file.
2. House SVG: shell, roof, garage, yard, snow, sky, lanterns, couplets/福, horse lantern; rooms as lit boxes.
3. Camera: hover brighten, click zoom, Esc/back, mobile pan + chip bar.
4. Rooms one at a time (art + figure loop + hotspots + toys), committing each: Basement → Dad → Mom → Kitchen → Chess → Garage → Backyard (summer flip) → bedrooms.
5. Seals + localStorage visits.
6. Intro (wall lifts, lights cascade).
7. Finale (gathering, fireworks horse, 马到成功, Replay).
8. Reduced motion, keyboard (rooms and dots are buttons, Tab order top→bottom), mobile/landscape pass, tap targets ≥ 44px.

## Verification
- `npm run lint`, `npm test` (particles tests still pass), `npm run build`.
- `npm run dev`, then open `/family` in the browser: check the intro, hover/zoom into each of 9 rooms, every toy, every tooltip, the seals stamping, the finale firing on the 9th, a reload keeping the finished state, and Replay resetting it.
- Check at 390×844 (phone), a landscape phone, and with reduced motion on (instant camera, no fireworks motion, figures still).
- Check the homepage → Family transition and the `PillarNeighbours`/header behaviour match the other pillar pages.

## Placeholders Andrew fills in later (in `src/data/family.ts`)
Chess players/records/winner, dinner-party menus, BBQ start year + guest counts, culinary course name/details, road-trip list, Mom's painting photos (`public/media/family/paintings/`), Raptors/2K memory lines, bedroom captions.

## Changes made while building
- The basement hoop is a forward flick (drag the ball toward the hoop), not a slingshot: a ball resting on the floor can't be pulled down and back.
- Notes keep Andrew's to-do questions in a separate `todo` field, shown only in development, so visitors never see "TODO".
- Mom's three activities play in turn (singing at the mic, dancing with a fan, painting at the easel), four seconds each.
- On phones, wide rooms (the basement, the yard) can be panned as well as the whole house.
