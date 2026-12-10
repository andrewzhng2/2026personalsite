/**
 * Health: the body is a temple. Six practices stacked 3-2-1, built from
 * rest at the base, movement in the middle and play on top. Each brick
 * opens to show what I do, what's worked and what hasn't.
 *
 * Photos live in /public/media/health/practices/<id>.jpg. Drop in a file
 * with the same name to replace a placeholder.
 */

export type PracticeId = "sleep" | "diet" | "sauna" | "yoga" | "cardio" | "sports";
export type Tier = "Rest" | "Move" | "Play";

export interface Practice {
  id: PracticeId;
  name: string;
  tier: Tier;
  /** When it happens, e.g. "Mon · Wed · Fri, 7am". */
  routine: string;
  /** One headline number, e.g. { value: "7h 45m", label: "average night" }. */
  stat: { value: string; label: string };
  /** What I do: two or three sentences. */
  practice: string;
  /** What's worked. */
  worked: string[];
  /** What hasn't. */
  didnt: string[];
}

/**
 * In the order the brick pages step through: foundation first.
 * Fill in each TODO with your own words. Keep id, name, tier and the order as they are.
 */
export const PRACTICES: Practice[] = [
  {
    id: "sleep",
    name: "Sleep",
    tier: "Rest",
    routine: "8 Hours, Usually 12PM/1AM",
    stat: { value: "8*7=56", label: "56/168 hours of the week, you have to to do it." },
    practice: "Sure it takes up a third of your day, but the other 2/3s will thank you for it. Overall gain.",
    worked: ["Naps", "One big sleep", "Blackout curtains"],
    didnt: ["Natural wakeup with sun", "Sleeping in", "Broken up sleep styles"],
  },
  {
    id: "diet",
    name: "Diet",
    tier: "Rest",
    routine: "5 Meals",
    stat: { value: "3100-3300 Calories", label: "1.25x my bodyweight in protein and so much maintenance" },
    practice: "5 to 6 small meals with snacks is the best way for me.",
    worked: ["More small meals", "Smoothies", "Whole, clean foods"],
    didnt: ["Fasting", "Non-balanced eating", "Dirty bulking"],
  },
  {
    id: "sauna",
    name: "Sauna",
    tier: "Rest",
    routine: "After training, 20 minutes sauna into cold shower",
    stat: { value: "20-40 min", label: "I want to build up to 40 min" },
    practice: "Sweating out all the toxins, gives a place to relax",
    worked: ["Cold shower after", "1 full 20 min", "ice bath after"],
    didnt: ["Cold shower before", "less than 20 min", "intervals"],
  },
  {
    id: "yoga",
    name: "Yoga",
    tier: "Move",
    routine: "3 Days a week",
    stat: { value: "20 to 40 minutes", label: "multiple times a week" },
    practice: "Flexibility literally in the negatives for me. Gotta do it to prevent injury",
    worked: ["Mady Morrison", "Slow burn", "At home"],
    didnt: ["Hot yoga", "Barre"],
  },
  {
    id: "cardio",
    name: "Cardio",
    tier: "Move",
    routine: "TODO: when, e.g. Tue · Sat, long and easy",
    stat: { value: "15 km", label: "current distance record" },
    practice: "Short 10 min to 30 min runs",
    worked: ["EDM Music", "Running with people", "Burst splits"],
    didnt: ["Running in the cold", "Long long runs", "Not eating banana"],
  },
  {
    id: "sports",
    name: "Sports",
    tier: "Play",
    routine: "3x climb, 3x lift, 2x run, 2x ball",
    stat: { value: "12", label: "different sports" },
    practice: "Sports are just cool. Literally love all physical activity",
    worked: ["Multiple sports in a day", "Warming up and stretching", "Eating before"],
    didnt: ["Too much sports and back spasms", "Trying to win too hard all the time", "Not doing sports"],
  },
];

export const PRACTICE_BY_ID = Object.fromEntries(PRACTICES.map((p) => [p.id, p])) as Record<PracticeId, Practice>;

/** The temple, rows top (the crown) to bottom (the foundation). */
export const TEMPLE: PracticeId[][] = [["sports"], ["yoga", "cardio"], ["sleep", "diet", "sauna"]];

/** Seconds per side of the box: in · hold · out · hold. */
export const BREATH = 4;

/** A practice's photo, relative to /public/media/health/. */
export const practicePhoto = (id: PracticeId) => `practices/${id}.jpg`;
