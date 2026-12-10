/**
 * What tells the four of us apart, drawn over a `Fig` in its local units.
 * `hy` is the head's y: -136 standing, -64 seated.
 */

/** Dad's reading glasses. */
export const Glasses = ({ hy = -64 }: { hy?: number }) => (
  <g fill="none" stroke="#F4F1EA" strokeWidth={1.6}>
    <circle cx={6} cy={hy - 2} r={3.4} />
    <circle cx={14} cy={hy - 2} r={3.4} />
    <line x1={9.4} y1={hy - 2} x2={10.6} y2={hy - 2} />
  </g>
);

/** Mom's hair bun. */
export const Bun = ({ hy = -136 }: { hy?: number }) => <circle cx={-9} cy={hy - 7} r={6.5} />;

/** My brother's gaming headset. */
export const Headset = ({ hy = -64 }: { hy?: number }) => (
  <g>
    <path d={`M-12 ${hy} A13 13 0 0 1 12 ${hy}`} stroke="#C8241C" strokeWidth={2.6} fill="none" />
    <rect x={-5} y={hy - 4} width={7} height={10} rx={2.5} fill="#C8241C" />
  </g>
);

/** My chef's hat. */
export const ChefHat = ({ hy = -136 }: { hy?: number }) => (
  <path
    d={`M-9 ${hy - 8} h18 v-6 c5 -1 6 -9 0 -11 c-1 -7 -10 -8 -12 -2 c-3 -5 -11 -2 -10 4 c-5 1 -5 8 1 9 z`}
    fill="#FFFFFF"
    stroke="#1A1612"
    strokeWidth={1.2}
  />
);
