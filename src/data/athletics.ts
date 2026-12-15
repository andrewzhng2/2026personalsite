/**
 * Everything on the athletics page: four quarters of one game.
 *
 * Q1 Basketball · Q2 Climbing · Q3 Lifting · Q4 the bench (everything else).
 *
 * Photos live in /public/media/athletics/… (favs/, roster/, lift/). Drop in a
 * file with the same name to replace a placeholder. Anything marked TODO is a
 * stand-in.
 */

/* ───────────────────────── Quarters ───────────────────────── */

export interface Quarter {
  id: "q1" | "q2" | "q3" | "q4";
  label: string;
  /** Highlight clip in /public/media/athletics/. Put a real clip at e.g. reels/q1.mp4 and point this at it. */
  reel: string;
}

export const QUARTERS: Quarter[] = [
  { id: "q1", label: "Basketball", reel: "loop.mp4" },
  { id: "q2", label: "Climbing", reel: "loop.mp4" },
  { id: "q3", label: "Lifting", reel: "loop.mp4" },
  { id: "q4", label: "The Bench", reel: "loop.mp4" },
];

/** Every quarter's game clock runs from this down to 0:00 as you scroll through it. */
export const QUARTER_MINUTES = 12;

/* ───────────────────────── Q1 Basketball ───────────────────────── */

export interface Favourite {
  id: "team" | "player" | "shoe" | "shot";
  label: string;
  value: string;
  why: string;
  /** Inside colour of the locker. */
  color: string;
  ink: string;
}

const WHY = "TODO: a line or two on why this one.";

export const HOOPS = {
  years: 9,
  favourites: [
    { id: "team", label: "Team", value: "Miami Heat", why: "first time I watched basketball I saw D Wade hit a half court buzzer beater", color: "#98002E", ink: "#FFFFFF" },
    { id: "player", label: "Player", value: "Dwyane Wade", why: "that dunk on Varejao", color: "#111111", ink: "#FFD21F" },
    { id: "shoe", label: "Shoe", value: "Kyrie 4", why: "Tride and true, nothing has come close to how fast and secure they feel", color: "#2A2A2E", ink: "#FFFFFF" },
    { id: "shot", label: "Shot", value: "Turnaround Fadeaway", why: "rip kobe", color: "#F9A01B", ink: "#141100" },
  ] satisfies Favourite[],
};

export const favPhoto = (id: Favourite["id"]) => `favs/${id}.jpg`;

/** Chance that one of your own shots goes in. */
export const MAKE_CHANCE = 0.45;

/* ───────────────────────── Q2 Climbing ───────────────────────── */

export type MoveId = "kneebar" | "deadpoint" | "lache" | "dyno" | "bathang";

/** Every sport (lead) grade from 5.6 to 5.15d. */
const YDS = [
  "5.6",
  "5.7",
  "5.8",
  "5.9",
  ...[10, 11, 12, 13, 14, 15].flatMap((n) => ["a", "b", "c", "d"].map((l) => `5.${n}${l}`)),
];

export const CLIMB = {
  years: 2,
  favMove: "dyno" as MoveId,
  favMoveWhy: "cause i'm a strength merchant",
  moves: [
    { id: "kneebar", name: "Double Knee Bar", line: "Cheeky knee bar?" },
    { id: "deadpoint", name: "Crimp Deadpoint", line: "Brave New World I'm coming for you" },
    { id: "lache", name: "Slab Lache", line: "Jump and bam bam" },
    { id: "dyno", name: "Dyno", line: "Flying squirrel type beat." },
    { id: "bathang", name: "Bat Hang", line: "I am batman." },
  ] satisfies { id: MoveId; name: string; line: string }[],
  /** The ladders on the page, easiest first. `notes` labels a grade in brackets. */
  boulder: {
    name: "Boulder",
    sub: "V-scale",
    scale: Array.from({ length: 18 }, (_, i) => `V${i}`),
    max: "V7",
    notes: { V17: "Burden of Dreams" } as Record<string, string>,
  },
  sport: {
    name: "Sport (Lead is 5.10d)",
    sub: "YDS",
    scale: YDS,
    max: "5.11d",
    notes: { "5.15d": "Silence" } as Record<string, string>,
  },
};

/* ───────────────────────── Q3 Lifting ───────────────────────── */

