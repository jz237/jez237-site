// A brass bead along the drops of narrow ways. The floor stays exactly the original one; the bead stands a hand's breadth of a doll over it, so a marble that
// only drifts is turned back and one that comes at the edge with some speed goes over it as ever.
// On a way one tile wide it has to stay lower (LOW): two tall ones would lift the marble off the floor and carry it like a pair of rails.
// Also where a floor less than five units down would catch it: that is a way on, not a fall, and whoever pushes over the edge there means it.
const LOW = { r: 0.085, up: 0.075 }, TALL = { r: 0.105, up: 0.11 };
/** curbs(k, { wide: 3, skip: (x, z, dx, dz) => bool }): beads where the floor is at most `wide` tiles across and drops by more than half a unit. Returns the number of beads.
 *  skip is asked for each tile and side: dx, dz point to the drop, so that an edge over which a marble is meant to fly can stay bare. */
export function curbs(k, { wide = 3, inset = 0.07, skip = () => false } = {}) {
  const at = (c, z) => k.cell(c + 0.5, z + 0.5), same = (a, b, i, j) => a && b && [[i[0], j[0]], [i[1], j[1]]].every(([p, q]) => a[p + 2] !== null && b[q + 2] !== null && Math.abs(a[p + 2] - b[q + 2]) < 0.45);
  // side: step to the neighbour, my two corners along that edge, its two
  const SIDES = [[-1, 0, [0, 2], [1, 3]], [1, 0, [1, 3], [0, 2]], [0, -1, [0, 1], [2, 3]], [0, 1, [2, 3], [0, 1]]], lines = new Map();
  for (const c of k.cells) {
    if (c.slice(2).some((h) => h === null)) continue;
    SIDES.forEach(([dx, dz, i, j], s) => {
      if (skip(c[0] + 0.5, c[1] + 0.5, dx, dz)) return;
      const n = at(c[0] + dx, c[1] + dz); if (n && [0, 1].some((q) => n[j[q] + 2] === null || n[j[q] + 2] > c[i[q] + 2] - 0.5)) return;
      let w = 1, a = c; while (w <= wide) { const o = SIDES[s ^ 1], b = at(a[0] + o[0], a[1] + o[1]); if (!same(a, b, o[2], o[3])) break; a = b; w++; } if (w > wide) return; // across the way, to its other side
      const line = s < 2 ? c[0] + (s ? 1 - inset : inset) : c[1] + (s === 3 ? 1 - inset : inset), key = s + ':' + line, t = s < 2 ? c[1] : c[0]; if (!lines.has(key)) lines.set(key, []); lines.get(key).push({ s, line, t, b: w > 1 && !(n && [0, 1].every((q) => n[j[q] + 2] > c[i[q] + 2] - 5)) ? TALL : LOW, h: [c[i[0] + 2], c[i[1] + 2]] });
    });
  }
  let n = 0; for (const L of lines.values()) { L.sort((a, b) => a.t - b.t); let P = [], end = null; const put = (e, t, y) => { const p = e.s < 2 ? [e.line, y + e.b.up, t] : [t, y + e.b.up, e.line], l = P.length; if (l > 1) { const [a, b] = [P[l - 2], P[l - 1]], f = (q) => (e.s < 2 ? q[2] : q[0]); if (Math.abs((b[1] - a[1]) * (f(p) - f(b)) - (p[1] - b[1]) * (f(b) - f(a))) < 1e-6) P.pop(); } P.push(p); }, done = () => { if (P.length > 1) { k.b.rail({ pts: P, r: end.b.r, raw: true }); n++; } P = []; };
    for (const e of L) { if (end === null || e.t !== end.t || e.b !== end.b || Math.abs(e.h[0] - end.y) > 0.01) { done(); put(e, e.t, e.h[0]); } put(e, e.t + 1, e.h[1]); end = { t: e.t + 1, y: e.h[1], b: e.b }; } done(); }
  return n;
}
/** The same beads on ground that moves (blocks from kit.ground()): each rides with its block. Edges between two blocks, or a block and the board, stay bare. Returns the number of beads. */
export function curbsOn(k, blocks, { r = TALL.r, up = TALL.up, inset = 0.07 } = {}) {
  const top = new Map(), key = (x, z) => x + ',' + z; for (const m of blocks) for (const c of m.shape.cells) top.set(key(c[0] + m.pos[0], c[1] + m.pos[2]), c.slice(2).map((h) => h + m.pos[1])); let n = 0;
  const high = (x, z) => top.get(key(x, z)) || k.cell(x + 0.5, z + 0.5)?.slice(2), SIDES = [[-1, 0, 0, 2], [1, 0, 1, 3], [0, -1, 0, 1], [0, 1, 2, 3]];
  for (const m of blocks) SIDES.forEach(([dx, dz, i, j]) => {
    const E = []; for (const c of m.shape.cells) { const x = c[0] + m.pos[0], z = c[1] + m.pos[2], h = high(x, z), o = high(x + dx, z + dz); if (!o || Math.max(...o.filter((y) => y !== null)) < Math.min(h[i], h[j]) - 0.5) E.push({ line: dx ? x + (dx > 0 ? 1 - inset : inset) : z + (dz > 0 ? 1 - inset : inset), t: dx ? z : x, a: h[i], b: h[j] }); }
    E.sort((p, q) => p.line - q.line || p.t - q.t); const runs = []; for (const e of E) { const w = runs[runs.length - 1]; if (w && w.line === e.line && w.t1 === e.t && Math.abs(w.y1 - e.a) < 0.01 && Math.abs(w.s - (e.b - e.a)) < 0.01) { w.t1++; w.y1 = e.b; } else runs.push({ line: e.line, t0: e.t, t1: e.t + 1, y0: e.a, y1: e.b, s: e.b - e.a }); }
    for (const w of runs) { const l = w.t1 - w.t0, mid = (w.t0 + w.t1) / 2, y = (w.y0 + w.y1) / 2 + up, a = (Math.atan(w.s) * 180) / Math.PI, d = 2 * r; k.b.mover({ id: `${m.id}-bead${n++}`, shape: { type: 'box', size: dx ? [d, d, Math.hypot(l, w.y1 - w.y0)] : [Math.hypot(l, w.y1 - w.y0), d, d] }, pos: dx ? [w.line, y, mid] : [mid, y, w.line], ...(dx ? { pitch: -a } : { roll: a }), mat: 'rail', look: 'bead', motion: m.motion }); }
  }); return n;
}
