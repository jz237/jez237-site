// The film's pace. Scenes are laid out in scene seconds; the viewer's clock runs through them at these rates.
import PIECES from './warp.json';
const slope = (P, i) => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
const tangents = P => P.map((_, i) => { if (i === 0) return slope(P, 0); if (i === P.length - 1) return slope(P, i - 1); const a = slope(P, i - 1), b = slope(P, i); return 2 * a * b / (a + b); }); const M = PIECES.map(tangents);
export const LAST = PIECES.at(-1).at(-1)[0];
/** viewer's second -> [scene second, rate] */
export function warp(r) { let k = PIECES.length - 1; while (k > 0 && r < PIECES[k][0][0]) k--; const P = PIECES[k], m = M[k]; if (r >= P.at(-1)[0]) return [P.at(-1)[1], k === PIECES.length - 1 ? 0 : 1]; let i = 0; while (i < P.length - 2 && r >= P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], x = Math.max(0, (r - P[i][0]) / h), x2 = x * x, x3 = x2 * x, a = P[i][1], b = P[i + 1][1]; return [(2 * x3 - 3 * x2 + 1) * a + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * b + (x3 - x2) * h * m[i + 1], ((6 * x2 - 6 * x) * a + (6 * x - 6 * x2) * b) / h + (3 * x2 - 4 * x + 1) * m[i] + (3 * x2 - 2 * x) * m[i + 1]]; }
/** scene second -> viewer's second */
export function when(t) { let lo = 0, hi = LAST; for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; warp(m)[0] < t ? lo = m : hi = m; } return (lo + hi) / 2; }
