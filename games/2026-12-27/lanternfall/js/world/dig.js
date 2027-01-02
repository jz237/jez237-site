// Can this rock be dug by what the pilot holds? The sights draw three small teeth under the dot when it can (ui/sights.js).
// Only a weapon in hand counts, and only rock near enough to dig now: the auger within its tongue, a heavy charge (with one left) in the room before you. The comet is always there, so it gives no teeth.
const REACH = { auger: 12.5, nova: 26, singularity: 26, handful: 26 }, at = { x: 0, y: 0, z: 0 };
let due = -1, yes = false, seen = null;
export function digs(G) {
  const now = G.gfx.time; if (seen === G.level && now < due && now > due - 1) return yes; due = now + .12; seen = G.level; yes = false;
  const W = G.weapons, w = G.world, f = w.field, P = G.player; if (!f || !P.alive) return false;
  const a = W.current?.()?.id, h = W.currentAlt?.(), far = Math.max(REACH[a] || 0, h && h.ammo >= 1 && REACH[h.id] || 0); if (!far) return false;
  const r = w.raycast(P.pos, P.fwd, far, .35); if (r < 0) return false;
  const t = r + 1.5; at.x = P.pos.x + P.fwd.x * t; at.y = P.pos.y + P.fwd.y * t; at.z = P.pos.z + P.fwd.z * t;
  for (const g of f.protect) { const x = at.x - g.x, y = at.y - g.y, z = at.z - g.z; if (x * x + y * y + z * z < g.r * g.r) return false; } // walls that hold the halls together
  return yes = !f.core || f.core(at.x, at.y, at.z) > 0;
}
