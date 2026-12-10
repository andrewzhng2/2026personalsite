/**
 * Dad's whiteboard: two-digit times two-digit, the dinner-table kind.
 * No imports, so `npm test` loads it directly.
 */
export interface Problem {
  a: number;
  b: number;
  solved: boolean;
}

/** A fresh problem. Both numbers 12–99, never a multiple of 10 (too easy). */
export function nextProblem(rand: () => number): Problem {
  const pick = () => {
    let n = 12 + Math.floor(rand() * 88);
    if (n % 10 === 0) n += 1;
    return Math.min(99, n);
  };
  return { a: pick(), b: pick(), solved: false };
}
