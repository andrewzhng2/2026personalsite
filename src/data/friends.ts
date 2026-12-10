/**
 * Everything on the friends page: AZ's Funland.
 *
 * The park has three zones of four attractions. Each attraction is one thing
 * done with friends, named after a person, group, place or time. Below the
 * park, the photo booth opens onto a wall of 18 photos.
 *
 * Photos live in /public/media/friends/… (rides/, wall/). Drop in a file with
 * the same name to replace a placeholder. Anything marked TODO is a stand-in.
 *
 * This file has no imports on purpose: `npm test` loads it directly.
 */

/* ───────────────────────── Colours ───────────────────────── */

export const PALETTE = {
  orange: "#FF7A1A",
  plum: "#7A1F4F",
  night: "#14123A",
  bulb: "#FFE27A",
  red: "#E8323C",
  teal: "#1FB5A8",
  cream: "#FFF4E0",
  ink: "#1F0C00",
} as const;

/* ───────────────────────── People ───────────────────────── */

export interface Person {
  id: string;
  name: string;
  /** Their colour on every chip, figure and duck. */
  color: string;
}

// TODO: real friends. Rename here and every ride updates.
export const PEOPLE: Person[] = [
  { id: "dave", name: "Dave", color: "#FFE27A" },
  { id: "maya", name: "Maya", color: "#FF8FB1" },
  { id: "ricky", name: "Ricky", color: "#1FB5A8" },
  { id: "sam", name: "Sam", color: "#FF7A1A" },
  { id: "jules", name: "Jules", color: "#9B8CFF" },
  { id: "theo", name: "Theo", color: "#7FD67A" },
  { id: "priya", name: "Priya", color: "#E8323C" },
  { id: "ken", name: "Ken", color: "#6EC8FF" },
];

export const PEOPLE_BY_ID: Record<string, Person> = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));

/** Colour for the nth stick figure in the art. Wraps, so the list can be any length. */
export const colorOf = (n: number): string => PEOPLE[n % PEOPLE.length].color;

/* ───────────────────────── Zones ───────────────────────── */

export type ZoneId = "thrill" | "big4" | "midway";

export interface Zone {
  id: ZoneId;
  label: string;
  blurb: string;
}

export const ZONES: Zone[] = [
  { id: "thrill", label: "Thrill Hill", blurb: "The big swings. Mostly unplanned." },
  { id: "midway", label: "The Midway", blurb: "Step right up. Everybody plays." },
  { id: "big4", label: "The Big 4", blurb: "The classics we keep coming back to." },
];

/* ───────────────────────── Rides ───────────────────────── */

export type RideKind =
  | "drop"
  | "swing"
  | "tilt"
  | "ship"
  | "coaster"
  | "wheel"
  | "carousel"
  | "bumper"
  | "rings"
  | "strongman"
  | "ducks"
  | "dunk";

export type GameId = "strongman" | "rings" | "dunk" | "ducks";

