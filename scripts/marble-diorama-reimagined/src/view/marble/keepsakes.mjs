// The two keepsake marbles, earned by making the toymaker's orders. Same conventions as types.mjs: `interior` marches
// through the ball in radii, everything else is an ordinary physical surface in the ball's own space.
import { THREE, U, bump } from '../kit.mjs';
import { float, vec2, vec3, vec4, color, positionLocal, modelWorldMatrix, mix, smoothstep, step, clamp, max, min, abs, dot, length, normalize, fract, floor, exp, sin, cos, atan, If, Loop, Break, Fn, fwidth, cross, mx_noise_float as noise } from 'three/tsl';
import { byLevel, hash3, R } from './optics.mjs';

const PI2 = Math.PI * 2, aa = (d, w) => { const e = fwidth(d).add(0.003); return smoothstep(float(w).add(e), float(w).sub(e), d); };
const GOLD = 0xffc163;

// ---------- the snow globe: a cottage that always stands upright, while the glass and its brass hoops roll round it ----------
const FACING = Math.PI / 4 + 0.32, FC = Math.cos(FACING), FS = Math.sin(FACING), TREES = [[-0.46, 0.06, 0.62, 0.21], [0.4, -0.34, 0.5, 0.17], [-0.3, -0.42, 0.42, 0.15]]; // x, z, height, girth, in the cottage's own frame
const box = (p, b) => { const q = abs(p).sub(b); return length(max(q, 0)).add(min(max(q.x, max(q.y, q.z)), 0)); };
/** Distances to the parts: x = snow, y = walls, z = snowy roof, w = trees. */
const parts = Fn(([p]) => {
  const g = length(p.sub(vec3(0, -1.75, 0))).sub(1.36).add(noise(p.mul(4)).mul(0.012)), h = p.sub(vec3(0.03, -0.27, 0.02));
  const wall = min(max(box(h, vec3(0.21, 0.17, 0.17)), abs(h.x).mul(0.72).add(h.y.sub(0.17)).mul(0.69).sub(0.16)), max(box(h.sub(vec3(0, 0.2, 0)), vec3(0.21, 0.13, 0.165)), abs(h.x).mul(0.69).add(h.y.sub(0.33).mul(0.72)))), chimney = box(h.sub(vec3(0.12, 0.27, -0.06)), vec3(0.036, 0.13, 0.036));
  const slope = abs(h.x).mul(0.69).add(h.y.sub(0.36).mul(0.72)), roof = max(abs(slope).sub(0.035), max(abs(h.z).sub(0.225), h.y.negate().add(0.06))).sub(0.012), cap = box(h.sub(vec3(0.12, 0.415, -0.06)), vec3(0.04, 0.012, 0.04)).sub(0.012);
  let tree = float(9); for (const [x, z, H, w] of TREES) { const q = p.sub(vec3(x, -0.46, z)), t = q.y.div(H).clamp(0, 1), tier = float(1).sub(fract(t.mul(3.6))).mul(0.42).add(0.58), r = float(1).sub(t).mul(w).mul(tier); tree = min(tree, max(length(q.xz).sub(r).mul(0.62), abs(q.y.sub(H / 2)).sub(H / 2))); }
  return vec4(g, min(wall, chimney), min(roof, cap), tree);
});
const near = (p) => { const q = parts(p); return min(min(q.x, q.y), min(q.z, q.w)); };
export function snow(tint) {
  const n = normalize(positionLocal), hoop = aa(abs(n.y), 0.05), cross2 = aa(abs(n.x), 0.032), ring = max(hoop, cross2), rivet = aa(length(vec2(fract(atan(n.z, n.x).div(PI2).mul(16)).sub(0.5).mul(0.39), n.y)), 0.018).mul(hoop);
  return { rough: mix(float(0.02), 0.2, ring), color: mix(vec3(0), mix(color(GOLD), color(0x7a4a1a), rivet), ring), metal: ring, normal: bump(ring.mul(0.006).add(rivet.mul(0.004)), float(1)), caustic: 0.5, glow: 0.3, interior(s) {
    // into the frame of the room: up is up, and the door looks at whoever is watching
    const room = (v) => { const q = normalize(modelWorldMatrix.mul(vec4(v, 0)).xyz); return vec3(q.x.mul(FC).sub(q.z.mul(FS)), q.y, q.x.mul(FS).add(q.z.mul(FC))); }, o = room(s.p0).toVar(), d = room(s.d).toVar(), key = room(s.key).toVar(), end = s.chord;
    const t = float(0.02).toVar(), hit = float(0).toVar(); Loop(byLevel(26, 34, 44, 56), () => { const h = near(o.add(d.mul(t))).toVar(); If(h.lessThan(0.004), () => { hit.assign(1); Break(); }); t.addAssign(h.mul(0.9).max(0.004)); If(t.greaterThan(end), () => { Break(); }); });
    const p = o.add(d.mul(t)).toVar(), q = parts(p).toVar(), e = 0.006, N = normalize(vec3(near(p.add(vec3(e, 0, 0))).sub(near(p.sub(vec3(e, 0, 0)))), near(p.add(vec3(0, e, 0))).sub(near(p.sub(vec3(0, e, 0)))), near(p.add(vec3(0, 0, e))).sub(near(p.sub(vec3(0, 0, e))))).add(1e-5)).toVar(), m = min(min(q.x, q.y), min(q.z, q.w)).add(0.003), h = p.sub(vec3(0.03, -0.27, 0.02));
    const pane = (c, r) => { const u = abs(c).sub(r); return smoothstep(0.004, -0.004, max(u.x, u.y)).mul(smoothstep(0.004, 0.011, min(abs(c.x), abs(c.y.add(0.004))))); }, front = step(0.5, N.z).mul(step(q.y, m)), side = step(0.5, abs(N.x)).mul(step(q.y, m)).mul(step(h.y, 0.15));
    const window = max(front.mul(max(pane(h.xy.sub(vec2(0.1, 0.02)), vec2(0.046, 0.05)), pane(h.xy.sub(vec2(0, 0.23)), vec2(0.036, 0.036)))), side.mul(pane(h.zy.sub(vec2(0, 0.02)), vec2(0.05, 0.05)))), door = front.mul(smoothstep(0.004, -0.004, max(abs(h.x.add(0.085)).sub(0.045), abs(h.y.add(0.07)).sub(0.1))));
    const logs = abs(sin(h.y.mul(95))).mul(0.3).add(0.7), white = color(0xf4f8ff), wall = mix(mix(color(0xb5532e).mul(logs), color(0xfff0d0), 0.06), color(tint).mul(0.55), door), needles = mix(color(0x1f5a3a), white, smoothstep(0.35, 0.75, N.y.add(noise(p.mul(22)).mul(0.25))));
    const alb = mix(mix(mix(needles, white, step(q.z, m)), wall, step(q.y, m)), white, step(q.x, m)), lam = dot(N, key).max(0), shade = smoothstep(0, 0.09, near(p.add(key.mul(0.12)))).mul(0.6).add(0.4), sky = N.y.mul(0.35).add(0.75), ao = smoothstep(0, 0.12, near(p.add(N.mul(0.12)))).mul(0.45).add(0.55);
    const warm = color(0xffa63c), spill = exp(length(p.sub(vec3(0.13, -0.33, 0.33))).mul(-7)).mul(1.1); // lamplight on the snow before the window
    const lit = alb.mul(s.sun.mul(lam.mul(shade).mul(0.85)).add(s.amb.mul(sky).mul(ao).mul(1.35)).add(0.02)).add(warm.mul(alb).mul(spill)).add(warm.mul(window).mul(2.6));
    // clear winter air, a little darker towards the top so that the flakes tell
    const far = o.add(d.mul(end)), dusk = mix(color(0xbcd3ea), color(0x24406e), smoothstep(-0.35, 0.75, far.y)).mul(s.amb.mul(0.9).add(s.sun.mul(0.14))), air = mix(s.back(), dusk, 0.66), L = mix(air, lit, hit).toVar(), stop = mix(end, t, hit);
    // flakes: real specks in a few slices of the ball, falling and drifting, hidden by whatever stands before them
    const K = byLevel(4, 5, 7, 8), wind = vec3(sin(U.time.mul(0.7)).mul(0.5), U.time.mul(0.95), cos(U.time.mul(0.6)).mul(0.5));
    Loop(K, ({ i }) => { const at = float(i).add(0.5).div(K).mul(end), x = o.add(d.mul(at)).mul(6.5).add(wind), c = floor(x), r = hash3(c.add(5)), to = c.add(r.mul(0.7).add(0.15)).sub(x), l = length(cross(to, d)), w = r.x.mul(0.05).add(0.05); L.addAssign(white.mul(s.sun.mul(0.55).add(s.amb.mul(1.3))).mul(smoothstep(w, w.mul(0.35), l)).mul(step(at, stop)).mul(step(0.3, r.y)).mul(0.9)); });
    return L.mul(ring.oneMinus());
  } };
}

