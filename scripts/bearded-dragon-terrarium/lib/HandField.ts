/**
 * The visitor's hands, worked out from the bones: round cones for the
 * phalanges and metacarpals, ellipsoids for the balls of thumb and little
 * finger and the pads, all blended softly, then meshed where that surface runs.
 * Lengths are of an adult hand of 19 cm. In millimetres: x towards the thumb,
 * y out of the palm, z towards the elbow; the wrist crease is at z = 0 and the
 * back of the hand touches y = 0. (Nothing here needs three.js: HandWork runs it beside the page.)
 */
export interface HandPose {
  /** Bend at knuckle, middle and end joint, from index to little finger (degrees), and how far each points outwards. */
  fingers: readonly (readonly [number, number, number, number])[];
  /** How far the thumb lies off the index finger, and how high its tip (degrees). */
  thumb: readonly [number, number];
  /** Turn of the forearm away from the thumb's side at the wrist, and how much it rises to the elbow (degrees). */
  arm: readonly [number, number];
}
/** Two hands held together, palms up; no two hands lie quite alike. */
export const RIGHT: HandPose = {fingers: [[6, 13, 8, 5], [3, 15, 9, .5], [4, 19, 11, -4], [7, 21, 12, -9]], thumb: [31, 7], arm: [-13, 9]};
export const LEFT: HandPose = {fingers: [[4, 17, 10, 6], [4, 18, 10, 1], [6, 20, 12, -4], [5, 25, 14, -8]], thumb: [27, 10], arm: [-13, 9]};

/** Where the skin ends under the sleeve. */
export const CUFF = 128, ARM = 138;
const RAD = Math.PI / 180;
type V = [number, number, number];

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V): V => {const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l];};
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (a: V, d: V, l: number): V => [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l];
/** The lesser of two, rounded where they come within `k` of each other. */
const smin = (a: number, b: number, k: number) => {const h = k - Math.abs(a - b), m = a < b ? a : b; return h > 0 ? m - h * h * .25 / k : m;};

/** A round cone, pressed flat along `up`: what its distance needs, worked out once. */
class Cone {
  private l2: number; private rr: number; private a2: number; private il2: number; private bx: number; private by: number; private bz: number; private k: number;
  constructor(readonly a: V, readonly b: V, readonly ra: number, readonly rb: number, flat = 1, readonly up: V = [0, 1, 0]) {
    // (Space is stretched along `up` first, so that a round cone there is a flat one here.)
    this.k = 1 / flat - 1; const e = along(b, up, dot(sub(b, a), up) * this.k);
    this.bx = e[0] - a[0]; this.by = e[1] - a[1]; this.bz = e[2] - a[2]; this.l2 = this.bx ** 2 + this.by ** 2 + this.bz ** 2;
    this.rr = ra - rb; this.a2 = this.l2 - this.rr ** 2; this.il2 = 1 / this.l2;
  }
  at(x: number, y: number, z: number) {
    const {a, up, k, l2, rr, a2, il2, bx, by, bz} = this;
    let px = x - a[0], py = y - a[1], pz = z - a[2];
    if (k) {const s = (px * up[0] + py * up[1] + pz * up[2]) * k; px += up[0] * s; py += up[1] * s; pz += up[2] * s;}
    const h = px * bx + py * by + pz * bz, q = h - l2, cx = px * l2 - bx * h, cy = py * l2 - by * h, cz = pz * l2 - bz * h;
    const c2 = cx * cx + cy * cy + cz * cz, h2 = h * h * l2, q2 = q * q * l2, w = Math.sign(rr) * rr * rr * c2;
    if (Math.sign(q) * a2 * q2 > w) return Math.sqrt(c2 + q2) * il2 - this.rb;
    if (Math.sign(h) * a2 * h2 < w) return Math.sqrt(c2 + h2) * il2 - this.ra;
    return (Math.sqrt(c2 * a2 * il2) + h * rr) * il2 - this.ra;
  }
}
/** An ellipsoid lying along `dir`. */
class Pad {
  private u: V; private v: V; private w: V;
  constructor(readonly c: V, readonly r: V, dir: V = [0, 0, -1], up: V = [0, 1, 0]) {this.w = unit(dir); this.u = unit(cross(up, this.w)); this.v = cross(this.w, this.u);}
  at(x: number, y: number, z: number) {
    const {c, r, u, v, w} = this, px = x - c[0], py = y - c[1], pz = z - c[2];
    const a = (px * u[0] + py * u[1] + pz * u[2]) / r[0], b = (px * v[0] + py * v[1] + pz * v[2]) / r[1], d = (px * w[0] + py * w[1] + pz * w[2]) / r[2];
    const k0 = Math.sqrt(a * a + b * b + d * d), a1 = a / r[0], b1 = b / r[1], d1 = d / r[2], k1 = Math.sqrt(a1 * a1 + b1 * b1 + d1 * d1);
    return k1 < 1e-9 ? -r[1] : k0 * (k0 - 1) / k1;
  }
}

