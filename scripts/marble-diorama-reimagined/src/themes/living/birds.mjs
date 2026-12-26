// Clockwork Orchard: enamelled birds that somebody has wound up. They sit on the far rails, peck and look about, fly off
// when a marble comes too close and settle again behind it. Every one of them comes to the finish.
import { THREE, quality } from '../../view/kit.mjs'; import { rng } from '../../sim/math.mjs'; import { Craft, at, box, cyl, ball, lathe, plate, METAL, paint, tin, Many, ease, spring, TAU, finishOf } from './parts.mjs';
const H = Math.PI / 2, BLUE = 0x1c4fb8, CREAM = 0xf3e6c8, RED = 0xd23a2a;
function bodyShape(q = quality.level > 1 ? 1 : 0.7) { // faces +x, stands on y = 0, about one unit long; q: how finely it is turned
  const c = new Craft(), put = (g, l, m) => c.add(g, l, m), K = Math.round(11 * q), n = (k) => Math.max(5, Math.round(k * q)); const egg = Array.from({ length: K + 1 }, (_, k) => { const t = k / K, a = t * Math.PI; return [Math.max(0.001, Math.sin(a) ** 0.85 * (0.27 - 0.07 * t)), -0.42 + t * 0.86]; }); // from the breast to the tail
  put(lathe(egg.slice().reverse().map(([r, y]) => [r, -y]), n(16)), paint(BLUE, 0.14), at(0, 0.44, 0, { rz: -H + 0.3 })); put(ball(0.235, n(14)), paint(CREAM, 0.2), at(0.12, 0.38, 0, { s: [1, 0.88, 0.92] })); put(new THREE.TorusGeometry(0.262, 0.02, 4, n(20)), METAL.brass, at(0.05, 0.46, 0, { ry: H, rx: 0, rz: 0 }));
  put(ball(0.2, n(14)), paint(BLUE, 0.14), at(0.33, 0.72, 0)); put(ball(0.155, n(12)), paint(CREAM, 0.2), at(0.39, 0.68, 0, { s: [0.95, 0.8, 1] })); put(new THREE.ConeGeometry(0.07, 0.24, n(8)), METAL.brass, at(0.58, 0.7, 0, { rz: -H - 0.1 })); for (const s of [-1, 1]) { put(ball(0.045, n(8)), { c: 0x140d08, r: 0.05 }, at(0.45, 0.77, s * 0.135)); put(cyl(0.07, 0.03, n(10)), METAL.brass, at(0.44, 0.77, s * 0.12, { rx: H })); put(cyl(0.018, 0.24, 5), METAL.brass, at(0.04, 0.12, s * 0.09)); put(box(0.18, 0.025, 0.05, 0.01, 1), METAL.brass, at(0.07, 0.013, s * 0.09)); }
  for (const s of [-1, 0, 1]) put(plate([[0, -0.05], [-0.5, -0.09], [-0.56, 0], [-0.5, 0.09], [0, 0.05]], 0.03, 0.008), s ? paint(BLUE, 0.16) : paint(RED, 0.2), at(-0.32, 0.5 + (s ? 0 : 0.02), s * 0.03, { rx: -H, ry: s * 0.3, rz: 0.16, order: 'YZX' }));
  put(cyl(0.025, 0.22, 5), METAL.brass, at(-0.1, 0.74, 0)); return c.geometry();
}
/** hinged along x at the origin, reaching out along +z */
const wingShape = () => { const c = new Craft(), out = [[0.24, 0], [0.26, 0.3], [0.1, 0.72], [-0.06, 0.98], [-0.14, 0.86], [-0.2, 0.9], [-0.24, 0.72], [-0.32, 0.72], [-0.32, 0.5], [-0.4, 0.46], [-0.36, 0.2], [-0.26, 0]]; c.add(plate(out, 0.035, 0.01), paint(BLUE, 0.14), at(0, 0, 0, { rx: H })); c.add(plate(out.map(([x, y]) => [x * 0.62 + 0.02, y * 0.66 + 0.02]), 0.05, 0.01), paint(0xf0b030, 0.2), at(0, 0, 0, { rx: H })); return c.geometry(); };
const keyShape = () => { const c = new Craft(); for (const s of [-1, 1]) c.add(new THREE.TorusGeometry(0.075, 0.026, 5, 12), METAL.brass, at(s * 0.085, 0.1, 0)); return c.add(cyl(0.022, 0.1, 8), METAL.brass, at(0, 0, 0)).geometry(); };
const cog = () => { const c = new Craft(), s = new THREE.Shape(), n = 14; for (let k = 0; k < n; k++) for (const [a, r] of [[0, 0.8], [0.22, 0.98], [0.5, 0.98], [0.72, 0.8]]) { const q = ((k + a) / n) * TAU; s[k || a ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } const holes = Array.from({ length: 5 }, (_, k) => { const h = new THREE.Path(), q = (k / 5) * TAU; h.absarc(Math.cos(q) * 0.46, Math.sin(q) * 0.46, 0.17, 0, TAU, true); return h; }); c.add(plate(s, 0.18, 0.035, holes), { c: 0xe6ebf0, m: 0.4, r: 0.28, g: 0.04 }); c.add(cyl(0.16, 0.3, 18), paint(RED, 0.08), at(0, 0, 0, { rx: H })); return c.geometry(); };
/** Places on the far rails: out of the marble's way, never between it and the camera. */
export function perches(course, S, want, R) {
  const rail = []; for (const s of course.statics) if (s.mat === 'rail' && s.kind !== 'ghost') { const p = s.positions; for (let i = 0; i < p.length; i += 3) rail.push([p[i], p[i + 1], p[i + 2]]); }
  const out = [], step = Math.max(1, Math.floor(S.line.length / want)); for (let k = Math.floor(step / 2); k < S.line.length && out.length < want; k += step) {
    const p = S.line[k]; let best = null, most = -1; for (const v of rail) { const dx = v[0] - p[0], dz = v[2] - p[2], d = Math.hypot(dx, dz), far = -(dx + dz); if (d > 8 || d < 1.6 || far < 1.2 || Math.abs(v[1] - p[1] - 0.2) > 1.5 || v[1] < p[1] - 0.5) continue; const q = far * 0.4 - Math.abs(d - 4.5) + v[1] * 2 + R() * 1.4; if (q > most) { most = q; best = v; } }
    if (!best || out.some((o) => Math.hypot(o[0] - best[0], o[2] - best[2]) < 4) || S.hides(best[0], best[2], 0.4, best[1], best[1] + 1)) continue; out.push(best);
  } return { places: out, rail };
}
export function birds(course, kit, S) {
  const G = new THREE.Group(), R = rng('birds' + course.id), { places, rail } = perches(course, S, [7, 9, 11, 12][quality.level], R), B = [], g = finishOf(course, S), gx = g.x, gz = g.z, wide = g.r;
  for (const v of places) { const near = rail.filter((q) => Math.abs(q[1] - v[1]) < 0.12 && Math.hypot(q[0] - v[0], q[2] - v[2]) < 3.2), n = 1 + Math.floor(R() * 2.4); for (let k = 0; k < n; k++) { let p = v; if (k) { p = near.find((q) => B.every((b) => Math.hypot(b.x - q[0], b.z - q[2]) > 1.05 || Math.abs(b.y - q[1]) > 2)); if (!p) break; } B.push({ x: p[0], y: p[1], z: p[2], yaw: R() * TAU, turn: 0, t: -1, a: R() * TAU, dir: R() < 0.5 ? -1 : 1, ph: R() * 9, p: [...p], h: 0, last: [...p], near: 4.6 + R() * 2, flap: 0, key: 0 }); } }
  const n = Math.max(1, B.length), m = tin(kit), bodies = new Many(kit, bodyShape(), m, n, { shade: bodyShape(0.5) }), wings = new Many(kit, wingShape(), m, n * 2), keys = new Many(kit, keyShape(), m, n, { cast: false }), COGS = [9, 11, 13, 14][quality.level], cogs = new Many(kit, cog(), m, COGS); cogs.object.visible = false; G.add(bodies.object, wings.object, keys.object, cogs.object);
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), one = new THREE.Vector3(), SIZE = 1.18; let glow = 0;
  /** Body, both wings (up = angle above level) and the key, from one pose. */
  const pose = (i, b, yaw, pitch, roll, up, back, tuck, s) => {
    M.compose(P.set(b.p[0], b.p[1], b.p[2]), Q.setFromEuler(E.set(roll, yaw, pitch, 'YZX')), one.setScalar(s)); bodies.matrix(i, M);
    for (const k of [0, 1]) { W.compose(P.set(0.02, 0.56, k ? 0.13 : -0.13), Q.setFromEuler(E.set(k ? -up : Math.PI + up, k ? -back : back, k ? -tuck : tuck, 'YXZ')), one.set(1, 1, 1)); wings.matrix(i * 2 + k, W.premultiply(M)); }
    W.compose(P.set(-0.1, 0.84, 0), Q.setFromEuler(E.set(0, b.key, 0, 'YXZ')), one.set(1, 1, 1)); keys.matrix(i, W.premultiply(M)); };
  return { object: G, finish() { for (const b of B) b.from = [...b.p]; }, update(dt, { time, info, stage }, t, grown) {
    const near = info[0], home = t >= 0;
    for (let i = 0; i < B.length; i++) { const b = B[i];
      let yaw, pitch = 0, roll = 0, up = 0, back = 1.25; const x0 = b.p[0], y0 = b.p[1], z0 = b.p[2];
      if (home && b.from) { // round and round the winner, then home
        const a = (i / B.length) * TAU + t * 2.1, r = wide + 3.4 + (i % 3) * 1.1, k = ease((t - (i % 5) * 0.05) / 0.85), back2 = ease((t - 6) / 2.4), tx = gx + Math.cos(a) * r, ty = g.y + 2.6 + (i % 4) * 0.9 + Math.sin(t * 2 + i) * 0.35 + t * 0.2, tz = gz + Math.sin(a) * r;
        b.p[0] = b.from[0] + (tx - b.from[0]) * k; b.p[1] = b.from[1] + (ty - b.from[1]) * k; b.p[2] = b.from[2] + (tz - b.from[2]) * k; b.p[0] += (b.x - b.p[0]) * back2; b.p[1] += (b.y - b.p[1]) * back2 + Math.sin(back2 * Math.PI) * 2; b.p[2] += (b.z - b.p[2]) * back2; b.air = back2 < 0.995; b.t = -1;
      } else {
        b.from = null; if (b.t < 0) { let d = 99; for (const q of info) if (q.alive) d = Math.min(d, Math.hypot(q.pos[0] - b.x, q.pos[1] - b.y, q.pos[2] - b.z)); if (d < b.near) b.t = 0.0001; }
        if (b.t >= 0) { b.t += dt; const u = Math.min(1, b.t / 7.5), w = Math.sin(Math.PI * u) ** 0.8, a = b.a + u * TAU * 1.5 * b.dir, r = 3.6 * w; b.p[0] = b.x - 4.4 * w + (Math.cos(a) - Math.cos(b.a) * (1 - w)) * r; b.p[2] = b.z - 4.4 * w + (Math.sin(a) - Math.sin(b.a) * (1 - w)) * r; b.p[1] = b.y + 5 * w + Math.sin(u * 17 + b.ph) * 0.35 * w; b.air = u < 1; if (u >= 1) { b.t = -1; b.near = 4.6; } }
        else { b.air = false; b.p[0] = b.x; b.p[1] = b.y; b.p[2] = b.z; }
      }
      const vx = b.p[0] - x0, vy = b.p[1] - y0, vz = b.p[2] - z0, sp = Math.hypot(vx, vz);
      if (b.air) { if (dt > 0 && sp > 1e-4) { const want = Math.atan2(-vz, vx), d = ((want - b.yaw + 9.4248) % TAU) - Math.PI; b.turn += (Math.max(-1, Math.min(1, d * 3)) - b.turn) * (1 - Math.exp(-6 * dt)); b.yaw += d * (1 - Math.exp(-9 * dt)); b.climb = (b.climb || 0) + (Math.atan2(vy, sp) * 0.7 - (b.climb || 0)) * (1 - Math.exp(-6 * dt)); } b.flap += dt * (b.t >= 0 && b.t < 1.4 ? 30 : 19); b.fold = Math.max(0, (b.fold ?? 1) - dt * 9); pitch = b.climb || 0; roll = b.turn * 0.55; up = Math.sin(b.flap) * 0.75 + 0.2; back = b.fold * 1.25; b.key += dt * 9; }
      else { // at rest: a look to one side, a peck, all in little clicks as clockwork does
        b.fold = Math.min(1, (b.fold ?? 1) + dt * 5); const c = Math.floor(time * 2.2 + b.ph), q = Math.sin(c * 12.9898 + b.ph * 7) * 43758.5453, f = q - Math.floor(q), snap = ease(((time * 2.2 + b.ph) % 1) * 4); b.look = (b.look || 0) + ((f - 0.5) * 1.5 * snap - (b.look || 0)) * (1 - Math.exp(-20 * dt)); pitch = f > 0.72 ? -0.75 * Math.sin(Math.min(1, ((time * 2.2 + b.ph) % 1) * 1.4) * Math.PI) : 0; b.key += dt * 0.8; up = -0.12 * b.fold + (1 - b.fold) * 0.4; back = 1.42 * b.fold; b.turn = 0; b.climb = 0; }
      pose(i, b, b.yaw + (b.air ? 0 : b.look || 0), pitch, roll, up, back, (b.fold ?? 1) * 1.15, SIZE * grown);
    }
    bodies.done(); wings.done(); keys.done();
    // a wreath of wheels rises round the winner, each turning the next
    const on = home && t < 6.9; cogs.object.visible = on; if (on) { for (let k = 0; k < COGS; k++) { const a = (k / COGS) * TAU, s = spring((t - k * 0.035) * 1.1) * (1 - ease((t - 6) / 0.8)), r = wide + 1.6, size = ((Math.PI * r) / COGS) * 1.04; W.compose(P.set(gx + Math.cos(a) * r, g.y - 0.4 + s * 1.5, gz + Math.sin(a) * r), Q.setFromEuler(E.set(-0.5, H - a, (k % 2 ? 1 : -1) * t * 3.2 + (k % 2) * 0.22, 'YXZ')), one.setScalar(Math.max(0.0001, s * size))); cogs.matrix(k, W); } cogs.done(); }
    if (home && dt > 0 && t < 2.6) { glow += dt; if (glow > 0.12) { glow = 0; const a = t * 4; stage.fx?.sparks([gx + Math.cos(a) * wide * 1.4, g.y + 0.8, gz + Math.sin(a) * wide * 1.4], [0, 1, 0], 9, 9, 0xffb54a, { grav: 9, life: 0.9, bias: 1.6 }); } }
  } };
}
