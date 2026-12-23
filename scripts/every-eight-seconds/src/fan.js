// Rings and directions of the ground mesh: fine toward the town and bay, coarser behind.
export const RINGS = [0.4]; { let r = 0.4; while (r < 62000) { const k = r < 60 ? 0.02 : r < 620 ? 0.0125 : r < 3000 ? 0.0046 : r < 9000 ? 0.0095 : 0.0135; r *= 1 + k; r += r < 30 ? 0.02 : 0; RINGS.push(r); } }
export const NEAR = RINGS.findIndex((r) => r > 160); const F = (62 * Math.PI) / 180;
export const COLS = []; for (let i = 0; i < 880; i++) COLS.push(-F + (2 * F * i) / 880); for (let i = 0; i <= 620; i++) COLS.push(F + ((2 * Math.PI - 2 * F) * i) / 620);
{ const c = 2 * Math.PI - (95.25 * Math.PI) / 180, w = 0.045, k = COLS.filter((a) => a < c - w || a > c + w); for (let i = 0; i <= 90; i++) k.push(c - w + (2 * w * i) / 90); k.sort((a, b) => a - b); COLS.length = 0; COLS.push(...k); } // the notch he sights on
