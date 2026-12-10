/**
 * Organic paint shapes as SVG path strings, centred on (0, 0) with a radius
 * of about 1. Seeded, so the same seed always draws the same blob (safe for
 * server rendering).
 */

/** Small, fast, seeded random numbers in [0, 1). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 1000) / 1000;

/** A closed, smooth curve through the points (Catmull-Rom as cubic Béziers). */
function smooth(pts: [number, number][]) {
  const n = pts.length;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return `${d}Z`;
}

/** A soft, wet dollop of paint. */
export function blobPath(seed: number, points = 9, wobble = 0.16) {
  const rand = rng(seed);
  const turn = rand() * Math.PI * 2;
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = turn + (i / points) * Math.PI * 2;
    const r = 1 - wobble + rand() * wobble * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return smooth(pts);
}

/** A flicked splat: a spiky body plus a few loose droplets. */
export function splatPath(seed: number) {
  const rand = rng(seed);
  const n = 16 + Math.floor(rand() * 6);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const spike = i % 2 === 0 && rand() > 0.45;
    const r = spike ? 0.95 + rand() * 0.6 : 0.55 + rand() * 0.2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  let d = smooth(pts);
  const drops = 3 + Math.floor(rand() * 4);
  for (let i = 0; i < drops; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 1.5 + rand() * 0.9;
    const s = 0.05 + rand() * 0.13;
    const cx = r1(Math.cos(a) * dist);
    const cy = r1(Math.sin(a) * dist);
    d += `M${r1(cx - s)} ${cy}a${r1(s)} ${r1(s)} 0 1 0 ${r1(s * 2)} 0a${r1(s)} ${r1(s)} 0 1 0 ${r1(-s * 2)} 0Z`;
  }
  return d;
}
