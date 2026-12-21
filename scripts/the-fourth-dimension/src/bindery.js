// The small and large pages remain two entrances to *this* room. No
// thumbnail cameras or book-specific levels. Selection removes one actual
// spine from its shelf; the same binding, dye and press mark travel with it.
import * as T from 'three';
import { Leaves } from './paper.js';
import { DriveTrain } from './inertia.js';
import { leafToken } from './exlibris.js';
import { V, X, Z, Q, PI, H, TAU, sin, clamp, mix, smooth, seed, at } from './math.js';
import { Craft, BRASS, BRONZE, ONYX, INK, GOLD, TURNED, CABOCHON, ENAMEL, GILD } from './craft.js';
import { ticks, astral } from './ornament.js';
import {
  next,
  shift,
  scale,
  fit,
  pair,
  placeMoving,
  OXBLOOD,
  PETROL,
  WALNUT,
  VELLUM,
  INDIGO,
} from './slices.js';
const dyes = [OXBLOOD, PETROL, INDIGO, WALNUT],
  axis = 1.376;
export const lectern = V(2.72, 0, 2.18),
  imprint = V(2.72, 0, -13.64);
const backGrid = new T.Box3(V(-0.489, 0, -0.57), V(0.489, 1, 0.55));
function shelf(c, x, y, z, a) {
  c.local(x, y, z, a, () => {
    c.box(0, 1.819, -0.298, 3.43, 3.651, 0.106, WALNUT);
    c.box(0, 0.109, -0.02, 3.48, 0.22, 0.708, WALNUT, 0.023);
    c.box(0, 0.214, 0.264, 3.49, 0.032, 0.125, BRASS, 0.006);
    for (let row = 0; row < 9; row++) {
      const h = 0.264 + row * 0.403;
      c.box(0, h, -0.042, 3.46, 0.042, 0.587, WALNUT);
      c.box(0, h + 0.006, 0.249, 3.46, 0.028, 0.036, BRASS);
    }
    for (let s of [-1, 1]) {
      c.box(s * 1.704, 1.89, 0, 0.115, 3.41, 0.574, WALNUT, 0.008);
      c.box(s * 1.704, 1.89, 0.292, 0.041, 3.41, 0.044, BRASS);
    }
    c.box(0, 3.606, -0.03, 3.51, 0.18, 0.766, WALNUT, 0.018);
    c.box(0, 3.549, 0.352, 3.52, 0.012, 0.042, GOLD);
    c.box(0, 3.623, 0.352, 0.57, 0.102, 0.035, BRASS, 0.01);
    for (let i = -1; i <= 1; i++) c.box(i * 0.097, 3.623, 0.37, 0.023, 0.053, 0.009, ENAMEL);
  });
}
// A slightly bowed spine, headbands, a foil line and a square label.
// The gilt details are raised, rather than sprayed on the wood around it.
function spine(k, heavy) {
  const c = new Craft(k);
  const p = [
    [-0.489, -0.57],
    [-0.489, 0.379],
    [-0.416, 0.493],
    [0, 0.535],
    [0.416, 0.493],
    [0.489, 0.379],
    [0.489, -0.57],
  ];
  for (let i = 1; i < p.length; i++) {
    const [x0, z0] = p[i - 1],
      [x, z] = p[i];
    c.quad([x0, 0, z0], [x, 0, z], [x, 1, z], [x0, 1, z0], k);
    c.tri([x0, 1, z0], [x, 1, z], [0, 1, -0.57], VELLUM);
    c.tri([x, 0, z], [x0, 0, z0], [0, 0, -0.57], k);
  }
  for (let i = 0; i < 2; i++)
    c.quad([-0.48, i, -0.569], [0.48, i, -0.569], [0.48, i, -0.522], [-0.48, i, -0.522], k);
  for (const y of heavy ? [0.071, 0.139, 0.591, 0.827, 0.926] : [0.097, 0.592, 0.812, 0.906]) {
    const h = y > 0.9 ? 0.031 : 0.013;
    c.quad(
      [-0.434, y, 0.543],
      [0.434, y, 0.543],
      [0.434, y + h, 0.543],
      [-0.434, y + h, 0.543],
      y === 0.139 ? BRONZE : BRASS
    );
  }
  c.quad(
    [-0.376, 0.621, 0.543],
    [0.376, 0.621, 0.543],
    [0.376, 0.787, 0.543],
    [-0.376, 0.787, 0.543],
    heavy ? ENAMEL : WALNUT
  );
  for (let i = 0; i < 3; i++) {
    const w = [0.183, 0.276, 0.14][i],
      y = 0.658 + i * 0.041;
    c.quad([-w, y, 0.551], [w, y, 0.551], [w, y + 0.012, 0.551], [-w, y + 0.012, 0.551], GOLD);
  }
  c.quad([-0.17, 0.367, 0.541], [0, 0.296, 0.541], [0.17, 0.367, 0.541], [0, 0.438, 0.541], GILD);
  return c.geometry();
}
function shelving(b) {
  const c = b.c,
    rng = seed(71709),
    volumes = (b.volumes = []),
    clusters = Array.from({ length: 8 }, () => []),
    stacks = (b.stacks = []);
  c.make('The east and west catalogues', (o) => {
    for (let side of [-1, 1]) {
      const a = -side * H,
        x = side * 9.05;
      for (let tier = 0; tier < 3; tier++) {
        const y = tier * 3.754;
        for (let bay = 0; bay < 7; bay++) {
          const z = -10.515 + bay * 3.505;
          shelf(o, x, y, z, a);
          for (let row = 0; row < 8; row++) {
            let u = -1.643,
              h0 = 0.236 + 0.079 * rng();
            const tint = Math.floor(rng() * 4);
            while (u < 1.538) {
              const w = 0.083 + 0.114 * rng();
              if (u + w > 1.636) break;
              const rr = rng(),
                k = rr < 0.56 ? tint : Math.floor(rng() * 4),
                type = k + (rng() < 0.55 ? 0 : 4);
              const h = clamp(h0 + rng() * 0.073, 0.191, 0.351),
                thick = 0.271 + rng() * 0.104;
              const center = V(u + w * 0.5, 0.286 + 0.403 * row, 0.017 + 0.052 * rng()).applyMatrix4(
                at(x, y, z, a)
              );
              const matrix = at(...center.toArray(), a + (rng() - 0.5) * 0.067).scale(V(w, h, thick));
              const rec = {
                matrix,
                center,
                side,
                a,
                id: volumes.length + 1,
                dye: dyes[k],
                j: clusters[type].length,
                bay,
                tier,
                row,
              };
              clusters[type].push(rec);
              volumes.push(rec);
              u += w + 0.004 + rng() * 0.014;
            }
          }
          if (tier) {
            o.box(side * 8.21, y - 0.079, z, 1.977, 0.17, 3.51, WALNUT, 0.009);
            o.rod([side * 7.32, y + 0.907, z - 1.76], [side * 7.32, y + 0.907, z + 1.76], 0.039, BRASS, 10);
            o.box(side * 7.324, y + 0.238, z, 0.044, 0.067, 3.52, WALNUT);
            for (let i = 0; i < 8; i++) {
              const u = z - 1.75 + i * 0.438;
              o.box(side * 7.32, y + 0.45, u, 0.036, 0.923, 0.036, BRASS);
              o.box(side * 7.32, y + 0.581, u, 0.072, 0.127, 0.072, WALNUT);
            }
          }
        }
        o.box(side * 9.05, y + 3.713, 0, 1.214, 0.116, 24.786, BRONZE, 0.018);
      }
      for (let j = 0; j < 2; j++) {
        const z = (j ? -6.3 : 6.3) + side * 1.71;
        for (let i = 0; i < 2; i++)
          o.rod([side * 7.077, 0.01, z + i * 0.678], [side * 8.584, 3.82, z + i * 0.678], 0.051, WALNUT);
        for (let i = 0; i < 11; i++) {
          const h = 0.181 + i * 0.327,
            x = side * (7.077 + 0.395 * h);
          o.rod([x, h, z], [x, h, z + 0.678], 0.022, BRASS, 8);
        }
      }
    }
  });
  clusters.forEach((books, k) => {
    const stack = new T.InstancedMesh(spine(dyes[k % 4], k >= 4), c.mat, books.length);
    stack.name = 'The catalogue · case ' + (k + 1);
    stack.userData.cast = true;
    stack.userData.volumes = books;
    books.forEach((rec, j) => {
      rec.stack = stack;
      stack.setMatrixAt(j, rec.matrix);
    });
    stack.computeBoundingSphere();
    stacks.push(stack);
    c.r.scene.add(stack);
    c.add(stack, [-9.6, 9.6]);
  });
}
function stamp(c, kind, back = false) {
  const k = kind;
  c.box(0, 1.706, -0.193, 2.733, 3.47, 0.146, k, 0.049);
  for (let s of [-1, 1]) {
    c.box(s * 1.318, 1.703, -0.145, 0.079, 3.396, 0.116, k, 0.015);
    for (let y of [0.074, 3.314]) c.box(s * 1.269, y, -0.136, 0.17, 0.153, 0.086, BRASS, 0.019);
  }
  // A recessed, stepped paper window. The backing stops behind the
  // threshold; when unbound the doorway has a completely clear sill.
  for (const s of [-1, 1]) {
    c.box(s * 1.175, 1.655, -0.062, 0.213, 3.317, 0.136, VELLUM, 0.016);
    c.box(s * 1.084, 1.646, 0.012, 0.036, 3.258, 0.029, GOLD, 0.007);
    c.box(s * 1.122, 1.653, 0.004, 0.013, 3.201, 0.011, k);
    for (let i = 0; i < 17; i++)
      c.box(s * 1.206, 0.18 + i * 0.181, 0.008, i % 4 ? 0.053 : 0.115, 0.007, 0.009, BRASS);
  }
  c.box(0, 3.254, -0.061, 2.411, 0.174, 0.136, VELLUM, 0.012);
  c.box(0, 3.183, 0.012, 2.204, 0.041, 0.035, BRASS, 0.006);
  c.box(0, 0, -0.021, 2.704, 0.018, 0.122, GOLD, 0.006);
  if (!back) {
    c.box(0, 1.655, -0.046, 2.399, 3.258, 0.126, VELLUM, 0.023);
    c.orient([0, 1.724, 0.042], Q(X, H), () => {
      for (const r of [0.361, 0.446, 0.764, 0.801, 0.996])
        c.ring(0, 0, 0, r, 0.009, r < 0.5 ? BRONZE : BRASS, 72, 5);
      ticks(c, 0, 0, 0, 0.93, 72, 0.078, BRONZE);
      for (let i = 0; i < 8; i++)
        c.local(0, 0, 0, (i * TAU) / 8, () => {
          c.line(
            [
              [0, 0, 0.297],
              [0.111, 0, 0.443],
              [0, 0, 0.792],
              [-0.111, 0, 0.443],
              [0, 0, 0.297],
            ],
            0.009,
            GOLD,
            5
          );
          c.box(0, 0, 0.825, 0.066, 0.026, 0.066, k, 0.009);
        });
      c.drum(0, -0.008, 0, 0.275, 0.039, k, 0.009);
      c.drum(0, 0.017, 0, 0.171, 0.021, BRASS, 0.005);
      c.ball(0, 0.04, 0, 0.113, 0.045, 0.113, CABOCHON, 24, 10);
    });
    for (let i = 0; i < 3; i++)
      c.box(0, 0.528 - 0.083 * i, 0.027, [0.956, 1.312, 0.624][i], 0.017, 0.013, BRONZE, 0.002);
  }
  // External tooling, visible both closed and when walking around the book.
  c.orient([0, 1.707, -0.269], Q(X, -H), () => {
    for (let i = 0; i < 3; i++) {
      const x = 1.204 - 0.035 * i,
        y = 1.577 - 0.035 * i;
      c.line(
        [
          [-x, 0, -y],
          [x, 0, -y],
          [x, 0, y],
          [-x, 0, y],
          [-x, 0, -y],
        ],
        0.006,
        GOLD,
        4
      );
    }
    astral(c, 0, 0, 0, 0.881, GILD);
    c.ring(0, 0, 0, 0.693, 0.006, GOLD, 64);
    for (let i = 0; i < 4; i++)
      c.local(0, 0, 0, i * H, () => {
        c.line(
          [
            [0, 0, 0.31],
            [0.204, 0, 0.578],
            [0, 0, 0.966],
            [-0.204, 0, 0.578],
            [0, 0, 0.31],
          ],
          0.021,
          GOLD,
          6
        );
      });
  });
}
function hub(c) {
  c.drum(-axis, -0.02, 0, 0.137, 3.444, BRONZE, 0.044, 32);
  for (let i = 0; i < 10; i++) {
    const y = 0.103 + i * 0.352;
    c.drum(-axis, y, 0, 0.152, 0.104, TURNED, 0.02, 24);
    c.ring(-axis, y + 0.051, 0, 0.152, 0.006, GOLD, 26, 5);
  }
  c.drum(-axis, 3.397, 0, 0.106, 0.038, BRASS);
}
function base(c) {
  c.drum(0, 0.005, 0, 0.623, 0.113, INK, 0.016);
  c.drum(0, 0.097, 0, 0.546, 0.067, BRASS, 0.009);
  c.drum(0, 0.142, 0, 0.31, 0.717, ONYX, 0.029);
  for (let i = 0; i < 16; i++)
    c.local(0, 0, 0, (i * TAU) / 16, () => c.rod([0, 0.161, 0.313], [0, 0.861, 0.313], 0.008, BRASS, 6));
  c.lathe(
    0,
    0,
    0,
    [
      [0.298, 0.763],
      [0.336, 0.81],
      [0.341, 0.826],
      [0.427, 0.854],
      [0.486, 0.918],
      [0.487, 0.948],
    ],
    BRASS,
    40
  );
  c.box(0, 0.97, 0, 2.151, 0.102, 0.71, WALNUT, 0.022);
  c.box(0, 0.974, 0, 2.16, 0.016, 0.716, GOLD, 0.004);
}
function inscribe(c) {
  // Ten binary punches remain the same through the two apertures.
  for (let i = 0; i < 14; i++) c.box((i - 6.5) * 0.096, 3.261, 0.016, 0.041, 0.067, 0.016, VELLUM);
}
function tint(mesh, rec) {
  const attr = mesh.geometry.getAttribute('aStyle');
  const hue = mesh.userData.hue || OXBLOOD;
  for (let i = 0; i < attr.count; i++) if (attr.getX(i) === hue) attr.setX(i, rec.dye);
  attr.needsUpdate = true;
  mesh.userData.hue = rec.dye;
}
function punch(mesh, id) {
  const g = mesh.geometry,
    a = g.getAttribute('aStyle'),
    p = g.getAttribute('position');
  for (let i = 0; i < a.count; i++) {
    const bit = Math.round(6.5 + p.getX(i) / 0.096);
    a.setX(i, (id >> bit) & 1 ? ENAMEL : BRASS);
  }
  a.needsUpdate = true;
}
const under = shift(0, -3000, 0);
function mark(rec, pulled) {
  rec.stack.setMatrixAt(rec.j, pulled ? under : rec.matrix);
  rec.stack.instanceMatrix.needsUpdate = true;
}
export class Bindery {
  constructor(host, c) {
    this.host = host;
    this.c = c;
    shelving(this);
    this.desk = c.make('A retracting desk', base, { motion: true });
    this.page = c.make(
      'Recto',
      (o) => {
        stamp(o, OXBLOOD, true);
        hub(o);
      },
      { motion: true }
    );
    this.flap = c.make('Verso', (o) => stamp(o, OXBLOOD), { motion: true });
    this.glyphs = c.make('The register', inscribe, { motion: true, contact: false });
    this.great = [this.page, this.flap, this.glyphs].map((o) => {
      const m = new T.Mesh(o.geometry, o.material);
      m.matrixAutoUpdate = false;
      m.frustumCulled = false;
      m.name = o.name + ' · triple folio';
      m.userData = { ...o.userData };
      c.r.scene.add(m);
      c.add(m);
      return m;
    });
    this.marks = [];
    for (let j = 0; j < 2; j++) {
      const m = new T.Mesh(new T.BufferGeometry(), c.mat);
      m.name = 'Ex libris ' + j;
      m.userData.cast = false;
      m.frustumCulled = false;
      m.matrixAutoUpdate = false;
      this.marks.push(m);
      c.add(m);
      c.r.scene.add(m);
    }
    this.paper = new Leaves(c, axis);
    this.spine = new DriveTrain();
    this.reach = new DriveTrain();
    this.p = host.ports;
    this.reset();
  }
  reset() {
    this.spine.reset();
    this.reach.reset();
    this.paper.reset();
    this.fly = 1;
    this.width = this.wantWidth = 0;
    this.open = this.wantOpen = 0;
    this.depth = 0;
    this.choose(
      this.volumes.find((b) => b.side === 1 && b.bay === 4 && b.tier === 0 && b.row === 3),
      true
    );
  }
  pick(ray) {
    // Intersect the actual size, tilt and position of each spine. At any
    // one shelf only the bindings along a narrow ray need the exact test.
    let best = Infinity,
      book = null;
    const inv = new T.Matrix4(),
      q = new T.Ray(),
      v = V();
    for (const side of [-1, 1]) {
      const dot = ray.direction.x * side;
      if (dot <= 0.006) continue;
      const d = (8.85 * side - ray.origin.x) / ray.direction.x;
      if (d < -0.26 || d > 43) continue;
      const p = ray.at(d, V()),
        margin = 0.252 / dot;
      for (const b of this.volumes) {
        if (
          b.side !== side ||
          b === this.book ||
          Math.abs(p.z - b.center.z) > 0.146 + margin ||
          Math.abs(p.y - b.center.y) > 0.382 + margin
        )
          continue;
        q.copy(ray).applyMatrix4(inv.copy(b.matrix).invert());
        if (!q.intersectBox(backGrid, v)) continue;
        v.applyMatrix4(b.matrix);
        if (!this.c.contains(v.x)) continue;
        const gap = ray.origin.distanceTo(v);
        if (gap < best) {
          book = b;
          best = gap;
        }
      }
    }
    if (!book) return;
    // Don't select through a ladder, reading desk, railing or a pier.
    const cast = new T.Raycaster(ray.origin, ray.direction, 0.008, best - 0.003);
    const solids = this.c.r.scene.children.filter((m) => m.visible && m.userData.stonework);
    const obstruction = cast.intersectObjects(solids, false).find(({ point: p, object: m }) => {
      const h = m.userData.interval;
      return !h || (p.x >= h.x && p.x < h.y);
    });
    if (!obstruction)
      return {
        d: best,
        action: () => {
          this.choose(book);
          const a = this.host.app;
          if (this.book === book && !a.gentle && a.pose.p.distanceTo(lectern) > 1.78)
            this.host.look(lectern.clone().add(V(0, 1.604, 0)));
        },
      };
  }
  choose(book, init = false) {
    if (!book || (!init && !this.safe())) return;
    if (this.book) mark(this.book, false);
    this.book = book;
    mark(book, true);
    for (const o of [this.page, this.flap]) tint(o, book);
    punch(this.glyphs, book.id);
    const token = leafToken(book.id);
    for (const m of this.marks) {
      if (m.geometry !== token) m.geometry.dispose();
      m.geometry = token;
    }
    if (!init) {
      this.paper.reset();
      this.spine.reset();
      this.reach.reset();
      this.wantOpen = 1;
      this.open = 0;
      this.fly = 0;
      this.width = this.wantWidth = 0;
      this.host.fx('leaf', book.center, 0.13, { rate: 1.37 });
    }
    this.paint();
  }
  next() {
    const k = this.volumes.length;
    for (let i = 0; i < k; i++) {
      const book = this.volumes[(this.book.id + 761 + i) % k];
      if (this.c.contains(book.center.x)) {
        this.choose(book);
        break;
      }
    }
  }
  safe() {
    if (this.host.atGate([this.p.folio, this.p.frontispiece], 1.16)) {
      this.host.say('Step clear of the binding first.');
      return false;
    }
    if (!this.present()) {
      this.host.say('Centre the library on the lift dial.');
      return false;
    }
    return true;
  }
  present() {
    return this.c.contains(lectern.x, 1.303) && this.c.contains(imprint.x, 3.27);
  }
  toggle() {
    if (!this.safe()) return;
    if (this.wantWidth) this.wantWidth = 0;
    else this.wantOpen = +!this.wantOpen;
    this.paper.impulse(this.wantOpen ? 1.21 : -1.18);
    this.host.fx('leaf', lectern, 0.16);
  }
  unfold() {
    if (!this.safe()) return;
    this.wantOpen = 1;
    this.wantWidth = 1;
    this.host.fx('masonry', lectern, 0.094, { rate: 1.306, duration: 1.3 });
  }
  tick(dt) {
    let changed = true;
    if (this.fly < 1) this.fly = next(this.fly, 1, 0.645, dt);
    else if (this.wantWidth < this.width) this.width = clamp(this.reach.advance(this.width, 0, 1.131, dt, 9.1));
    else if (this.wantOpen !== this.open)
      this.open = clamp(this.spine.advance(this.open, this.wantOpen, 1.033, dt, 7.07));
    else if (this.wantWidth > this.width) this.width = clamp(this.reach.advance(this.width, 1, 0.966, dt, 8.1));
    else changed = false;
    this.paper.step(this, dt);
    if (changed) this.paint();
    else this.apertures();
  }
  apertures() {
    const on = this.present() && this.open > 0.019 && this.fly === 1;
    const { folio: g, frontispiece: r } = this.p;
    g.enabled = r.enabled = on;
    g.passable = r.passable = on && this.width === 1 && this.open === 1;
  }
  paint() {
    const t = smooth(0, 1, this.width),
      s = mix(0.328, 1, t),
      y = 1.041 * (1 - t),
      x = lectern.x;
    const g = this.p.folio,
      big = this.p.frontispiece;
    const p = V(x, y, lectern.z),
      f = smooth(0, 1, this.fly);
    let normal = shift(x, y, p.z).multiply(scale(s));
    if (f < 1) {
      const b = this.book;
      const t = 1 - f,
        st = b.center;
      const v = st.clone().lerp(p, f);
      v.y += sin(PI * f) * 1.84;
      v.x -= b.side * 0.55 * sin(PI * Math.sqrt(f));
      normal = at(...v.toArray(), b.a * t - H * t)
        .multiply(new T.Matrix4().makeRotationZ(t * 0.21))
        .multiply(scale(mix(0.086, s, f)));
    }
    const large = shift(...imprint.toArray()).multiply(scale(3));
    const r = PI * (1 - smooth(0, 1, this.open));
    // A closed cover has its tooled outside facing the reader. Hinge
    // outwards (+Z) about the long edge, not through the back of the page.
    const turn = shift(-axis, 0, 0.053)
      .multiply(at(0, 0, 0, r))
      .multiply(shift(-axis, 0, 0));
    this.paper.place(normal, large, this.open);
    placeMoving(this.page, normal);
    placeMoving(this.glyphs, normal);
    placeMoving(this.flap, normal.clone().multiply(turn));
    placeMoving(this.marks[0], normal.clone().multiply(turn));
    placeMoving(this.marks[1], large.clone().multiply(turn));
    placeMoving(this.great[0], large);
    placeMoving(this.great[1], large.clone().multiply(turn));
    placeMoving(this.great[2], large);
    const y0 = 1.072 * smooth(0, 0.88, this.width);
    placeMoving(this.desk, shift(x - 0.376, -y0, p.z - 0.061));
    this.desk.userData.part = this.width < 0.88;
    fit(g, p.clone().add(V(0, 0.01 * s, 0)), 2.14 * s, 3.16 * s);
    pair(g, big);
    this.apertures();
    this.host.dirty();
  }
  get state() {
    return {
      id: this.book.id,
      total: this.volumes.length,
      open: this.open,
      width: this.width,
      fly: this.fly,
      depth: this.depth,
      ratio: this.p.folio.ratio,
      passable: this.p.folio.passable,
      paper: this.paper.air.x,
      deflection: this.paper.peak,
    };
  }
}
