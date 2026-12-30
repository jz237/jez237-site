// The body of the instrument, as meshes laid over the volume so that every edge is an edge. FINISHED: the crack (string-edge.js). STAND-INS of the right size for package B1: the bridge, the pegs with the scroll, the fingerboard and tailpiece.
// Bounds: crack x -62..-42 z 118..238 y -10..8 · bridge x -40..40 y 1..92 z 65..75 · pegs, neck and tail x -58..58 y -12..64 z -324..264
import { M, put, wood, Cut, ringsOf, stub, MAPLE, FLAME, EBONY, lerp } from './string-kit.js'; import { edge, strands } from './string-edge.js';
export const crack = stub('string-body crack', [1, 14000], K => {
  const cut = new Cut(); for (const r of ringsOf(M.crack, [-66, 116, -38, 242], .5, .95)) { const L = edge(cut, r, { air: -1, thick: M.THICK, torn: 1, line: 2.1, seed: 3 }); strands(cut, L, 9); } put(K, cut.build(), wood(K), { keep: true }); return {};
});
// two per cent larger than what stands in the volume, or the two would fight for the picture
export const bridge = stub('string-body bridge, neck, tail', [1, 20000], K => {
  const cut = new Cut(), k = 1.02, f = (x, y) => M.bridge(x / k, (y - 2) / k + 2), at = (u, v, s) => [u, v, 70 + s * lerp(5.2, 3.9, Math.min(1, Math.max(0, v / 90)))]; cut.board(ringsOf(f, [-46, -2, 46, 98], .5, 1.1), at, [MAPLE, 0, .15, -1.3], (u, v) => [v, u, 0]);
  // the fingerboard, its long edges worn round
  const Z = [-9.6, -10.2, -40, -80, -120, -160, -200, -221.8, -222.4], prof = (h, t, e) => [[h - .1, t - 7.2], [h, t - 6.6], [h, t - .9], [h - .35, t - .25], [h - 1.1, t + .12], [h * .5, t + .16], [0, t + .17]].map(([x, y]) => [e ? x * .985 : x, y - (e ? .1 : 0)]);
  const rows = Z.map((z, j) => { const W = M.board(Math.min(-10, Math.max(-222, z))), P = prof(W.half + .16, W.top, j === 0 || j === Z.length - 1); return [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => { const p = [x, y, z]; p.g = [x + y, z, 0, 99]; return p; }); }); cut.strip(rows, [EBONY, .25, 0, -1.35]); for (const e of [0, Z.length - 1]) { const r = rows[e], n = r.length; for (let i = 1; i < n - 1; i++) e ? cut.tri(r[0], r[i], r[i + 1], EBONY) : cut.tri(r[0], r[i + 1], r[i], EBONY); }
  // the pegs: a shaft that narrows, a collar, a flat heart to turn them by
  for (const [s, z] of M.PEGS) { cut.turn([s * 12, 8, z], [s * 40, 8, z], [[2.6, 0], [2.9, 14], [3.4, 24], [4.2, 25], [4.8, 25.8], [4.8, 27.2], [4.0, 28], [2.4, 29.5], [2.3, 32]], 14, [EBONY, .2, 0, -1.3]); const c = []; for (let j = 0; j <= 8; j++) { const v = (j / 8 - .5) * Math.PI; c.push(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.28318, r = Math.cos(v), y = Math.sin(a) * r * 8.8 * (1 - .10 * Math.cos(a * 2)), p = [s * (49 + Math.cos(a) * r * 9.2), 8 + y, z + Math.sin(v) * 3.5 * s]; p.g = [p[1], p[0], 0, 99]; return p; })); } cut.strip(c, [EBONY, .35, 0, -1.3], { loop: true }); }
  // the scroll: every turn a step that stands out further than the one outside it
  for (let t = 0; t < 3; t++) { const f2 = (z, y) => M.scroll(z, y) - 9 * t + .22, w = 9.5 + 2.8 * t + .22; for (const s of t ? [1, -1] : [0]) { const at2 = t ? (u, v, q) => [s * (q > 0 ? w : w - 3.2), v, u] : (u, v, q) => [q * w, v, u]; cut.board(ringsOf(f2, [-330, -14, -252, 66], .5, 1.2).filter(r => r.length > 14), at2, [FLAME, .15, .35, -1.35], (u, v) => [Math.hypot(v - 26, u + 290), Math.atan2(v - 26, u + 290) * 24, 0]); } }
  put(K, cut.build(), wood(K)); return {};
});
export const pegs = stub('string-body pegs', [0, 0], () => ({})); // the place of the third chime; its pegs are built with the bridge