/** Tip of a finger: its nail lies on the side away from the pad. */
export interface Tip {at: V; dir: V; up: V; side: V; r: number}

export class HandShape {
  readonly tips: Tip[] = [];
  /** Joints of each finger, knuckle first (thumb last): for creases and small movements. */
  readonly joints: V[][] = [];
  private palm: (Cone | Pad)[] = [];
  private fingers: {bones: Cone[]; pads: Pad[]; mid: V; far: number}[] = [];
  private forearm: Cone[] = [];
  private tendons: Cone[] = [];
  /** Towards the elbow. */
  readonly armway: V;

  constructor(readonly pose: HandPose) {
    const Y: V = [0, 1, 0], knuckles: V[] = [[27, 13.5, -88], [6, 14, -91], [-15, 13.5, -86], [-33.5, 13, -77]], roots: V[] = [[13, 18, -20], [5, 18, -20], [-6, 18, -18], [-15, 18, -15]];
    const bone = (...a: ConstructorParameters<typeof Cone>) => new Cone(...a), lump = (...a: ConstructorParameters<typeof Pad>) => new Pad(...a);
    // The four long bones of the palm, the wrist, and the flesh on them.
    knuckles.forEach((k, i) => this.palm.push(bone(roots[i], k, 11.5, [11.6, 11.8, 11.2, 10.4][i])));
    this.palm.push(bone([13, 18, -6], [-12, 18, -6], 15, 14.5), // carpus
      lump([-24, 21, -36], [14.5, 13.5, 33], [-.16, -.03, -1]), // ball of the little finger
      lump([21, 23.5, -38], [16.5, 14.5, 31], [.42, .02, -1]), // ball of the thumb
      lump([16, 21, -92], [13, 7.6, 12]), lump([-5, 21.3, -93], [13, 7.6, 12]), lump([-25, 20, -84], [13, 7.6, 12]));
    // Fingers: lengths of the three bones and half-widths at the four ends.
    const size = [[43, 26, 17.5, 10.4, 9.6, 8.5, 7.1], [47.5, 30, 18.5, 10.6, 9.7, 8.6, 7.2], [44, 28.5, 18.5, 10.1, 9.2, 8.1, 6.9], [34, 20.5, 16.5, 9.1, 8.1, 7.2, 6.1]];
    size.forEach(([l0, l1, l2, r0, r1, r2, r3], i) => {
      const [b0, b1, b2, out] = pose.fingers[i], yaw = out * RAD;
      const dir = (bend: number): V => {const c = Math.cos(bend * RAD); return [Math.sin(yaw) * c, Math.sin(bend * RAD), -Math.cos(yaw) * c];};
      const up = (bend: number): V => {const s = Math.sin(bend * RAD); return [-Math.sin(yaw) * s, Math.cos(bend * RAD), Math.cos(yaw) * s];};
      const d0 = dir(b0), d1 = dir(b0 + b1), d2 = dir(b0 + b1 + b2), u0 = up(b0), u1 = up(b0 + b1), u2 = up(b0 + b1 + b2);
      const k = knuckles[i], p = along(k, d0, l0), q = along(p, d1, l1), t = along(q, d2, l2);
      this.finger([bone(k, p, r0, r1, .97, u0), bone(p, q, r1 * .99, r2, .93, u1), bone(q, t, r2 * .98, r3, .86, u2)],
        // Flesh between the creases; it swells a little on the pads and narrows at the joints.
        [lump(along(along(k, d0, l0 * .69), u0, r0 * .32), [r0 * .93, r0 * .72, l0 * .32], d0, u0),
          lump(along(along(p, d1, l1 * .5), u1, r1 * .30), [r1 * .95, r1 * .72, l1 * .42], d1, u1),
          lump(along(along(q, d2, l2 * .62), u2, r2 * .20), [r2 * .96, r2 * .76, l2 * .72], d2, u2)], u2, r3);
    });
    // The thumb lies beside the index finger, its nail turned outwards.
    const [off, rise] = pose.thumb, reach = (yaw: number, up: number): V => [Math.sin(yaw * RAD) * Math.cos(up * RAD), Math.sin(up * RAD), -Math.cos(yaw * RAD) * Math.cos(up * RAD)];
    const c: V = [20, 19, -18], t0 = reach(off + 7, 3), t1 = reach(off - 9, rise), t2 = reach(off - 21, rise + 4);
    const m = along(c, t0, 44), n = along(m, t1, 32), t = along(n, t2, 20.5), toward = (d: V): V => {const v: V = [-.80, .52, -.1], k = dot(v, d); return unit(along(v, d, -k));};
    const w1 = toward(t1), w2 = toward(t2);
    this.palm.push(bone(c, m, 14.5, 12));
    this.finger([bone(m, n, 11.6, 10.6, .95, w1), bone(n, t, 10.7, 8.6, .80, w2)],
      [lump(along(along(m, t1, 19), w1, 3), [10.4, 8.4, 11], t1, w1), lump(along(along(n, t2, 13), w2, 2.4), [10.4, 7.4, 14.5], t2, w2)], w2, 8.6);
    const [bow, lift] = pose.arm; this.armway = [Math.sin(bow * RAD) * -1, Math.sin(lift * RAD), Math.cos(bow * RAD) * Math.cos(lift * RAD)];
    // Flat and broad at the wrist, fuller towards the elbow, more so on the palm side.
    const w: V = [1, 20, 4], f = (d: number, y: number): V => {const p = along(w, this.armway, d); p[1] += y; return p;}, side = unit(cross(Y, this.armway));
    const wide = (p: V, s: number) => along(p, side, s);
    this.forearm.push(bone(wide(w, 11.5), wide(f(150, 1), 17), 16.5, 22), bone(wide(w, -11.5), wide(f(150, 1), -17), 16, 23), bone(f(26, 1), f(150, 4), 17, 27),
      bone(f(150, 4), f(280, 8), 28, 36));
    // The two tendons that stand out when the hand is held open.
    this.tendons.push(bone(along(f(-6, 14.6), side, -1), along(f(74, 14.5), side, -2), 3, 3.2), bone(along(f(-10, 13.4), side, 9), along(f(82, 14), side, 5), 3.2, 3.4));
  }