// ---------- the masterpiece: cloisonne, night-blue enamel between gold wires ----------
export function gilt(tint, blue, o, at = positionLocal) {
  const p = at.div(R), n = normalize(p), a = atan(n.z, n.x).div(PI2), lat = abs(n.y), r = length(n.xz), main = color(new THREE.Color(tint).multiplyScalar(blue ? 1.15 : 0.95)), deep = color(new THREE.Color(tint).multiplyScalar(0.35)), fold = (k, off = 0) => abs(fract(a.mul(k).add(off)).sub(0.5)).mul(2); // 0 in the middle of a petal, 1 between two
  const night = color(0x0a1c56), sea = color(0x0f8f8a), cream = color(0xfff1d2), wire = (d, w) => aa(abs(d), w), fill = (d) => aa(d, 0), M = (x, y, k) => mix(x, y, k);
  // star at each pole, a ring of petals round it, then the sky, then the belt
  const cap = lat.greaterThan(0.2), star = r.sub(mix(float(0.36), 0.15, fold(8))), eye = r.sub(0.085), petal = length(vec2(fold(8, 0.5).mul(r).mul(0.39), r.sub(0.56))).sub(0.125).max(star.negate().add(0.012)), leaf = length(vec2(fold(8).mul(r).mul(0.39), r.sub(0.72).mul(0.72))).sub(0.07), hem = lat.sub(0.27);
  const beltD = abs(fract(a.mul(12)).sub(0.5)).mul(0.52).add(lat.mul(1.0)).sub(0.15), gemD = length(vec2(fract(a.mul(12)).sub(0.5).mul(0.52), n.y)).sub(0.055), beadD = length(vec2(fract(a.mul(12).add(0.5)).sub(0.5).mul(0.52), n.y)).sub(0.038);
  const speckAt = p.mul(9), id = hash3(floor(speckAt).add(3)), speck = aa(length(fract(speckAt).sub(id.mul(0.5).add(0.25))), 0.07).mul(step(0.62, id.x));
  const skyC = M(M(M(M(night, main, fill(petal)), sea, fill(leaf)), cream, fill(star)), main, fill(eye)), beltC = M(M(M(cream, deep, fill(beltD)), main.mul(1.1), fill(gemD)), sea, fill(beadD)), col = cap.select(skyC, beltC);
  const skyW = max(max(max(wire(petal, 0.011), wire(leaf, 0.009)), max(wire(star, 0.012), wire(eye, 0.011))), speck.mul(fill(petal).oneMinus()).mul(fill(leaf).oneMinus()).mul(fill(star).oneMinus())), beltW = max(max(wire(beltD, 0.01), wire(gemD, 0.009)), wire(beadD, 0.009)), rope = aa(abs(lat.sub(0.235)), 0.034), gold = max(cap.select(skyW, beltW), rope);
  const twist = sin(a.mul(PI2 * 26).add(lat.sub(0.235).mul(70))).mul(0.5).add(0.5), pool = noise(p.mul(7)).mul(0.5).add(0.5), grain = noise(p.mul(60)).mul(0.5).add(0.5);
  return { color: mix(col.mul(pool.mul(0.35).add(0.75)), color(GOLD).mul(mix(float(1), twist.mul(0.5).add(0.6), rope)), gold), metal: gold, rough: mix(float(0.16), grain.mul(0.1).add(0.2), gold), coat: 1, coatRough: 0.03, normal: bump(gold.mul(0.0045).add(rope.mul(twist).mul(0.007)), float(1)), caustic: 0, glow: 0.2 };
}
