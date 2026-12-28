// The empty frames of the warden's chamber of The Mirror Stair: where they stand. One truth for two builders, the set (stair-far-frames.js) and the warden that steps from one to the next. No three.js here.
// frames(level) gives eight of { i, pos: [x, y, z] middle of the glass, dir: [x, 0, z] the way it faces (toward the middle of the room), side: [x, 0, z] its right hand as you look at it, w, h glass width and height, angle } in world metres.
// Asked again for the same level it hands back the same array. Events: 'frame-broken' { i } makes the glass of frame i fall and its picture go dark; 'frames-mended' makes all of them whole.
export const FRAMES = 8;
const TAU = Math.PI * 2, kept = new WeakMap();
export function frames(level) {
  const old = kept.get(level); if (old) return old; const W = level.warden, [cx, cy, cz] = W.pos, [rx, ry, rz] = W.rad;
  // The passages come in at these angles (round y, atan2(z, x)); no frame may stand across one. Between two of them the frames are spread evenly, and each stretch gets as many as leave the widest step
  const cuts = [level.gate, level.exitGate].filter(Boolean).map(g => (Math.atan2(g.pos[2] - cz, g.pos[0] - cx) + TAU) % TAU).sort((a, b) => a - b); if (!cuts.length) cuts.push(0);
  const arcs = cuts.map((a, i) => ({ a, n: 0, l: cuts.length < 2 ? TAU : ((cuts[(i + 1) % cuts.length] - a + TAU) % TAU) || TAU })); for (let i = 0; i < FRAMES; i++) { let b = arcs[0]; for (const s of arcs) if (s.l / (s.n + 2) > b.l / (b.n + 2)) b = s; b.n++; }
  const k = Math.min(1, Math.min(rx, rz) / 50), w = 13 * k, h = Math.min(20 * k, ry * .5), y = cy - ry * .06, out = [];
  for (const s of arcs) for (let j = 1; j <= s.n; j++) { const a = s.a + s.l * j / (s.n + 1), c = Math.cos(a), n = Math.sin(a), R = .80 / Math.hypot(c / rx, n / rz); out.push({ i: out.length, pos: [cx + c * R, y, cz + n * R], dir: [-c, 0, -n], side: [n, 0, -c], w, h, angle: a }); }
  kept.set(level, out); return out;
}