  private finger(bones: Cone[], pads: Pad[], up: V, r: number) {
    const last = bones.at(-1)!, dir = unit(sub(last.b, last.a)), mid = along(bones[0].a, sub(last.b, bones[0].a), .5);
    this.fingers.push({bones, pads, mid, far: Math.hypot(...sub(last.b, mid)) + 13});
    this.joints.push([...bones.map(b => b.a), last.b]);
    this.tips.push({at: last.b, dir, up, side: cross(dir, up), r});
  }

  /** Signed distance to the skin (mm), near it; roughly right farther away. */
  distance = (x: number, y: number, z: number) => {
    let body = 1e3, fingers = 1e3, thumb = 1e3;
    if (z > -125) for (const b of this.palm) body = smin(body, b.at(x, y, z), b instanceof Cone ? 9 : 11);
    if (z > -60) {
      let arm = 1e3; for (const b of this.forearm) arm = smin(arm, b.at(x, y, z), 13);
      if (z > -25) for (const b of this.tendons) arm = smin(arm, b.at(x, y, z), 6);
      body = smin(body, arm, 15);
    }
    for (let i = 0; i < 5; i++) {
      const f = this.fingers[i], m = f.mid, dx = x - m[0], dy = y - m[1], dz = z - m[2];
      if (dx * dx + dy * dy + dz * dz > (f.far + 16) ** 2) continue;
      let d = 1e3; for (const b of f.bones) d = smin(d, b.at(x, y, z), 4);
      for (const b of f.pads) d = smin(d, b.at(x, y, z), 5);
      if (i < 4) fingers = smin(fingers, d, 2.2); else thumb = d;
    }
    // The broad web of the thumb, and the skin between the fingers.
    return smin(smin(body, thumb, 15), fingers, 9);
  };
}

