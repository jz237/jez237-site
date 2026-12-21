import * as T from 'three';
import { V, X, Y, Z, Q, PI, H, sin, smooth, fade, mix, mod, ramp, clamp, drip, poolY, capY } from './math.js';
import { Craft, DROP } from './craft.js';
import { Capillary } from './capillary.js';
import { bronzeBall } from './relics.js';
import { stairsZ, stepHeight, stairTop, firstCross } from './gates.js';
import { turnPoint, rise, stairHeight, gravityAt } from './nave.js';
import { constrain, contact } from './contact.js';
import { plateHeight } from './observatory.js';
export const impact = 0.32,
  second = 73.24;
export const upper = 576.8;
export const ballPortal = 324.15,
  ballEnd = 357.76,
  radius = 0.115;
const ageAt = (t) => mod(t - impact, 600);
export function beadAt(t) {
  if (t >= 554 && t < upper) {
    const a = ramp(556.25, upper, t);
    return poolY + 0.039 * smooth(554.5, 556.95, t) + (capY - poolY - 0.039) * Math.pow(a, 1.56);
  }
  if (t >= upper || t < impact) {
    const f = ramp(upper, 600 + impact, t < impact ? t + 600 : t);
    return poolY + (capY - poolY) * (1 - f) * (1 - 0.816 * f + 0.41 * f * f) + 0.047 * smooth(0.896, 1, f);
  }
  if (t < impact + 0.124) return poolY + 0.047 - 1.04 * (t - impact);
  if (t > second - 3.1 && t < second) return mix(capY, poolY, ((t - second + 3.1) / 3.1) ** 2);
  return poolY - 0.9;
}
function curve(points, t) {
  for (let j = 1; j < points.length; j++)
    if (t <= points[j][0]) {
      const a = points[j - 1],
        b = points[j],
        u = clamp((t - a[0]) / (b[0] - a[0]));
      const p = points[Math.max(j - 2, 0)],
        q = points[Math.min(j + 1, points.length - 1)];
      const h = b[0] - a[0];
      return V(
        ...a.slice(1).map((x, i) => {
          const k = i + 1;
          const d = (b[k] - p[k]) / (b[0] - p[0]),
            e = (q[k] - a[k]) / (q[0] - a[0]);
          return x + (b[k] - x) * u * u * (3 - 2 * u) + h * u * (1 - u) * (d * (1 - u) - e * u);
        })
      );
    }
  return V(...points.at(-1).slice(1));
}
export const rollSpans = [
  [317, 322.51],
  [324.38, 329.98],
  [331.85, 337.62],
];
const stairDown = (f, n) => {
  const u = clamp(f) * 12,
    i = Math.floor(u),
    x = u - i;
  return n * stepHeight + stepHeight - rise * (i + x * x) + radius + 0.024 * sin(x * PI);
};
// The brass sphere follows the stepped walking surfaces, with a tiny
// bounce on each riser. All views consume the same body and the same ID.
function centre(t) {
  let p,
    area = 'N';
  if (t < 246 || t > 366) return null;
  if (t < 317) {
    const f = ramp(315.05, 316.27, t),
      x = ramp(316.27, 317, t);
    p = V(
      -3.227,
      stepHeight + radius + 0.344 * (1 - f * f) + 0.051 * Math.abs(sin(PI * x * 2)) * (1 - x),
      stairsZ - 3.11 + 0.71 * x * x
    );
  } else if (t < 322.51) {
    const x = ramp(317, 322.51, t);
    p = V(-3.227, stairDown(x, 0), stairsZ - 2.4 + x * 4.8);
  } else if (t < ballPortal) {
    p = curve(
      [
        [322.51, -3.227, radius, -15.6],
        [323.28, -3.264, radius, -14.387],
        [323.84, -2.968, radius, -13.727],
        [ballPortal, -2.6, radius, -13.58],
      ],
      t
    );
  } else if (t < 324.38) {
    p = V(mix(-2.6, -2.4, ramp(ballPortal, 324.38, t)), stairTop + radius, -13.58);
  } else if (t < 329.98) {
    const u = ramp(324.38, 329.98, t);
    p = V(-2.4 + 4.8 * u, stairDown(u, 3), mix(-13.58, -13.066, smooth(0.077, 0.153, u)));
  } else if (t < 331.85) {
    p = curve(
      [
        [329.98, 2.4, 6.12 + radius, -13.066],
        [330.43, 2.912, 6.12 + radius, -13.339],
        [331, 3.33, 6.12 + radius, -14.306],
        [331.85, 3.45, 6.12 + radius, -15.6],
      ],
      t
    );
  } else if (t < 337.62) {
    const x = ramp(331.85, 337.62, t);
    p = V(3.45, stairDown(x, 2), -15.6 - 4.8 * x);
  } else if (t < 343) {
    p = curve(
      [
        [337.62, 3.45, 4.08 + radius, -20.4],
        [338.36, 3.77, 4.08 + radius, -21.06],
        [339.55, 4.84, 4.17, -21.46],
        [340.48, 5.26, 3.176, -20.58],
        [341.8, 5.38, 0.175, -18.78],
        [342.23, 5.46, 0.363, -18.51],
        [342.75, 5.53, 0.136, -18.31],
        [343, ...turnPoint(5.598, 0.148, -0.1).toArray()],
      ],
      t
    );
  } else if (t < ballEnd) {
    const f = ramp(343, ballEnd, t),
      a = 5.598 + 5.402 * f;
    p = turnPoint(a, 0.148, -0.1);
  } else {
    area = 'O';
    const u = t - ballEnd;
    p = V(-0.1, 0.148, 11 - 1.686 * (1 - Math.exp(-u * 0.286)));
  }
  return { p, room: area };
}
// Integrate distance about the changing contact tangent, not a spin about
// a fixed world axis. Cache the quaternion path so seeking is reversible.
// The seams on the sphere keep their phase as the hall rolls underneath.
let orientations;
const fps = 120,
  release = 315;
