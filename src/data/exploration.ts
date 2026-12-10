import { WORLD } from "./world-path";

/**
 * Every place on the exploration page and the homepage globe.
 *
 * Photos live in /public/media/exploration/cities/:
 *   <id>.jpg    → the instax photo (also turned into ASCII art)
 *   <id>-2.jpg, <id>-3.jpg → extra photos in the details view
 * Drop in a file with the same name to replace a placeholder.
 */

export type LatLng = [lat: number, lng: number];

export interface City {
  id: string;
  city: string;
  country: string;
  loc: LatLng;
  /** When you went, e.g. "Summer 2019". */
  when: string;
  /** Why you were there, one line. */
  why: string;
  /** A short story or highlight, a few sentences. */
  story: string;
  /** Photo files in /media/exploration/cities/, first one is the instax photo. */
  photos: string[];
}

/** Where every route starts. Not one of the cities. */
export const HOME_BASE = { city: "Toronto", loc: [43.6532, -79.3832] as LatLng };

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const CITIES: City[] = [
  {
    id: "dubai",
    city: "Dubai",
    country: "UAE",
    loc: [25.2048, 55.2708],
    when: "Fall 2025",
    why: "To skydive, ride camels, and pretend to be the Sheikh of Markham.",
    story: "Learned that there is such a heavy North American culture there now, the influence is crazy. There is obviously impeccable Halal food here. Ignore the prices though, it is expensive here. Insane the level of effort, but does feel like a very new city, lack of old culture weaved in. ",
    photos: ["dubai.jpg", "dubai-2.jpg", "dubai-3.jpg"],
  },
  {
    id: "tokyo",
    city: "Tokyo",
    country: "Japan",
    loc: [35.6762, 139.6503],
    when: "Summer 2024",
    why: "To buy Kapital, eat 7/11, and just like exist.",
    story: "With the gang, we went around all the iconic city, going up Shibuya Sky, shopping vintage, trying Michelin starred Yakitori. Man if I had money going there it would be over for my wallet.",
    photos: ["tokyo.jpg", "tokyo-2.jpg", "tokyo-3.jpg"],
  },
  {
    id: "chongqing",
    city: "Chongqing",
    country: "China",
    loc: [29.563, 106.5516],
    when: "Summer 2024",
    why: "To see that multi-levelled city.",
    story: "Went with the family to experience this spicy side of China. Very hot, the boiling pot of China.",
    photos: ["chongqing.jpg", "chongqing-2.jpg", "chongqing-3.jpg"],
  },
  {
    id: "paris",
    city: "Paris",
    country: "France",
    loc: [48.8566, 2.3522],
    when: "Summer 2023",
    why: "To see the Champs-Elysee + Eiffel Tower",
    story: "The best part of it actually ended up being L'Arc De Triomphe. Underrated how wonderful it is. Anyways, the opulence is obviously insane but wonderful city. So much character.",
    photos: ["paris.jpg", "paris-2.jpg", "paris-3.jpg"],
  },
  {
    id: "edinburgh",
    city: "Edinburgh",
    country: "Scotland",
    loc: [55.9533, -3.1883],
    when: "Spring 2026",
    why: "Visiting the OG Marco",
    story: "To see the OG since Grade 1 boydem Marco, he's doing his PT school there at the university. Truly underrated city and such a beautiful blend of antique and modernity. ",
    photos: ["edinburgh.jpg", "edinburgh-2.jpg", "edinburgh-3.jpg"],
  },
  {
    id: "chandigarh",
    city: "Chandigarh",
    country: "India",
    loc: [30.7333, 76.7794],
    when: "Spring 2026",
    why: "Client Change Management Trip",
    story: "Biggest work trip in just 2 months time. What an insane trip. Guest is God there so I had an amazing time. Had to use a lot of bottled water though. ",
    photos: ["chandigarh.jpg", "chandigarh-2.jpg", "chandigarh-3.jpg"],
  },
  {
    id: "quito",
    city: "Quito",
    country: "Ecuador",
    loc: [-0.1807, -78.4678],
    when: "Summer 2019",
    why: "To build a school in the Amazon Jungle and experience the culture of Ecuador.",
    story: "Went with selected group to do service work and help build an elementary school in the middle of the Amazon Jungle. I don't get bit my mosquitoes so it was true serenity.",
    photos: ["quito.jpg", "quito-2.jpg", "quito-3.jpg"],
  },
  {
    id: "nyc",
    city: "New York City",
    country: "USA",
    loc: [40.7128, -74.006],
    when: "Summer 2022",
    why: "Food, sneakers, road tripping, and my green IKEA chair.",
    story: "I would go over and over again, the cultural Mecca of the US. The food is just so stellar, the art is spectacular, and the architecture just has the right amount of charm. One day Toronto, one day.",
    photos: ["nyc.jpg", "nyc-2.jpg", "nyc-3.jpg"],
  },
  {
    id: "nanaimo",
    city: "Nanaimo",
    country: "Canada",
    loc: [49.1659, -123.9401],
    when: "Summer 2025",
    why: "Got moved out to do my Sales job!",
    story: "Got flown out, a car with gas, and a place to live to do my Alcohol Sales job all over Vancouver Island. Yes, it was awesome.",
    photos: ["nanaimo.jpg", "nanaimo-2.jpg", "nanaimo-3.jpg"],
  },
];

export const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c])) as Record<string, City>;

export const COUNTRY_COUNT = new Set(CITIES.map((c) => c.country)).size;

export const cityPhoto = (file: string) => `cities/${file}`;

// ── Flat map maths (equirectangular: lat/lng ↔ x/y is a straight line) ──

export const MAP = WORLD;
const K = MAP.width / 360;

/** Lat/lng → map units (0..MAP.width, 0..MAP.height). */
export const project = ([lat, lng]: LatLng) => ({ x: (lng + 180) * K, y: (MAP.latN - lat) * K });

/** Map units → lat/lng. */
export const unproject = (x: number, y: number): LatLng => [MAP.latN - y / K, x / K - 180];

/** How close (in map units, out of MAP.width) a drop must land to count. */
export const PIN_RADIUS = 65;

/** Great-circle distance in km. */
export function haversineKm([la1, lo1]: LatLng, [la2, lo2]: LatLng) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((la2 - la1) * r) / 2) ** 2 +
    Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** Nearest city to a point on the map, and how far (map units) it is. */
export function nearestCity(x: number, y: number) {
  let best = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const p = project(c.loc);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      best = c;
      bestD = d;
    }
  }
  return { city: best, dist: bestD };
}

/** "°N/°S °E/°W" label. */
export const fmtLoc = ([lat, lng]: LatLng) =>
  `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lng).toFixed(2)}°${lng >= 0 ? "E" : "W"}`;
