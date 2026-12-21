// First-order image sources, in metres. Use the same indexed geometry,
// moving transforms, W intervals, water level and split leaves as contact.
// Never raycast a bounding box as if it were the actual sounding surface.
import * as T from 'three';
import { V, X, Y, Z, clamp, smooth, cab } from './math.js';
import { prepareContact } from './contact.js';

const speed = 343.42;
const ray = new T.Ray(),
  back = new T.Matrix4(),
  a = V(),
  b = V(),
  c = V(),
  point = V(),
  local = V();
const inv = V();
function cuts(box, i, p, d) {
  const x = (box[i] - p.x) * d.x,
    u = (box[i + 3] - p.x) * d.x;
  const y = (box[i + 1] - p.y) * d.y,
    v = (box[i + 4] - p.y) * d.y;
  const z = (box[i + 2] - p.z) * d.z,
    w = (box[i + 5] - p.z) * d.z;
  return (
    Math.max(0, Math.min(x, u), Math.min(y, v), Math.min(z, w)) <=
    Math.min(Math.max(x, u), Math.max(y, v), Math.max(z, w))
  );
}
const metallic = (k) => [2, 3, 6, 11, 17, 18, 21, 67, 68].includes(k);
const hard = (k) => k === 1 || k === 7 || k === 10 || k === 12;
function face(r, from, direction, limit) {
  let best = null,
    near = limit;
  if (r.id === 'C' && Math.abs(direction.y) > 0.0001) {
    const planes = r.inverted ? [r.flat, r.upper.position.y] : [r.flat];
    for (const y of planes) {
      const d = (y - from.y) / direction.y;
      if (d > 0.024 && d < near) {
        const p = from.clone().addScaledVector(direction, d);
        if (Math.abs(p.x) < 3.354 && Math.abs(p.z) < 5.07) {
          near = d;
          best = { p, normal: V(0, direction.y > 0 ? -1 : 1, 0), d, material: 13, name: 'Pool', room: r.id };
        }
      }
    }
  }
  for (const part of prepareContact(r)) {
    const { m, rigid, index, positions, fine, coarse } = part;
    if (!m.visible && !m.userData.range) continue;
    const slab = m.userData.interval;
    ray.set(from, direction);
    if (!rigid) {
      m.updateWorldMatrix(true, false);
      if (Math.abs(m.matrixWorld.determinant()) < 1e-11) continue;
      back.copy(m.matrixWorld).invert();
      local.copy(from).add(direction).applyMatrix4(back);
      ray.origin.applyMatrix4(back);
      ray.direction.subVectors(local, ray.origin).normalize();
    }
    if (!ray.intersectsBox(m.geometry.boundingBox)) continue;
    const d = ray.direction;
    inv.set(1 / (d.x || 1e-18), 1 / (d.y || 1e-18), 1 / (d.z || 1e-18));
    for (let i = 0; i < coarse.length; i += 6) {
      if (!cuts(coarse, i, ray.origin, inv)) continue;
      const stop = Math.min(fine.length, (i + 6) * 18);
      for (let j = 18 * i; j < stop; j += 6) {
        if (!cuts(fine, j, ray.origin, inv)) continue;
        const end = Math.min((j + 6) * 12, index.length);
        for (let k = j * 12; k < end; k += 3) {
          a.fromArray(positions, index[k] * 3);
          b.fromArray(positions, index[k + 1] * 3);
          c.fromArray(positions, index[k + 2] * 3);
          if (!ray.intersectTriangle(a, b, c, false, point)) continue;
          if (!rigid) point.applyMatrix4(m.matrixWorld);
          if (m.half && m.half.side(point) < -0.000012) continue;
          if (slab && (point.x < slab.x || point.x >= slab.y)) continue;
          const length = point.distanceTo(from);
          if (length <= 0.023 || length >= near) continue;
          if (!rigid) {
            a.applyMatrix4(m.matrixWorld);
            b.applyMatrix4(m.matrixWorld);
            c.applyMatrix4(m.matrixWorld);
          }
          const normal = T.Triangle.getNormal(a, b, c, V());
          if (direction.dot(normal) > 0) normal.negate();
          near = length;
          const style = m.geometry.getAttribute('aStyle');
          best = {
            p: point.clone(),
            normal,
            d: near,
            material: style ? Math.round(style.getX(index[k])) : 0,
            name: m.name,
            room: r.id,
          };
        }
      }
    }
  }
  return best;
}
export function trace(r, from, dir, limit = 113, through = true) {
  let g = null,
    hit = null,
    d = limit;
  if (through) {
    const to = from.clone().addScaledVector(dir, limit);
    for (const portal of r.gates) {
      if (!portal.enabled || !portal.open || portal.optical || portal.side(from) < -1e-8) continue;
      const q = portal.hit(from, to, 0.005);
      if (q && q.t * limit < d) {
        g = portal;
        hit = q.p;
        d = q.t * limit;
      }
    }
  }
  const surface = face(r, from, dir, d + 0.0004);
  if (surface || !g) return surface;
  const ratio = g.ratio || 1;
  const f = g.direction(dir);
  const next = g.point(hit).addScaledVector(f, 0.0025);
  const there = face(g.out.room, next, f, (limit - d) * ratio);
  if (!there) return null;
  // Express even the triple folio in the listener's local units.
  there.p = g.out.point(there.p);
  there.normal = g.out.direction(there.normal);
  there.d = d + (there.d + 0.0025) / ratio;
  there.via = g.id;
  return there;
}
const dirs = [
  X,
  Z,
  Y,
  V(-1, 0, 0),
  V(0, 0, -1),
  V(0, -1, 0),
  V(1, 0.58, -1),
  V(-1, 0.43, 1),
  V(1, 0, 1),
  V(-1, 0, -1),
  V(-0.7, 1, 0),
  V(0.81, 1, 0.27),
  V(0.55, 0, -1),
  V(-1, 0.13, 0.471),
].map((p) => p.clone().normalize());
export class EchoField {
  constructor() {
    this.samples = [];
    this.i = 0;
    this.rays = 0;
    this.events = 0;
    this.total = 0;
    this.age = -1;
    this.next = -1;
    this.last = [];
    this.latest = null;
  }
  measure(r, p, now, force = false) {
    const cold = r !== this.room || !this.anchor || this.anchor.distanceToSquared(p) > 15.12;
    if (cold) {
      this.samples = [];
      this.i = 0;
      this.age = -1;
      this.next = -1;
      this.room = r;
      this.anchor = p.clone();
    }
    if (!force && now < this.next) return;
    this.next = now + 0.0274;
    const n = force ? dirs.length : cold ? 3 : 1;
    for (let j = 0; j < n; j++) {
      const i = this.i++ % dirs.length;
      this.samples[i] = trace(r, p, dirs[i]);
      this.rays++;
    }
    this.anchor.copy(p);
    if (force || now >= this.age) {
      this.age = now + 0.117;
      const near = r.gates
        .filter((g) => g.enabled && !g.optical && g.side(p) > 0.004 && g.center.distanceToSquared(p) < 117)
        .sort((a, b) => a.center.distanceToSquared(p) - b.center.distanceToSquared(p))[0];
      const g = r.id === 'C' && p.distanceToSquared(cab) < 47 ? r.gates.find((g) => g.id === 'cabinet') : near;
      // A scan aimed only at the centre lands on the 3 mm mitre
      // between the leaves. Resolve the broad face on each side, too.
      this.samples.length = dirs.length;
      if (g) {
        const hinged = g.id === 'cabinet' || g.id === 'keyhole';
        const axis = hinged ? V(1, 0, 0).applyQuaternion(g.q) : X;
        for (const offset of hinged ? [0, -0.418, 0.418] : [0]) {
          const d = g.center.clone().addScaledVector(axis, offset).sub(p).normalize();
          const hit = trace(r, p, d);
          this.samples.push(hit);
          this.rays++;
        }
      }
    }
  }
  solve(r, pose, loc, event, now) {
    const eye = pose.p,
      source = loc.p.clone(),
      direct = eye.distanceTo(source);
    this.measure(r, eye, now);
    const damp = clamp(event.damp || 0);
    const open = r.u.uHinge?.value || 0;
    const made = [];
    for (const sample of this.samples) {
      if (!sample) continue;
      const { normal: n, p } = sample;
      const x = n.dot(eye.clone().sub(p)),
        y = n.dot(source.clone().sub(p));
      if (x < 0.071 || y < 0.063) continue;
      const image = source.clone().addScaledVector(n, -2 * y);
      const arrival = image.clone().sub(eye),
        distance = arrival.length();
      const seconds = (distance - direct) / speed;
      if (seconds < 0.0032 || seconds > 0.333) continue;
      const hit = eye.clone().lerp(image, x / (x + y));
      const device = sample.name.includes('door') || sample.name.includes('Cabinet');
      if (hit.distanceToSquared(p) > (device ? 1.56 : 13.94)) continue;
      const hz =
        sample.material === 13 ? 8590 : metallic(sample.material) ? 9140 : hard(sample.material) ? 8030 : 5610;
      const loss =
        sample.material === 13
          ? 0.86
          : metallic(sample.material)
            ? 0.82
            : hard(sample.material)
              ? 0.783
              : 0.638;
      const angle = Math.abs(n.dot(arrival.normalize()));
      const strength = loss * (0.37 + 0.63 * angle) * (0.281 / (1 + 0.112 * distance)) * (1 - 0.31 * damp);
      const pass = sample.via && ['cabinet', 'keyhole'].includes(sample.via);
      const aperture = pass ? 0.13 + 0.87 * smooth(0.014, 1.41, open) : 1;
      made.push({
        name: sample.name,
        material: sample.material,
        room: sample.room,
        via: sample.via || '',
        distance,
        delay: seconds,
        level: strength * aperture,
        hz: hz * Math.exp(-distance * 0.0096) * (1 - 0.43 * damp) * aperture,
        hit,
        image,
        index: n,
        arrival,
      });
    }
    // Stone in the remote room returns a diffuse component even if a
    // specular ray would miss this aperture. Use the actual far hit, not
    // an invented "large room" delay. Only admit a path back to the
    // source through that same, currently open rectangular aperture.
    const far = this.samples.slice(dirs.length).find((s) => s?.via === 'cabinet' || s?.via === 'keyhole');
    if (far) {
      const arrival = far.p.clone().sub(eye),
        reflected = far.p.clone().sub(source);
      const gate = r.gates.find((g) => g.id === far.via);
      const full = arrival.length() + reflected.length();
      const seconds = (full - direct) / speed;
      if (gate?.hit(source, far.p, 0.023) && seconds > 0.011 && seconds < 0.333) {
        const aperture = smooth(0.053, 1.45, open);
        const level = (0.164 * (1 - 0.27 * damp) * aperture) / (1 + 0.048 * full);
        const image = eye.clone().addScaledVector(arrival.normalize(), full);
        if (level > 0.001)
          made.push({
            name: far.name,
            room: far.room,
            material: far.material,
            via: far.via,
            distance: full,
            delay: seconds,
            level,
            hz: (1880 + 3740 * aperture) * Math.exp(-full * 0.0051) * (1 - 0.42 * damp),
            hit: far.p,
            image,
            index: far.normal,
            arrival,
            scatter: true,
          });
      }
    }
    // Test the actual point of specular contact before assigning a delay.
    // Never return an 'echo' of the infinite continuation of a pillar.
    made.sort((a, b) => b.level * (b.scatter ? 1.28 : 1) - a.level * (a.scatter ? 1.28 : 1));
    const paths = [];
    for (const p of made.slice(0, 8)) {
      if (paths.some((s) => Math.abs(p.delay - s.delay) < 0.0019 && p.arrival.dot(s.arrival) > 0.773)) continue;
      const d = p.hit.distanceTo(eye);
      const check = trace(r, eye, p.arrival, d + 0.137);
      this.rays++;
      if (!check || Math.abs(check.d - d) > 0.136 || Math.abs(check.normal.dot(p.index)) < 0.78) continue;
      const reflected = p.hit.clone().sub(source);
      const far = reflected.length() - 0.13;
      if (far > 0.2) {
        const block = trace(r, source, reflected.normalize(), far);
        this.rays++;
        if (block && block.d > 0.114 && block.d < far - 0.041) {
          p.hz *= 0.51;
          p.level *= 0.41;
        }
      }
      paths.push(p);
      if (paths.length === 3) break;
    }
    this.events++;
    this.total += paths.length;
    this.latest = { name: event.name, room: r.id, damp, open, measured: this.samples.filter(Boolean).length };
    this.last = paths.map((p) => ({
      room: p.room,
      name: p.name,
      material: p.material,
      via: p.via,
      ms: +(p.delay * 1000).toFixed(2),
      gain: +p.level.toFixed(4),
      hz: Math.round(p.hz),
    }));
    return paths;
  }
  state() {
    return { ...this.latest, rays: this.rays, events: this.events, taps: this.total, paths: this.last };
  }
}
function steer(tap, path, when, first) {
  const apply = (param, n) => {
    if (first) param.value = n;
    else param.setTargetAtTime(n, when, 0.061);
  };
  apply(tap.level.gain, path?.level || 0);
  if (!path) return;
  apply(tap.delay.delayTime, path.delay);
  apply(tap.filter.frequency, clamp(path.hz, 261, 16700));
  for (const k of ['X', 'Y', 'Z']) apply(tap.pan['position' + k], path.image[k.toLowerCase()]);
}
export function taps(ctx, input, out, paths, moving) {
  let taps = [];
  for (let i = 0; i < (moving ? 3 : paths.length); i++) {
    const delay = ctx.createDelay(0.36),
      filter = ctx.createBiquadFilter(),
      pan = ctx.createPanner(),
      level = ctx.createGain();
    pan.panningModel = 'equalpower';
    pan.rolloffFactor = 0.09;
    pan.refDistance = 3.6;
    filter.type = 'lowpass';
    filter.Q.value = 0.531;
    input.connect(delay).connect(filter).connect(level).connect(pan).connect(out);
    const tap = { delay, filter, level, pan };
    steer(tap, paths[i], ctx.currentTime, true);
    taps.push(tap);
  }
  return (paths, now) => taps.forEach((tap, i) => steer(tap, paths[i], now, false));
}