export const LIFT = {
  years: 10,
  prs: [
    { lift: "Squat", lb: 255 },
    { lift: "Bench", lb: 225 },
    { lift: "Deadlift", lb: 405 },
    { lift: "OHP", lb: 155 },
    { lift: "Bicep Curl", lb: 105 },
  ],
  /** Monday first. TODO: your real split. */
  split: ["Chest", "Legs", "Arms", "Rest", "Back", "Shoulders", "Rest"],
  splitNote: "FST-7 is Fascia Stretch Training: finish each muscle group with 7 sets of 8–12 reps and 30–45 seconds of rest.",
  inspiration: { name: "Chris Bumstead", why: "Mr Olympia GOAT", image: "lift/inspiration.jpg" },
  /** The bar on the page: a 45 lb bar plus these plates on each side. */
  plates: [45, 45, 45, 45],
  bar: 45,
};

/** Squat + bench + deadlift. */
export const SBD_TOTAL = LIFT.prs
  .filter((p) => ["Squat", "Bench", "Deadlift"].includes(p.lift))
  .reduce((sum, p) => sum + p.lb, 0);

export const BAR_TOTAL = LIFT.bar + 2 * LIFT.plates.reduce((a, b) => a + b, 0);

/* ───────────────────────── Q4 The bench ───────────────────────── */

export type SportId = "track" | "ultimate" | "volleyball" | "sunday-league" | "equestrian" | "swimming" | "golf";

export interface Sport {
  id: SportId;
  name: string;
  /** Number on the jersey. */
  number: string;
  color: string;
  ink: string;
  years: number | null;
  /** One line under the name. */
  tagline: string;
  description: string;
  facts: [string, string][];
  /** First is the hero. */
  photos: string[];
}

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const ROSTER: Sport[] = [
  {
    years: null,
    tagline: "I'm a sprinter, not a runner.",
    description: "the OG sport, how I knew athletics were one of the most important things in everything.",
    facts: [["Years", "7"], ["Position", "100m, Long Jump, High Jump"]],
    photos: ["roster/track.jpg", "roster/track-2.jpg", "roster/track-3.jpg"],
    id: "track",
    name: "Track & Field",
    number: "01",
    color: "#C8442F",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "Gotta love disc",
    description: "All the boys were on the varsity team, so had to drop track so I could join em!",
    facts: [["Years", "3"], ["Position", "Cutter"]],
    photos: ["roster/ultimate.jpg", "roster/ultimate-2.jpg", "roster/ultimate-3.jpg"],
    id: "ultimate",
    name: "Ultimate",
    number: "69",
    color: "#1F8A70",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "volley on the ball",
    description: "Also an OG sport for me, actually my first time I abused my hops",
    facts: [["Years", "6"], ["Position", "2 or 5"]],
    photos: ["roster/volleyball.jpg", "roster/volleyball-2.jpg", "roster/volleyball-3.jpg"],
    id: "volleyball",
    name: "Volleyball",
    number: "12",
    color: "#F2C14E",
    ink: "#1E1404",
  },
  {
    years: null,
    tagline: "How to be a Pace Merchant 101",
    description: "Everybody played it in elementary school. ",
    facts: [["Years", "4"], ["Position", "right footed LW, or LB"]],
    photos: ["roster/sunday-league.jpg", "roster/sunday-league-2.jpg", "roster/sunday-league-3.jpg"],
    id: "sunday-league",
    name: "Sunday League",
    number: "10",
    color: "#2E7D32",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "I wanted to learn how to ride horses.",
    description: "I am Mongolian so I had to make my ancestors smile.",
    facts: [["Years", "1"], ["Position", "Varsity English"]],
    photos: ["roster/equestrian.jpg", "roster/equestrian-2.jpg", "roster/equestrian-3.jpg"],
    id: "equestrian",
    name: "Equestrian",
    number: "04",
    color: "#6B3E26",
    ink: "#FFFFFF",
  },
  {
    years: 8,
    tagline: "I'm drowningggggg",
    description: "As much as I hated it as a kid, it actually does do wonders as an adult (except for skin)",
    facts: [["Years", "8"], ["Stroke", "Freestyle"], ["Coached", "St. Augustine"]],
    photos: ["roster/swimming.jpg", "roster/swimming-2.jpg", "roster/swimming-3.jpg"],
    id: "swimming",
    name: "Swimming",
    number: "08",
    color: "#1E6FD9",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "My dad's favourite (and only) sport",
    description: "Trying to not lose the balls or slice right.",
    facts: [["Years", "12"], ["Position", "Beginnner/Amateur"]],
    photos: ["roster/golf.jpg", "roster/golf-2.jpg", "roster/golf-3.jpg"],
    id: "golf",
    name: "Golf",
    number: "18",
    color: "#E9E4D4",
    ink: "#1B3A1F",
  },
];