export interface Ride {
  id: string;
  kind: RideKind;
  zone: ZoneId;
  /** Pun name on the marquee. */
  name: string;
  /** What we actually do. */
  activity: string;
  /** People ids, from PEOPLE. */
  who: string[];
  story: string;
  /** The best moment, as a pull-quote. */
  memory: string;
  /** Paths under /media/friends/. The first is the big one. */
  photos: string[];
  /** Midway booths are playable. */
  game?: GameId;
}

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const RIDES: Ride[] = [
  // Thrill Hill
  {
    id: "drop",
    kind: "drop",
    zone: "thrill",
    name: "The Drop Tower of Senior Spring",
    activity: "last-minute trips",
    who: [],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/drop.jpg", "rides/drop-2.jpg", "rides/drop-3.jpg", "rides/drop-4.jpg"],
  },
  {
    id: "swing",
    kind: "swing",
    zone: "thrill",
    name: "The Swingin' Roommates",
    activity: "house dinners",
    who: ["theo", "jules", "ken"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/swing.jpg", "rides/swing-2.jpg", "rides/swing-3.jpg", "rides/swing-4.jpg"],
  },
  {
    id: "tilt",
    kind: "tilt",
    zone: "thrill",
    name: "Tilt-A-Whirlando",
    activity: "theme-park trips",
    who: ["maya", "priya", "dave"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/tilt.jpg", "rides/tilt-2.jpg", "rides/tilt-3.jpg", "rides/tilt-4.jpg"],
  },
  {
    id: "ship",
    kind: "ship",
    zone: "thrill",
    name: "The S.S. Group Chat",
    activity: "group-chat chaos",
    who: ["dave", "maya", "ricky", "sam", "jules"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/ship.jpg", "rides/ship-2.jpg", "rides/ship-3.jpg", "rides/ship-4.jpg"],
  },
  // The Midway
  {
    id: "rings",
    kind: "rings",
    zone: "midway",
    name: "Ring Toss Ricky",
    activity: "board-game nights",
    who: ["ricky", "priya"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/rings.jpg", "rides/rings-2.jpg", "rides/rings-3.jpg", "rides/rings-4.jpg"],
    game: "rings",
  },
  {
    id: "strongman",
    kind: "strongman",
    zone: "midway",
    name: "Strongman Sam",
    activity: "gym sessions",
    who: ["sam", "theo"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: [
      "rides/strongman.jpg",
      "rides/strongman-2.jpg",
      "rides/strongman-3.jpg",
      "rides/strongman-4.jpg",
    ],
    game: "strongman",
  },
  {
    id: "ducks",
    kind: "ducks",
    zone: "midway",
    name: "The Downtown Duck Pond",
    activity: "coffee walks",
    who: ["maya", "jules"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/ducks.jpg", "rides/ducks-2.jpg", "rides/ducks-3.jpg", "rides/ducks-4.jpg"],
    game: "ducks",
  },
  {
    id: "dunk",
    kind: "dunk",
    zone: "midway",
    name: "The Dunk Tank of Summer '23",
    activity: "beach & pool days",
    who: ["ken", "dave", "priya"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/dunk.jpg", "rides/dunk-2.jpg", "rides/dunk-3.jpg", "rides/dunk-4.jpg"],
    game: "dunk",
  },
  // The Big 4
  {
    id: "coaster",
    kind: "coaster",
    zone: "big4",
    name: "The Dave-a-Coaster",
    activity: "road trips",
    who: ["dave", "sam"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/coaster.jpg", "rides/coaster-2.jpg", "rides/coaster-3.jpg", "rides/coaster-4.jpg"],
  },
  {
    id: "wheel",
    kind: "wheel",
    zone: "big4",
    name: "The Ferris Wheel of Freshman Year",
    activity: "late-night diner runs",
    who: ["ricky", "priya", "ken"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/wheel.jpg", "rides/wheel-2.jpg", "rides/wheel-3.jpg", "rides/wheel-4.jpg"],
  },
  {
    id: "carousel",
    kind: "carousel",
    zone: "big4",
    name: "The Cabin '24 Carousel",
    activity: "lake weekends",
    who: ["maya", "theo", "jules", "dave"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/carousel.jpg", "rides/carousel-2.jpg", "rides/carousel-3.jpg", "rides/carousel-4.jpg"],
  },
  {
    id: "bumper",
    kind: "bumper",
    zone: "big4",
    name: "The Boys' Bumper Cars",
    activity: "go-karting & game nights",
    who: ["dave", "ricky", "sam", "ken"],
    story: "TODO: a few lines on what this is, who started it and why it keeps happening.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/bumper.jpg", "rides/bumper-2.jpg", "rides/bumper-3.jpg", "rides/bumper-4.jpg"],
  },
];

/* ───────────────────────── Duck pond prizes ───────────────────────── */

export interface DuckFact {
  person: string;
  fact: string;
}

// TODO: real fun facts, one per duck.
export const DUCK_FACTS: DuckFact[] = [
  { person: "dave", fact: "TODO: has never once been on time and has never once been late." },
  { person: "maya", fact: "TODO: knows every barista downtown by name." },
  { person: "ricky", fact: "TODO: undefeated at Catan since 2021 (disputed)." },
  { person: "sam", fact: "TODO: can't walk past a pull-up bar." },
  { person: "jules", fact: "TODO: brings snacks to everything, including snacks." },
  { person: "ken", fact: "TODO: first in the water, last out, every time." },
];

/* ───────────────────────── The photo wall ───────────────────────── */

export interface WallPhoto {
  /** Path under /media/friends/. */
  file: string;
  /** Handwritten on the back. */
  caption: string;
  date: string;
}

// TODO: real captions and dates. Order runs left to right, top row first.
export const WALL: WallPhoto[] = Array.from({ length: 18 }, (_, i) => ({
  file: `wall/${String(i + 1).padStart(2, "0")}.jpg`,
  caption: "TODO: what was going on here",
  date: "MM/YY",
}));
