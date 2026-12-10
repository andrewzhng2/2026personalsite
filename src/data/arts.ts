/**
 * Every craft on the arts palette, in order around the rim (clockwise from
 * the top left). Each one is a paint colour.
 *
 * Photos live in /public/media/arts/crafts/<id>.jpg. Drop in a file with the
 * same name to replace a placeholder.
 */

export interface Craft {
  id: string;
  name: string;
  /** The old-master pigment this craft is painted in. */
  pigment: string;
  /** Paint colour. */
  color: string;
  /** Text colour that reads on top of `color`. */
  ink: string;
  /** Shown when the colour is opened. */
  description: string;
  /** Centre of the paint blob, in the palette's 1000 × 620 drawing space. */
  at: [number, number];
}

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const CRAFTS: Craft[] = [
  {
    id: "acting",
    name: "Acting",
    pigment: "Alizarin crimson",
    color: "#9E1B32",
    ink: "#FFFFFF",
    description: "One of my true loves, such a skill to hone. Truly feeling and allows for full range of human expression.",
    at: [318, 150],
  },
  {
    id: "screenwriting",
    name: "Screenwriting",
    pigment: "Payne's grey",
    color: "#3D4852",
    ink: "#FFFFFF",
    description: "Storytelling is one of the most important skills all time, need to learn it myself to identify what is a good story. FORBIDDEN FRUIT up next. ",
    at: [492, 112],
  },
  {
    id: "producing",
    name: "Producing",
    pigment: "Yellow ochre",
    color: "#C8962E",
    ink: "#1E1404",
    description: "I'm learning the whole industry front to back. One day to open my own production company to push Canadian Propganda. FOCUS up next.",
    at: [664, 118],
  },
  {
    id: "content-creation",
    name: "Content Creation",
    pigment: "Cobalt violet",
    color: "#7E4A93",
    ink: "#FFFFFF",
    description: "Historical log and marketing. Looking to improve on editing and color grading. Cancun and Modern Bro Philosopher up next.",
    at: [816, 196],
  },
  {
    id: "painting",
    name: "Painting",
    pigment: "Prussian blue",
    color: "#1E3A5C",
    ink: "#FFFFFF",
    description: "Don't have the skill yet to do anything outside of abstract... Will be doing a rooftop mural fresco one day. (Shoutout Michelangelo)",
    at: [856, 346],
  },
  {
    id: "pottery",
    name: "Pottery",
    pigment: "Burnt sienna",
    color: "#9C4F2C",
    ink: "#FFFFFF",
    description: "Took a couple classes in Toronto, the things they say are true. It is hard.",
    at: [750, 472],
  },
  {
    id: "substack",
    name: "Substack",
    pigment: "Naples yellow",
    color: "#E6C46E",
    ink: "#2A1F05",
    description: "For the bros who don't want to read but be thinking. Similar to Modern Bro Philosophy. Can I simplify academic ideas for the boys?",
    at: [592, 498],
  },
  {
    id: "cooking",
    name: "Cooking",
    pigment: "Viridian",
    color: "#2D7A62",
    ink: "#FFFFFF",
    description: "There's something special about being able to make what you want to eat fully by vibes. Shoutout the movie Chef and channel 52.",
    at: [430, 470],
  },
];

export const craftPhoto = (id: string) => `crafts/${id}.jpg`;

/** Set as three lines; the last word picks up whichever paint is loaded. */
export const QUOTE = [
  "He who works with his hands is a labourer.",
  "He who works with his hands and his head is a craftsman.",
  "He who works with his hands, his head and his heart is an",
] as const;
export const QUOTE_LAST = "artist.";
/** Placeholder: where the word "artist" links to. */
export const ARTIST_URL = "https://example.com";
