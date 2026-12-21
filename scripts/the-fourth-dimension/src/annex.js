// A long lantern roof above a stationary stone cage. The material between
// its ribs is cut from consecutive finite W chambers, not cross-faded.
import * as T from 'three';
import { V, X, Y, H, Q, PI, TAU, sin, cos, clamp, smooth } from './math.js';
import { build, INK, LIME, ONYX, WHITE, BRONZE, BRASS, GOLD, ENAMEL, TURNED } from './craft.js';
import { arcade, tiles, ticks, astral, column } from './ornament.js';
import {
  moving,
  Course,
  placeMoving,
  shift,
  next,
  turn,
  dialOrigin,
  vestibule,
  meridianWidth,
  meridianHeight,
  fit,
  pair,
} from './slices.js';
import { Drive } from './tide.js';
import { Tap, bench } from './lathe.js';
import { Bindery, lectern } from './bindery.js';
import { Organ, clavier } from './harmonics.js';
const width = meridianWidth,
  high = meridianHeight;
function jamb(c) {
  for (const s of [-1, 1]) {
    const x = width * 0.5 + 0.097;
    c.box(x * s, high * 0.5, 0, 0.193, high, 0.322, ONYX, 0.016);
    c.box((x - 0.084) * s, high * 0.5, 0.002, 0.022, high, 0.362, BRASS, 0.005);
    c.box((x + 0.058) * s, high * 0.5, 0.003, 0.033, high - 0.38, 0.338, BRONZE, 0.004);
    for (const h of [0.113, high - 0.117]) c.box(x * s, h, 0, 0.218, 0.22, 0.38, BRONZE, 0.011);
    for (let i = 0; i < 41; i++) {
      const y = 0.285 + i * 0.068;
      for (const k of [-1, 1]) c.box(x * s, y, k * 0.163, i % 5 ? 0.031 : 0.092, 0.005, 0.009, GOLD);
    }
  }
  c.box(0, high + 0.117, 0, width + 0.447, 0.237, 0.343, ONYX, 0.021);
  c.box(0, high + 0.026, 0, width + 0.13, 0.029, 0.381, GOLD, 0.005);
  c.box(0, high + 0.269, 0, width + 0.501, 0.071, 0.421, BRONZE, 0.007);
  for (const s of [-1, 1])
    c.orient([0, high + 0.193, 0.181 * s], Q(X, s * H), () => {
      c.drum(0, 0, 0, 0.217, 0.042, TURNED, 0.006, 48);
      c.drum(0, 0.039, 0, 0.189, 0.016, ENAMEL, 0.006, 48);
      for (const r of [0.153, 0.119, 0.063]) c.ring(0, 0.058, 0, r, 0.005, GOLD, 36, 5);
      for (let i = 0; i < 3; i++)
        c.local(0, 0.062, 0, (TAU * i) / 3, () => c.ball(0, 0, 0.116, 0.019, 0.009, 0.019, BRASS, 12, 6));
    });
  c.box(0, 0.005, 0, width + 0.008, 0.014, 0.406, BRONZE, 0.003);
  c.box(0, 0.014, 0.187, width, 0.008, 0.017, GOLD);
  c.box(0, 0.014, -0.187, width, 0.008, 0.017, GOLD);
}
function shutter(c) {
  c.box(0, high * 0.5, 0, width, high, 0.167, LIME, 0.011);
  for (const side of [-1, 1]) {
    c.local(0, 1.633, 0, side < 0 ? PI : 0, () => {
      for (const x of [-0.839, -0.767, 0.767, 0.839]) c.box(x, 0, 0.087, 0.008, 3.136, 0.009, BRONZE, 0.002);
      for (const y of [-1.487, 1.487]) c.box(0, y, 0.087, 1.556, 0.021, 0.012, BRASS, 0.002);
      c.orient([0, 0, 0.094], Q(X, H), () => {
        c.drum(0, -0.01, 0, 0.582, 0.033, ONYX, 0.006, 64);
        astral(c, 0, 0.031, 0, 0.531, GOLD);
        for (const r of [0.59, 0.633, 0.646]) c.ring(0, 0, 0, r, 0.004, BRASS, 64, 5);
        for (const s of [-1, 1]) c.box(0, 0, s * 1.07, 0.029, 0.016, 0.846, GOLD, 0.002);
      });
    });
  }
}
function hall(c) {
  tiles(c, -10.706, 10.706, -16.064, 16.064, 0, 1.547, 1.502, (i, j) =>
    i === 2 || i === 11 || j === 1 || j === 19 ? ONYX : LIME
  );
  for (const x of [-6.01, -5.943, -0.112, 0.112, 5.943, 6.01]) c.box(x, 0.003, 0, 0.018, 0.008, 31.6, BRASS);
  for (const x of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = (i - 4) * 3.548;
      c.box(10.809 * x, 6.382, z, 0.374, 12.754, 3.537, LIME, 0.009);
      c.box(10.494 * x, 0.361, z, 0.389, 0.722, 3.55, ONYX, 0.015);
      c.box(10.603 * x, 12.31, z, 0.743, 0.434, 3.589, WHITE, 0.023);
      c.local(10.616 * x, 12.512, z, -H * x, () => {
        for (const s of [-1, 1]) c.box(s * 1.674, 1.907, 0, 0.202, 4.002, 0.568, LIME, 0.012);
        arcade(c, 0, 2.221, 0, 1.465, 0.261, 0.197, WHITE, 11);
        c.box(0, 1.87, 0, 0.054, 3.766, 0.082, BRASS);
        c.box(0, 2.211, 0, 3.091, 0.054, 0.082, BRASS);
      });
    }
    // Five fluted standards and the corbelled spring line either side of
    // the clear aisle. A visitor can walk the black course behind them.
    for (let i = 0; i < 5; i++) {
      const z = (i - 2) * 6.089;
      column(c, 6.681 * x, 0, z, 0.453, 9.561, WHITE, 28, 0);
      if (i < 4)
        c.local(6.681 * x, 9.543, z + 3.0445, H, () => arcade(c, 0, 0, 0, 2.68, 0.726, 0.436, WHITE, 15));
    }
    c.box(x * 6.681, 12.61, 0, 1.061, 0.324, 31.908, ONYX, 0.022);
    c.box(x * 6.681, 12.431, 0, 1.102, 0.047, 31.943, BRASS, 0.009);
    c.box(x * 8.912, 12.939, 0, 4.605, 0.432, 32.171, WHITE, 0.018);
    for (let i = 0; i < 7; i++) {
      const z = (i - 3) * 4.437;
      c.box(x * 3.069, 15.985, z, 5.966, 0.182, 0.23, BRONZE, 0.019);
      c.box(x * 3.069, 16.092, z, 5.966, 0.024, 0.269, GOLD, 0.008);
    }
    for (let j = 0; j < 3; j++) c.box(x * (2.08 + 1.774 * j), 16.026, 0, 0.082, 0.148, 32.073, BRASS, 0.019);
  }
  for (let j = 0; j < 5; j++) {
    const z = (j - 2) * 6.087;
    c.arch(0, 9.529, z, 6.071, 6.656, 0.742, 0, PI, LIME, 48);
    for (const s of [-1, 1]) c.arch(0, 9.529, z + s * 0.395, 6.151, 6.233, 0.073, 0, PI, BRASS, 48);
    c.box(0, 15.774, z, 1.134, 0.715, 0.952, WHITE, 0.023);
  }
  for (const side of [-1, 1])
    c.local(0, 0, side * 16.163, side === 1 ? PI : 0, () => {
      if (side < 0) c.box(0, 4.923, 0, 21.822, 9.849, 0.533, LIME);
      else {
        for (const s of [-1, 1]) c.box(6.023 * s, 4.956, 0, 9.841, 9.91, 0.536, LIME);
        c.box(0, 6.647, 0, 2.347, 6.363, 0.54, WHITE);
      }
      for (const x of [-9, -6, -3, 3, 6, 9]) {
        c.box(x, 4.948, 0.316, 0.314, 9.93, 0.311, WHITE, 0.015);
        c.box(x, 4.948, 0.479, 0.049, 9.931, 0.024, BRASS, 0.006);
      }
      c.box(0, 9.856, 0.23, 21.588, 0.263, 1.013, ONYX, 0.021);
      c.box(0, 9.713, 0.573, 21.588, 0.049, 0.365, GOLD, 0.013);
      c.orient([0, 12.546, 0], Q(X, H), () => {
        for (const r of [1.272, 1.426, 2.253, 2.564]) c.ring(0, 0, 0, r, 0.052, TURNED, 96, 8);
        for (let i = 0; i < 24; i++)
          c.local(0, 0, 0, (i * TAU) / 24, () => c.box(0, 0, 1.329, 0.037, 0.107, 2.672, BRONZE, 0.007));
        c.ring(0, 0.012, 0, 0.499, 0.067, ONYX, 56, 8);
      });
      for (let i = 0; i < 8; i++) c.box((i - 3.5) * 2.712, 13.115, 0, 0.218, 6.391, 0.428, LIME, 0.024);
    });
  c.local(...vestibule.toArray(), PI, () => jamb(c));
}
function machinery(c) {
  // A monumental master thread, flanked by the gauge heads from which
  // the tabletop specimens were turned.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * 8.708,
        z = (i - 1) * 7.643;
      c.drum(x, 0, z, 1.305, 0.431, ONYX, 0.053, 32);
      c.drum(x, 0.384, z, 1.026, 0.19, TURNED, 0.022);
      c.drum(x, 0.513, z, 0.676, 9.422, INK, 0.02, 32);
      for (let k = 0; k < 2; k++) {
        const points = [];
        for (let j = 0; j <= 192; j++) {
          const a = (side * TAU * j) / 24 + k * PI;
          points.push([x + 0.858 * sin(a), 0.776 + j * 0.043, z + 0.858 * cos(a)]);
        }
        c.line(points, 0.173, k ? BRONZE : BRASS, 8);
      }
      c.drum(x, 9.219, z, 1.113, 0.576, BRONZE, 0.039, 36);
      for (let j = 0; j <= 4; j++) c.ring(x, 9.301 + j * 0.096, z, 1.12, 0.019, GOLD, 32);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 5.77,
      y = i === 1 ? 5.461 : 3.622,
      z = -11.743,
      r = i === 1 ? 3.82 : 2.27;
    c.orient([x, y, z], Q(X, H), () => {
      c.ring(0, 0, 0, r, 0.163, BRONZE, 96, 8);
      c.ring(0, 0.012, 0, r - 0.236, 0.048, GOLD, 96, 8);
      c.ring(0, 0, 0, r * 0.46, 0.094, BRASS, 64, 8);
      for (let j = 0; j < 48; j++)
        c.local(0, 0, 0, (j * TAU) / 48, () => {
          c.box(0, 0, r + 0.205, 0.128, 0.349, 0.216, TURNED, 0.009);
          if (j % 6 === 0) c.box(0, 0, r * 0.475, 0.181, 0.228, r * 0.935, ONYX, 0.017);
        });
      c.drum(0, -3.94, 0, 0.496, 4.431, BRONZE, 0.053, 44);
      c.drum(0, 0.183, 0, 0.682, 0.178, BRASS, 0.019);
    });
  }
  c.local(...[bench.x, 0.014, bench.z], 0, () => {
    for (const r of [2.276, 2.349, 2.531]) c.ring(0, 0, 0, r, 0.012, BRONZE, 112, 5);
    ticks(c, 0, 0, 0, 2.53, 96, 0.052, GOLD);
  });
}
export class Meridian {
  constructor(host) {
    this.host = host;
    this.g = host.ports;
    const { C, E } = host.app.rooms;
    this.r = E;
    // The visitor only pays for a room when its W interval is reached.
    this.parts = [new Course(E, 0), new Course(E, 1), new Course(E, 2), new Course(E, 3)];
    this.jamb = build(C, 'Meridian · west case', (c) => c.local(...dialOrigin.toArray(), 0, () => jamb(c)));
    this.slab = moving(build(C, 'Meridian · travelling shutter', shutter));
    this.cuts = [];
    this.pointer = new Drive(C, 0, Y, 1.118);
    this.inside = this.parts[0].make('Meridian · inner shutter', shutter, { motion: true });
    for (const [mesh, p] of [
      [this.slab, dialOrigin],
      [this.inside, vestibule],
    ]) {
      const a = mesh.geometry.getAttribute('position');
      a.setUsage(T.DynamicDrawUsage);
      // Bound the entire travel, even if first touched while partly open.
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
      mesh.geometry.userData.opening = a.array.slice();
      this.cuts.push({ mesh, a, original: a.array.slice(), p });
      placeMoving(mesh, shift(...p.toArray()));
      mesh.userData.interval = new T.Vector2(p.x - width * 0.5, p.x + width * 0.5);
    }
    this.seam = this.parts[0].make(
      'The plane of section',
      (c) => {
        for (const x of [-0.057, 0.057]) {
          c.box(x, 0.007, 0, 0.014, 0.016, 30.951, GOLD, 0.003);
          c.box(x, 15.482, 0, 0.024, 0.028, 30.951, TURNED, 0.007);
        }
        for (let i = -30; i <= 30; i++) c.box(0, 0.01, i * 0.5, i % 4 ? 0.064 : 0.164, 0.008, 0.021, BRONZE);
      },
      { motion: true, contact: false }
    );
    this.loaded = new Set();
    C.shell = null;
    this.on = false;
    this.h = this.want = 0;
  }
  expand(i) {
    if (this.loaded.has(i)) return;
    const a = this.parts[i];
    if (!i) {
      this.r.dormant = false;
      this.r.sectionDepth = true;
      a.make('Vault of the meridian', hall);
    }
    if (i === 1) {
      a.make('Master threads and division plates', machinery);
      this.tap = new Tap(this.host, a);
    }
    if (i === 2) this.books = new Bindery(this.host, a);
    if (i === 3) this.organ = new Organ(this.host, a);
    this.r.shell = null;
    this.loaded.add(i);
    // A prepared chamber must not leak a portal or a contact surface
    // into an earlier one before the cutting plane has arrived.
    this.parts[i].window(this.h);
    this.parts[i].sync();
    if (i === 2) this.books.apertures();
    if (i === 3) this.organ.aperture();
    if (this.parts[i].active) this.host.dirty();
  }
  set(h, force = false) {
    const low = this.host.app.pose?.room === 'E' ? 0.57 : 0;
    if (
      !force &&
      (this.host.app.pose?.room === 'G' ||
        this.host.atGate(
          [this.g.meridian, this.g.dialReturn, this.g.folio, this.g.frontispiece, this.g.chord],
          0.753
        ))
    ) {
      this.host.say('Step clear of the threshold to turn the dial.');
      return;
    }
    this.want = clamp(h, force ? 0 : low, 3);
    if (force) {
      this.h = this.want;
      this.paint();
    } else if (this.host.app.clock - (this.grind ?? -10) > 0.842) {
      const a = this.host.app;
      this.grind = a.clock;
      const court = a.pose.room === 'C';
      this.host.fx(
        'masonry',
        court ? dialOrigin : vestibule,
        0.115,
        { rate: 0.812, duration: 1.9 },
        court ? 'C' : 'E'
      );
    }
  }
  power(on) {
    this.on = on;
    this.jamb.visible = this.slab.visible = on;
    this.pointer.set(on, -this.h * H);
    if (!on) {
      this.h = this.want = 0;
      for (const g of [
        this.g.meridian,
        this.g.dialReturn,
        this.g.folio,
        this.g.frontispiece,
        this.g.chord,
        this.g.echo,
      ])
        g.enabled = false;
    } else this.paint();
    this.host.app.rooms.C.redrawSun = true;
  }
  tick(dt) {
    if (!this.on) return;
    if (this.h !== this.want) {
      if (this.host.app.pose.room === 'E') this.want = Math.max(0.57, this.want);
      const speed = 0.746 - 0.637 * (1 - smooth(0.056, 0.191, Math.abs(this.h - 0.5)));
      this.h = next(this.h, this.want, speed, dt);
      this.paint();
    }
    if (this.parts[1].active) this.tap?.tick(dt);
    if (this.parts[2].active) this.books?.tick(dt);
    if (this.parts[3].active) this.organ?.tick(dt);
    if (this.host.changed) this.sync();
  }
  paint() {
    const h = this.h;
    const cut = clamp((0.5 - h) / turn, -width * 0.5, width * 0.5);
    const gap = width * 0.5 - cut,
      cover = width - gap;
    const { meridian: g, dialReturn: r } = this.g;
    const open = gap > 0.029 && this.on;
    g.enabled = r.enabled = open;
    g.passable = r.passable = gap > 0.36;
    if (open) {
      this.expand(0);
      const x = V((cut + width * 0.5) * 0.5);
      fit(g, dialOrigin.clone().add(x), gap, high);
      fit(r, vestibule.clone().add(x), gap, high);
      pair(g, r);
    }
    this.slab.visible = this.inside.userData.part = this.on && cover > 0.0005;
    // The astral inlay is fixed. Clip its far vertices into the newly
    // exposed cut face; do not squeeze the whole carving into a thin sliver.
    if (this.lastCut !== cut) {
      for (const { mesh, a, original, p } of this.cuts) {
        for (let j = 0; j < a.array.length; j += 3) a.array[j] = Math.min(cut, original[j]);
        a.needsUpdate = true;
        mesh.userData.interval.y = p.x + cut + 0.00001;
      }
      this.lastCut = cut;
    }
    this.pointer.set(this.on, -h * H);
    const k = Math.round(h - 0.5);
    const section = (k + 0.5 - h) / turn;
    this.seam.userData.part = section >= -10.56 && section <= 10.56;
    placeMoving(this.seam, shift(section, 0, 0));
    for (const [i, p] of this.parts.entries()) {
      p.window(h);
      if (i > 0 && p.active && open) this.expand(i);
    }
    this.books?.apertures();
    this.organ?.aperture();
    this.r.instruments = this.parts[3].active && this.parts[3].contains(clavier.x, 1.091);
    const source = h < 1.49 ? bench : h < 2.49 ? lectern : clavier;
    this.r.u.uSource.value.copy(source);
    this.r.u.uSource.value.y = 1.56;
    this.host.dirty();
    this.sync();
    this.host.app.rooms.C.redrawSun = true;
  }
  sync() {
    for (const p of this.parts) p.sync();
    this.host.changed = false;
  }
}
