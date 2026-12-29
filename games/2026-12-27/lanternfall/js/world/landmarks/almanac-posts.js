// Where the four posts of the Threshing Ring stand, for whoever hangs something on them (the vanes, the Old Year). No three.js here. The posts themselves are built by almanac-far-ring.js from the same numbers.
// posts(level) -> [{ pos, dir, foot, a }] in world metres: pos = the top of the post, where a vane's middle belongs; dir = level, from the post toward the middle of the room; foot = where it meets the floor; a = its angle round the room (radians, x toward z)
// floorOf(level) -> height of the threshing floor. ringOf(level) -> { x, z } half sizes of the way the giant walks: outside it stand the posts, inside it nothing at all
export const FLOOR = -.42, HIGH = 8.5, OUT = .70, WALK = .52;
export const floorOf = level => level.warden.pos[1] + level.warden.rad[1] * FLOOR;
export const ringOf = level => ({ x: level.warden.rad[0] * WALK, z: level.warden.rad[2] * WALK });
export function posts(level) {
  const W = level.warden, [X, , Z] = W.pos, y = floorOf(level), lines = level.edges.filter(e => e.a === W.node || e.b === W.node).flatMap(e => e.pts.slice(1).map((q, i) => [e.pts[i], q]));
  const gap = (x, h, z) => { let b = 1e9; for (const [p, q] of lines) { const u = q[0] - p[0], v = q[1] - p[1], w = q[2] - p[2], t = Math.max(0, Math.min(1, ((x - p[0]) * u + (h - p[1]) * v + (z - p[2]) * w) / (u * u + v * v + w * w || 1))); b = Math.min(b, Math.hypot(x - p[0] - u * t, h - p[1] - v * t, z - p[2] - w * t)); } return b; };
  // the whole cross of them is turned to where it stands farthest from the ways in and out
  let best = 0, bd = -1; for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI / 2; let m = 1e9; for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2; m = Math.min(m, gap(X + Math.cos(a) * W.rad[0] * OUT, y + HIGH, Z + Math.sin(a) * W.rad[2] * OUT)); } if (m > bd + .01) { bd = m; best = a0; } }
  return [0, 1, 2, 3].map(i => { const a = best + i * Math.PI / 2, x = Math.cos(a) * W.rad[0] * OUT, z = Math.sin(a) * W.rad[2] * OUT, l = Math.hypot(x, z) || 1; return { pos: [X + x, y + HIGH, Z + z], dir: [-x / l, 0, -z / l], foot: [X + x, y, Z + z], a }; });
}
