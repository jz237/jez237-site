// A long neck can reach over a neighbour. A low skull, beak or
// frill cannot pass through it. Fit short vertical intervals to the
// previous pose so walking, sleeping and grazing share the same test.
import { Vector3 } from 'three';
const v = new Vector3(),
  n = new Vector3(),
  h = new Vector3();
const forms = new WeakMap();

export function outline(d) {
  let f = forms.get(d);
  if (!f) {
    f = { d, parts: [] };
    forms.set(d, f);
  }
  const parts = f.parts;
  const scale = (f.scale = Math.max(0.001, d.k * d.grow));
  f.fx = Math.sin(d.heading);
  f.fz = Math.cos(d.heading);
  // A single stride can point away from a crossing while the intended
  // paths still intersect. Record the bearing of the approach once per
  // animal. Discard it when pivoting or near the end of a short segment.
  f.run = 0;
  const target = d.state === 'walk' && d.path?.[d.pathIdx];
  if (target && !d.parent) {
    const x = target.x - d.pos.x, z = target.z - d.pos.z;
    const len = Math.hypot(x, z);
    if (len > 0.36 && x * f.fx + z * f.fz > len * 0.68) {
      f.run = len;
      f.dx = x / len;
      f.dz = z / len;
    }
  }
  f.left = f.right = f.brake = 0;
  f.contactAt = d.mod.clock || 0;
  if (f.passing && (f.hold <= d.mod.clock || !f.passing.root.visible)) f.passing = null;
  f.bottom = Infinity;
  f.top = -Infinity;
  const id = d.sp.id;
  const horn = id === 'triceratops',
    giant = d.sp.tooBig,
    rex = d.sp.predator;
  let used = 0;
  function add(p, width, height = width, down = height) {
    const b = (parts[used++] ??= {});
    b.x = p.x;
    b.z = p.z;
    b.r = width * scale;
    b.top = p.y + height * scale;
    b.bottom = p.y - down * scale;
    f.bottom = Math.min(f.bottom, b.bottom);
    f.top = Math.max(f.top, b.top);
  }
  d.headBone.getWorldPosition(h);
  const index = d.skinMesh?.geometry.userData.jtSkin?.snoutIdx ?? -1;
  if (!d.mod.weather?.vert(d, index, n)) n.copy(h);
  if (horn) {
    const frill = d.flex.neck.at(-1);
    add(frill.getWorldPosition(v).lerp(h, 0.4), 0.175, 0.235, 0.122);
    add(v.lerpVectors(h, n, 0.42), 0.122, 0.211, 0.137);
    add(v.lerpVectors(h, n, 0.86), 0.089, 0.239, 0.073);
  } else if (rex) {
    add(h, 0.125, 0.143, 0.133);
    add(v.lerpVectors(h, n, 0.44), 0.119);
    add(v.lerpVectors(h, n, 0.845), 0.089);
  } else {
    add(h, giant ? 0.062 : 0.057);
    add(v.lerpVectors(h, n, 0.78), giant ? 0.058 : 0.046);
  }
  f.face = used;
  const depth = giant ? 0.257 : rex ? 0.161 : horn ? 0.179 : 0.112;
  for (let i = 0; i < d.pushBones.length; i++) {
    const p = d.pushBones[i].getWorldPosition(v);
    if (i > 0) {
      h.copy(p);
      d.pushBones[0].getWorldPosition(n);
      add(
        v.lerpVectors(h, n, 0.5),
        depth,
        giant ? 0.24 : rex ? 0.158 : horn ? 0.13 : 0.176,
        giant ? 0.254 : rex ? 0.19 : horn ? 0.209 : 0.144,
      );
      v.copy(h);
    }
    add(v, depth, giant ? 0.254 : rex ? 0.168 : horn ? 0.12 : 0.18, Math.max(0.09, (v.y - d.root.position.y) / scale));
  }
  if (giant || horn) {
    // The forefeet land beyond the shoulder centres. A calf on the
    // bank can walk into an ankle while its head clears the belly.
    for (const leg of d.feet.legs) {
      if (giant) {
        add(leg.c.getWorldPosition(v), 0.123, 0.16, 0.219);
        add(leg.b.getWorldPosition(v), 0.102, 0.17, 0.184);
      } else if (leg.knee < 0) {
        add(leg.c.getWorldPosition(v), 0.069, 0.082, 0.064);
        add(leg.b.getWorldPosition(v), 0.073, 0.111, 0.06);
      }
    }
  }
  const neck = d.flex.neck;
  for (let j = 0; j < neck.length; j++) {
    const r = giant ? 0.172 - (0.105 * j) / neck.length : rex ? 0.127 : horn ? 0.141 : 0.087;
    add(neck[j].getWorldPosition(v), r);
  }
  const tail = d.flex.tail;
  for (let j = 1; j < tail.length; j++) {
    const w = giant ? 0.15 : rex ? 0.099 : horn ? 0.122 : 0.072;
    const r = w * (1 - (0.86 * j) / tail.length);
    add(tail[j].getWorldPosition(v), r, !giant && !horn && !rex && j < 5 ? 0.139 : r);
  }
  f.used = used;
  return f;
}