/** A mesh as bare numbers. */
export interface Meshed {position: Float32Array; index: Uint32Array; normal: Float32Array | null; tip?: Float32Array; bend?: Float32Array}

/**
 * Meshes the surface `f` = 0 (mm) inside a box with cells of `cell`: one vertex
 * in each cell it passes through, drawn onto it. It stops now and then, so that
 * the work can be spread over many pictures.
 */
export function* meshing(f: (x: number, y: number, z: number) => number, min: V, max: V, cell: number, finish = true): Generator<void, Meshed> {
  const [nx, ny, nz] = min.map((m, i) => Math.ceil((max[i] - m) / cell) + 1), row = nx, plane = nx * ny, value = new Float32Array(plane * nz).fill(NaN);
  const [ox, oy, oz] = min, node = (i: number, j: number, k: number) => {const q = i + row * j + plane * k, v = value[q]; return v === v ? v : value[q] = f(ox + i * cell, oy + j * cell, oz + k * cell);};
  const cells: number[] = [], positions: number[] = [], vertex = new Map<number, number>(), v = new Float64Array(8);
  const visit = (i: number, j: number, k: number) => {
    let inside = 0; for (let a = 0; a < 8; a++) if ((v[a] = node(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))) < 0) inside++;
    if (!inside || inside === 8) return;
    // The middle of where the cell's edges cross the surface.
    let x = 0, y = 0, z = 0, m = 0;
    for (let a = 0; a < 8; a++) for (let bit = 1; bit < 8; bit <<= 1) if (!(a & bit) && v[a] < 0 !== v[a | bit] < 0) {
      const t = v[a] / (v[a] - v[a | bit]); m++;
      x += bit === 1 ? t : a & 1; y += bit === 2 ? t : a >> 1 & 1; z += bit === 4 ? t : a >> 2;
    }
    vertex.set(i + row * j + plane * k, positions.length / 3); cells.push(i, j, k);
    positions.push(ox + (i + x / m) * cell, oy + (j + y / m) * cell, oz + (k + z / m) * cell);
  };
  // Blocks that lie well off the surface need no closer look; those near it are looked at again in eighths.
  const near = (i: number, j: number, k: number, size: number) => Math.abs(f(ox + (i + size / 2) * cell, oy + (j + size / 2) * cell, oz + (k + size / 2) * cell)) < size * cell * 1.5 + 2;
  const block = (I: number, J: number, K: number, size: number) => {
    if (I >= nx - 1 || J >= ny - 1 || K >= nz - 1) return;
    if (size === 1) return visit(I, J, K);
    if (!near(I, J, K, size)) return;
    const h = size / 2; for (let a = 0; a < 8; a++) block(I + (a & 1) * h, J + (a >> 1 & 1) * h, K + (a >> 2) * h, h);
  };
  for (let K = 0; K < nz - 1; K += 8) for (let J = 0; J < ny - 1; J += 8) {for (let I = 0; I < nx - 1; I += 8) block(I, J, K, 8); yield;}
  const index: number[] = [], step = [1, row, plane];
  for (let c = 0; c < cells.length; c += 3) {
    const q = cells[c] + row * cells[c + 1] + plane * cells[c + 2], here = value[q] < 0;
    for (let axis = 0; axis < 3; axis++) {
      if (value[q + step[axis]] < 0 === here) continue;
      const u = step[(axis + 1) % 3], w = step[(axis + 2) % 3], a = vertex.get(q), b = vertex.get(q - u), d = vertex.get(q - u - w), e = vertex.get(q - w);
      if (a === undefined || b === undefined || d === undefined || e === undefined) continue;
      if (here) index.push(a, b, d, a, d, e); else index.push(a, d, b, a, e, d);
    }
    if (c % 9000 === 0) yield;
  }
  const e = .35, normal = finish ? new Float32Array(positions.length) : null, g = [0, 0, 0];
  const slope = (x: number, y: number, z: number) => {g[0] = f(x + e, y, z) - f(x - e, y, z); g[1] = f(x, y + e, z) - f(x, y - e, z); g[2] = f(x, y, z + e) - f(x, y, z - e);};
  for (let v = 0; v < positions.length; v += 3) {
    const x = positions[v], y = positions[v + 1], z = positions[v + 2]; slope(x, y, z);
    const l2 = (g[0] ** 2 + g[1] ** 2 + g[2] ** 2) / (4 * e * e), step = Math.max(-cell * .4, Math.min(cell * .4, f(x, y, z) / Math.max(l2, .25))) / (2 * e);
    for (let a = 0; a < 3; a++) positions[v + a] -= g[a] * step;
    if (normal) {slope(positions[v], positions[v + 1], positions[v + 2]); normal.set(unit(g as V), v);}
    if (v % 1500 === 0) yield;
  }
  return {position: new Float32Array(positions), index: new Uint32Array(index), normal};
}
/** Both hands as they lie here; which of them, or (2) both as one body. */
export const work = (which: 0 | 1 | 2, cell: number) => which === 2 ? bothSolid(new HandShape(RIGHT), new HandShape(LEFT), cell) : handSkin(new HandShape(which ? LEFT : RIGHT), cell);
/** All of a generator's work at once. */
export function atOnce<T>(work: Generator<void, T>) {for (;;) {const s = work.next(); if (s.done) return s.value;}}

