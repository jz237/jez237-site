// Halcyon: the flight. There are no cuts. Inside a world the camera glides from one view to the next;
// between worlds both run live, the traveller holds its place in the frame, and the next world opens around it.
import * as THREE from '../vendor/three.module.min.js';
import { score, solo, snap, beatIndex, plucks, BEATS, WURM_T, DURATION } from './score.js?v=232e78d4';
import { makeUniforms, backdrops, ground, riverX, mobile } from './engine.js?v=232e78d4';
import * as A from './actors.js?v=232e78d4';
import { makeBird } from './bird.js?v=232e78d4';
import { makeShip } from './ship.js?v=232e78d4';
import { makeMorph } from './morph.js?v=232e78d4';
import { makeForest, makeFalls, makeLantern, makeBranch, makeLegs } from './nature.js?v=232e78d4';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, PI, min, max, exp, abs, floor, pow, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new V3(x, y, z), sat = x => max(0, min(1, x)), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, ease = x => { x = sat(x); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, x) => a + (b - a) * x, TAU = PI * 2, UP = V(0, 1, 0);
const mixA = (a, b, w) => { const d = ((b - a + PI) % TAU + TAU) % TAU - PI; return a + d * w; };
function blend(a, b, w) { // any mixture of numbers, lists and settings
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * w;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => blend(v, b[i], w));
  if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a ? k in b ? blend(a[k], b[k], w) : a[k] : b[k]; return o; }
  return w < .5 ? a : b;
}
function track(keys) { // distance travelled under a smoothly changing speed
  const N = 20 * 580, x = new Float64Array(N + 1); let j = 0; const v = t => { while (j < keys.length - 2 && t > keys[j + 1][0]) j++; while (j > 0 && t < keys[j][0]) j--; const [a, p] = keys[j], [b, q] = keys[min(keys.length - 1, j + 1)]; return b > a ? mix(p, q, ss(a, b, t)) : p; };
  for (let i = 0; i < N; i++) x[i + 1] = x[i] + v(i / 20) / 20; return t => { const u = max(0, min(N - 1, t * 20)), i = floor(u); return x[i] + (x[i + 1] - x[i]) * (u - i); };
}

export const CHAPTERS = [[0, 'First light', 'I'], [46.75, 'The river country', 'I'], [79.5, 'Gates of fire', 'I'], [143.9, 'Among the worlds', 'I'], [198.3, 'The long winter', 'II'], [254.2, 'Two voices', 'II'], [271.75, 'Thaw', 'II'], [337.9, 'Something under the ice', 'III'], [386.25, 'The serpent wakes', 'III'], [433.3, 'Inside', 'III'], [464.5, 'The engine room', 'III'], [496, 'Starflight', 'III'], [544, 'Home', 'III']].map(([t, n, m]) => ({ t: t ? snap(t) : 0, n, m }));

