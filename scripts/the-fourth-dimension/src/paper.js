// Four deckle-edged, pierced leaves move as inextensible ribs. Each rib
// is integrated from its sewn edge, so the curvature never stretches the
// gold rule. Recto and the great copy share this one changing geometry.
import * as T from 'three';
import { PI, clamp, sin, cos, smooth, seed } from './math.js';
import { Spring } from './inertia.js';
import { VELLUM, placeMoving } from './slices.js';
import { GILD } from './craft.js';
const ribs = 31,
  fields = 19,
  leaves = 4;
export class Leaves {
  constructor(c, axis) {
    this.axis = axis;
    this.air = new Spring();
    this.phase = 0;
    this.lastPower = 0;
    this.lastOpen = 0;
    this.lastWidth = 0;
    this.offsets = [];
    this.random = seed(77);
    const g = (this.g = new T.BufferGeometry());
    const pos = [],
      style = [],
      index = [];
    // The pages have a real void. Even when a visitor pushes through
    // fast there is no invisible solid left in the portal.
    for (let j = 0; j < leaves; j++) {
      const layer = pos.length / 3;
      for (let y = 0; y <= fields; y++) {
        const t = y / fields;
        const zig = 0.0019 * (this.random() - 0.5);
        for (let x = 0; x <= ribs; x++) {
          const u = x / ribs;
          const edge = y === 0 || y === fields;
          const start = pos.length / 3;
          pos.push(-axis + 0.172 + 2.415 * u, 0.071 + t * 3.197, 0.037);
          const gold = j === leaves - 1 && (x === ribs || edge) && (x + y) % 7 === 1;
          style.push(gold ? GILD : VELLUM, 0.301 + j * 0.11, 0.76 + 0.204 * u, edge ? 0.934 : 0.762);
          this.offsets.push([zig + this.random() * 0.0012, edge ? (this.random() - 0.5) * 0.0068 : 0]);
          if (!x || !y) continue;
          if (x > 2 && x < ribs - 1 && y > 1 && y < fields) continue;
          const a = start - ribs - 2,
            b = a + 1,
            d = start - 1;
          index.push(a, b, start, a, start, d);
        }
      }
    }
    g.setIndex(index);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute(
      'normal',
      new T.BufferAttribute(new Float32Array(pos.length), 3).setUsage(T.DynamicDrawUsage)
    );
    g.setAttribute('aStyle', new T.Float32BufferAttribute(style, 4));
    this.meshes = ['Cords of the gathering', 'Cords • triple folio'].map((label) => {
      const m = new T.Mesh(g, c.mat);
      m.name = label;
      m.matrixAutoUpdate = false;
      m.frustumCulled = false;
      m.userData.cast = false;
      c.r.scene.add(m);
      c.add(m);
      return m;
    });
  }
  reset() {
    this.air.reset();
    this.phase = 0;
    this.lastPower = 0;
    this.lastOpen = 0;
    this.lastWidth = 0;
    this.seen = null;
    this.peak = 0;
  }
  impulse(v) {
    this.air.v = clamp(this.air.v + v, -3.6, 3.6);
  }
  step(o, dt) {
    const a = o.host.app,
      k = a.pose;
    const power = dt > 0 ? (o.open - this.lastOpen + 0.584 * (o.width - this.lastWidth)) / dt : 0;
    this.lastOpen = o.open;
    this.lastWidth = o.width;
    let suck = 0;
    if (k.room === 'E' && o.open > 0.988 && a.walk) {
      for (const gate of [o.p.folio, o.p.frontispiece]) {
        const dist = gate.center.distanceTo(k.p);
        const reach = gate.width * 1.193;
        if (dist > reach) continue;
        const v = a.walk.vel.dot(gate.n);
        suck += clamp(v, -2, 2) * (1 - smooth(0.18, reach, dist)) * 0.026;
      }
    }
    const accel = clamp(power - this.lastPower, -2.4, 2.4);
    if (Math.abs(accel) > 0.021) this.impulse(accel * 0.443);
    this.lastPower = power;
    const moving =
      Math.abs(suck) > 0.00002 ||
      Math.abs(this.air.v) > 0.00002 ||
      Math.abs(this.air.x) > 0.000001 ||
      power !== 0;
    if (!moving && this.seen === o.open) return;
    this.phase += dt;
    const sway = this.air.sample(dt, suck + 0.027 * power, 17.7, 0.201);
    this.peak = Math.max(this.peak, Math.abs(sway));
    this.deform(o.open, sway);
  }
  deform(open, wind = this.air.x) {
    const motion = smooth(0, 1, open),
      flight = 4 * motion * (1 - motion);
    const gf = this.g.attributes.position;
    let i = 0;
    for (let j = 0; j < leaves; j++) {
      const angle = PI * motion - (0.117 + 0.165 * j) * flight;
      for (let y = 0; y <= fields; y++) {
        const t = y / fields;
        let x = -this.axis + 0.163 * cos(angle),
          z = 0.034 + 0.0037 * j + 0.104 * motion + 0.163 * sin(angle);
        for (let m = 0; m <= ribs; m++, i++) {
          const u = m / ribs;
          if (m) {
            const arch = flight * ((0.367 - 0.039 * j) * cos(u * PI * 0.861) + 0.04 * sin(2.4 * t + 1.4 * j));
            const flutter = wind * (0.381 + u * u) * sin(5.05 * u + 2.474 * t + 2.81 * j + this.phase * 13.17);
            const free = 0.027 * motion * sin(4.1 * u + 0.66 * j) * sin(PI * t);
            const rot = angle + arch + flutter + free;
            const ds = 2.412 / ribs + (m === ribs ? this.offsets[i][0] : 0);
            x += cos(rot) * ds;
            z += sin(rot) * ds;
          }
          const v =
            t * 3.197 +
            0.072 +
            0.0034 * j +
            this.offsets[i][1] +
            0.027 * flight * u * sin(3.471 * t + 1.38 * j);
          gf.setXYZ(i, x, v, z);
        }
      }
    }
    gf.needsUpdate = true;
    this.g.computeVertexNormals();
    this.seen = open;
  }
  place(small, large, open) {
    if (open !== this.seen) this.deform(open);
    placeMoving(this.meshes[0], small);
    placeMoving(this.meshes[1], large);
  }
}