const hit = {};
export function faceContact(a, b) {
  const A = a.d,
    B = b.d;
  if (A._emerging > 0 || B._emerging > 0 || (A.soc && A.soc === B.soc)) return null;
  crossing(a, b);
  const family = A.parent === B || B.parent === A;
  // A tiny calf can only shuffle a few centimetres per frame.
  // Allow the approaching animal time to slow before the two
  // touch, including a sideways sweep of the head on a turn.
  const young = A.parent || B.parent;
  const speed = (A.speed || 0) + (B.speed || 0);
  const room = young ? Math.min(0.047, 0.011 + 0.058 * speed + 0.012 * (Math.abs(A.yawRate || 0) + Math.abs(B.yawRate || 0))) : 0;
  const pad = family ? 0.002 + 0.6 * room : Math.min(0.047, 0.021 + 0.033 * speed) * Math.min(A.k * A.grow, B.k * B.grow) + room;
  hit.depth = 0;
  for (let i = 0; i < a.used; i++) {
    const p = a.parts[i];
    const m = i < a.face ? b.used : b.face;
    for (let j = 0; j < m; j++) {
      const q = b.parts[j];
      const dy = Math.min(p.top - q.bottom, q.top - p.bottom);
      if (dy < 0) continue;
      const reach = p.r + q.r + pad;
      const x = q.x - p.x,
        z = q.z - p.z;
      const s = x * x + z * z;
      if (s >= (reach + 0.31) ** 2) continue;
      const len = Math.sqrt(s);
      if (len > 0.0001) {
        if (i < a.face) notice(a, p, x / len, z / len, len - reach);
        if (j < b.face) notice(b, q, -x / len, -z / len, len - reach);
      }
      if (len >= reach) continue;
      const depth = Math.min(reach - len, dy * 1.3);
      if (depth <= hit.depth) continue;
      hit.x = x;
      hit.z = z;
      hit.len = len;
      hit.depth = depth;
    }
  }
  if (hit.depth > 0.009) axis(a, b, hit);
  return hit.depth > 0 ? hit : null;
}

