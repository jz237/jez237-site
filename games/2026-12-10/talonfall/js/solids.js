// Solid obstacles for the two flight modes (v5.5). The craft can no longer pass through a pillar, a gate
// bar, an asteroid or a relay tower: it is held at the front face and pushed out of the way, takes the
// hit and loses speed. Lightning and flame columns are energy and still pass through (with damage).
// Pure arithmetic on the cross-section (x, y) and the distance along the route (s); no rendering here.

const SPAN = 2.68, BODY = 0.6, NOSE = 2.1;   // hull half-span, half-thickness, half-length (craft.js, measured)
export const BOUNDS = { x: 11.2, y: 5.1 };

// Footprint of a hazard: 'col' is a vertical column at x, 'bar' a horizontal bar at y, 'ball' a sphere.
export function solidOf(h) {
  if (h.dead) return null;
  switch (h.type) {
    case 'spire': return { shape: 'col', x: h.x, r: 1.55, depth: 1.6 };
    case 'debris': return { shape: 'col', x: h.x, r: 1.55, depth: 1.6 };
    case 'tower': return { shape: 'col', x: h.x, r: 2.6, depth: 2.6 };
    case 'gate': return { shape: 'bar', y: h.y, r: 0.95, depth: 0.5 };
    case 'rock': return { shape: 'ball', x: h.x, y: h.y, r: 2.9, depth: 2.9 };
    default: return null;
  }
}

// Half-extents of the craft across the route. A bank or a roll turns the wings: knife-edge is narrow.
export function craftExtent(a, width = 1) {
  const t = (a.bank || 0) + (a.rollAngle || 0), c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
  const span = SPAN * 1.18 * width;
  return { hx: span * c + BODY * s, hy: span * s + BODY * c };
}

// Where the craft must go to clear a footprint, or null when it is already clear.
// Only exits inside the flight bounds are considered, so a pillar near a wall is passed on its open side.
export function exitFrom(o, x, y, e, margin = 0) {
  const inX = v => Math.abs(v) <= BOUNDS.x, inY = v => Math.abs(v) <= BOUNDS.y;
  const cands = [];
  if (o.shape === 'col') {
    const w = o.r + e.hx + margin;
    if (Math.abs(x - o.x) >= w) return null;
    for (const m of [-1, 1]) if (inX(o.x + m * w)) cands.push([o.x + m * w, y]);
  } else if (o.shape === 'bar') {
    const w = o.r + e.hy + margin;
    if (Math.abs(y - o.y) >= w) return null;
    for (const m of [-1, 1]) if (inY(o.y + m * w)) cands.push([x, o.y + m * w]);
  } else {
    const rx = o.r + e.hx + margin, ry = o.r + e.hy + margin;
    const dx = (x - o.x) / rx, dy = (y - o.y) / ry, d = Math.hypot(dx, dy);
    if (d >= 1) return null;
    const ux = d > 1e-4 ? dx / d : 1, uy = d > 1e-4 ? dy / d : 0;
    cands.push([o.x + ux * rx, o.y + uy * ry]);
    for (const m of [-1, 1]) {
      const kx = Math.sqrt(Math.max(0, 1 - dy * dy)), ky = Math.sqrt(Math.max(0, 1 - dx * dx));
      cands.push([o.x + m * kx * rx, y], [x, o.y + m * ky * ry]);
    }
  }
  let best = null, bd = Infinity;
  for (const [cx, cy] of cands) {
    if (!inX(cx) || !inY(cy)) continue;
    // Ties go towards the middle of the corridor, where there is room to keep flying.
    const d = Math.hypot(cx - x, cy - y) + 1e-3 * (Math.abs(cx) + Math.abs(cy));
    if (d < bd) { bd = d; best = [cx, cy]; }
  }
  return best || [x, y];
}

// Call right after the craft has moved (x, y) and advanced (s) this tick. `list` holds hazards and other
// objects with an s; `hit(h, o)` is called once per obstacle on first contact.
export function collide(a, list, prevS, dt, hit, width = 1) {
  const e = craftExtent(a, width);
  let blocked = false;
  for (const h of list) {
    const o = solidOf(h);
    if (!o) continue;
    const front = h.s - o.depth - NOSE, back = h.s + o.depth + NOSE;
    if (a.s < front || prevS > back) continue;
    if (h.yielded || !exitFrom(o, a.x, a.y, e)) continue;
    const out = exitFrom(o, a.x, a.y, e, 0.25);
    if (prevS <= front + 1e-6 && (a.blocked || 0) < 0.7) {
      // Nose against the face: hold it there and shove the craft towards the nearer open side.
      a.s = front; blocked = true;
      const dx = out[0] - a.x, dy = out[1] - a.y, d = Math.hypot(dx, dy);
      const move = d > 1e-6 ? Math.min(d, Math.max(dt * 30, d * Math.min(1, dt * 16))) / d : 0;
      a.vx = dx * 7; a.vy = dy * 7;
      a.x += dx * move; a.y += dy * move;
    } else if (prevS <= front + 1e-6) {
      h.yielded = true;   // never trap the craft: after 0.7 s against a face it is let through
    } else {
      // Came in from the side while level with it: slide along the face.
      const side = exitFrom(o, a.x, a.y, e);
      a.x = side[0]; a.y = side[1];
      if (o.shape !== 'bar') a.vx = 0; else a.vy = 0;
    }
    if (!h.struck) { h.struck = true; a.jolt = 1; hit(h, o); }
  }
  if (blocked) a.blocked = (a.blocked || 0) + dt; else a.blocked = 0;
  return blocked;
}