export function makeDirector(gl) {
  const U = makeUniforms(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .05, 600), bg = backdrops(U);
  for (const k in bg) scene.add(bg[k]);
  const bird = makeBird(U, mobile), ship = makeShip(U, mobile), morph = makeMorph(U, bird, ship, mobile ? 700 : 2000), trail = A.makeTrail(U), swarm = A.makeSwarm(U, mobile ? 60000 : 190000), gates = A.makeGates(U), flock = A.makeFlock(U, mobile ? 200 : 460), forest = makeForest(U, mobile ? 44 : 104), lampA = makeLantern(U), lamp = makeLantern(U), seeker = A.makeSeeker(U, lampA), branch = makeBranch(U), legs = makeLegs(U), cols = A.makeColumns(U, mobile ? 76 : 132), wA = A.makeWyrm(U, 520, 22), wB = A.makeWyrm(U, 520, 22);
  U.uValley.value = 30; U.uAmp.value = 15;
  const CZ = 300, crystals = A.makeCrystals(U, mobile ? 260 : 460, (i, r) => {
    const cl = floor(i / 5), h1 = k => abs(sin(cl * 91.7 + k * 47.3) * 9173.7) % 1, side = h1(1) < .5 ? -1 : 1, z = CZ - 14 + h1(2) * 78, off = 2.3 + pow(h1(3), 1.5) * 15, a = r() * 6.28, d = .25 + r() * .75, big = i % 5 === 0;
    return { x: riverX(z) + side * off + cos(a) * d, y: max(.15, ground(U, riverX(z) + side * off + cos(a) * d, z + sin(a) * d) - .25), z: z + sin(a) * d, w: (big ? .34 : .13 + r() * .12) * (1 + h1(4)), h: (big ? 2.2 : .7 + r() * 1.1) * (1 + h1(4) * 1.1), tx: cos(a) * (big ? .12 : .5), tz: sin(a) * (big ? .12 : .5) };
  }, plucks);
  const block = A.makeCrystals(U, 1, () => ({ x: riverX(CZ + 26), y: .2, z: CZ + 26, w: 1.35, h: 6.6, tx: 0, tz: 0 }), plucks, true);
  // the seeker's walk, step by step
  const SK = tt => { const z = CZ + 3 + ss(198, 243, tt) * 17 + (min(tt, 243) - 198) * .012; return V(riverX(z) + .4, .62, z); }, walk = [0]; for (let i = 1; i < 520; i++) walk[i] = walk[i - 1] + SK(198 + i * .1).distanceTo(SK(198 + i * .1 - .1));
  const walked = tt => { const x = max(0, min(518.9, (tt - 198) * 10)), i = floor(x); return walk[i] + (walk[i + 1] - walk[i]) * (x - i); }, STEP = .31, PR = [];
  for (let n = 1, tt = 198; tt < 245; tt += .02) if (walked(tt) / STEP > n - .5) { const p = SK(tt), q = SK(tt + .2), y = atan2(q.x - p.x, q.z - p.z), sd = n & 1 ? -1 : 1; PR.push([p.x + cos(y) * sd * .055 + sin(y) * .15, .635, p.z - sin(y) * sd * .055 + cos(y) * .15, tt, y]); n++; }
  const prints = A.makePrints(U, PR);
  const actors = { block, bird, ship, morph, forest, lamp, branch, legs, prints, trail, swarm, gates, flock, seeker, cols, wA, wB, crystals }; for (const k in actors) scene.add(actors[k]);
  const S = swarm.userData, T = trail.userData, B = bird.userData, W = ship.userData, G = gates.userData, F = flock.userData, K = cols.userData, X = crystals.userData, XB = block.userData, BR = branch.userData, SKR = seeker.userData;
  for (const o of [bird, gates, flock]) o.traverse(m => m.layers.enable(2));
  const BURST = snap(381.9), LAND_T = 557.0, B0 = beatIndex(snap(388.0) + .01), B1 = B0 + 10, R0 = beatIndex(snap(545.3) + .01), R1 = R0 + 6;
  let P = {}, s = null, t = 0, hero = null, view = null, calm = 1;

  const set = o => { for (const k in o) { const u = U[k], v = o[k]; if (Array.isArray(v)) u.value.isColor ? u.value.setRGB(...v) : u.value.set(...v); else u.value = v; } };
  const sun = (az, el) => U.uSun.value.set(sin(az) * cos(el), sin(el), cos(az) * cos(el));
  const see = (...k) => { for (const n of k) (bg[n] || actors[n]).visible = true; };
  const f1 = V(), f2 = V(), rt = V(), up = V(), m4 = new THREE.Matrix4();

  // ---------------- flight
  function heading(path, tt, h = .7) { const a = path(tt - h), b = path(tt + h); return atan2(b.x - a.x, b.z - a.z); }
  function fly(o, path, { size = 1, amp = 1, flap = 1, glow = .5, thrust = 1, bank = 1, trailA = o === ship ? 1 : 0, w = .05, dt = .045, born = 0 } = {}) {
    const p = path(t).clone(), q = path(t + .08), r = path(t - .08); f1.subVectors(q, r).normalize(); f2.subVectors(q, p).sub(up.subVectors(p, r)); rt.crossVectors(UP, f1).normalize(); up.crossVectors(f1, rt);
    const lat = f2.dot(rt) / (.0064 * size), lean = .85 * Math.tanh(-lat * .055 * bank * (o === ship ? 1.5 : 1)); m4.makeBasis(rt, up, f1); o.quaternion.setFromRotationMatrix(m4); o.rotateZ(lean); o.scale.setScalar(size); o.visible = true;
    if (o === bird) { // a small bird's flight: a burst of quick beats, then a glide on still wings, in time with the band
      const ph = (s.beat / 8) % 1, env = 1 - ss(.60, .67, ph) * (1 - ss(.93, .995, ph)), a = amp * (.07 + .80 * env * flap) * (.86 + .26 * s.mid), fl = (s.beat * 2 % 1) * TAU + PI;
      B.uFlap.value = fl; B.uAmpl.value = a; B.uSpread.value = 1 - .10 * (1 - env); B.uGlow.value = glow; B.uDiss.value = born; B.uPerch.value = 0; B.uLampK.value.set(0, 1);
      p.y += size * (.13 * (ss(0, .62, ph) - ss(.66, 1, ph)) - .06 + .030 * a * sin(fl + 1.1)); o.rotateX(-.10 * env + .05 + .035 * a * sin(fl + .4));
      B.uHead.value.set(.10 * env - .04 - .03 * a * sin(fl + .4), .30 * Math.tanh(lat * .05) + .16 * sin(t * .47) * ss(.2, .8, sin(t * .31)), -lean * .72);
    } else { W.uGlow.value = glow; W.uThrust.value = thrust; W.uFan.value = 1.5 * abs(lean) + .35 * s.low - .2 + .25 * sin(t * .6); }
    o.position.copy(p);
    if (trailA > 0) { trail.visible = true; T.uTrA.value = trailA; T.uTrW.value = w * size;
      for (let i = 0; i < A.TRAIL; i++) { const tt = t - i * dt, a = path(tt), fw = f2.subVectors(path(tt + .06), a).normalize(), R = V().crossVectors(UP, fw).normalize(), Q = V().crossVectors(fw, R), sp = (o === bird ? 1.2 : 2.45) * size, h = (o === bird ? 0 : .30) * size, bk = (o === bird ? .3 : 1.05) * size;
        T.pts[0][i].copy(a).addScaledVector(fw, -.5 * size); T.pts[1][i].copy(a).addScaledVector(R, sp).addScaledVector(Q, h).addScaledVector(fw, -bk); T.pts[2][i].copy(a).addScaledVector(R, -sp).addScaledVector(Q, h).addScaledVector(fw, -bk); } }
    U.uHero.value.copy(p); X.uHero.value.copy(p); hero = { o, pos: path(t).clone(), yaw: heading(path, t), size, js: size, path }; return p;
  }
  // Feather to metal, or back again: a front runs along the body, one plate-width on every beat.
  function change(f, k) { const m = morph.userData; bird.position.copy(ship.position); bird.quaternion.copy(ship.quaternion); bird.scale.setScalar(.62 * k); ship.scale.setScalar(.34 * k); U.uMC.value.copy(ship.position); U.uMF.value.set(0, 0, 1).applyQuaternion(ship.quaternion);
    U.uCutB.value = .62 * k * (-.95 + 1.62 * f); U.uCutS.value = .34 * k * (-1.95 + 4.75 * f); bird.visible = f < 1.02; ship.visible = f > .02; W.uThrust.value *= ss(.35, .95, f); if (f > -.1 && f < 1.35) { morph.visible = true; morph.position.copy(ship.position); morph.quaternion.copy(ship.quaternion); m.uFront.value = f; m.uSB.value = .62 * k; m.uSS.value = .34 * k; } }
  const front_ = (b0, b1) => { const q = max(0, min(1, (s.beat - b0) / (b1 - b0))) * (b1 - b0), n = floor(q); return -.12 + 1.5 * (n + ease(min(1, (q - n) * 1.35))) / (b1 - b0); };
  // ---------------- cameras. Each returns [eye, target, field of view, roll]. "rel" ones live in the traveller's own frame.
  const local = (h, x, y, z) => { const c = cos(h.yaw), q = sin(h.yaw), k = h.size; return V(h.pos.x + (x * c + z * q) * k, h.pos.y + y * k, h.pos.z + (-x * q + z * c) * k); };
  const rel = f => c => { const [e, a, fov = 45, roll = 0] = f(c.k, c.l); return [local(hero, ...e), local(hero, ...a), fov, roll]; };
  const chase = (d, h, sx = 0, fov = 50) => rel((k, l) => [[sx + .35 * sin(l * .37), h + .12 * sin(l * .5), -d], [sx * .25, .12, 4.5], fov, .03 * sin(l * .5)]);
  const front = (d, h, sx, fov = 36) => rel((k, l) => [[sx + .25 * sin(l * .3), h, d - .5 * k], [0, .04, -.05], fov, -.03]);
  const side = (d, h, z = .5, fov = 36) => rel((k, l) => [[d, h + .1 * sin(l * .4), z * (1 - 1.6 * k)], [0, .03, .02], fov, .02]);
  const wide = (h, d, sx, fov = 56) => rel((k, l) => [[sx, h + k * .9, -d], [0, -.1, 7], fov, .03 * (k - .5)]);
  const orbit = (r, h, a0, sp, fov = 40) => rel((k, l) => [[r * sin(a0 + l * sp), h, r * cos(a0 + l * sp)], [0, .02, 0], fov, 0]);
  const over = (h, d, sx = .3, fov = 46) => rel((k, l) => [[sx, h - .5 * k, -d], [0, -.15, .9], fov, .10 * sin(l * .4)]);

  function camera(cams, ctx, pivot) { // glide between views by swinging around what they look at
    const v = cams.list.map(({ q }) => q.cam({ ...ctx, k: (t - q.t) / (q.end - q.t), l: t - q.t }));
    if (v.length === 1) { view = { e: v[0][0], a: v[0][1], fov: v[0][2] || 48, roll: v[0][3] || 0 }; return; }
    const w = cams.w, [a, b] = v, pv = pivot || (hero ? hero.pos : a[1].clone().lerp(b[1], w)); view = { e: swing(a[0], b[0], pv, w), a: a[1].clone().lerp(b[1], w), fov: mix(a[2] || 48, b[2] || 48, w), roll: mix(a[3] || 0, b[3] || 0, w) };
  }
  let memo = { id: -1, d: 0 }; // once a swing has chosen its way round, it keeps to it
  function swing(p, q, c, w) { const a = p.clone().sub(c), b = q.clone().sub(c), ra = hypot(a.x, a.z), rb = hypot(b.x, b.z), th0 = atan2(a.x, a.z), dd = ((atan2(b.x, b.z) - th0 + PI) % TAU + TAU) % TAU - PI, d = memo.fresh ? dd : dd + TAU * Math.round((memo.d - dd) / TAU), th = th0 + d * w, r = mix(ra, rb, w) , y = mix(a.y, b.y, w); memo.d = d; memo.fresh = false; return V(c.x + sin(th) * r, c.y + y, c.z + cos(th) * r); }
  const dry = p => { p.y = max(p.y, ground(U, p.x, p.z) + .75, U.uWater.value + .3); return p; };
  function aim(aspect) { cam.position.copy(view.e); cam.up.copy(UP); if (view.flat) cam.up.set(0, 0, -1); cam.lookAt(view.a); cam.rotateZ(view.roll);
    let v = Math.tan(view.fov * (1 - .008 * s.kick) * PI / 360); if (aspect < 1.6) v *= min(2.1, pow(1.6 / aspect, .62)); cam.fov = Math.atan(v) * 360 / PI; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uCamPos.value.copy(cam.position); U.uCamMat.value.setFromMatrix4(cam.matrixWorld); U.uTan.value.set(v * aspect, v); }

  const swarmAs = (a, b, m, c, sc, gain, size, c1, c2) => { swarm.visible = gain > .003; S.uFA.value = a; S.uFB.value = b; S.uMix.value = m; S.uCen.value.copy(c); S.uSc.value = sc; S.uGain.value = gain; S.uSize.value = size; S.uC1.value.setRGB(...c1); S.uC2.value.setRGB(...c2); };
  const chordC = k => s.chord.map(v => v * k);
  const flockAt = (fs, r) => { if (fs < .02) return; flock.visible = true; const h = hero, c = local(h, .5, 1.5, 9); F.uFl.value.copy(c); F.uFlR.value = r; F.uFlS.value = .50 * fs * h.size; F.uFlG.value = .5; };

  // ---------------- light and land
  const GOLD = { uSunC: [3.0, 1.75, .88], uZen: [.10, .24, .54], uHor: [1.0, .50, .25], uStars: 0, uAurora: 0, uCirrus: .75 };
  const MORN = { uSunC: [2.9, 2.15, 1.45], uZen: [.12, .32, .70], uHor: [.68, .66, .64], uStars: 0, uAurora: 0, uCirrus: .6 };
  const DUSK = { uSunC: [2.9, 1.0, .46], uZen: [.09, .09, .32], uHor: [.92, .28, .25], uStars: .35, uAurora: 0, uCirrus: .8 };
  const NIGHT = { uSunC: [.80, .98, 1.45], uZen: [.034, .065, .155], uHor: [.085, .165, .29], uStars: 1, uAurora: 0, uCirrus: 0 };
  const DEEP = { uSunC: [2.6, 2.1, 1.6], uZen: [.03, .045, .10], uHor: [.07, .08, .15], uStars: 0, uAurora: 0, uCirrus: 0, uPlR: 0 };
  const LAND = { uWater: .55, uValley: 13, uAmp: 13, uSnow: .62, uFog: .010, uRip: .30, uFrozen: 0, uRock: [.20, .15, .125], uGrass: [.10, .16, .05], uWatC: [.012, .05, .07], uRipC: [.25, .60, 1.1], uPlR: 0, uPlDir: [.6, -.6, .5], uForest: 1, uMist: .55 };

  const Zr = track([[0, 9], [68, 9], [73, 3.6], [77, 3.6], [82, 12], [139, 13], [270, 11], [298, 11], [305, 15], [580, 15]]), Zc = track([[0, 6], [46, 6], [100, 7], [116, 7], [121, 11], [139, 8], [288, 9], [302, 9], [316, 13], [580, 13]]);
  const Zw = track([[0, .55], [348, .55], [353, .85], [362, .9], [376, 1.25], [580, 1.25]]), Zi = track([[0, 13], [440, 13], [443, 16], [450, 14], [459, 19], [580, 19]]), Hw = track([[0, 0], [386, 0], [386.1, 3.1], [580, 3.1]]);
  const riverPath = o => tt => { const z = Zr(tt); return V(riverX(z) + 1.0 * sin(tt * .47) + .35 * sin(tt * 1.03), o.alt + .30 * sin(tt * .53) + .10 * sin(tt * 1.4), z); };
  const cloudPath = o => tt => V(3 * sin(tt * .26) + .9 * sin(tt * .61), 3.5 + .7 * sin(tt * .39) + .18 * sin(tt * 1.0) + o.up, Zc(tt));
  const spacePath = tt => V(1.1 * sin(tt * .31) + .3 * sin(tt * .73), .30 * sin(tt * .42), -1.25 * tt);

  U.uValley.value = 13; U.uAmp.value = 13; U.uWater.value = .55;
  const HOME = (() => { let best = null; for (let z = 5200; z < 5900; z += 6) for (const d of [5.2, 6, 6.8, 7.6]) { const x = riverX(z) + d, gs = ground(U, x + .9, z + 2.0), gb = ground(U, x, z), gf = max(ground(U, x - .2, z - .6), ground(U, x + .3, z + 1)), sl = abs(riverX(z + 30) - riverX(z)) * .25 + abs(riverX(z + 60) - riverX(z)) * .12; let open = 0; for (let k = 4; k < 60; k += 4) open = max(open, ground(U, x + .02 * k, z + k) - gs - 1.0 - .02 * k); const c = abs(gs - 3.4) * .8 + max(0, gb - gs - .15) * 6 + max(0, gf - gs - .2) * 6 + sl + max(0, open) * 1.2; if (!best || c < best.c) best = { c, x, z, gs }; } return best; })();
  const PERCH = V(HOME.x, HOME.gs + .82, HOME.z), falls = makeFalls(U, [[46, 71], [79, 103], [125, 141], [275, 291], [301, 319]].map(([a, b]) => [Zr(a) - 6, Zr(b) + 55]).concat([[HOME.z + 26, HOME.z + 90]])); actors.falls = falls; scene.add(falls);

  function gateRun(path, o) { // one gate on every beat
    if (o.ga < .01) return; gates.visible = true; G.uGA.value = o.ga; G.uGC.value.setRGB(...o.g1); G.uGC2.value.setRGB(...o.g2); const b0 = floor(s.beat) - 2;
    for (let i = 0; i < G.n; i++) { const b = b0 + i; if (b < 0 || b >= BEATS.length - 1) { G.A.setW(i, 0); continue; } const bt = BEATS[b], p = path(bt), q = path(bt + .1), pr = path(bt - .1), age = t - bt, hit = age >= 0 ? exp(-age * 3) : 0; G.A.setXYZW(i, p.x, p.y, p.z, o.gr * ss(20, 11, bt - t) * mix(.6, 1, o.ga) * (1 + .5 * hit)); G.B.setXY(i, atan2(q.x - pr.x, q.z - pr.z), hit); }
    G.A.needsUpdate = G.B.needsUpdate = true;
  }

  // One serpent to each speaker. Whichever guitar is playing drives its own forward and lights it up.
  function duel(z) { const now = solo(t), av = [0, 0]; for (let i = 0; i < 9; i++) { const v = solo(t - i * .11); av[0] += v[0] / 9; av[1] += v[1] / 9; }
    [[wA, 0, [1, .42, .08], [.5, .36, .22]], [wB, PI, [.08, .45, 1], [.22, .34, .55]]].forEach(([w, a0, c, tn], i) => { const D = w.userData, hd = z - 2.5 + 11 * av[i] + 1.2 * sin(t * .8 + a0); w.visible = true; D.uMode.value = 2; D.uHead.value = hd; D.uPh.value = a0 + .42 * sin(t * .63 + a0) + (i ? -1 : 1) * .25; D.uRad.value = .78 + .12 * av[i]; D.uGap.value = .16; D.uOpen.value = .20; D.uSolo.value = now[i] * mix(.35, 1, calm); D.uColMix.value = .75; D.uCol.value.setRGB(...c); D.uTone.value.setRGB(...tn); }); }

  // ---------------- worlds
  const DEF = {
    clouds: { pal: GOLD, az: .25, el: .13, up: 0, storm: 0, fs: 0, fr: 11 }, river: { pal: GOLD, land: LAND, az: .12, el: .17, alt: 2.6, fs: 0, fr: 11, ga: 0, gr: 3, g1: [1.3, .45, .12], g2: [1.2, .15, .35], motes: .05, m1: [1.2, .7, .3], m2: [.4, .7, 1.3] },
    space: { R: 0, C: [0, 0, -60], neb: 1, a: [.12, .30, .85], b: [.85, .30, .22], sea: [.02, .10, .20], la: [.35, .22, .12], air: [.3, .6, 1.2], sun: [.6, .25, -.75], sunK: 1, dust: .3 }, galaxy: { g: 1, who: 0 }, ice: { crack: 0 }, rose: { fold: 12, hue: .55, split: 0, bird: 0 }, ice2: { lift: 1, dust: 0 }, inside: { lead: 4.5 }, engine: { s: 1.2, x: 0, y: 0, v: .3 }, twins: { head: 24, core: .3, sz: 9 }, dawn: {}, knot: {}, nova: {}, home: {},
  };
  const planetSky = (o, a) => set({ ...DEEP, uNebA: [.10, .22, .6], uNebB: [.55, .16, .35], uPR: 30, uPC: [0, -31.5, -26], uAir: [.22, .5, 1.15], uDetail: 1, ...o });
  const worlds = {
    dawn(o, C) { see('space'); planetSky({ uNeb: .55 * ss(2, 14, t), uSea: [.015, .06, .16], uLand: [.22, .16, .10] }); U.uSun.value.set(.10, mix(-.115, .085, ss(5, 18, t)), -1).normalize(); U.uSunC.value.multiplyScalar(ss(3, 15, t) + .02);
      const g = t < 16.4 ? 1 : exp(-(t - 16.4) * .55); swarmAs(0, t < 16.4 ? 8 : 8, ss(9, 16.2, t), V(0, .95, -6.9), mix(.9, .55, sat(t / 16)), 4.5 * ss(0, 4, t) * g * (.6 + .9 * s.mid), .6, [.15, .45, 1.2], [1.1, .55, .2]); if (t > 16.4) { S.uFA.value = 8; S.uFB.value = 3; S.uMix.value = 1; S.uGrow.value = .3 + (t - 16.4) * 1.3; S.uGain.value = 1.4 * g; }
      const path = tt => V(.22 * sin(tt * .5), .95 + .08 * sin(tt * .8), -6.9 + max(-.6, tt - 16.4) * .75); if (t > 14.2) fly(bird, path, { size: .8, glow: 1.3, born: 1 - ss(16.2, 19.4, t), trailA: .5 * ss(17, 19, t) * (1 - ss(22, 25, t)) }); camera(C, {}, V(0, .95, -6.9 + max(0, t - 16.4) * .75)); P.fade = ss(.1, 3.5, t); P.bloom = mix(1.1, .85, ss(16, 22, t)); },
    clouds(o, C) { see('clouds'); set({ ...o.pal, uPlR: 0, uBase: 0, uStorm: o.storm, uHeroC: [.02, .03, .05] }); sun(o.az, o.el); const b = fly(bird, cloudPath(o), { glow: .55 }); camera(C, {}); flockAt(o.fs, o.fr); swarmAs(7, 7, 0, b, 1, .08, .3, [1.2, .8, .4], [.8, .8, 1.0]); P.bloom = .6; },
    river(o, C) { see('terrain'); set({ ...o.pal, ...LAND, ...o.land }); sun(o.az, o.el); const path = riverPath(o), b = fly(bird, path, { size: .9, glow: .55 + 1.7 * U.uStars.value }); camera(C, {}); dry(view.e); forest.visible = falls.visible = true; falls.userData.uOn.value = 1 - ss(.5, 5, abs(U.uValley.value - 13)); gateRun(path, o); flockAt(o.fs, o.fr); swarmAs(7, 7, 0, b, 1, o.motes, .4, o.m1, o.m2); P.bloom = .65; },
    space(o, C) { see('space'); const b = spacePath(t); set({ ...DEEP, uPR: o.R, uPC: [b.x * .0 + o.C[0], o.C[1], b.z + o.C[2]], uNeb: o.neb, uNebA: o.a, uNebB: o.b, uSea: o.sea, uLand: o.la, uAir: o.air, uDetail: 1 }); U.uSun.value.set(...o.sun).normalize(); U.uSunC.value.multiplyScalar(o.sunK); fly(bird, spacePath, { size: .8, glow: 1.7 }); camera(C, {}); swarmAs(7, 7, 0, b, 1, o.dust, .32, [.4, .7, 1.4], [1.3, .8, .4]); if (o.end) { const k = ss(328, 336, t); P.exp = 1 + .5 * k; P.fade = 1 - ss(334.4, 336.9, t); } },
    galaxy(o, C) { see('space'); set({ ...DEEP, uPR: 0, uNeb: .55, uNebA: [.08, .16, .5], uNebB: [.5, .2, .3] }); U.uSun.value.set(-.8, .3, .5).normalize(); U.uSunC.value.multiplyScalar(.55); swarmAs(1, 1, 0, V(), 1, 5.2 * o.g, .85, [.22, .42, 1.35], [1.5, .80, .34]);
      const R = o.who ? 6 : 6.2, sp = o.who ? .30 : .34, path = tt => V(R * sin(tt * sp), 1.25 + .25 * sin(tt * .5), R * cos(tt * sp)); if (o.who) { const f = 1.26 - front_(R0, R1), k = .12 / .34; if (f < 1.02) fly(bird, path, { size: .62 * k, glow: 1.9, flap: ss(-.05, -.12, f) }); fly(ship, path, { size: .12, glow: 2.6, w: .05, trailA: ss(.9, 1.2, f) }); if (f < 1.37) change(f, k); hero.o = f < .5 ? bird : ship; hero.js = f < .5 ? .62 * k : .12; } else fly(bird, path, { size: .55, glow: 1.9 }); camera(C, {}, V()); P.bloom = 1.0; },
    ice(o, C) { lampA.visible = true; see('terrain', 'crystals', 'block', 'seeker'); set({ ...NIGHT, ...LAND, uAurora: 1, uFrozen: 1, uWater: .62, uValley: 30, uAmp: 15, uSnow: .10, uFog: .012, uRock: [.10, .13, .19], uGrass: [.55, .65, .8], uWatC: [.004, .016, .03], uRipC: [.12, .55, 1.0], uRip: .6, uForest: 0, uMist: .45, uSunC: [.26, .36, .62], uZen: [.010, .022, .06], uHor: [.03, .07, .13] }); sun(-.7, .55);
      const at = SK(t), a2 = SK(t + .3), zz = at.z, sx = at.x, wy = U.uWater.value, go = sat((walked(t + .2) - walked(t - .2)) / .4 / .42), yaw = go > .02 ? atan2(a2.x - at.x, a2.z - at.z) : atan2(riverX(CZ + 26) - at.x, CZ + 26 - at.z); prints.visible = true;
      seeker.position.set(sx, wy, zz); seeker.scale.setScalar(.62); seeker.rotation.y = yaw; SKR.uStep.value = PI * walked(t) / STEP; SKR.uGo.value = go; SKR.uLit.value = 1; lampA.position.y = .70 + .10 * ss(243.5, 247, t); lampA.rotation.set(.16 * go * sin(SKR.uStep.value + .6) + .03 * sin(t * 1.7), 0, .05 * sin(t * 1.3)); seeker.updateMatrixWorld(); lampA.localToWorld(X.uLamp.value.set(0, .055, 0)); SKR.uLan.value.copy(X.uLamp.value);
      const m = V(riverX(CZ + 26), 3.1, CZ + 26); bird.visible = true; bird.position.copy(m); bird.rotation.set(-1.12, PI * .95 + .22 * sin(t * .1), 0, 'YXZ'); bird.scale.setScalar(.92); B.uFlap.value = 1.2; B.uAmpl.value = .42; B.uSpread.value = .72; B.uGlow.value = 1.9 + 1.2 * s.hat; B.uDiss.value = 0; B.uPerch.value = 0; B.uHead.value.set(-.35, .25, .12);
      for (const x of [X, XB]) { x.uHero.value.copy(m); x.uCrack.value = o.crack; } U.uHero.value.copy(m); XB.uLamp.value.copy(X.uLamp.value); XB.uCrA.value = .55; X.uCrA.value = 1; const p = V(sx, wy + .8, zz); camera(C, { p, m }, t < 232 ? V(sx, wy + .8, zz) : null); dry(view.e); swarmAs(2, 2, 0, V(), 1, .30, .42, [.6, .8, 1.1], [.8, .9, 1.2]); P.bloom = .9; P.exp = 1.15; },
    rose(o, C) { see('rose'); set({ ...DEEP, uZoom: s.beat * .27, uFold: 12, uHueA: o.hue + t * .008, uSplit: o.split, uZen: [.25, .15, .35], uHor: [.6, .35, .4] }); U.uSun.value.set(.1, .15, -1).normalize(); view = { e: V(), a: V(0, 0, -1), fov: 62, roll: 0 }; if (o.bird > .01) { fly(bird, tt => V(.95 * cos((tt - 263) * .33), .25 * sin(tt * .5), -3.1 - 5 * (1 - o.bird) - .16 * (tt - 263)), { size: .8, glow: 3 }); hero = null; } P.bloom = .85; P.fb = .30; P.zm = .992; P.exp = .85; },
    ice2(o, C) { see('cols'); set({ ...NIGHT, uZen: [.006, .010, .022], uHor: chordC(.03), uSunC: [0, 0, 0], uStars: 0 }); sun(0, -.4); K.uSide.value = max(.12, s.pan > .55 ? 1 : s.pan / .55); const w = Zw(t) - Zw(WURM_T) - 7; K.uWorm.value = w; K.uLift.value = o.lift; K.uLayers.value = 1 + max(0, s.cycle); const h = a => V(9 * sin(a * .23) + 4 * sin(a * .51 + 1), 0, 9 * sin(a * .17 + .7) + 4 * cos(a * .43)), a = t - BURST;
      if (a > -3) { const q = h(Zw(BURST) - Zw(WURM_T) - 7.6), up_ = b => b < 0 ? 1.6 + 5 * b : 1.6 + 4.6 * (1 - exp(-b * 1.09)) + .55 * b; K.uLift.value = o.lift * (1 + .9 * exp(-a * a * 2.2)) * mix(1, .45, ss(.3, 2.6, a)); fly(bird, tt => V(q.x + .55 * (tt - BURST) * 1.7, up_(tt - BURST), q.z + 1.7 * .83 * (tt - BURST)), { size: .62, glow: 1.9, born: 1 - ss(.25, 1.9, a) }); hero.js = .62; if (a < 0) bird.visible = false; camera(C, { h, w }); if (a > 0) { swarmAs(3, 3, 0, V(q.x, 2.2, q.z), .8, 4.5 * exp(-a * .9), .7, [.4, .8, 1.6], chordC(1.4)); S.uGrow.value = .6 + 4.2 * a; } else swarmAs(7, 7, 0, V(), 1, o.dust, .32, chordC(1), [1, .8, .6]); P.flash = calm * .10 * exp(-abs(a) * 5) * (a > -.1); }
      else { camera(C, { h, w }); swarmAs(7, 7, 0, V(), 1, o.dust, .32, chordC(1), [1, .8, .6]); } P.fade = ss(337.4, 340.4, t); P.bloom = .95; P.exp = 1.1; },
    knot(o, C) { see('space', 'wA'); set({ ...DEEP, uPR: 6.2, uPC: [0, -1, 0], uNeb: .8, uNebA: chordC(.45), uNebB: [.35, .14, .45], uSea: [.03, .07, .13], uLand: [.30, .20, .13], uAir: [.3, .55, 1.1], uDetail: 1 }); U.uSun.value.set(.75, .32, -.45).normalize();
      const D = wA.userData, hd = 40 + (t - 386) * 3.1; D.uSolo.value = 0; D.uMode.value = 0; D.uHead.value = hd; D.uRad.value = 1.25; D.uGap.value = .19; D.uOpen.value = .20; D.uColMix.value = 0; D.uTone.value.setRGB(.34, .40, .52);
      const pt = (a, off = 0) => { const p = A.wyrm.knot(a), q = A.wyrm.knot(a + .1).sub(p).normalize(), r = V().crossVectors(q, UP).normalize(); return p.addScaledVector(r, off).addScaledVector(UP, off * .35); };
      const way = tt => pt(40 + (tt - 386) * 3.1 + 1.5 + 1.2 * sin(tt * .5), 3.2 + .6 * sin(tt * .7)), f = front_(B0, B1); if (f < 1.02) fly(bird, way, { size: .62, glow: 1.9, bank: .6, flap: 1 - ss(BEATS[B0] - 2.2, BEATS[B0] - .3, t) }); fly(ship, way, { size: .34, glow: 2.3, w: .06, bank: .6, trailA: ss(.9, 1.3, f) }); if (f < 1.37) change(f, 1); hero.o = f < .5 ? bird : ship; hero.js = f < .5 ? .62 : .34;
      camera(C, { h: hd, pt }, C.list.length > 1 && C.list.every(x => x.q.near) ? null : V()); P.bloom = .8; },
    inside(o, C) { see('wA'); set({ ...DEEP, uSunC: [0, 0, 0] }); const D = wA.userData, z0 = Zi(433), hd = Zi(t) - z0 + 900; D.uSolo.value = 0; D.uMode.value = 1; D.uHead.value = hd; D.uRad.value = 3.6; D.uGap.value = .34; D.uOpen.value = .32; D.uColMix.value = 0; D.uTone.value.setRGB(.30, .32, .40); const c = A.wyrm.tunnel;
      fly(ship, tt => c(Zi(tt) - z0 + 900 + o.lead).add(V(.7 * sin(tt * .9), .5 * sin(tt * 1.2), 0)), { size: .36, glow: 1.3, w: .05, bank: .35 }); camera(C, { c, hd }); swarmAs(4, 4, 0, c(hd + 14), .8, .35, .45, chordC(1.1), [1, .85, .7]); P.rad = .03 + .06 * s.kick; P.bloom = .8; },
    engine(o, C) { see('fractal'); set({ uS: o.s + .035 * sin(t * .23) + .012 * s.kick, uZen: [.05, .06, .10], uHor: chordC(.1), uSunC: [.6, .6, .6] }); const z = tt => (tt - 464) * o.v; fly(ship, tt => V(o.x + .10 * sin(tt * .8), o.y + .08 * sin(tt * .63) - .03, z(tt) + .46), { size: .046, glow: 1.4, w: .10, bank: .3 }); camera(C, { o, z: z(t) }); P.bloom = .8; P.ca = .02; P.exp = 1.15; },
    twins(o, C) { see('hyper', 'wA', 'wB'); set({ ...DEEP, uWarp: s.beat * .55, uCore: o.core, uBurst: 0, uHor: chordC(.12), uSunC: chordC(2) }); U.uSun.value.set(0, .2, 1).normalize(); const z = (t - 496) * 6;
      duel(z + o.head);
      const b = fly(ship, tt => V(1.1 * sin(tt * .8), .8 * sin(tt * 1.1), (tt - 496) * 6 + o.sz), { size: .42, glow: 1.4, thrust: 1.3, w: .08, bank: .5 }); camera(C, { z, b }, V(0, 0, z + o.sz)); swarmAs(4, 4, 0, V(0, 0, z + 12), 1.1, .45, .5, [1.2, .6, .2], [.25, .6, 1.4]); P.rad = .02 + .06 * s.kick; P.bloom = .85; P.fb = .22; P.zm = .987; },
    nova(o, C) { see('hyper', 'wA', 'wB'); duel(17); const g = max(0, (t - 523.75) / 20.2); set({ ...DEEP, uWarp: s.beat * .55, uCore: 1 - g * .7, uBurst: .2 + 21 * pow(sat(g), .7) }); fly(ship, tt => V(.9 * sin(tt * .7), -.7 + .4 * sin(tt * .9), 8 + (tt - 523.75) * .5), { size: .36, glow: 1.5, thrust: 1.6, w: .08 }); camera(C, {}); swarmAs(3, 6, ss(.35, .85, g), V(0, 0, 30), mix(1, 2.2, g), .30, .6, [1.3, .55, .15], [.3, .7, 1.5]); S.uGrow.value = 1 + 17 * pow(sat(g), .75); P.rad = .02 + .04 * s.kick; P.bloom = .7; P.fb = .12; P.zm = .988; },
    home(o, C) { // dawn over the river; the bird comes down beside the lantern
      see('terrain', 'branch', 'lamp', 'seeker'); forest.visible = falls.visible = true; falls.userData.uOn.value = 1; set({ ...LAND, uSunC: [3.0, 1.55, .80], uZen: [.10, .19, .44], uHor: [.95, .50, .31], uStars: .30 * (1 - ss(552, 560, t)), uAurora: 0, uCirrus: .85, uMist: 1.0, uFog: .0085, uGrass: [.13, .20, .05], uSnow: .7, uRip: 0 }); sun(.10, mix(.030, .105, ss(550, 566, t)));
      const z = .078, TL = LAND_T, a = t - TL, dip = a > 0 ? exp(-a * 3.2) * sin(a * 13) : 0, by = PERCH.y - .0045 * dip; branch.position.set(PERCH.x, by, PERCH.z); branch.rotation.set(0, 0, .006 * dip + .004 * sin(t * .9)); lamp.position.set(PERCH.x - .235, by - .030 - .016, PERCH.z + .012); lamp.rotation.set(.05 * sin(t * 1.4) + .10 * dip, .4, .035 * sin(t * 1.1) + .06 * dip); lamp.scale.setScalar(1); lamp.updateMatrixWorld(); lamp.children.forEach(c => c.position.y = -.162); lamp.updateMatrixWorld(); BR.uLampP.value.set(0, -.11, 0).applyMatrix4(lamp.matrixWorld); BR.uSc.value = 1;
      seeker.position.set(PERCH.x + .78, ground(U, PERCH.x + .78, PERCH.z + 1.75) - .01, PERCH.z + 1.75); seeker.scale.setScalar(.62); seeker.rotation.y = -.15; SKR.uGo.value = 0; SKR.uStep.value = 0; SKR.uLit.value = 0; lampA.visible = false; SKR.uLan.value.set(0, -99, 0);
      const f = x => { const q = max(0, x); return .30 * q + .19 * q * q; }, rest = V(PERCH.x, by + .245 * z, PERCH.z), path = tt => { const q = f(TL - tt); return V(rest.x + .62 * q, rest.y + .02 * q + .035 * sin(min(q, 3) * 1.1) - .06 * z * 0, rest.z + 1.25 * q); };
      fly(bird, tt => path(min(tt, TL - .2 + (tt - t))), { size: z, glow: 2.2 }); const h = hero, sq = TL - t, near = ss(1.5, .05, sq), down = ss(.02, .75, a), yawP = 2.42, base = bird.quaternion.clone();
      const pq = new Q4().setFromEuler(new THREE.Euler(-.66 - .22 * ss(1.0, .25, sq) * (1 - down), yawP, 0, 'YXZ')); bird.quaternion.copy(base).slerp(pq, near); bird.position.copy(path(t)); if (a < 0) bird.position.y += z * .05 * sin(t * 17) * near;
      const fl = (s.beat * mix(2, 3, near) % 1) * TAU + PI; if (near > 0) { B.uFlap.value = fl; B.uAmpl.value = mix(B.uAmpl.value, .98, near) * (1 - ss(-.05, .30, a)); B.uSpread.value = 1; } B.uPerch.value = down; legs.visible = sq < .9; legs.position.set(PERCH.x, by, PERCH.z); legs.rotation.y = yawP; legs.scale.setScalar(z * mix(.55, 1, ss(.8, .1, sq)));
      B.uLampP.value.copy(BR.uLampP.value); B.uLampK.value.set(.030, .012); const lk = (u, v, x, y) => (y - x) * ss(u, u + .22, t) + 0 * v, look_ = -.10 + lk(TL + 1.5, 0, 0, .62) + lk(TL + 3.1, 0, 0, -1.0) + lk(TL + 4.6, 0, 0, .75), tilt = lk(TL + 2.2, 0, 0, .24) + lk(TL + 3.1, 0, 0, -.24); B.uHead.value.set(mix(0, .50, near), look_ * down, tilt * down); hero = h; hero.js = z; camera(C, {}, PERCH); if (view) view.e.y = max(view.e.y, ground(U, view.e.x, view.e.z) + .06); P.bloom = .8; P.fade = 1 - ss(563.4, 567.8, t); },
  };

  // ---------------- the route: [time, world, settings, camera, seconds of transition]
  const SP = { uGrass: [.12, .24, .05], uSnow: .8, uRipC: [.3, .8, 1.3] }, LAKE = { uPlR: .17, uPlDir: [.42, .30, .88], uWater: .7, uValley: 34, uSnow: .3, uRock: [.13, .14, .20] }, sp1 = { R: 13, C: [13, -8, -30], sun: [-.55, .35, -.35] }, sp2 = { R: 11, C: [-6, -6.4, -20], sun: [.85, .36, .10], sea: [.10, .03, .10], la: [.55, .25, .10], air: [1.1, .45, .25], a: [.5, .16, .4], b: [.2, .45, .9] };
  const L = [
    [0, 'dawn', {}, ({ k, l }) => [V(sin(t * .05) * .6, .7 - .2 * k, 3 - t * .05), V(.6 * (1 - k), .15 + .55 * k, -20), 46, .05 * (1 - k)]],
    [17.4, 'dawn', {}, ({ l }) => [V(1.45 - l * .10, 1.12, -4.5 + l * .75 + .08 * l), V(0, .97, -6.9 + (t - 16.4) * .75), 40], 5],
    [25.5, 'clouds', {}, front(2.5, .30, 1.15, 38), 3.6], [31.6, 'clouds', {}, side(-2.7, .25, .5, 36), 4], [37.4, 'clouds', { az: .1, el: .11 }, wide(1.4, 5, 2.0, 54), 4], [42.6, 'clouds', { az: .1, el: .12 }, over(2.0, 1.9), 3.4],
    [46.75, 'river', {}, chase(3.0, .75, .35), 3.4], [52.6, 'river', {}, side(2.7, .3, .7, 38), 3.6], [58, 'river', { el: .2, az: .3 }, front(2.9, .35, -1.3, 40), 3.8], [63.4, 'river', { pal: MORN, az: .5, el: .28, fs: 1, land: { uPlR: .17, uPlDir: [.5, -.4, .8] } }, wide(2.6, 6, 2.4, 54), 4],
    [70.4, 'river', { pal: NIGHT, az: .9, el: .5, alt: 1.7, motes: .5, m1: [.2, .7, 1.4], m2: [1.2, .7, .3], land: LAKE }, side(-2.7, .40, .6, 40), 4.6], [75.4, 'river', { pal: NIGHT, az: .9, el: .5, alt: 1.7, motes: .5, m1: [.2, .7, 1.4], m2: [1.2, .7, .3], land: LAKE }, chase(3.2, .15, -1.0, 54), 3.8],
    [80, 'river', { pal: DUSK, el: .10, ga: 1 }, chase(3.6, .8, .2, 56), 4.4], [85.6, 'river', { pal: DUSK, el: .10, ga: 1 }, side(3.0, .45, .9, 42), 3.8], [91.2, 'river', { pal: DUSK, el: .10, ga: 1 }, front(3.0, .4, 1.1, 42), 4], [96.6, 'river', { pal: DUSK, el: .10, ga: 1 }, wide(2.0, 5.4, -1.7, 62), 3.8],
    [101.25, 'clouds', { pal: DUSK, el: .10, fs: 1, fr: 12 }, wide(1.1, 5.0, -1.7, 54), 3.4], [106.8, 'clouds', { pal: DUSK, el: .12, fs: 1, fr: 9 }, orbit(2.9, .35, 2.2, .24, 40), 4], [113, 'clouds', { pal: DUSK, el: .12, fs: .8 }, front(2.4, -.10, -1.0, 38), 4], [118.5, 'clouds', { pal: DUSK, el: .06, storm: 1, up: .1 }, chase(3.0, .8, -.4, 56), 4],
    [125.5, 'river', { pal: MORN, el: .34, az: .7, ga: 1, g1: [.2, .7, 1.3], g2: [1.2, .9, .4], fs: 1, land: { uRipC: [1.1, .8, .3] } }, chase(3.4, .9, .4, 54), 3.2], [130.6, 'river', { pal: MORN, el: .34, az: .7, ga: 1, g1: [.2, .7, 1.3], g2: [1.2, .9, .4], fs: 1, land: { uRipC: [1.1, .8, .3] } }, side(2.9, .6, .9, 42), 3.6], [135, 'river', { pal: MORN, el: .34, az: .7, ga: 1, g1: [.2, .7, 1.3], g2: [1.2, .9, .4], fs: 1, land: { uRipC: [1.1, .8, .3] } }, wide(3.2, 6.5, 2.6, 56), 3.2],
    [139.4, 'clouds', { pal: MORN, el: .5, az: .4, up: 1.4 }, rel((k, l) => [[.9, -1.5 + .4 * k, -1.9], [0, .5 + .5 * k, 1.2], 52]), 3.0],
    [144.2, 'space', sp1, wide(.55, 3.4, -1.0, 52), 3.8], [150.4, 'galaxy', {}, ({ l }) => { const a = .6 + l * .10; return [V(9.5 * sin(a), 4.2 - l * .10, 9.5 * cos(a)), V(0, -.3, 0), 52, .18]; }, 3.8], [156.4, 'galaxy', {}, orbit(3.4, .55, 3.5, .06, 48), 4.4],
    [163, 'space', sp2, side(3.0, .55, -.6, 50), 4], [170.4, 'space', { ...sp2, C: [0, -12.2, -4], sun: [.35, .30, -.9] }, chase(3.0, .75, .4, 54), 5], [178, 'galaxy', { g: .9 }, ({ l }) => [V(.5, 13 - l * .55, 3.5), V(0, 0, 0), 48, l * .05], 4], [187.6, 'galaxy', { g: 1.05 }, front(2.7, .3, -1.1, 42), 5],
    // II
    [198.3, 'ice', {}, ({ p, k }) => [V(p.x + 2.6, p.y + .55 + 1.6 * (1 - k), p.z - 4.6), V(p.x - .8, p.y + 1.7 - k * .5, p.z + 5), 56], 4.4], [209.5, 'ice', {}, ({ p, k, l }) => [V(p.x - 1.7 + .5 * k, p.y - .1, p.z + 2.7 - .15 * l), V(p.x, p.y + .2, p.z), 42], 5], [218, 'ice', {}, ({ p, k }) => [V(p.x + 4.2 - 1.2 * k, 1.2 + .5 * k, p.z + 1.4), V(p.x - 1.5, 1.6, p.z + 5), 50], 5], [226, 'ice', {}, ({ p, m, k }) => [V(p.x + .7, p.y + .3, p.z - 2.3), V(m.x, m.y * (.45 + .5 * k), m.z), 44], 5], [235.75, 'ice', {}, ({ m, l }) => { const a = 2.9 + l * .07; return [V(m.x + 4.0 * sin(a), m.y - .7 + l * .05, m.z + 4.0 * cos(a)), V(m.x, m.y + .05, m.z), 38]; }, 5.5], [245.5, 'ice', {}, ({ m, k }) => [V(m.x + 1.2 - .8 * k, 1.9 + 5 * k * k, m.z - 7 - 3.5 * k), V(m.x, 3 + 1.2 * k, m.z), 50], 5],
    [254.2, 'rose', { split: 1, hue: .55 }, () => [], 4], [263, 'rose', { split: .6, hue: .78, bird: 1 }, () => [], 5],
    [271.75, 'ice', { crack: 1 }, ({ m, l }) => { const a = 3.4 - l * .12; return [V(m.x + 3.5 * sin(a), m.y - .5, m.z + 3.5 * cos(a)), V(m.x, m.y + .05, m.z), 40]; }, 2.6],
    [277, 'river', { pal: MORN, el: .24, az: .25, fs: 1, land: SP }, front(2.4, .35, 1.0, 38), 3.2], [283, 'river', { pal: MORN, el: .24, az: .25, fs: 1, land: SP }, wide(1.9, 5.4, -1.7, 56), 4.2],
    [289.75, 'clouds', { pal: GOLD, fs: 1, el: .16 }, chase(3.0, .5, .7, 52), 3.4], [296, 'clouds', { pal: GOLD, fs: 1, el: .16 }, side(2.6, .3, .7, 38), 4.4], [301.75, 'river', { pal: GOLD, el: .14, ga: 1, g1: [1.3, .8, .2], g2: [.3, .7, 1.3], fs: 1 }, chase(3.5, .8, 0, 60), 3.2], [307.6, 'river', { pal: GOLD, el: .14, ga: 1, g1: [1.3, .8, .2], g2: [.3, .7, 1.3], fs: 1 }, front(3.0, .3, -1.2, 44), 4], [312.8, 'river', { pal: DUSK, el: .10, ga: 1, fs: .6 }, wide(1.3, 5, 1.4, 64), 3.8],
    [317.25, 'clouds', { pal: DUSK, storm: 1.2, el: .07 }, chase(2.9, .6, .3, 58), 3], [322.6, 'clouds', { pal: DUSK, storm: 1, el: .1 }, front(2.3, .2, 1.0, 40), 4], [328.2, 'space', { R: 0, neb: 1.1, a: [.9, .35, .12], b: [.9, .55, .2], sun: [0, .02, -1], sunK: 2.4, dust: .8, end: 1 }, rel(k => [[.5 * (1 - k), .35 * (1 - k), -3.2 - 5 * k * k], [0, .05, 5], 50 - 12 * k]), 3.4],
    // III
    [337.4, 'ice2', { lift: .55 }, ({ k }) => [V(-4 + 3 * k, 1.7, 13 - 1.5 * k), V(6 - 4 * k, .1, -2), 44], 1], [350.2, 'ice2', { lift: 1.5 }, ({ h, w, k }) => { const p = h(w - 2); return [V(p.x + 7 - 2 * k, 2.5, p.z + 8), V(p.x, .2, p.z), 46, .03]; }, 5], [362.6, 'ice2', { lift: 2.6, dust: .5 }, ({ h, w, l }) => { const a = .6 + l * .06; return [V(15 * sin(a), 6.6 - .12 * l, 15 * cos(a)), h(w - 3).multiplyScalar(.5), 50]; }, 5], [374.8, 'ice2', { lift: 4.2, dust: .9 }, ({ h, w, k }) => { const p = h(w - .5), q = h(w + 3.4); return [V(q.x + 1.2, 5.4 + 1.6 * k, q.z + 1.2), V(p.x, 2.2, p.z), 62]; }, 5], [382.8, 'ice2', { lift: 4.2, dust: .5 }, rel((k, l) => [[-1.6 + l * .15, .55 + .1 * l, 3.6], [0, .05, 0], 44, .05]), 3.0],
    [386.25, 'knot', {}, rel((k, l) => { const a = .55 + l * .16; return [[6.0 * sin(a), 1.7 + .5 * sin(l * .4), 6.0 * cos(a)], [0, .1, .4], 40, .04]; }), 2.6], [397.2, 'knot', {}, ({ l, k }) => { const a = 1.05 + l * .06; return [V(37 * sin(a), 12 - 5 * k, 37 * cos(a)), V(), 46]; }, 4.8], [403.4, 'knot', {}, ({ h, pt, k }) => [pt(h - 7 + 3 * k, 5.2), pt(h + 3, 1.6), 60, -.12], 4.6], [411, 'knot', {}, rel((k, l) => { const a = .9 + l * .22; return [[5.4 * sin(a), 1.5, 5.4 * cos(a)], [0, 0, .3], 42, .05]; }), 4.4], [420.4, 'knot', {}, ({ l, k }) => { const a = 4 - l * .10; return [V(27 * sin(a), -4 + 13 * k, 27 * cos(a)), V(), 52, .12]; }, 4.6],
    [433.3, 'inside', { lead: 4.5 }, ({ c, hd }) => [c(hd + 1).add(V(1.0 * sin(t * .5), .7 * cos(t * .43), 0)), c(hd + 12), 74, .5 * sin(t * .23)], 3], [445, 'inside', { lead: 3.6 }, ({ c, hd, l }) => [c(hd + .6).add(V(-1.2 * cos(t * .4), .9 * sin(t * .5), 0)), c(hd + 9), 86, .5 * sin(t * .23) + l * .05], 5], [455, 'inside', { lead: 5 }, ({ c, hd, l }) => [c(hd + .8).add(V(.8 * sin(t * .5), -.8 * cos(t * .4), 0)), c(hd + 12), 70, .5 * sin(t * .23) + .5 - l * .05], 5],
    ...[[464.5, { s: 1.18, x: .02, y: .03, v: .26 }, 78, 1, 3.2], [472.2, { s: 1.21, x: .5, y: .52, v: .32 }, 84, 1, 3.2], [480.2, { s: 1.26, x: 0, y: .98, v: .30 }, 78, -2, 3.2], [488, { s: 1.12, x: .5, y: .06, v: .42 }, 88, 2, 3.2]].map(([a, o, f, tw, d]) => [a, 'engine', o, ({ o, z }) => [V(o.x + .10 * sin(t * .21), o.y + .08 * sin(t * .17), z), V(o.x + .25 * sin(t * .19), o.y + .18 * cos(t * .23), z + 1.4), f, s.beat * .012 * tw], d, 'm']),
    [496, 'twins', { head: 26, core: .25 }, ({ z, l }) => [V(.6 * sin(l * .6), .5, z + 1), V(0, 0, z + 14), 66, .06 * sin(l * .5)], 2.6], [503.6, 'twins', { head: 20, core: .3 }, ({ z, l }) => [V(7.0, 2.2, z + 5 + .5 * l), V(0, 0, z + 11), 56, .1], 3.6], [511.4, 'twins', { head: 24, core: .45 }, ({ z, b, l }) => [V(b.x * .6 + .5, b.y * .6 + .9, b.z - 4.4), V(b.x * .3, b.y * .3, b.z + 8), 72, .05 * sin(l * .6)], 3.6], [517.6, 'twins', { head: 22, core: .4, sz: 9 }, ({ z, l }) => [V(.5 * sin(l * .5), -.5, z + .5), V(0, .2, z + 14), 64, -.05 * sin(l * .5)], 3.6],
    [523.75, 'nova', {}, () => [V(.5 * sin(t * .3), .3, 0), V(0, 0, 20), 60, .06 * sin(t * .4)], 2.8], [544, 'galaxy', { who: 1 }, rel((k, l) => { const a = -2.05 + l * .16; return [[6.2 * sin(a), 1.7, 6.2 * cos(a)], [.6, .1, .3], 42, -.04]; }), 3.4], [550.6, 'home', {}, ({ l }) => { const u = ss(4.5, 15, l); return [V(PERCH.x + .045 - .11 * u, PERCH.y + .070 - .015 * u, PERCH.z - .60 + .165 * u), V(PERCH.x - .055 - .055 * u, PERCH.y - .004 - .034 * u, PERCH.z), 42, 0]; }, 4.2],
  ].map(([a, r, o, c, d = 3, kind]) => ({ t: a ? snap(a) : 0, r, near: r === 'knot' && (a < 390), o: blend({ ...DEF[r] }, o, 1), cam: c, d, kind }));
  // settings a shot leaves out fall back to the world's own
  L.forEach((q, i) => { q.o = { ...DEF[q.r], ...q.o }; if (q.o.land) q.o.land = { ...LAND, ...q.o.land }; q.end = i + 1 < L.length ? L[i + 1].t : DURATION; q.tr = i && L[i - 1].r === q.r && q.kind !== 'm' ? 'glide' : 'open'; });
  L.forEach((q, i) => { if (i) q.d = min(q.d * (q.tr === 'glide' ? 1.45 : 1.1), 1.8 * min(q.t - L[i - 1].t, q.end - q.t) * .55); });

  function stage(list, w) { // set up one world for this instant; returns its view and traveller
    for (const n in bg) bg[n].visible = false; for (const n in actors) actors[n].visible = false;
    U.uHero.value.set(0, -99, 0); X.uLamp.value.set(0, -99, 0); X.uCrack.value = 0; hero = null; U.uCutB.value = -1e7; U.uCutS.value = 1e7; B.uPerch.value = 0; S.uGrow.value = 1; B.uDiss.value = 0;
    P = { mix: 1, fb: 0, ang: 0, zm: .985, th: 1.0, bloom: .75, streak: .08, rad: 0, ca: .010, exp: 1, fade: 1, flash: 0, sat: 1.05, vig: .5, t };
    const o = list.length > 1 ? blend(list[0].o, list[1].o, w) : list[0].o; worlds[list[0].r](o, { list: list.map(q => ({ q })), w });
    // a long lens close to the traveller: the nearer the subject, the softer the world behind it
    if (hero && hero.o.visible) { const d = view.e.distanceTo(hero.o.position), n = d / hero.js; P.focus = d; P.deep = hero.o === bird ? .24 : .34; P.coc = hero.o === bird ? min(1, pow(3.4 / max(n, .5), 1.25)) * (list[0].r === 'home' ? .55 : 1) : min(.42, 1.5 / n); if (list[0].r === 'inside' || list[0].r === 'engine') P.coc *= .35; } P.taps = mobile ? 16 : 44;
    if (hero) hero.q = new Q4().setFromAxisAngle(UP, -hero.yaw).multiply(hero.o.quaternion); return { hero, view, P, land: bg.terrain.visible };
  }
  // what flies over the water also flies in it
  const mcam = new THREE.PerspectiveCamera(), mrt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: mobile ? 0 : 2 }), mt = V(), clr = new THREE.Color(); mcam.layers.set(2); U.uRef.value = mrt.texture;
  function mirror(aspect, fin) { U.uRefOn.value = 0; if (!bg.terrain.visible || !bird.visible || crystals.visible || U.uQ.value < .12) return; const w = U.uWater.value, W_ = max(4, fin.w >> 1), H_ = max(4, fin.h >> 1); if (mrt.width !== W_ || mrt.height !== H_) mrt.setSize(W_, H_);
    mcam.position.set(cam.position.x, 2 * w - cam.position.y, cam.position.z); mt.set(0, 0, -1).applyQuaternion(cam.quaternion); mt.y = -mt.y; mt.add(mcam.position); mcam.up.set(0, 1, 0); mcam.lookAt(mt); mcam.fov = min(140, cam.fov * 1.12); mcam.aspect = aspect; mcam.near = .05; mcam.far = 300; mcam.updateProjectionMatrix(); mcam.updateMatrixWorld(); U.uRefM.value.multiplyMatrices(mcam.projectionMatrix, mcam.matrixWorldInverse); U.uRef.value = null;
    U.uCamPos.value.copy(mcam.position); gl.getClearColor(clr); gl.setClearColor(0, 0); gl.setRenderTarget(mrt); gl.clear(); gl.render(scene, mcam); gl.setClearColor(clr, 1); U.uCamPos.value.copy(cam.position); U.uRef.value = mrt.texture; U.uRefOn.value = 1; }
  const flc = new THREE.Color(1, .85, .65);
  const inFrame = ({ hero: h, view: v }) => { const f = p => { const x = (p.x - h.pos.x) / h.js, y = (p.y - h.pos.y) / h.js, z = (p.z - h.pos.z) / h.js, c = cos(h.yaw), q = sin(h.yaw); return V(x * c - z * q, y, x * q + z * c); }; const e = f(v.e), a = f(v.a), d = a.clone().sub(e); return { e, a: e.clone().addScaledVector(d, 6 / max(.01, d.length())) }; };

  return {
    U, scene, cam, shots: L, setCalm(v) { calm = v; }, bird, ship,
    frame(time, aspect, fin) {
      t = max(0, min(DURATION - .01, time)); s = score(t); if (calm < 1) { s.kick *= calm; s.hat *= calm; for (let i = 0; i < 8; i++) plucks[i] *= mix(.5, 1, calm); }
      set({ uT: t, uBeat: s.beat, uKick: s.kick, uHat: s.hat, uLow: s.low, uMid: s.mid, uHigh: s.high, uPan: s.pan, uPulse: s.pulse, uChordHit: s.chordHit, uChord: s.wurm >= 0 ? s.chord : [.25, .55, 1.0] });
      let i = L.findIndex(q => t < q.end); if (i < 0) i = L.length - 1; let b = -1; if (i && t - L[i].t < L[i].d / 2) b = i; else if (i + 1 < L.length && L[i + 1].t - t < L[i + 1].d / 2) b = i + 1;
      const shot = second => { aim(aspect); if (bird.visible) bird.userData.castShadow(gl, scene); if (ship.visible) ship.userData.castShadow(gl, scene); mirror(aspect, fin); const fd = f1.set(0, 0, -1).applyQuaternion(cam.quaternion), n = hypot(fd.x, fd.z) || 1; forest.userData.uFwd.value.set(fd.x / n, fd.z / n); fin.shoot(scene, cam, second); };
      if (memo.id !== b || abs(t - memo.t) > .5) memo = { id: b, d: 0, fresh: true }; memo.t = t;
      let out, dual = false;
      if (b < 0) { out = stage([L[i]], 0).P; shot(); }
      else { const w0 = sat((t - L[b].t) / L[b].d + .5), w = L[b].tr === 'glide' ? .5 - .5 * cos(PI * w0) : ease(w0), a = L[b - 1], c = L[b];
        if (c.tr === 'glide') { out = stage([a, c], w).P; shot(); }
        else { dual = true; const q0 = U.uQ.value; U.uQ.value *= mobile ? .55 : .8;
          let N = stage([c], 1); const O = stage([a], 0); const same = c.r !== 'home' && N.hero && O.hero && N.hero.o === O.hero.o; let J = null;
          if (same) { const e = inFrame(O), f = inFrame(N); J = { e: swing(e.e, f.e, V(), w), a: e.a.clone().lerp(f.a, w), fov: mix(O.view.fov, N.view.fov, w), roll: mixA(O.view.roll, N.view.roll, w), q: O.hero.q.clone().slerp(N.hero.q, w) }; }
          const join = R => { if (!J) return; const h = { ...R.hero, size: R.hero.js }; hero = h; view = { e: local(h, J.e.x, J.e.y, J.e.z), a: local(h, J.a.x, J.a.y, J.a.z), fov: J.fov, roll: J.roll }; if (R.land) dry(view.e); h.o.quaternion.setFromAxisAngle(UP, h.yaw).multiply(J.q); };
          join(O); shot(true); N = stage([c], 1); join(N); shot(); U.uQ.value = q0; out = blend(O.P, N.P, w); out.mix = w0; out.focus = N.P.focus; out.coc = N.P.coc || 0; out.deep = N.P.deep; out.focusO = O.P.focus; out.cocO = O.P.coc || 0; out.deepO = O.P.deep; out.t = t; } }
      if (t > 20) out.exp *= 1 + .05 * s.kick; out.flc = flc; fin.finish(out); return { P: out, q: L[i], s, dual };
    },
    pixels(h) { S.uPx.value = h; },
  };
}