// If a turn has already put two heads across each other, pushing
// the nearest two points can drive the animals further together.
// Choose the shortest way to separate the two whole footprints.
function axis(a, b, out) {
  const dx = b.d.pos.x - a.d.pos.x,
    dz = b.d.pos.z - a.d.pos.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  if (dist < 0.0001) return;
  let best = -Infinity;
  function test(x, z) {
    if (dx * x + dz * z < 0) {
      x = -x;
      z = -z;
    }
    let hi = -Infinity,
      lo = Infinity;
    for (let i = 0; i < a.used; i++) {
      const p = a.parts[i];
      if (p.bottom > b.top || p.top < b.bottom) continue;
      hi = Math.max(hi, p.x * x + p.z * z + p.r);
    }
    for (let j = 0; j < b.used; j++) {
      const p = b.parts[j];
      if (p.bottom > a.top || p.top < a.bottom) continue;
      lo = Math.min(lo, p.x * x + p.z * z - p.r);
    }
    const gap = lo - hi + (0.05 * (dx * x + dz * z)) / dist;
    if (gap > best) {
      best = gap;
      out.x = x;
      out.z = z;
      out.len = 1;
    }
  }
  if (out.len > 0.001) test(out.x / out.len, out.z / out.len);
  test(dx / dist, dz / dist);
  for (let i = 0; i < 12; i++) test(sides[2 * i], sides[2 * i + 1]);
}
const sides = Array.from({ length: 24 }, (_, i) =>
  i % 2 ? Math.cos(((i >> 1) * Math.PI) / 12) : Math.sin(((i >> 1) * Math.PI) / 12),
);

function notice(f, p, nx, nz, room) {
  const d = f.d;
  const forward = nx * f.fx + nz * f.fz;
  const arm = (p.z - d.pos.z) * nx - (p.x - d.pos.x) * nz;
  const pressure = Math.max(0, Math.min(1, 1 - room / (0.132 * f.scale + Math.min(0.17, Math.abs(d.speed) * 0.6))));
  if (pressure === 0) return;
  const lever = arm / f.scale;
  if (forward > 0) f.brake = Math.max(f.brake, pressure * Math.min(1, forward * 1.67));
  if (Math.abs(lever) < 0.028 && forward < 0.2) return;
  const block = pressure * Math.min(1, Math.abs(lever) * 5 + 0.53 * Math.max(0, forward));
  if (lever > 0.025) f.right = Math.max(f.right, block);
  else f.left = Math.max(f.left, block);
}

// A contact describes one pose. After leaving the visible herd, an
// animal can advance independently. A stale sideways push otherwise
// keeps rotating it long after it is clear of the other animal.
function recentContact(d) {
  const f = forms.get(d);
  return f && d.mod.clock - f.contactAt <= 0.1 ? f : null;
}

export function giveWay(d, angle) {
  const f = recentContact(d);
  if (!f) return angle;
  const weight = angle < 0 ? f.left : f.right;
  const turn = Math.max(-1, Math.min(1, f.left - f.right));
  return angle * (1 - weight * 0.95) + turn * 0.59;
}

export function brakeForHerd(d) {
  const f = recentContact(d);
  return 1 - (f?.brake || 0) * 0.934;
}

function crossing(a, b) {
  const A = a.d,
    B = b.d;
  if (A.state !== 'walk' || B.state !== 'walk' || A.soc || B.soc || A._trailWalk || B._trailWalk) return;
  if (a.hold > A.mod.clock || b.hold > B.mod.clock) return;
  const planned = a.run && b.run;
  const ax = planned ? a.dx : a.fx, az = planned ? a.dz : a.fz;
  const bx = planned ? b.dx : b.fx, bz = planned ? b.dz : b.fz;
  const det = ax * bz - az * bx;
  if (Math.abs(det) < 0.78) return;
  // The first animal at a crossing keeps moving. If they reach it
  // together, yield to the one approaching from the right.
  const dx = B.pos.x - A.pos.x,
    dz = B.pos.z - A.pos.z;
  const ta = (dx * bz - dz * bx) / det;
  const tb = (dx * az - dz * ax) / det;
  if (planned && (ta > a.run + 0.14 || tb > b.run + 0.14)) return;
  const first = ta + 0.34 < tb || (ta <= tb + 0.34 && det < 0);
  const go = first ? a : b,
    wait = first ? b : a;
  const travel = first ? ta : tb,
    stop = first ? tb : ta;
  const now = A.mod.clock;
  if (go.d.speed < 0.057 || go.brake > 0.78 || travel < -0.21 || travel > Math.min(1.4, 0.4 + go.d.length * 0.55)) return;
  const room = Math.min(0.86, wait.d.front * 0.91) + go.d.bodyRadius();
  if (stop < room * 0.48 || stop > room + 0.33) return;
  if (wait.again > now) return;
  wait.hold = now + Math.min(8.4, Math.max(2.1, (travel + 0.4) / go.d.speed + 0.9));
  wait.again = wait.hold + 1.25;
  wait.x = first ? ax : bx;
  wait.z = first ? az : bz;
  wait.passing = go.d;
}

