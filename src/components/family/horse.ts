/**
 * A galloping horse, facing right, in a 200 × 140 box: 2026 is the Year of
 * the Horse. Drawn as filled shapes plus legs stroked at LEG_WIDTH, so it can
 * go into SVG (the window paper-cut, the porch lantern) and onto a canvas
 * (the finale's fireworks) from the same data.
 */
export const HORSE_BOX = { w: 200, h: 140 };

export const HORSE_FILL = [
  // Body, neck and head.
  "M52 56 C70 48 110 50 126 52 C134 40 146 24 158 14 L160 3 L166 12 C176 18 186 28 194 38 C197 42 195 47 189 46 C180 43 170 39 163 35 C156 45 147 58 141 70 C138 80 132 88 122 88 C100 92 78 92 62 88 C50 86 44 76 46 66 C47 60 49 58 52 56 Z",
  // Tail.
  "M50 58 C36 58 22 70 12 98 C28 86 38 80 50 70 Z",
  // Mane.
  "M126 53 C132 42 140 30 150 20 L146 34 L152 30 L144 44 L150 42 L138 56 Z",
];

export const HORSE_LEGS = ["M128 84 L150 96 L168 90", "M120 86 L130 106 L116 116", "M60 84 L44 108 L22 122", "M72 86 L88 110 L82 132"];

export const LEG_WIDTH = 7;
