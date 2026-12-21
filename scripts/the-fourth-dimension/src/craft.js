// Stonecutting primitives. Dimensions in metres. Everything here becomes
// indexed meshes: no normal-map "bevels" or impostor columns.
import * as T from 'three';
import { V, pos, at, frame, Q, Y, X, Z, TAU, PI, H, sin, cos, clamp, seed, hypot } from './math.js';
export const LIME = 0,
  INK = 1,
  BRASS = 2,
  GOLD = 3,
  JOINT = 4,
  WHITE = 5,
  BRONZE = 6,
  ONYX = 7,
  LIGHT = 8,
  GLASS = 9,
  SLATE = 10,
  TRACE = 11,
  ENAMEL = 12,
  LIQUID = 13,
  SHELL = 14,
  DEW = 15,
  CALCITE = 16,
  GILD = 17,
  TURNED = 18,
  CABOCHON = 19,
  DROP = 20,
  SCREW = 21,
  SPAR = 22,
  NACRE = 23;
const vec = () => new T.Vector3();
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (v) => {
  const m = hypot(...v) || 1;
  return v.map((c) => c / m);
};
const diff = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const normal = (a, b, c) => {
  const [x, y, z] = diff(b, a),
    [u, v, w] = diff(c, a);
  return unit([y * w - z * v, z * u - x * w, x * v - y * u]);
};
const axes = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  signs = [-1, 1];
export class Craft {
  constructor(n = 179) {
    this.v = [];
    this.n = [];
    this.style = [];
    this.idx = [];
    this.matrix = new T.Matrix4();
    this.rng = seed(n);
    this.id = 0.5;
    this.shade = 1;
    this.station = 0;
  }
  // Only rigid placements and uniform scaling. Bake the local transform once.
  turn(m, cb) {
    const save = this.matrix;
    this.matrix = save.clone().multiply(m);
    cb(this);
    this.matrix = save;
    return this;
  }
  local(x, y, z, a, cb) {
    return this.turn(at(x, y, z, a), cb);
  }
  orient(p, q, cb) {
    return this.turn(frame(pos(p), q), cb);
  }
  zone(ao, fn) {
    const s = this.shade;
    this.shade *= ao;
    fn(this);
    this.shade = s;
    return this;
  }
  vert(p, n, k, shade = 1, station = this.station) {
    const m = this.matrix.elements,
      [x, y, z] = p,
      [u, v, w] = n,
      i = this.v.length / 3;
    this.v.push(
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14]
    );
    this.n.push(
      m[0] * u + m[4] * v + m[8] * w,
      m[1] * u + m[5] * v + m[9] * w,
      m[2] * u + m[6] * v + m[10] * w
    );
    this.style.push(k, this.id, this.shade * shade, station);
    return i;
  }
  quad(a, b, c, d, k, n = null, ao = null) {
    n = n || normal(a, b, c);
    const i = this.vert(a, n, k, ao ? ao[0] : 1);
    this.vert(b, n, k, ao ? ao[1] : 1);
    this.vert(c, n, k, ao ? ao[2] : 1);
    this.vert(d, n, k, ao ? ao[3] : 1);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    return this;
  }
  tri(a, b, c, k, n = null) {
    n = n || normal(a, b, c);
    this.idx.push(this.vert(a, n, k), this.vert(b, n, k), this.vert(c, n, k));
    return this;
  }
  // Chamfered ashlar: 6 faces, 12 bevels and 8 triangular corner facets.
  box(x, y, z, w, h, d, k = LIME, b = 0, seat = null) {
    this.id = this.rng();
    const p = [x, y, z],
      r = [w * 0.5, h * 0.5, d * 0.5];
    b = Math.min(b, Math.min(...r) * 0.94);
    const t = r.map((a) => a - b);
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3,
        l = (i + 2) % 3;
      for (const s of signs) {
        const n = axes[i].map((a) => a * s);
        const point = (u, v) => {
          const a = p.slice();
          a[i] += s * r[i];
          a[j] += s * u * t[j];
          a[l] += v * t[l];
          return a;
        };
        // In a stack of fitted courses the bed hides the entire underside.
        // Keep a narrow overlap under the upper stone but do not shade six
        // layers of unseen limestone across the entire overhead view.
        if (i === 1 && s > 0 && seat?.covered) {
          const corners = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ];
          const outer = corners.map(([u, v]) => point(u, v));
          const inner = corners.map(([u, v]) => point((u * seat.covered) / t[j], (v * seat.covered) / t[l]));
          for (let e = 0; e < 4; e++) {
            const next = (e + 1) % 4;
            this.quad(outer[e], outer[next], inner[next], inner[e], k, n);
          }
        } else if (!(i === 1 && s < 0 && seat?.bedded)) {
          this.quad(point(-1, -1), point(1, -1), point(1, 1), point(-1, 1), k, n);
        }
        if (!b) continue;
        for (const o of signs) {
          const e = (v, outer) => {
            const a = p.slice();
            a[i] += s * (outer ? r[i] : t[i]);
            a[j] += o * (outer ? t[j] : r[j]);
            a[l] += v * t[l];
            return a;
          };
          const m = [0, 0, 0];
          m[i] = s * 0.707107;
          m[j] = o * 0.707107;
          const a = e(-1, 1),
            b0 = e(-1, 0),
            c = e(1, 0),
            d0 = e(1, 1);
          if (s * o > 0) this.quad(a, b0, c, d0, k, m);
          else this.quad(d0, c, b0, a, k, m);
        }
      }
    }
    if (b)
      for (const u of signs)
        for (const v of signs)
          for (const o of signs) {
            const n = [u, v, o],
              a = n.map((s, i) => s * t[i] + p[i]);
            const end = (i) => {
              let c = a.slice();
              c[i] += b * n[i];
              return c;
            };
            this.tri(end(0), end(u * v * o > 0 ? 1 : 2), end(u * v * o > 0 ? 2 : 1), k, unit(n));
          }
    return this;
  }
  // A segmented lathe. Profile: [radius, height, optional material above,
  // optional local occlusion]. Sharp rings get separate normals.
  lathe(x, y, z, profile, k = BRASS, segments = 40, start = 0, end = TAU, flute = 0) {
    this.id = this.rng();
    for (let j = 1; j < profile.length; j++) {
      // Read explicit offsets. In some builds of JavaScriptCore the hot
      // destructuring path over mixed 2-, 3- and 4-field rows fails.
      const lo = profile[j - 1],
        hi = profile[j];
      const r0 = lo[0],
        h0 = lo[1],
        code = lo[2] ?? k,
        a0 = lo[3] ?? 1;
      const r1 = hi[0],
        h1 = hi[1],
        a1 = hi[3] ?? 1;
      if (r0 === r1 && h0 === h1) continue;
      const len = hypot(r1 - r0, h1 - h0),
        ny = (r0 - r1) / len,
        nr = (h1 - h0) / len;
      for (let i = 0; i <= segments; i++) {
        const a = start + ((end - start) * i) / segments,
          c = cos(a),
          s = sin(a);
        const f = flute * (cos(a * 24) - 1),
          q = (flute * 24 * sin(a * 24)) / Math.max(0.1, r0);
        const n = unit([nr * (s + q * c), ny, nr * (c - q * s)]);
        const b = this.vert([x + (r0 + f) * s, y + h0, z + (r0 + f) * c], n, code, a0, r0 + 0.27 * h0);
        this.vert([x + (r1 + f) * s, y + h1, z + (r1 + f) * c], n, code, a1, r1 + 0.27 * h1);
        if (i) this.idx.push(b - 2, b, b + 1, b - 2, b + 1, b - 1);
      }
    }
    return this;
  }
  drum(x, y, z, r, h, k = LIME, b = 0.006, seg = 40) {
    const g = Math.min(h * 0.4, r * 0.4, b);
    return this.lathe(
      x,
      y,
      z,
      [
        [0, 0],
        [r - g, 0],
        [r, g],
        [r, h - g],
        [r - g, h],
        [0, h],
      ],
      k,
      seg
    );
  }
  // Rotation-minimising frame: tubular conduits, raised wire and inlays.
  line(ps, rad, k = BRASS, steps = 8, cap = true) {
    if (ps.length < 2) return this;
    this.id = this.rng();
    let normal = V(),
      prev = V(),
      next = V(),
      d = V(),
      bin = V(),
      p = V(),
      pt = V(),
      nn = V();
    const points = ps.map(pos);
    let length = 0,
      travel = 0;
    if (k === TRACE) for (let j = 1; j < points.length; j++) length += points[j].distanceTo(points[j - 1]);
    for (let i = 0; i < points.length; i++) {
      if (k === TRACE && i) travel += points[i].distanceTo(points[i - 1]);
      p.copy(points[i]);
      prev.copy(points[Math.max(0, i - 1)]);
      next.copy(points[Math.min(i + 1, points.length - 1)]);
      d.subVectors(next, prev).normalize();
      if (!i || Math.abs(normal.dot(d)) > 0.995) normal.copy(Math.abs(d.y) < 0.87 ? Y : X);
      bin.crossVectors(d, normal).normalize();
      normal.crossVectors(bin, d).normalize();
      const r = typeof rad === 'function' ? rad(i, points.length) : rad;
      const base = this.v.length / 3;
      for (let j = 0; j < steps; j++) {
        const a = (TAU * j) / steps;
        nn.copy(normal).multiplyScalar(cos(a)).addScaledVector(bin, sin(a));
        pt.copy(p).addScaledVector(nn, r);
        const q = this.vert(pt.toArray(), nn.toArray(), k, 1, k === TRACE ? travel / length : this.station);
        if (i) {
          const l = base + ((j + 1) % steps);
          this.idx.push(q - steps, l - steps, l, q - steps, l, q);
        }
      }
      if (cap && (!i || i === points.length - 1)) {
        for (let j = 1; j < steps - 1; j++)
          this.idx.push(base, base + (i ? j : j + 1), base + (i ? j + 1 : j));
      }
    }
    return this;
  }
  rod(a, b, r, k = BRASS, seg = 10) {
    return this.line([a, b], r, k, seg);
  }
  ball(x, y, z, rx, ry = rx, rz = rx, k = BRASS, n = 24, m = Math.round(n * 0.6)) {
    this.id = this.rng();
    for (let j = 0; j <= m; j++) {
      const t = (PI * j) / m,
        sy = -cos(t),
        cr = sin(t);
      for (let i = 0; i < n; i++) {
        const a = (TAU * i) / n,
          s = sin(a) * cr,
          c = cos(a) * cr;
        const b = this.vert([x + rx * s, y + ry * sy, z + rz * c], unit([s / rx, sy / ry, c / rz]), k);
        if (j) {
          const u = i === n - 1 ? b + 1 - n : b + 1;
          this.idx.push(b - n, u - n, u, b - n, u, b);
        }
      }
    }
    return this;
  }
  // Radial voussoir courses in XY, extruded in Z.
  arch(x, y, z, inner, outer, depth, start = 0, end = PI, k = LIME, seg = 24) {
    this.id = this.rng();
    const p = (r, a, s) => [x + cos(a) * r, y + sin(a) * r, z + s * depth * 0.5];
    for (let j = 0; j < seg; j++) {
      const a = start + ((end - start) * j) / seg,
        b = start + ((end - start) * (j + 1)) / seg;
      const I = p(inner, a, 1),
        J = p(inner, b, 1),
        K = p(outer, b, 1),
        L = p(outer, a, 1);
      const i = p(inner, a, -1),
        l = p(outer, a, -1),
        j0 = p(inner, b, -1),
        q = p(outer, b, -1);
      this.quad(I, L, K, J, k);
      this.quad(i, j0, q, l, k);
      this.quad(i, I, J, j0, k);
      this.quad(L, l, q, K, k);
      if (j === 0) this.quad(i, l, L, I, k);
      if (j === seg - 1) this.quad(J, K, q, j0, k);
    }
    return this;
  }
  ring(x, y, z, r, t, k = BRASS, steps = 64, profile = 6, a = 0, b = TAU) {
    return this.line(
      Array.from({ length: steps + 1 }, (_, i) => [
        x + r * sin(a + ((b - a) * i) / steps),
        y,
        z + r * cos(a + ((b - a) * i) / steps),
      ]),
      t,
      k,
      profile,
      false
    );
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setIndex(this.idx);
    g.setAttribute('position', new T.Float32BufferAttribute(this.v, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aStyle', new T.Float32BufferAttribute(this.style, 4));
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat) {
    return new T.Mesh(this.geometry(), mat);
  }
}
// A cell is the unit of coarse culling. Keep the high-frequency, close-only
// geometry in separate batches; visibility is evaluated for EACH virtual eye.
export function build(
  room,
  name,
  make,
  { range = 0, cast = true, group = room.scene, material = room.mat, order = 0 } = {}
) {
  const c = new Craft(name.split('').reduce((a, b) => (a * 31 + b.charCodeAt(0)) | 0, 0));
  make(c);
  if (!c.idx.length) return;
  const mesh = c.mesh(material);
  mesh.name = name;
  mesh.renderOrder = order;
  mesh.userData.range = range;
  mesh.userData.cast = cast;
  mesh.userData.stonework = cast || /^(Bookmatched door|Occluded order|Weighing spindle)/.test(name);
  group.add(mesh);
  if (range) room.small.push(mesh);
  return mesh;
}