const hinge = Q(Z, H).multiply(Q(Y, H));
function orientationTable() {
  const table = [Q()];
  let prev = centre(release),
    q = Q();
  for (let i = 1; i <= (366 - release) * fps; i++) {
    const t = release + i / fps,
      k = centre(t);
    if (i === Math.round((ballPortal - release) * fps)) prev.p.y += stairTop;
    if (k.room !== prev.room) {
      prev.p
        .sub(V(11, 2.2, stairsZ - 2.2))
        .applyQuaternion(hinge)
        .add(V(0, 0, 11));
      q.premultiply(hinge);
    }
    const delta = k.p.clone().sub(prev.p);
    const up = t < 343 ? Y : gravityAt(k.room, k.p),
      axis = V().crossVectors(up, delta);
    // No traction while falling from the broken return.
    const spin = t > 339.47 && t < 341.87 ? 0.107 : 1;
    if (axis.lengthSq() > 1e-13) {
      const a = (axis.length() * spin) / radius;
      q.premultiply(Q(axis.normalize(), a)).normalize();
    }
    table.push(q.clone());
    prev = k;
  }
  return table;
}
export function rolling(t) {
  const k = centre(t);
  if (!k) return null;
  orientations ??= orientationTable();
  const i = clamp((t - release) * fps, 0, orientations.length - 1),
    j = Math.floor(i);
  const q = orientations[j].clone();
  if (j < orientations.length - 1) {
    const ta = release + j / fps,
      tb = release + (j + 1) / fps;
    if (ta < ballEnd && tb >= ballEnd) {
      q.slerp(orientations[j + 1].clone().premultiply(hinge.clone().invert()), i - j);
      if (t >= ballEnd) q.premultiply(hinge);
    } else q.slerp(orientations[j + 1], i - j);
  }
  return { id: 'lapis-6', p: k.p, q, room: k.room, scale: fade(t, 246, 249, 364, 366) };
}
// A single rigid state. The second renderable is only the clipped cap on
// the far side of a plane, never a separate timer or a second simulation.
class BodyView {
  constructor(rooms, geometry, name) {
    this.meshes = [];
    this.rooms = rooms;
    for (const r of Object.values(rooms)) {
      const m = new T.ShaderMaterial({
        uniforms: { ...r.u, uBodyClip: { value: new T.Vector4(0, 0, 0, 1) } },
        vertexShader: r.mat.vertexShader,
        fragmentShader:
          (name === 'Lapis • VI' ? '#define LAPIS\n' : '') +
          r.mat.fragmentShader
            .replace('uniform float uLod;', 'uniform vec4 uBodyClip;uniform float uLod;')
            .replace('if(outside(vP))discard;', 'if(outside(vP)||dot(vec4(vP,1.),uBodyClip)<-.00001)discard;'),
        side: T.DoubleSide,
      });
      for (let i = 0; i < 2; i++) {
        const geo = new T.Mesh(geometry, m);
        if (i) {
          geo.material = new T.ShaderMaterial({
            uniforms: { ...m.uniforms, uBodyClip: { value: new T.Vector4(0, 0, 0, 1) } },
            vertexShader: m.vertexShader,
            fragmentShader: m.fragmentShader,
            side: T.DoubleSide,
          });
        }
        geo.visible = false;
        geo.userData.cast = false;
        geo.name = name;
        r.scene.add(geo);
        this.meshes.push({ r, i, o: geo });
      }
    }
  }
  show(body, radius, shape = V(1, 1, 1)) {
    for (const { o } of this.meshes) o.visible = false;
    if (!body || body.scale < 0.001) return;
    const r = this.rooms[body.room],
      a = body.p;
    const gate = r.gates.find(
      (g) =>
        (g === body.gem || g === body.afterGem || (!g.optical && g.passable !== false)) &&
        g.open &&
        g.enabled &&
        g.side(a) >= -0.0001 &&
        g.side(a) < radius &&
        g.contains(a, -radius)
    );
    const assign = (room, i, p, q, plane) => {
      const { o } = this.meshes.find((m) => m.r === room && m.i === i);
      o.layers.set(body.sheet == null ? 0 : 1 + (body.sheet ^ (i ? gate?.flip || 0 : 0)));
      o.visible = true;
      o.position.copy(p);
      o.quaternion.copy(q);
      o.scale.copy(shape).multiplyScalar((body.scale ?? 1) * (i ? gate?.ratio || 1 : 1));
      const v = o.material.uniforms.uBodyClip.value;
      if (plane) v.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      else v.set(0, 0, 0, 1);
    };
    const cut = gate || (body.afterGem && body.afterGem.side(a) < radius ? body.afterGem : null);
    assign(r, 0, a, body.q, cut?.plane);
    if (cut) {
      const o = this.meshes.find((m) => m.r === cut.out.room && m.i === 1).o;
      assign(cut.out.room, 1, cut.point(a), cut.orientation(body.q), cut.out.plane);
      o.scale.copy(shape).multiplyScalar((body.scale ?? 1) * (cut.ratio || 1));
    }
  }
}
export class WaterClock {
  constructor(rooms) {
    const r = rooms.C;
    const c = new Craft();
    c.ball(0, 0, 0, 0.048, 0.048, 0.048, DROP, 64, 40);
    this.drop = new BodyView(rooms, c.geometry(), 'Drop');
    this.splash = new Capillary(r, poolY);
    this.r = r;
    this.rings = [];
    this.count = 0;
  }
  strike(p, now, strength = 0.9) {
    this.rings.unshift({ p: p.clone(), t: now, strength });
    this.rings.length = Math.min(4, this.rings.length);
    this.count++;
  }
  update(continuousTime, now, free) {
    // Preserve the unwrapped clock during takeover on the last lap. At
    // 00:00 in film mode both camera and bead share the new origin.
    const t = mod(continuousTime, 600),
      sheet = Number(continuousTime >= upper);
    const d = beadAt(t),
      k = !free && (t < impact + 0.124 || t > 554 || (t > second - 3.1 && t < second));
    const amount = k ? (t >= 554 && t < upper ? smooth(554.2, 556.9, t) : 1) : 0;
    const stretch =
      1 + 0.045 * sin((t > 300 ? t - 600 : t) * 4) + 0.186 * fade(t, 556.12, 556.97, 557.016, 557.61);
    this.drop.show(
      { p: V(drip.x, d, drip.z), room: 'C', q: Q(), sheet, scale: amount },
      0.062,
      V(0.997 / stretch ** 0.5, stretch, 0.997 / stretch ** 0.5)
    );
    const waves = [];
    if (!free) {
      const a = ageAt(t);
      if (a < 9) waves.push({ p: drip, age: a, strength: 1.32 });
      const b = t - second;
      if (b >= 0 && b < 9) waves.push({ p: drip, age: b, strength: 2.17 });
      if (t > 554 && t < 567) waves.push({ p: drip, age: t - 555.6, strength: 0.41 });
    }
    for (const w of this.rings) if (now - w.t < 8) waves.push({ ...w, age: now - w.t });
    this.r.u.uDrop.value.forEach((u, i) => {
      const w = waves[i];
      if (w) u.set(w.p.x, w.p.z, w.age, w.strength);
      else u.set(0, 0, -1, 0);
    });
    const w = waves.find((w) => w.age >= 0 && w.age < 0.74 && w.strength > 0.52);
    this.splash.y = this.r.flat;
    this.splash.step(w, d, drip, k && t > 556.17 && t < 557.236 ? t : 0);
    if (this.counter && this.r.upper?.visible) {
      this.counter.y = this.r.upper.position.y;
      this.counter.step(w, d, drip, 0);
    } else if (this.counter) this.counter.group.visible = false;
  }
}
// A short reach below the eye, rather than emitting a 23 cm sphere
// from inside the lens. Sweep a widening clearance cone in the source
// chart. Shorten the reach at an aperture: only physics may take the
// centre across. A clear backhand / high release is useful next to stone.
function hand(r, pose, up, f) {
  const right = V(1, 0, 0).applyQuaternion(pose.q);
  // Looking straight up at the oculus, the gravity vector points down
  // the lens. Let the hand pivot with the wrist instead of hiding the view.
  const wrist = up
    .clone()
    .lerp(V(0, 1, 0).applyQuaternion(pose.q), Math.min(1, Math.max(0, (Math.abs(f.dot(up)) - 0.38) / 0.42)))
    .normalize();
  const directions = [
    [0.196, -0.282, 0.146],
    [0.146, -0.251, -0.137],
    [0.036, -0.304, 0],
    [0.274, 0.178, 0.199],
    [0.274, 0.178, -0.199],
    [0.021, 0.317, 0.031],
  ];
  reach: for (const [out, vertical, lateral] of directions) {
    const p = pose.p
      .clone()
      .addScaledVector(f, out)
      .addScaledVector(wrist, vertical)
      .addScaledVector(right, lateral);
    for (const g of r.gates) {
      if (!g.enabled || g.optical) continue;
      const a = g.side(pose.p),
        b = g.side(p);
      if (a * b > 0 || Math.abs(a) > 1 || !g.contains(p, -0.5)) continue;
      const side = a >= 0 ? 1 : -1;
      p.addScaledVector(g.n, side * Math.min(0.016, Math.abs(a)) - b);
    }
    if (p.distanceTo(pose.p) < 0.226) continue;
    if (r.id === 'C' && Math.abs(p.x) < 3.4 && Math.abs(p.z) < 5.1 && p.y < poolY + 0.036) continue;
    const eye = pose.p.clone();
    for (let i = 1; i <= 8; i++) {
      const test = pose.p.clone().lerp(p, i / 8);
      if (contact(r, test, eye, 0.028 + ((0.118 - 0.028) * i) / 8, false)) continue reach;
      eye.copy(test);
    }
    return p;
  }
  return null;
}
export class Experiment {
  constructor(rooms, water, audio) {
    const c = new Craft();
    bronzeBall(c, radius);
    this.visual = new BodyView(rooms, c.geometry(), 'Lapis • VI');
    this.rooms = rooms;
    this.water = water;
    this.audio = audio;
    this.body = null;
    this.crossings = [];
    this.elapsed = 0;
  }
  film(t) {
    this.present(rolling(t));
  }
  present(body) {
    for (const r of Object.values(this.rooms)) r.u.uBall.value.set(10000, 0, 0);
    if (body) {
      const u = this.rooms[body.room].u;
      u.uBall.value.copy(body.p);
      u.uBallInv.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(body.q)).transpose();
    }
    this.visual.show(body, radius * (body?.scale || 1));
    // A second surface, not a second sphere: sessile caps fixed in the
    // engraved ball's own frame. Clip every cap on the same two planes.
    const amount = body?.damp || 0;
    if (amount > 0.051 && !this.drops) {
      const c = new Craft(3018);
      const centres = [];
      for (let i = 0; i < 48; i++) {
        const q = Q(Y, i * 2.3999632297).multiply(Q(Z, Math.acos(1 - (i + 0.51) / 24)));
        const r = 0.00181 + (0.0051 + 0.0021 * Math.sin(i * 1.3)) * c.rng() ** 1.7;
        const p = Y.clone()
          .applyQuaternion(q)
          .multiplyScalar(radius - 0.00039);
        c.orient(p, q, () => c.ball(0, 0, 0, r, r * 0.78, r * 0.97, 64, 10, 7));
        while (centres.length < c.v.length) centres.push(...p.toArray());
      }
      const g = c.geometry();
      g.setAttribute('aCap', new T.Float32BufferAttribute(centres, 3));
      this.drops = new BodyView(this.rooms, g, 'Lapis • surface tension');
      const weight = { value: 1 };
      for (const { o } of this.drops.meshes) {
        o.material.uniforms.uFilm = weight;
        o.material.vertexShader =
          'attribute vec3 aCap;uniform float uFilm;\n' +
          o.material.vertexShader.replace('m*vec4(position,1.)', 'm*vec4(mix(aCap,position,uFilm),1.)');
      }
      this.wetness = weight;
    }
    if (this.drops) {
      this.wetness.value = 0.138 + 0.862 * Math.sqrt(amount);
      this.drops.show(amount > 0.051 ? body : null, (radius + 0.009) * (body?.scale || 1));
    }
  }
  fallAt(p, v, room = 'C', sheet = 0) {
    this.body = {
      id: 'lapis-6',
      room,
      sheet,
      p: p.clone(),
      v: v.clone(),
      q: Q(),
      scale: 1,
      wet: false,
      rests: false,
    };
    this.crossings = [];
    this.elapsed = 0;
    this.present(this.body);
  }
  launch(pose) {
    const r = this.rooms[pose.room],
      up = gravityAt(r.id, pose.p);
    let f = V(0, 0, -1).applyQuaternion(pose.q);
    const start = hand(r, pose, up, f);
    if (!start) return null;
    const n = f.dot(up);
    if (n < -0.34) f.addScaledVector(up, -0.34 - n).normalize();
    const b = (this.body = {
      id: 'lapis-6',
      room: r.id,
      sheet: pose.sheet || 0,
      p: start,
      q: Q(),
      v: f.multiplyScalar(3.66),
      scale: 1,
      wet: false,
      rests: false,
    });
    this.crossings = [];
    this.elapsed = 0;
    this.present(b);
    return b;
  }
  reset() {
    this.body = null;
    this.crossings = [];
    this.present(null);
  }
  step(dt, now) {
    if (!this.body || this.body.rests || this.body.freeze) return;
    this.elapsed += dt;
    const n = Math.max(1, Math.ceil(dt * 144)),
      h = dt / n;
    for (let i = 0; i < n; i++) this.move(h, now);
    this.present(this.body);
  }
  move(dt, now) {
    const b = this.body;
    if (b.journey) {
      b.journey.move(b, dt, now);
      return;
    }
    let r = this.rooms[b.room],
      up = gravityAt(r.id, b.p);
    // At the mineral the unit of length is 1:62. Accelerate in the
    // specimen, then push the same state and its velocity through the lens.
    if (b.gem) {
      const lens = b.gem;
      b.v.y -= 0.224 * dt;
      const q = b.p.clone().addScaledVector(b.v, dt);
      b.q.premultiply(Q(X, dt * 3.73));
      if (lens.side(q) > 0) {
        b.p.copy(q);
        return;
      }
      b.p = lens.point(q);
      b.q = lens.orientation(b.q);
      b.v = lens.direction(b.v).multiplyScalar(lens.ratio);
      b.scale = 1;
      b.afterGem = lens.out;
      b.gem = null;
      this.crossings.push(lens.id);
      return;
    }
    b.v.addScaledVector(up, -7.6 * dt);
    let next = b.p.clone().addScaledVector(b.v, dt);
    const crossed = firstCross(r, b.p, next, 0.016);
    if (crossed) {
      const g = crossed.gate;
      next = g.point(next).addScaledVector(g.out.n, 0.0001);
      b.p = g.point(b.p);
      b.v = g.direction(b.v);
      b.q = g.orientation(b.q);
      b.room = g.out.room.id;
      b.sheet ^= g.flip;
      if (g.ratio && g.ratio !== 1) {
        b.v.multiplyScalar(g.ratio);
        b.scale = clamp(b.scale * g.ratio, 0.11, 6);
        b.paper = g.out;
      }
      up = g.direction(up);
      r = g.out.room;
      this.crossings.push(g.id);
    }
    // Analytic collisions against opening backs, the cut pillars and the
    // walkable surfaces. A submerged launch sends a wave to all virtual eyes.
    if (b.paper && b.paper.side(next) > 0.126 * Math.max(1, b.scale)) {
      b.scale = mix(b.scale, 1, 1 - Math.exp(-3.54 * dt));
      if (Math.abs(1 - b.scale) < 0.002) {
        b.scale = 1;
        b.paper = null;
      }
    }
    const size = radius * b.scale;
    let ground = 0;
    if (r.id === 'C') {
      const wet = Math.abs(next.x) < 3.303 && Math.abs(next.z) < 5.033;
      ground = wet ? -0.541 : 0;
      if (wet && next.z < -4.135 && Math.abs(next.x) < 1.367)
        ground = -0.405 + 0.086 * clamp(Math.floor((-next.z - 4.271) / 0.176), 0, 3);
      if (next.z > 7.245 && next.z < 12.68 && next.x > -7.99 && next.x < 6.9 && b.p.y > 5.61) ground = 5.65;
      if (next.x > -7.7 && next.x < -5.46 && next.z >= -4.6 && next.z < 7.27) {
        const s = (Math.ceil((next.z + 4.6) / 0.349) * 5.65) / 34;
        if (s < b.p.y + 0.15) ground = s;
      }
      if (
        wet &&
        r.upper?.visible &&
        next.y + size >= r.upper.position.y &&
        b.p.y <= r.upper.position.y &&
        b.v.y > 0
      ) {
        next.y = r.upper.position.y - size;
        b.v.y *= -0.271;
        this.water.strike(next, now, 2.44);
        this.audio?.fx('water', r.id, next, 0.81, { aloft: true, rate: 0.789 });
      }
      if (wet && next.y < r.flat + size && !b.wet) {
        b.wet = true;
        b.damp = 1;
        this.water.strike(next, now, 1.71);
        // Equal-power stereo cannot distinguish front from back. Preserve
        // the direction of the pool behind the mineral at the listener.
        this.audio?.fx('water', r.id, next, 0.79, b.afterGem ? { binaural: true } : undefined);
        b.v.multiplyScalar(b.afterGem ? 0.17 : b.freeSpin ? 0.247 : 0.57);
      }
    } else if (r.id === 'N') ground = stairHeight(next, b.p.y);
    else if (r.id === 'O') ground = plateHeight(next.x, next.z);
    const local = up.z > 0.001;
    let gap = local ? next.clone().sub(turnPoint(next.x, 0.016)).dot(up) : next.y - ground;
    const vy = b.v.dot(up);
    b.contact = gap < size + 0.021;
    if (gap < size) {
      next.addScaledVector(up, size - gap);
      if (vy < -0.61 && !b.wet) this.audio?.fx('strike', r.id, next, Math.min(0.9, -vy * 0.126));
      if (vy < 0) b.v.addScaledVector(up, -vy * (Math.abs(vy) < 0.39 ? 1 : b.wet && b.afterGem ? 1.073 : 1.43));
      const normal = up.clone().multiplyScalar(b.v.dot(up));
      b.v
        .sub(normal)
        .multiplyScalar(Math.exp(-(b.wet ? 2.8 : 0.981) * dt))
        .add(normal);
      if (b.v.length() < 0.047 && this.elapsed > 0.7) {
        b.rests = true;
        b.v.set(0, 0, 0);
      }
    }
    for (const gate of r.gates) {
      if (!gate.enabled || gate.optical) continue;
      const a = gate.side(b.p),
        s = gate.side(next);
      if (
        gate.contains(next, -size) &&
        (a <= -0.055 || !gate.open || gate.passable === false) &&
        Math.abs(s) < size
      ) {
        const dir = a < 0 ? -1 : 1;
        next.addScaledVector(gate.n, size * dir - s);
        b.v.addScaledVector(gate.n, -1.52 * b.v.dot(gate.n));
      }
    }
    const rebound = constrain(r, next, b.p, size, b.v);
    if (rebound > 0) b.contact = true;
    if (rebound > 0 && vy < 0 && gap >= size && b.v.dot(up) >= -1e-5 && rebound < 0.4) {
      b.v.multiplyScalar(Math.exp(-0.981 * dt));
      if (this.elapsed > 0.7 && b.v.length() < 0.046) {
        b.rests = true;
        b.v.set(0, 0, 0);
      }
    }
    if (rebound > 0.84 && !b.wet && now - (b.lastStrike ?? -Infinity) > 0.057) {
      this.audio?.fx('strike', r.id, next, Math.min(0.65, rebound * 0.121));
      b.lastStrike = now;
    }
    const axis = V().crossVectors(up, b.v);
    if (b.freeSpin && !b.wet) {
      b.q.premultiply(Q(b.freeSpin.clone().normalize(), b.freeSpin.length() * dt)).normalize();
    } else if (axis.lengthSq() > 0.000001)
      b.q.premultiply(Q(axis.clone().normalize(), (axis.length() * dt) / size));
    b.p.copy(next);
  }
}