/** One hand, as it is seen: with the nearest finger tip's own coordinates for the nails, and how far out on which finger each point lies. */
export function* handSkin(shape: HandShape, cell: number): Generator<void, Meshed> {
  const {distance, tips, joints} = shape, g = yield* meshing((x, y, z) => Math.max(distance(x, y, z), z - ARM), [-85, -8, -205], [90, 80, ARM + 4], cell);
  const p = g.position, count = p.length / 3, tip = new Float32Array(p.length), bend = new Float32Array(count * 2), q: V = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
    let finger = 0, least = Infinity;
    for (let k = 0; k < 5; k++) {const a = tips[k].at, d = (x - a[0]) ** 2 + (y - a[1]) ** 2 + (z - a[2]) ** 2; if (d < least) {least = d; finger = k;}}
    const t = tips[finger], k = joints[finger][0], length = Math.hypot(...sub(t.at, k));
    q[0] = x - t.at[0]; q[1] = y - t.at[1]; q[2] = z - t.at[2];
    tip[i * 3] = dot(q, t.side) / t.r; tip[i * 3 + 1] = dot(q, t.dir); tip[i * 3 + 2] = dot(q, t.up) / t.r;
    const out = (k[2] - z) / length; bend[i * 2] = finger; bend[i * 2 + 1] = Math.max(0, Math.min(1.15, out));
    if (i % 3000 === 0) yield;
  }
  return {...g, tip, bend};
}

/** Half the distance between the two hands (mm): their edges touch. */
export const APART = 46;
/** Both hands with their sleeves as one closed body, to be stood on: right and left as they lie, the wrists at z = 0. */
export function* bothSolid(right: HandShape, left: HandShape, cell: number): Generator<void, Meshed> {
  const sleeve = [right, left].map((h, i) => {
    const a = h.armway, s = i ? -1 : 1, at = (d: number): V => [s * (APART + 1 + a[0] * d), 23 + a[1] * d, 4 + a[2] * d];
    return new Cone(at(CUFF + 34), at(CUFF + 170), 45, 48);
  });
  // A paw is wider than the furrows between the hands and between the fingers, and lies across them.
  const furrow = new Cone([0, 15, -84], [0, 15, -28], 9, 9), knuckles = new Cone([-72, 12, -112], [72, 12, -112], 10, 10);
  return yield* meshing((x, y, z) => {
    const skin = smin(x > 0 ? right.distance(x - APART, y, z) : left.distance(-x - APART, y, z), Math.min(furrow.at(x, y, z), knuckles.at(x, y, z)), 9);
    return z > 90 ? Math.min(skin, sleeve[0].at(x, y, z), sleeve[1].at(x, y, z)) : skin;
  }, [-190, -30, -205], [190, 125, 366], cell, false);
}
export type {V};

/** The part of a hand its map covers (mm), seen from above the palm. */
export const PLOT = {x0: -58, z0: -196, w: 144, d: 336};