export function waiting(d) {
  const f = forms.get(d);
  if (!f || !(f.hold > d.mod.clock)) return false;
  const o = f.passing;
  if (d.state === 'walk' && o?.root.visible && o.state === 'walk' && o.speed > 0.027) {
    const passed = (o.pos.x - d.pos.x) * f.x + (o.pos.z - d.pos.z) * f.z;
    if (passed < 0.15 * o.length * o.grow) return true;
  }
  f.hold = 0;
  f.passing = null;
  return false;
}

export function yieldingTo(o, d) {
  const f = forms.get(o);
  return f?.passing === d && f.hold > d.mod.clock;
}

// A sleeping or grazing neighbour won't step out of the way. Give
// its current footprint a cost for this query only. Keep a narrow
// route usable when there's no other way through, and share nothing
// with the other animals that use the same navigation layer.
export function herdRoute(d, x, z) {
  const L = d.layer,
    { nx, nz, minX, minZ, cell } = L.g;
  const ax = d.pos.x,
    az = d.pos.z,
    dx = x - ax,
    dz = z - az;
  const len2 = dx * dx + dz * dz;
  let view = L;
  if (len2 > 0.62 ** 2 && !d.parent && !d.soc) {
    for (const o of d.mod.walkers || []) {
      if (
        o === d ||
        o.parent === d ||
        !o.root.visible ||
        o.sp.flyer ||
        o.speed > 0.026 ||
        o.soc ||
        o.state === 'walk' ||
        o._emerging > 0
      )
        continue;
      const u = Math.max(0, Math.min(1, ((o.pos.x - ax) * dx + (o.pos.z - az) * dz) / len2));
      const distance2 = (ax + dx * u - o.pos.x) ** 2 + (az + dz * u - o.pos.z) ** 2;
      const wide = o.state === 'sleep' || (o.sp.tooBig && distance2 < 1);
      const r = d.bodyRadius() + o.bodyRadius() + (wide ? 0.19 : 0.093);
      if (distance2 > (r + o.front) ** 2) continue;
      const fx = Math.sin(o.heading),
        fz = Math.cos(o.heading);
      const rear = o.length * o.grow * 0.21;
      const front = o.sp.tooBig ? 0.86 : o.front * 0.82;
      const reach = Math.max(rear, front) + r + 0.17;
      if (view === L) {
        view = Object.create(L);
        view.cost = L.cost.slice();
      }
      const cx = (o.pos.x - minX) / cell,
        cz = (o.pos.z - minZ) / cell;
      const x0 = Math.max(0, Math.floor(cx - reach / cell)),
        x1 = Math.min(nx - 1, Math.ceil(cx + reach / cell));
      const z0 = Math.max(0, Math.floor(cz - reach / cell)),
        z1 = Math.min(nz - 1, Math.ceil(cz + reach / cell));
      for (let j = z0; j <= z1; j++)
        for (let i = x0; i <= x1; i++) {
          const x = (i + 0.5 - cx) * cell,
            z = (j + 0.5 - cz) * cell;
          const t = Math.max(-rear, Math.min(front, fx * x + fz * z));
          const room = Math.sqrt((x - t * fx) ** 2 + (z - t * fz) ** 2) - r;
          if (room < 0.12) view.cost[j * nx + i] += Math.min(wide ? 12 : 16, (0.12 - room) * (wide ? 30 : 22));
        }
    }
  }
  return view.path(ax, az, x, z);
}
