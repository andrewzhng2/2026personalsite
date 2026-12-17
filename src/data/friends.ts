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
  { id: "Marco", name: "Marco", color: "#FFE27A" },
  { id: "Shrigi", name: "Shrigi", color: "#FF8FB1" },
  { id: "Kompel", name: "Kompel", color: "#1FB5A8" },
  { id: "Alex", name: "Alex", color: "#FF7A1A" },
  { id: "Michael", name: "Michael", color: "#9B8CFF" },
  { id: "Dom", name: "Dom", color: "#7FD67A" },
  { id: "Sid", name: "Sid", color: "#E8323C" },
  { id: "Koinos", name: "Koinos", color: "#6EC8FF" },
  { id: "Cameron", name: "Cameron", color: "#9EC2FF" },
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
  { id: "thrill", label: "Thrill Hill", blurb: "It will be LOUD." },
  { id: "midway", label: "The Midway", blurb: "Games, games, games." },
  { id: "big4", label: "The Big 4", blurb: "The absolute classics."},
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
    name: "The Water Drop of Portage",
    activity: "Portaging",
    who: [],
    story: "Portaging with the boys is a new annual activity we're getting started thanks to the boy Michael Lin.",
    memory: "Chopping down a tree...",
    photos: ["rides/drop.jpg", "rides/drop-2.jpg", "rides/drop-3.jpg", "rides/drop-4.jpg"],
  },
  {
    id: "swing",
    kind: "swing",
    zone: "thrill",
    name: "The Annual Amazing BBQ Bonanza",
    activity: "My annual bbq",
    who: ["Marco", "Kompel", "Shrigi"],
    story: "COVID made me miss the last bit of Grade 12. That was the best part! So to rebuild community, I host this every year.",
    memory: "Sid injuring himself on the backflip in the 3rd one.",
    photos: ["rides/swing.jpg", "rides/swing-2.jpg", "rides/swing-3.jpg", "rides/swing-4.jpg"],
  },
  {
    id: "tilt",
    kind: "tilt",
    zone: "thrill",
    name: "Vancouver Island Tilters",
    activity: "theme-park trips",
    who: ["Sid", "Dom", "Michael"],
    story: "Well I lived here for 4 months and it made me miss home, but shout out Jacobi, he showed me the island life.",
    memory: "Cliff jumping and mountain peaking.",
    photos: ["rides/tilt.jpg", "rides/tilt-2.jpg", "rides/tilt-3.jpg", "rides/tilt-4.jpg"],
  },
  {
    id: "ship",
    kind: "ship",
    zone: "thrill",
    name: "The S.S. Secret Santa",
    activity: "Secret santas!",
    who: ["Koinos", "Cameron", "Alex", "Michael", "Marco"],
    story: "God I love Christmas",
    memory: "probably the trash bags",
    photos: ["rides/ship.jpg", "rides/ship-2.jpg", "rides/ship-3.jpg", "rides/ship-4.jpg"],
  },
  // The Midway
  {
    id: "rings",
    kind: "rings",
    zone: "midway",
    name: "Summer Cotty Ring Toss",
    activity: "Summer Cottages",
    who: ["Kompel", "Dom"],
    story: "Oh the sweet summer cottages, hot tubs, kayaks, and bbq with the boys.",
    memory: "Playing football in the field when Sid and Alex both went for a hospital ball.",
    photos: ["rides/rings.jpg", "rides/rings-2.jpg", "rides/rings-3.jpg", "rides/rings-4.jpg"],
    game: "rings",
  },
  {
    id: "strongman",
    kind: "strongman",
    zone: "midway",
    name: "Strongman Winter Cottage Sam",
    activity: "Winter Cottages",
    who: ["Michael", "Marco"],
    story: "The winter cottages for more snowboarding and skiing.",
    memory: "When we tried to race down the Blue mountain and someone lost their phone...",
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
    name: "The Duck Pond Road Trips",
    activity: "Road Trips",
    who: ["Shrigi", "Dom"],
    story: "All the road trips we have been on! Usually close-ish to Toronto sooo",
    memory: "Alex's 4 bags of popcorn.",
    photos: ["rides/ducks.jpg", "rides/ducks-2.jpg", "rides/ducks-3.jpg", "rides/ducks-4.jpg"],
    game: "ducks",
  },
  {
    id: "dunk",
    kind: "dunk",
    zone: "midway",
    name: "The Dunk Tank of Vacation",
    activity: "Bigger vacations",
    who: ["Marco", "Michael", "Sid"],
    story: "Usually means we got on a plane rather than a car.",
    memory: "Chippun having Booster Juice at the airport at 6AM while sick.",
    photos: ["rides/dunk.jpg", "rides/dunk-2.jpg", "rides/dunk-3.jpg", "rides/dunk-4.jpg"],
    game: "dunk",
  },
  // The Big 4
  {
    id: "coaster",
    kind: "coaster",
    zone: "big4",
    name: "The Kentucky Coaster",
    activity: "Kentucky Red River Gorge",
    who: ["Kompel", "Sid"],
    story: "What a beautiful place for climbing. Wood cabins, the vibes, and also hot tubs.",
    memory: "TODO: the one moment everybody still brings up.",
    photos: ["rides/coaster.jpg", "rides/coaster-2.jpg", "rides/coaster-3.jpg", "rides/coaster-4.jpg"],
  },
  {
    id: "wheel",
    kind: "wheel",
    zone: "big4",
    name: "The Ferris Wheel of Actual Rollercoasters",
    activity: "Had to put rollercoasters in here!",
    who: ["ricky", "priya", "ken"],
    story: "The start of my adrenaline addiciton. I didn't even know back then.",
    memory: "I remember I was tricked onto Leviathan as my first ride.",
    photos: ["rides/wheel.jpg", "rides/wheel-2.jpg", "rides/wheel-3.jpg", "rides/wheel-4.jpg"],
  },
  {
    id: "carousel",
    kind: "carousel",
    zone: "big4",
    name: "The Summertime Carousel",
    activity: "Just summer nights out",
    who: ["Shrigi", "Michael", "Koinos", "Marco"],
    story: "Gotta love Toronto summers. So serene. So perfect. As long as I'm with you...",
    memory: "Late night biking downhill.",
    photos: ["rides/carousel.jpg", "rides/carousel-2.jpg", "rides/carousel-3.jpg", "rides/carousel-4.jpg"],
  },
  {
    id: "bumper",
    kind: "bumper",
    zone: "big4",
    name: "The Boys' Bumper Cars",
    activity: "Team sports",
    who: ["Shrigi", "Kompel", "Dom", "Marco"],
    story: "Why I loved it in the first place, the team aspect and community. ",
    memory: "From all the first goals to the game winners.",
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
  { person: "Marco", fact: "The OG himself, literally know one more future telling of trends." },
  { person: "Shrigi", fact: "Equally my best brother as is my biggest competitor." },
  { person: "Michael", fact: "Literally the high school Jimmer Fredette" },
  { person: "Dom", fact: "Taught me that there is indeed a wall in Berlin." },
  { person: "Kompel", fact: "My swimming compadre and my other brother." },
  { person: "Alex", fact: "Promise we'd get to the Oscars together. He hated me first day btw" },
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
  caption: "I'd pick you, and you, and you, and you...",
  date: "Every lifetime",
}));
