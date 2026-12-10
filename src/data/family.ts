/**
 * Family: home is where the heart is. The house in Markham, Ontario, seen
 * from the side with the side wall taken off, on Lunar New Year's Eve in the
 * Year of the Horse.
 *
 * All the words on the page live here. A note's `todo` is what Andrew still
 * has to fill in (shown in development only); `placeholder: true` marks
 * stand-in data waiting for the real thing.
 *
 * World units: the house is drawn in one SVG, about 1600 × 1000.
 * No imports, so `npm test` loads it directly.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type RoomId = "mine" | "bro" | "dad" | "garage" | "chess" | "mom" | "kitchen" | "yard" | "basement";

export interface Room {
  id: RoomId;
  name: string;
  zh: string;
  /** The character stamped on its seal once you've been in. */
  seal: string;
  /** What the room is about, in a few words. */
  kicker: string;
  /** Its inside, in world units. */
  rect: Rect;
}

/** The ground the house stands on (top of the snow), and the outside of the house. */
export const GROUND = 690;
export const HOUSE = { x: 420, y: 272, w: 760, right: 1180, eave: 272, peak: 118 };

/** Top to bottom, left to right: the order of the seals and of Tab. */
export const ROOMS: Room[] = [
  { id: "mine", name: "My room", zh: "我的房间", seal: "我", kicker: "Basketball · films · Kendrick", rect: { x: 432, y: 272, w: 232, h: 198 } },
  { id: "bro", name: "My brother's room", zh: "哥哥的房间", seal: "哥", kicker: "Philosophy · lifting · Jay-Z", rect: { x: 672, y: 272, w: 232, h: 198 } },
  { id: "dad", name: "Dad's office", zh: "爸爸的书房", seal: "爸", kicker: "Math & reading", rect: { x: 912, y: 272, w: 256, h: 198 } },
  { id: "garage", name: "Garage", zh: "车库", seal: "车", kicker: "The Golf", rect: { x: 220, y: 520, w: 192, h: 170 } },
  { id: "chess", name: "Downstairs office", zh: "棋室", seal: "棋", kicker: "Chess tournaments", rect: { x: 432, y: 484, w: 180, h: 206 } },
  { id: "mom", name: "Living room", zh: "妈妈的客厅", seal: "妈", kicker: "Singing · dancing · painting", rect: { x: 620, y: 484, w: 284, h: 206 } },
  { id: "kitchen", name: "Kitchen", zh: "厨房", seal: "厨", kicker: "Dinner parties", rect: { x: 912, y: 484, w: 256, h: 206 } },
  { id: "yard", name: "Backyard", zh: "后院", seal: "烤", kicker: "The annual BBQ", rect: { x: 1184, y: 452, w: 380, h: 238 } },
  { id: "basement", name: "Basement", zh: "地下室", seal: "玩", kicker: "2K & the Raptors", rect: { x: 432, y: 704, w: 736, h: 168 } },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, Room>;

/** The whole house, with sky above the roof for the fireworks. */
export const HOUSE_VIEW: Rect = { x: 170, y: -110, w: 1420, h: 1000 };
/** Where the finale's horse is drawn in the sky. */
export const SKY_ANCHOR: Rect = { x: 560, y: -100, w: 480, h: 200 };

export interface Note {
  title: string;
  zh?: string;
  text: string;
  /** What Andrew still has to fill in. Shown in development only. */
  todo?: string;
}

/**
 * Every story object, keyed `<room>.<thing>`. The room components place a
 * glowing dot for each; tapping it pins the note beside the object.
 */
export const NOTES: Record<string, Note> = {
  // ── My room ──
  "mine.ball": {
    title: "The ball by the bed",
    text: "Basketball.",
    todo: "the court, the team, the story.",
  },
  "mine.films": {
    title: "Film posters",
    text: "Films.",
    todo: "which ones, and why.",
  },
  "mine.rap": {
    title: "Kendrick on the wall",
    text: "Kendrick Lamar.",
    todo: "the album that hit first.",
  },
  "mine.horse": {
    title: "A paper horse in the window",
    zh: "窗花",
    text: "Paper-cuts go up in the windows for New Year. This one's a horse: 2026 is the Year of the Horse, and so am I.",
  },

  // ── Brother's room ──
  "bro.books": {
    title: "The philosophy shelf",
    zh: "哥哥",
    text: "My brother reads philosophy.",
    todo: "the book he keeps pressing on everyone.",
  },
  "bro.weights": {
    title: "Dumbbells by the bed",
    text: "He lifts.",
    todo: "the story here.",
  },
  "bro.rap": {
    title: "Jay-Z on the wall",
    text: "His side of the wall was Jay-Z. Mine was Kendrick.",
    todo: "the argument you two still have.",
  },

  // ── Dad's office ──
  "dad.books": {
    title: "Dad's books",
    zh: "爸爸",
    text: "Dad reads.",
    todo: "the books on his shelf, and the one he handed you.",
  },
  "dad.whiteboard": {
    title: "The whiteboard",
    text: "Dad would quiz me on mental arithmetic, no paper allowed. Try one.",
  },
  "dad.tea": {
    title: "His tea",
    text: "A cup on the desk.",
    todo: "what he drinks.",
  },

  // ── Garage ──
  "garage.golf": {
    title: "The Golf",
    text: "A dark grey 2018 Volkswagen Golf. Tap the car for the odometer.",
  },
  "garage.keys": {
    title: "Keys on the hook",
    text: "",
    todo: "why this car matters to you.",
  },

  // ── Chess room ──
  "chess.sheet": {
    title: "The standings",
    zh: "棋",
    text: "I host chess tournaments down here. One so far, with more to come. Tap the sheet for the results.",
  },
  "chess.clock": {
    title: "The clock",
    text: "Slap it.",
  },

  // ── Living room ──
  "mom.mic": {
    title: "The mic",
    zh: "妈妈",
    text: "Mom sings.",
    todo: "her song.",
  },
  "mom.fan": {
    title: "Her dance fan",
    text: "And dances.",
    todo: "where she dances, and with whom.",
  },
  "mom.paintings": {
    title: "Her watercolours",
    text: "And paints, in watercolour. Tap a painting to see it, or paint on her easel.",
  },

  // ── Kitchen ──
  "kitchen.menu": {
    title: "Tonight's menu",
    text: "I host dinner parties. Tap the menu to flip through past ones.",
  },
  "kitchen.knives": {
    title: "The knife roll",
    text: "From my formal culinary training.",
    todo: "the knife you reach for first.",
  },
  "kitchen.cert": {
    title: "The certificate",
    text: "My formal culinary training.",
    todo: "the course, where, and what it taught you.",
  },
  "kitchen.fu": {
    title: "福, upside down",
    zh: "倒福",
    text: "倒 (upside down) sounds like 到 (arrived): turn 福 over and good fortune has arrived.",
  },

  // ── Backyard ──
  "yard.grill": {
    title: "The grill",
    zh: "烤",
    text: "Every summer, the annual BBQ. Tap the skewers to flip them.",
  },
  "yard.sign": {
    title: "Who came",
    text: "The fence keeps count. Tap the sign.",
  },
  "yard.lights": {
    title: "String lights",
    text: "Tap the bulbs.",
  },

  // ── Basement ──
  "basement.tv": {
    title: "The TV",
    zh: "哥哥 & me",
    text: "Where my brother and I grew up: controllers, and the Raptors. Tap the TV to change the channel.",
  },
  "basement.hoop": {
    title: "The door hoop",
    text: "Drag the foam ball toward the hoop and let go, or just tap it. Every miss is a point for 哥哥.",
  },
  "basement.jerseys": {
    title: "Jerseys",
    text: "",
    todo: "whose, and from when.",
  },
};

/** Basement TV channels. */
export const TV_CHANNELS = [
  { id: "2k", label: "NBA 2K", line: "Controller in hand, my brother beside me.", todo: "the team you always picked" },
  { id: "raptors", label: "Raptors · 2019", line: "Watching the Raptors' 2019 run from this couch.", todo: "the shot you remember" },
] as const;

export interface Standing {
  name: string;
  w: number;
  l: number;
  d: number;
}

/** Chess tournaments hosted in the downstairs office. Add a new one to the end. */
export const CHESS_TOURNAMENTS: { name: string; date: string; standings: Standing[]; placeholder?: true }[] = [
  {
    // TODO(Andrew): real players, records and winner.
    name: "Tournament I",
    date: "TBD",
    placeholder: true,
    standings: [
      { name: "Player A", w: 4, l: 0, d: 0 },
      { name: "Player B", w: 3, l: 1, d: 0 },
      { name: "Player C", w: 1, l: 2, d: 1 },
      { name: "Player D", w: 0, l: 3, d: 1 },
    ],
  },
];

/** Chess points: a win is 1, a draw a half. */
export const points = (s: Standing) => s.w + s.d / 2;

/** Dinner-party menus. */
export const MENUS: { title: string; date: string; courses: string[]; placeholder?: true }[] = [
  // TODO(Andrew): real menus.
  { title: "Dinner party I", date: "TBD", placeholder: true, courses: ["First course", "Second course", "Main", "Dessert"] },
  { title: "Dinner party II", date: "TBD", placeholder: true, courses: ["First course", "Main", "Dessert"] },
  { title: "Dinner party III", date: "TBD", placeholder: true, courses: ["Amuse-bouche", "First course", "Main", "Cheese", "Dessert"] },
];

/** The annual BBQ, by year: how many came. */
export const BBQ_YEARS: { year: number; guests: number; placeholder?: true }[] = [
  // TODO(Andrew): real years and head counts.
  { year: 2022, guests: 12, placeholder: true },
  { year: 2023, guests: 18, placeholder: true },
  { year: 2024, guests: 25, placeholder: true },
  { year: 2025, guests: 31, placeholder: true },
];

/** Road trips in the Golf, for the odometer. */
export const TRIPS: { place: string; km: number; placeholder?: true }[] = [
  // TODO(Andrew): real trips and the car's real odometer.
  { place: "Road trip one", km: 900, placeholder: true },
  { place: "Road trip two", km: 1400, placeholder: true },
  { place: "Road trip three", km: 2600, placeholder: true },
];
export const ODOMETER_KM = 98000; // TODO(Andrew): the real reading.

/** Mom's watercolours on the living-room wall. `src` (in /public/media/family/) replaces the drawn stand-in. */
export const PAINTINGS: { id: "mountains" | "lotus" | "plum"; title: string; src?: string; placeholder?: true }[] = [
  { id: "mountains", title: "Mountains", placeholder: true },
  { id: "lotus", title: "Lotus", placeholder: true },
  { id: "plum", title: "Plum blossom", placeholder: true },
];

/** The last word, after every room. */
export const FINALE = {
  zh: "马到成功",
  gloss: "Success as the horse arrives",
  line: "家 · Home is where the heart is",
};
