// The Bellwether: a bronze bell hung in a rib cage of oak and gilt, with ram's horns at the prow, a copper tail and
// long silks. Everything is made here: the lathe-turned bell with its cast ornament, the hull, the lamps, the cloth.
//
//   const ship = createShip(stage)          works anywhere: battle, title, cinema
//   scene.add(ship.object3d)                or stage.add({object3d, update})
//   ship.place(x, y, z, heading)            heading 0 looks along +x, as in the sim
//   ship.update(dt, time)                   swings the bell, blows the silks
//   ship.strike(power)                      the clapper meets the bell now
//   ship.setBell('carillon')                one of BELL_IDS: all three hulls are built and warmed ahead, so this only changes which is seen
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, seeded, gridLine } from './noise.js';
import { carillonHull, carillonBells, carillonOutline, CARILLON, tocsinHull, tocsinYoke, tocsinHammer, tocsinOutline, TOCSIN } from './shipyard.js';
const { TSL } = THREE;
const { Fn, select, vec2, vec3, vec4, float, uniform, uniformArray, attribute, uv, texture, mix, smoothstep, clamp, max, min, pow, exp, dot, length, normalize, sin, cos, atan, abs, fract, floor,
  positionLocal, positionWorld, positionGeometry, normalLocal, normalView, normalWorld, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying, normalMap, transformNormalToView } = TSL;

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, lerp = THREE.MathUtils.lerp, clampN = THREE.MathUtils.clamp;
const OAK = 0, BRONZE = 1, GILT = 2, COPPER = 3, IRON = 4, WINDOW = 5, ROPE = 6, HORN = 7, WHITE = 8, PLATE = 9, ENAMEL = 10;
export const BELL_IDS = ['bellwether', 'carillon', 'tocsin'];
const DETAIL = { low: .4, medium: .65, high: 1, ultra: 1.5 };

// ---- a small box of geometry tools ----------------------------------------------------------------------------------
const upright = n => { const a = new Float32Array(n * 3); for (let i = 1; i < a.length; i += 3) a[i] = 1; return a; };
function build(pos, nor, uvs, idx, kind, tan) {
  const g = new THREE.BufferGeometry(), n = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(kind), 1)); g.setIndex(idx);
  g.setAttribute('sweepT', new THREE.Float32BufferAttribute(tan || upright(n), 3));
  return g;
}
function tag(g, kind) { g.setAttribute('sweepT', new THREE.Float32BufferAttribute(upright(g.attributes.position.count), 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1)); return g; }
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
/** A beam or cord along a smooth path. size(t) -> [a, b] half thickness across and along `ref`; box 1 = round, .5 = squared. */
function sweep(points, size, kind, { ref = null, seg = 24, radial = 10, box = 1, smooth = true } = {}) {
  const curve = smooth ? new THREE.CatmullRomCurve3(points, false, 'centripetal') : null, pos = [], nor = [], uvs = [], tan = [], idx = [], T = V(), N = V(), B = V(), last = V(0, 0, 0);
  const P = i => { const t = i / seg; if (curve) return curve.getPoint(t); const f = t * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)); return points[k].clone().lerp(points[k + 1], f - k); };
  let len = 0, prev = null;
  const pts = Array.from({ length: seg + 1 }, (_, i) => P(i));
  for (let i = 0; i <= seg; i++) {
    const p = pts[i]; if (prev) len += p.distanceTo(prev); prev = p;
    T.copy(pts[Math.min(seg, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
    if (ref) N.copy(ref); else if (i === 0) { N.set(0, 1, 0); if (Math.abs(T.y) > .9) N.set(1, 0, 0); } else N.copy(last);
    N.addScaledVector(T, -N.dot(T)).normalize(); last.copy(N); B.crossVectors(T, N);
    const s = size(i / seg), a = s[0] ?? s, b = s[1] ?? s;
    for (let j = 0; j <= radial; j++) {
      const w = j / radial * TAU, c = Math.cos(w), q = Math.sin(w), cx = Math.sign(c) * Math.abs(c) ** box * a, cy = Math.sign(q) * Math.abs(q) ** box * b;
      pos.push(p.x + B.x * cx + N.x * cy, p.y + B.y * cx + N.y * cy, p.z + B.z * cx + N.z * cy);
      let nx = Math.sign(c) * Math.abs(c) ** (2 - box) / Math.max(a, .001), ny = Math.sign(q) * Math.abs(q) ** (2 - box) / Math.max(b, .001); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      nor.push(B.x * nx + N.x * ny, B.y * nx + N.y * ny, B.z * nx + N.z * ny); uvs.push(len, j / radial); tan.push(T.x, T.y, T.z);
      if (i < seg && j < radial) { const k = i * (radial + 1) + j, m = k + radial + 1; idx.push(k, k + 1, m, k + 1, m + 1, m); }
    }
  }
  return build(pos, nor, uvs, idx, kind, tan);
}
/** Turned on a lathe round y. profile: [[r, y], ...] from the bottom outside upward. */
function turned(profile, kind, seg = 24, arc = TAU) {
  const pos = [], nor = [], uvs = [], idx = [], n = profile.length; let len = 0;
  for (let i = 0; i < n; i++) {
    const [r, y] = profile[i], a = profile[Math.max(0, i - 1)], b = profile[Math.min(n - 1, i + 1)]; if (i) len += Math.hypot(r - a[0], y - a[1]);
    let nr = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
    for (let j = 0; j <= seg; j++) {
      const w = j / seg * arc, c = Math.cos(w), s = Math.sin(w); pos.push(c * r, y, s * r); nor.push(c * nr, ny, s * nr); uvs.push(w * 1.2, len);
      if (i < n - 1 && j < seg) { const k = i * (seg + 1) + j, m = k + seg + 1; idx.push(k, m, k + 1, k + 1, m, m + 1); }
    }
  }
  return build(pos, nor, uvs, idx, kind);
}
/** A sheet from a grid of points, f(u, v) -> Vector3. */
function sheet(f, nu, nv, kind, uvScale = [1, 1], flip = false) {
  const pos = [], nor = [], uvs = [], idx = [], e = 1e-3, a = V(), b = V();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, p = f(u, v); a.copy(f(Math.min(1, u + e), v)).sub(f(Math.max(0, u - e), v)); b.copy(f(u, Math.min(1, v + e))).sub(f(u, Math.max(0, v - e)));
    const n = a.cross(b).normalize(); if (flip) n.negate(); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uvs.push(u * uvScale[0], v * uvScale[1]);
    if (i < nu && j < nv) { const k = i * (nv + 1) + j, m = k + nv + 1; flip ? idx.push(k, k + 1, m, k + 1, m + 1, m) : idx.push(k, m, k + 1, k + 1, m, m + 1); }
  }
  return build(pos, nor, uvs, idx, kind);
}
const ball = (r, kind, d = 12) => tag(new THREE.SphereGeometry(r, d, Math.max(6, d * .7 | 0)), kind);
const ringOf = (R, r, kind, seg = 48, rad = 8) => tag(new THREE.TorusGeometry(R, r, rad, seg), kind);
const TOOLS = { build, tag, at, sweep, turned, sheet, ball, ringOf, KIND: { OAK, BRONZE, GILT, COPPER, IRON, WINDOW, ROPE, HORN, WHITE, PLATE, ENAMEL } };
// Every shape is made once and shared by every ship on the page (the battle has one, the title and the chart share another).
const shapes = new Map(), shapeOf = (name, d, make) => { const k = name + d; let g = shapes.get(k); if (!g) shapes.set(k, g = make(d)); return g; };

// ---- the bell -------------------------------------------------------------------------------------------------------
export const BELL = { mouth: 2.75, lip: -1.35, height: 4.55, axle: 3.95 };
const OUT = [[2.75, 0], [2.77, .1], [2.7, .3], [2.5, .62], [2.24, 1.02], [2.0, 1.55], [1.83, 2.1], [1.71, 2.65], [1.63, 3.15], [1.57, 3.55], [1.46, 3.86], [1.24, 4.12], [.88, 4.3], [.4, 4.38], [.001, 4.4]];
const curveOf = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'centripetal'); return (t => { const p = c.getPointAt(t); return [Math.max(0, p.x), p.y]; }); };
function bellGeometry(d) {
  const outer = curveOf(OUT), rows = Math.round(150 * d), seg = Math.round(136 * d), prof = [];
  // Cordons: turned rings that stand proud of the wall between the bands of ornament.
  const cords = [[.035, .012, .035], [.062, .006, .02], [.152, .009, .04], [.172, .006, .022], [.212, .007, .03], [.672, .006, .025], [.692, .009, .045], [.71, .006, .025], [.818, .008, .036], [.905, .006, .022]];
  for (let i = 0; i <= rows; i++) { const t = i / rows, p = outer(t); let k = 0; for (const [c, w, h] of cords) { const q = (t - c) / w; if (Math.abs(q) < 1) k = Math.max(k, Math.sqrt(1 - q * q) * h); } prof.push([p[0] + (p[0] > .05 ? k : 0), p[1], t]); }
  const inner = curveOf([[2.75, 0], [2.6, -.02], [2.42, .22], [2.18, .66], [1.86, 1.2], [1.62, 1.9], [1.46, 2.7], [1.36, 3.4], [1.1, 3.86], [.6, 4.06], [.001, 4.1]]), rowsIn = Math.round(40 * d);
  const pos = [], nor = [], uvs = [], ins = [], idx = [];
  const add = (list, inside) => {
    const base = pos.length / 3, n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[Math.max(0, i - 1)], b = list[Math.min(n - 1, i + 1)]; let nr = b[1] - a[1], ny = -(b[0] - a[0]); if (inside) { nr = -nr; ny = -ny; } const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let j = 0; j <= seg; j++) {
        const w = j / seg * TAU, c = Math.cos(w), s = Math.sin(w); pos.push(c * list[i][0], list[i][1], s * list[i][0]); nor.push(c * nr, ny, s * nr); uvs.push(1 - j / seg * 4, list[i][2]); ins.push(inside ? 1 : 0);
        if (i < n - 1 && j < seg) { const k = base + i * (seg + 1) + j, m = k + seg + 1; inside ? idx.push(k, k + 1, m, k + 1, m + 1, m) : idx.push(k, m, k + 1, k + 1, m, m + 1); }
      }
    }
  };
  add(prof, false); add(Array.from({ length: rowsIn + 1 }, (_, i) => [...inner(i / rowsIn), i / rowsIn]), true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('inside', new THREE.Float32BufferAttribute(ins, 1)); g.setIndex(idx);
  return g;
}

/** Cast ornament for one quarter of the bell, drawn as vectors, pillowed like wax relief, then turned into
 *  a texture: r,g normal; b height; a hollows (where verdigris gathers). */
function ornament(W) {
  const H = Math.round(W * 1.64), cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d', { willReadFrequently: true }), cut = Object.assign(document.createElement('canvas'), { width: W, height: H }), k = cut.getContext('2d', { willReadFrequently: true });
  const rnd = seeded('cast in the Cradle'), S = W / 100;
  for (const x of [c, k]) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.setTransform(S, 0, 0, -S, 0, H); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#fff'; }
  const each = f => { for (const o of [-100, 0, 100]) { c.save(); c.translate(o, 0); f(); c.restore(); } };
  const line = (pts, w = .5, close) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.stroke(); };
  const fill = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const disc = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }, circ = (x, y, r, w = .5) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
  const star = (x, y, R, r, n, rot = 0) => fill(Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + rot, q = i % 2 ? r : R; return [x + Math.sin(a) * q, y + Math.cos(a) * q]; }));
  const bar = (y, h) => c.fillRect(0, y, 100, h);
  const spiral = (x, y, R, turns, dir, start, w0) => { const n = 90; for (let i = 0; i < n; i++) { const t = i / n, t2 = (i + 1.4) / n, q = t => { const a = start + dir * t * turns * TAU, r = R * (1 - t) ** 1.15 + .3; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; line([q(t), q(t2)], w0 * (1 - t * .75)); } };
  const rope = (y, h, n) => { for (let i = -1; i <= n; i++) { const x = i / n * 100, w = 100 / n; line([[x + w * .15, y], [x + w * .85, y + h]], w * .5); } };
  const beads = (y, r, n) => { for (let i = 0; i < n; i++) disc((i + .5) / n * 100, y, r * (i % 4 === 0 ? 1.25 : 1)); };

  rope(5.2, 3, 34); bar(9.4, .5); bar(23.8, .5); beads(26, .8, 40); bar(28, .4);
  // The first inscription: a rune of music on four lines. Nobody aboard can read it.
  for (let i = 0; i < 4; i++) bar(12 + i * 3, .22);
  { let x = 3; while (x < 97) { const row = Math.floor(rnd() * 7), y = 12 + row * 1.5, kind = rnd();
    if (kind < .4) { fill([[x - 1, y - .95], [x + 1, y - .95], [x + 1, y + .95], [x - 1, y + .95]]); if (rnd() < .5) line([[x + .85, y], [x + .85, y - 4]], .35); }
    else if (kind < .7) { fill([[x - 1.2, y], [x, y - 1.2], [x + 1.2, y], [x, y + 1.2]]); }
    else if (kind < .88) { const y2 = Math.min(21, y + 3); fill([[x - 1, y - .8], [x + .6, y - .8], [x + .6, y + .8], [x - 1, y + .8]]); line([[x + .4, y], [x + 2.4, y2]], .5); fill([[x + 1.8, y2 - .8], [x + 3.4, y2 - .8], [x + 3.4, y2 + .8], [x + 1.8, y2 + .8]]); x += 2.4; }
    else { line([[x, 11.4], [x, 21.6]], .3); line([[x + .9, 11.4], [x + .9, 21.6]], .3); }
    x += 3.1 + rnd() * 2.4; } }
  for (let i = 0; i < 20; i++) { const x = i * 5 + 2.5; fill([[x - 1.9, 31.4], [x, 29.5], [x + 1.9, 31.4], [x, 33.3]]); disc(x + 2.5, 31.4, .45); }
  bar(34.4, .7);
  // The arcade. Tall pointed windows on slender shafts; the ram in the great light, sky in the small ones.
  const arch = (x, w, y0, ys, w2, cusp) => {
    const h = w * 1.25, pts = []; pts.push([x - w, y0], [x - w, ys]);
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x - w + w * (1 - Math.cos(t * Math.PI / 2)) ** .9, ys + h * Math.sin(t * Math.PI / 2) ** .92]); } for (let i = pts.length - 1; i >= 0; i--) pts.push([2 * x - pts[i][0], pts[i][1]]); line(pts, w2);
    if (cusp) { const q = w * .82; for (const s of [-1, 1]) { c.lineWidth = w2 * .6; c.beginPath(); c.arc(x + s * q * .5, ys + h * .12, q * .47, s < 0 ? Math.PI * 1.05 : -.05 * Math.PI, s < 0 ? .1 : Math.PI * .9, s < 0); c.stroke(); } c.beginPath(); c.arc(x, ys + h * .47, q * .4, -.35, Math.PI + .35); c.stroke(); }
    return ys + h;
  };
  each(() => {
    const top = arch(50, 24, 38, 74, 1.5, false); arch(50, 20.6, 38, 74, .6, false); star(50, top + 3.4, 2.8, 1, 4);
    for (const s of [-1, 1]) { for (const yy of [38, 73]) { fill([[50 + s * 24 - 2.3, yy], [50 + s * 24 + 2.3, yy], [50 + s * 24 + 1.5, yy + 2.4], [50 + s * 24 - 1.5, yy + 2.4]]); } }
    // the ram: brow, muzzle, and two great horns
    const y = 60, x = 50;
    fill([[x - 4.2, y + 5], [x - 2.4, y + 7.4], [x + 2.4, y + 7.4], [x + 4.2, y + 5], [x + 3, y - 3], [x + 2.2, y - 9], [x, y - 10.6], [x - 2.2, y - 9], [x - 3, y - 3]]);
    for (const s of [-1, 1]) { spiral(x + s * 10, y + 1, 8, 1.55, -s, Math.PI / 2 + s * .5, 3.2); fill([[x + s * 4, y + 3], [x + s * 8.4, y - 2.4], [x + s * 7.2, y - 4], [x + s * 3.4, y]]); }
    c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .75; for (const s of [-1, 1]) { disc(x + s * 1.9, y + 1.2, .7); line([[x + s * .9, y - 7.6], [x + s * 1.7, y - 8.2]], .4); } line([[x, y + 5.5], [x, y - 5]], .35); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // sun over the ram, straight and flamed rays by turns
    disc(50, 84, 4); circ(50, 84, 5.4, .45);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, sx = Math.sin(a), cx = Math.cos(a), P = (r, o) => [50 + sx * r + cx * o, 84 + cx * r - sx * o]; if (i % 2) line([P(6.6, 0), P(8, .5), P(9.4, -.5), P(10.6, 0)], .4); else fill([P(6.4, -.8), P(12, 0), P(6.4, .8)]); }
    // vines climbing the great light
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const yy = 41 + i * 5.4, xx = 50 + s * (17.6 + (i % 2) * 1); line([[50 + s * 18, yy], [xx - s * 1.6, yy + 2.4], [50 + s * 18, yy + 5.4]], .4); disc(xx - s * 2.2, yy + 2.6, .85); }
    line([[34, 42], [66, 42]], .4); star(50, 44.6, 2, .8, 6); for (const s of [-1, 1]) { star(50 + s * 7, 44.8, 1.1, .5, 5); disc(50 + s * 11, 44.8, .5); }
    // the small light: an astrolabe, the moon in her quarters, a falling star
    arch(0, 14, 38, 86, 1.1, true); arch(0, 11.8, 38, 86, .4, false);
    circ(0, 74, 9, .6); circ(0, 74, 7.6, .3); circ(0, 77, 4.4, .45); circ(0, 72.5, 2.4, .4); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; line([[Math.cos(a) * 7.6, 74 + Math.sin(a) * 7.6], [Math.cos(a) * 9, 74 + Math.sin(a) * 9]], .22); } line([[-7.8, 69.6], [7.8, 78.4]], .55); star(0, 74, 1.8, .7, 4, .5);
    for (let i = 0; i < 5; i++) { const yy = 60 - i * 4.4, r = 1.8; disc(0, yy, r); c.globalCompositeOperation = 'destination-out'; if (i !== 2) disc((i < 2 ? 1 : -1) * (.5 + Math.abs(2 - i) * .7), yy, r * .95); c.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) star(s * 7, yy, 1.2, .45, i % 2 ? 4 : 6); }
    star(0, 95.4, 2.2, .8, 5); for (const s of [-.8, 0, .8]) line([[s, 92.8], [s * 2.4, 88]], .3);
    // little stars in the spandrels, joined the way sailors join them
    const sp = [[20, 98], [24.6, 106], [16.4, 108.5], [30, 109], [35, 101.5]]; for (const s of [1, -1]) { const q = sp.map(p => [s > 0 ? p[0] : 100 - p[0], p[1]]); line(q, .22); q.forEach((p, i) => star(p[0], p[1], i % 2 ? 1.2 : 1.8, .5, i % 2 ? 4 : 5)); }
  });
  rope(113, 2.4, 40); beads(119.6, .7, 44);
  // The second inscription: tall letters of no alphabet.
  { let x = 2; while (x < 98) { const w = 2 + rnd() * 2.2, y0 = 122.4, h = 9; const p = () => [x + Math.round(rnd() * 2) / 2 * w, y0 + Math.round(rnd() * 3) / 3 * h]; line([[x, y0], [x, y0 + h]], .75); const n = 1 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) { const a = p(), b = p(); if (rnd() < .4) { c.lineWidth = .6; c.beginPath(); c.arc(x + w / 2, y0 + h * (.25 + rnd() * .5), w * .5, 0, Math.PI * (1 + rnd())); c.stroke(); } else line([a, b], .6); } if (rnd() < .5) line([[x + w, y0], [x + w, y0 + h]], .5); if (rnd() < .25) disc(x + w + 1.3, y0 + h / 2, .55); x += w + 1.9; } }
  bar(133.8, .5);
  for (let i = 0; i < 12; i++) { const x = (i + .5) * 100 / 12, h = i % 2 ? 8 : 11; c.lineWidth = .55; c.beginPath(); c.moveTo(x - 3.8, 151); c.quadraticCurveTo(x - 4.2, 145, x, 151 - h - 2); c.quadraticCurveTo(x + 4.2, 145, x + 3.8, 151); c.stroke(); line([[x, 150], [x, 151 - h]], .5); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) line([[x, 141.5 + j * 2.8], [x + s * (1.4 + j * .5), 143.4 + j * 2.8]], .32); }
  // Chasing: fine cut lines that shade the ground of the arcade, as a graver would.
  k.globalAlpha = .7; for (let y = 36; y < 112; y += .92) { k.lineWidth = .2; k.beginPath(); k.moveTo(0, y); for (let x = 0; x <= 100; x += 4) k.lineTo(x, y + Math.sin(x * TAU / 100 * 3 + y) * .1); k.stroke(); } for (let i = 0; i < 90; i++) { k.lineWidth = .2; k.beginPath(); k.moveTo(i / 90 * 100, 153); k.lineTo(i / 90 * 100, 163); k.stroke(); }

  const n = W * H, m = new Float32Array(n), cutM = new Float32Array(n), a = c.getImageData(0, 0, W, H).data, b = k.getImageData(0, 0, W, H).data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = y * W + x; m[d] = a[s] / 255; cutM[d] = b[s] / 255; }
  const blur = (src, r) => { // two passes of a box, wrapping round the bell
    r = Math.max(1, Math.round(r)); const out = new Float32Array(n), tmp = new Float32Array(n), w = 1 / (2 * r + 1);
    for (let y = 0; y < H; y++) { const o = y * W; let s = 0; for (let i = -r; i <= r; i++) s += src[o + (i + W) % W]; for (let x = 0; x < W; x++) { tmp[o + x] = s * w; s += src[o + (x + r + 1) % W] - src[o + (x - r + W) % W]; } }
    const col = new Float32Array(W); for (let i = -r; i <= r; i++) { const o = clampN(i, 0, H - 1) * W; for (let x = 0; x < W; x++) col[x] += tmp[o + x]; }
    for (let y = 0; y < H; y++) { const o = y * W, p = Math.min(H - 1, y + r + 1) * W, q = Math.max(0, y - r) * W; for (let x = 0; x < W; x++) { out[o + x] = col[x] * w; col[x] += tmp[p + x] - tmp[q + x]; } }
    return out;
  };
  const f = W / 1024, soft = blur(m, 1.6 * f), pillow = blur(blur(m, 4.5 * f), 4 * f), wide = blur(blur(m, 13 * f), 11 * f), h = new Float32Array(n);
  for (let i = 0; i < n; i++) h[i] = soft[i] * (.45 + pillow[i] * .75) - cutM[i] * .1 * (1 - soft[i]);
  const out = new Uint8Array(n * 4), gain = 5.2 * f;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, l = y * W + (x + W - 1) % W, r = y * W + (x + 1) % W, d = Math.max(0, y - 1) * W + x, u = Math.min(H - 1, y + 1) * W + x;
    const nx = (h[l] - h[r]) * gain, ny = (h[d] - h[u]) * gain, q = 1 / Math.sqrt(nx * nx + ny * ny + 1);
    out[i * 4] = (nx * q * .5 + .5) * 255; out[i * 4 + 1] = (ny * q * .5 + .5) * 255; out[i * 4 + 2] = clampN(h[i], 0, 1) * 255; out[i * 4 + 3] = clampN((wide[i] - h[i] * .8) * 1.5 + .28, 0, 1) * 255;
  }
  const t = new THREE.DataTexture(out, W, H); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.name = 'bell ornament'; t.needsUpdate = true;
  return t;
}
let ornamentTex = null, ornamentW = 0;
const ornamentFor = q => { const W = { low: 640, medium: 896, high: 1280, ultra: 1536 }[q] || 1280; if (!ornamentTex || W > ornamentW) { ornamentTex = ornament(W); ornamentW = W; } return ornamentTex; };

// ---- the hull -------------------------------------------------------------------------------------------------------
const HALF = 6.3, beam = x => { const s = Math.min(1, Math.abs(x) / HALF); return 3.62 * Math.max(0, 1 - s ** (x > 0 ? 2.3 : 2.7)) ** (x > 0 ? .82 : .62) + .1; };
const deckY = x => .16 * (x / HALF) ** 2 * (x > 0 ? 3.4 : 2.2);
const keelY = x => -3.15 + 1.7 * Math.abs(x / HALF) ** 3;
const LAMPS = [[8.02, 1.62, 0, .3], [-6.1, 3.25, 0, .42], [2.15, 2.95, 2.55, .15], [2.15, 2.95, -2.55, .15], [-2.15, 2.95, 2.55, .15], [-2.15, 2.95, -2.55, .15], [-4.75, 9.0, 0, .15], [4.7, 7.4, 0, .14]];
const MASTS = { main: V(-4.75, 9.6, 0), fore: V(4.95, 7.95, 0), port: V(0, 6.5, -3.35), star: V(0, 6.5, 3.35), tail: V(-8.0, 1.0, 0) };

function hullGeometry(d) {
  const G = [], R = n => Math.max(6, Math.round(n * d)), side = [-1, 1], zref = V(0, 0, 1), xref = V(1, 0, 0);
  // Deck: a pointed oval of planks with a round well for the bell.
  for (const s of side) {
    const inner = x => Math.sqrt(Math.max(0, 3.02 ** 2 - x * x)), xs = u => lerp(-HALF + .05, HALF - .05, u);
    G.push(sheet((u, v) => { const x = xs(u), a = Math.min(inner(x), beam(x) - .06), b = beam(x); return V(x, deckY(x) + .06, s * lerp(a, b, v)); }, R(70), 4, OAK, [13, 3.4], s > 0));
    G.push(sheet((u, v) => { const x = xs(u); return V(x, deckY(x) + .06 - v * .3, s * beam(x)); }, R(70), 1, OAK, [13, .4], s < 0));
    G.push(sheet((u, v) => { const x = xs(u), a = Math.min(inner(x), beam(x) - .06), b = beam(x); return V(x, deckY(x) - .24, s * lerp(a, b, v)); }, R(50), 2, OAK, [13, 3.4], s < 0));
    // gilded rail, and the gallery that hangs beneath it with all its windows lit
    const rail = (dy, out, r, kind, n = 40) => G.push(sweep(Array.from({ length: 27 }, (_, i) => { const x = lerp(-HALF + .02, HALF - .02, i / 26); return V(x, deckY(x) + dy, s * (beam(x) + out)); }), () => [r, r], kind, { seg: R(n * 2), radial: R(7), ref: V(0, 1, 0) }));
    rail(.1, .03, .085, GILT); rail(.52, .05, .04, GILT); rail(-.27, .02, .06, GILT); rail(-1.2, -.18, .05, GILT); rail(-1.95, -.62, .07, OAK);
    G.push(sheet((u, v) => { const x = lerp(-5.5, 5.35, u); return V(x, deckY(x) - .3 - v * .86, s * (beam(x) - .02 - v * .16 + Math.sin(v * Math.PI) * .07)); }, R(60), 5, WINDOW, [44, 1], s < 0));
    for (let i = 0; i < 34; i++) { const x = lerp(-6, 6, i / 33); G.push(at(turned([[.035, 0], [.05, .06], [.024, .14], [.045, .24], [.024, .34], [.04, .42]], GILT, R(6)), x, deckY(x) + .1, s * (beam(x) + .04))); }
    // the well's inner curb
  }
  G.push(at(turned([[3.0, -.3], [3.14, -.26], [3.16, .12], [3.08, .2], [2.98, .16], [2.96, -.28]], GILT, R(90)), 0, 0, 0));
  // Keel, stem and the shepherd's crook at the prow, all one long timber.
  G.push(sweep([V(-7.1, .5, 0), V(-6.5, -.7, 0), V(-5.2, -2.2, 0), V(-3, -3, 0), V(0, -3.2, 0), V(3, -2.95, 0), V(5.2, -2.05, 0), V(6.6, -.4, 0), V(7.0, 1.3, 0), V(6.9, 3.0, 0), V(7.25, 4.2, 0), V(8.0, 4.55, 0), V(8.62, 4.05, 0), V(8.55, 3.3, 0), V(8.1, 3.12, 0)], t => { const w = t < .56 ? .2 : lerp(.2, .05, ((t - .56) / .44) ** .7); return [w * 1.25, w * .85]; }, OAK, { ref: zref, seg: R(90), radial: R(12), box: .6 }));
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) G.push(at(tag(new THREE.BoxGeometry(.3, .62, .5), GILT), x, keelY(x) - .02, 0));
  // Ribs. They rise from the keel, swell past the rail, and close like fingers over the bell without touching.
  const ribs = [-5.35, -4.3, -3.2, -2.1, -1.05, 1.05, 2.1, 3.2, 4.3, 5.35];
  for (const x0 of ribs) for (const s of side) {
    const W = beam(x0), y0 = keelY(x0), open = 1 - Math.abs(x0) / 7.4, top = 3.7 * open + 1.1, lean = x0 * .1;
    const P = [V(x0, y0, 0), V(x0, y0 + .35, s * W * .45), V(x0, y0 * .48, s * W * .9), V(x0, 0, s * (W + .1)), V(x0 + lean * .5, top * .5, s * (W + .06)), V(x0 + lean, top * .88, s * W * .82), V(x0 + lean * 1.3, top * 1.08, s * W * .55), V(x0 + lean * 1.45, top * 1.06, s * W * .38)];
    G.push(sweep(P, t => { const w = lerp(.17, .06, t ** 1.6) * (1 - .25 * open + .25); return [w * .7, w * 1.35]; }, OAK, { ref: xref.clone(), seg: R(34), radial: R(10), box: .62 }));
    const tip = P[7], q = P[4], c = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    G.push(at(ball(.11, GILT, R(10)), tip.x, tip.y, tip.z)); G.push(at(ball(.055, GILT, R(8)), tip.x, tip.y - .02, tip.z - s * .15));
    for (const t of [.2, .5, .72, .88]) { const p = c.getPointAt(t), tn = c.getTangentAt(t), g = tag(new THREE.CylinderGeometry(lerp(.24, .11, t), lerp(.24, .11, t), .16, R(10)), GILT); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), tn)); G.push(at(g, p.x, p.y, p.z)); }
    // tracery: a pointed arch springing from each rib to the next along the rail
    if (x0 < 5.2 && Math.abs(x0 - .001) > .6) { const x1 = ribs[ribs.indexOf(x0) + 1]; if (x1 && x1 - x0 < 1.3) { const xm = (x0 + x1) / 2, h = 1.55 * open + .2, z = x => s * (beam(x) + .06); G.push(sweep([V(x0, .55, z(x0)), V(lerp(x0, xm, .25), .55 + h * .62, z(x0)), V(xm, .62 + h, z(xm))], () => [.035, .05], GILT, { ref: zref, seg: R(10), radial: R(6) })); G.push(sweep([V(x1, .55, z(x1)), V(lerp(x1, xm, .25), .55 + h * .62, z(x1)), V(xm, .62 + h, z(xm))], () => [.035, .05], GILT, { ref: zref, seg: R(10), radial: R(6) })); G.push(at(ball(.07, GILT, R(8)), xm, .72 + h, z(xm))); } }
  }
  // Gantry: two clustered piers and a pointed arch carry the headstock.
  for (const s of side) {
    const z = s * 3.35;
    for (const [dx, r] of [[-.34, .11], [0, .17], [.34, .11]]) G.push(sweep([V(dx * 2.6, -.2, z), V(dx * 1.5, 1.6, z), V(dx, 3.4, z), V(dx * .7, 4.1, z)], t => r * (1 - t * .2), OAK, { seg: R(12), radial: R(10) }));
    for (const y of [.35, 1.7, 3.1]) G.push(at(tag(new THREE.BoxGeometry(1.5 - y * .19, .13, .44), GILT), 0, y, z));
    G.push(at(tag(new THREE.CylinderGeometry(.34, .34, .42, R(20)), BRONZE), 0, BELL.axle, z, Math.PI / 2)); G.push(at(ringOf(.36, .07, GILT, R(28), R(7)), 0, BELL.axle, z + s * .2)); G.push(at(ball(.15, GILT, R(10)), 0, BELL.axle, z + s * .24));
    // side masts stand on the piers
    G.push(sweep([V(0, 4.1, z), V(0, 5.3, z), V(0, 6.6, z)], t => lerp(.11, .035, t), OAK, { seg: 8, radial: R(8) })); G.push(at(ball(.1, GILT, R(10)), 0, 6.66, z)); G.push(at(ringOf(.17, .03, GILT, R(18), 5), 0, 5.4, z, Math.PI / 2));
    // flying braces, bow and stern
    for (const e of side) { G.push(sweep([V(e * .3, 3.5, z), V(e * 1.7, 3.05, z * .96), V(e * 3.2, 1.5, s * beam(3.2) * .98), V(e * 3.9, .2, s * beam(3.9))], () => [.05, .1], OAK, { ref: zref, seg: R(18), radial: R(8), box: .7 })); }
  }
  // Masts with their rings and yards.
  const mast = (x, y0, y1, r, rake) => { G.push(sweep([V(x - rake * .6, y0, 0), V(x, (y0 + y1) / 2, 0), V(x + rake * .3, y1, 0)], t => lerp(r, r * .32, t), OAK, { seg: R(16), radial: R(12) })); };
  mast(-4.75, -1.8, 9.7, .19, .2); mast(4.95, -1.8, 8.05, .16, -.25);
  for (const [x, y, r] of [[-4.72, 2.6, .3], [-4.72, 5.3, .27], [-4.75, 7.6, .22], [4.95, 2.4, .26], [4.93, 4.9, .22], [4.92, 6.5, .18]]) { G.push(at(turned([[r * .6, -.1], [r, -.04], [r, .05], [r * .7, .12]], GILT, R(18)), x, y, 0)); }
  for (const [x, y, w] of [[-4.72, 5.45, 2.1], [-4.75, 7.72, 1.25], [4.93, 5.05, 1.6]]) { G.push(sweep([V(x, y - .12, -w), V(x + .1, y + .1, 0), V(x, y - .12, w)], t => lerp(.07, .03, Math.abs(t * 2 - 1)), OAK, { ref: V(0, 1, 0), seg: R(14), radial: R(8) })); for (const s of side) G.push(at(ball(.07, GILT, R(8)), x, y - .12, s * w)); }
  G.push(at(turned([[.05, 0], [.36, .12], [.42, .42], [.37, .44], [.3, .16], [.05, .1]], BRONZE, R(20)), -4.74, 8.35, 0));
  for (const [x, y] of [[-4.69, 9.75], [4.88, 8.1]]) { G.push(at(ball(.12, GILT, R(10)), x, y, 0)); G.push(at(turned([[.02, 0], [.05, .1], [.012, .55]], GILT, 6), x, y + .08, 0)); }
  // Ram's horns: ridged, turning out and forward from the stem.
  for (const s of side) {
    const n = 40, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, a = 2.05 - t * 7.3, r = 1.55 * (1 - t) ** .85 + .16; pts.push(V(6.15 + Math.cos(a) * r * 1.02, .95 + Math.sin(a) * r, s * (.32 + t ** .8 * 1.75 + Math.sin(t * 3) * .25))); }
    G.push(sweep(pts, t => { const w = lerp(.42, .03, t ** .9); return [w, w * .8]; }, HORN, { ref: zref, seg: Math.round(130 * Math.min(1, d)), radial: R(14) }));
  }
  G.push(at(tag(new THREE.SphereGeometry(.62, R(18), R(12)).scale(1.15, .8, .7), BRONZE), 6.72, 1.98, 0, 0, 0, -.35)); G.push(at(ringOf(.3, .06, GILT, R(24), 6), 7.32, 1.7, 0, 0, Math.PI / 2, 0));
  // Stern: a little chapel with a copper spire, and the spread tail that steers her.
  const oct = (r, y0, y1, r2, kind) => { const g = tag(new THREE.CylinderGeometry(r2, r, y1 - y0, 8, 1, kind === WINDOW), kind), u = g.attributes.uv; if (kind === WINDOW) for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 8, 1 - u.getY(i)); return at(g, -6.1, (y0 + y1) / 2, 0, 0, Math.PI / 8); };
  G.push(oct(.95, .3, .62, .8, GILT), oct(.72, .62, 1.75, .68, WINDOW), oct(.86, 1.75, 1.92, .8, GILT), oct(.5, 1.92, 2.75, .47, WINDOW), oct(.62, 2.75, 2.88, .58, GILT));
  G.push(at(turned([[.6, 0], [.46, .18], [.3, .62], [.14, 1.3], [.03, 2.1]], COPPER, 8), -6.1, 3.68, 0, 0, Math.PI / 8)); G.push(at(turned([[.05, 0], [.34, .05], [.3, .12], [.05, .16]], GILT, R(16)), -6.1, 3.6, 0)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785; G.push(sweep([V(-6.1 + Math.cos(a) * .42, 2.88, Math.sin(a) * .42), V(-6.1 + Math.cos(a) * .44, 3.68, Math.sin(a) * .44)], () => .035, GILT, { seg: 3, radial: 6, smooth: false })); } G.push(at(ball(.1, GILT, R(10)), -6.1, 5.85, 0));
  for (let i = -4; i <= 4; i++) {
    const a = i * .235, L = 3.15 - Math.abs(i) * .17, dir = V(-Math.cos(a), .1 + .06 * Math.abs(i), Math.sin(a)).normalize(), sd = V(-dir.z, 0, dir.x).normalize(), o = V(-6.35, -.05, i * .13);
    G.push(sheet((u, v) => { const w = .40 * Math.sin(Math.min(1, u * 1.12 + .12) * Math.PI) ** .6 * (1 - u * .1), q = v * 2 - 1, p = o.clone().addScaledVector(dir, u * L).addScaledVector(sd, q * w); p.y += (1 - q * q) * .11 + Math.sin(u * 2.6) * .32 + (i % 2 ? .05 : 0); return p; }, R(18), 6, COPPER, [L, 1], true));
    G.push(sweep([o.clone(), o.clone().addScaledVector(dir, L * .5).add(V(0, .42, 0)), o.clone().addScaledVector(dir, L * 1.02).add(V(0, .3, 0))], t => lerp(.06, .02, t), GILT, { seg: R(12), radial: 6 }));
  }
  // Lamp cages.
  for (const [x, y, z, r] of LAMPS) { G.push(at(turned([[.02, 1.75], [.55, 1.3], [1.25, 1.02], [1.05, .95]].map(p => [p[0] * r, p[1] * r]).reverse(), GILT, R(12)), x, y, z)); G.push(at(turned([[.3, -1.35], [1, -1.05], [1, -.92], [.2, -.92]].map(p => [p[0] * r, p[1] * r]), GILT, R(12)), x, y, z)); if (r > .2) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.push(sweep([V(x + Math.cos(a) * r * .95, y - r, z + Math.sin(a) * r * .95), V(x + Math.cos(a) * r * 1.1, y, z + Math.sin(a) * r * 1.1), V(x + Math.cos(a) * r * .95, y + r, z + Math.sin(a) * r * .95)], () => r * .07, GILT, { seg: 6, radial: 5 })); } G.push(at(ringOf(r * .3, r * .06, GILT, 12, 5), x, y + r * 1.95, z)); }
  G.push(sweep([V(8.1, 3.12, 0), V(8.02, 2.6, 0), V(8.02, 2.2, 0)], () => .022, IRON, { seg: 4, radial: 5 }));
  for (const s of side) for (const e of side) G.push(sweep([V(e * 2.33, 3.6, s * 2.35), V(e * 2.15, 3.25, s * 2.55)], () => .02, IRON, { seg: 2, radial: 5, smooth: false }));
  // Rigging.
  const line = (a, b, sag = .1) => G.push(sweep([a, a.clone().lerp(b, .5).add(V(0, -sag, 0)), b], () => .021, ROPE, { seg: 8, radial: 4 }));
  line(V(-4.72, 9.4, 0), V(4.95, 7.7, 0), .7); line(V(4.95, 7.7, 0), V(7.3, 4.2, 0)); line(V(-4.72, 7.6, 0), V(-6.1, 5.7, 0));
  for (const s of side) { line(V(-4.72, 9.3, 0), V(0, 6.5, s * 3.35), .35); line(V(4.95, 7.6, 0), V(0, 6.5, s * 3.35), .3); for (const o of [-1.3, -.65, 0, .65, 1.3]) { line(V(-4.72, 7.5, 0), V(-4.3 + o, .2, s * beam(-4.3 + o)), .05); line(V(4.93, 6.4, 0), V(4.2 + o * .8, .3, s * beam(4.2 + o * .8)), .05); } line(V(-4.72, 5.4, s * 2), V(-6.3, .4, s * .6), .1); line(V(0, 6.4, s * 3.35), V(2.6, .2, s * beam(2.6)), .05); line(V(0, 6.4, s * 3.35), V(-2.6, .2, s * beam(-2.6)), .05); }
  return THREE.mergeGeometries(G, false);
}

/** What swings: crown, headstock and the great spoked wheel. Origin at the axle. */
function yokeGeometry(d) {
  const G = [], R = n => Math.max(6, Math.round(n * d)), top = BELL.lip + 4.4 - BELL.axle;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a); G.push(sweep([V(c * .72, top - .1, s * .72), V(c * .86, top + .3, s * .86), V(c * .6, top + .62, s * .6), V(c * .18, top + .6, s * .18)], t => [.11, .13 - t * .03], BRONZE, { seg: R(14), radial: R(9) })); }
  G.push(at(turned([[.3, 0], [.36, .2], [.22, .5], [.3, .72]], BRONZE, R(16)), 0, top, 0));
  G.push(sweep([V(0, 0, -3.25), V(0, 0, 3.25)], () => .1, IRON, { seg: 2, radial: R(12), smooth: false }));
  G.push(sweep([V(0, -.06, -2.35), V(0, .12, -1.3), V(0, .26, 0), V(0, .12, 1.3), V(0, -.06, 2.35)], t => { const m = 1 - Math.abs(t * 2 - 1); return [.24 + m * .08, .2 + m * .26]; }, OAK, { ref: V(0, 1, 0), seg: R(30), radial: R(12), box: .5 }));
  for (const z of [-1.9, -.75, .75, 1.9]) G.push(at(tag(new THREE.BoxGeometry(.62, .78 - Math.abs(z) * .14, .14), GILT), 0, .12 - Math.abs(z) * .04, z));
  const wz = 2.72, wr = 1.72; G.push(at(ringOf(wr, .085, OAK, R(72), R(8)), 0, 0, wz)); G.push(at(ringOf(wr + .1, .045, GILT, R(72), 6), 0, 0, wz)); G.push(at(ringOf(.42, .07, GILT, R(30), 6), 0, 0, wz));
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.push(sweep([V(Math.cos(a) * .15, Math.sin(a) * .15, wz), V(Math.cos(a) * wr, Math.sin(a) * wr, wz)], t => [.045, lerp(.08, .05, t)], OAK, { ref: V(0, 0, 1), seg: 3, radial: R(7), smooth: false })); G.push(at(ball(.075, GILT, R(8)), Math.cos(a) * (wr + .12), Math.sin(a) * (wr + .12), wz)); }
  return THREE.mergeGeometries(G, false);
}
/** The clapper: origin where it hangs, just under the crown. */
function clapperGeometry(d) {
  const R = n => Math.max(8, Math.round(n * d)), L = 4.55;
  return THREE.mergeGeometries([turned([[.001, -L - 1.02], [.13, -L - .95], [.17, -L - .72], [.26, -L - .56], [.5, -L - .32], [.56, -L], [.46, -L + .32], [.2, -L + .55], [.12, -L + .9], [.09, -1.2], [.13, -.3], [.2, -.1], [.12, .1], [.001, .14]], BRONZE, R(26)), at(ringOf(.16, .06, IRON, R(18), 6), 0, .05, 0)], false);
}
/** An outside hammer: origin at its pivot, arm reaching -x, head at the end. */
function hammerGeometry(d) {
  const R = n => Math.max(6, Math.round(n * d));
  return THREE.mergeGeometries([sweep([V(0, 0, 0), V(-.55, .3, 0), V(-1.18, .16, 0)], t => [.05, lerp(.1, .06, t)], IRON, { ref: V(0, 0, 1), seg: R(12), radial: R(8) }), at(tag(new THREE.CylinderGeometry(.22, .27, .62, R(16)), BRONZE), -1.24, -.05, 0, 0, 0, .12), at(ringOf(.23, .045, GILT, R(18), 6), -1.21, .18, 0, Math.PI / 2, .12, 0), at(ball(.14, GILT, R(10)), 0, 0, 0)], false);
}

/** One small bell of the Carillon, hung by its crown from the origin; there are many, each with its place, size and moment. */
function smallBells(d) {
  const o = curveOf(OUT), rows = Math.round(16 * d) + 6, seg = Math.round(18 * d) + 6, prof = [], pos = [], nor = [], ins = [], idx = [];
  for (let i = 0; i <= rows; i++) { const t = i / rows, q = o(t); prof.push([q[0] + (Math.abs(t - .19) < .025 || Math.abs(t - .7) < .03 ? .09 : 0), q[1]]); }
  const add = (list, inside) => { const base = pos.length / 3, n = list.length; list.forEach(([r, y], i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(n - 1, i + 1)], k = inside ? -1 : 1, l = Math.hypot(b[1] - a[1], b[0] - a[0]) || 1, nr = (b[1] - a[1]) / l * k, ny = -(b[0] - a[0]) / l * k; for (let j = 0; j <= seg; j++) { const w = j / seg * TAU; pos.push(Math.cos(w) * r, y - 4.75, Math.sin(w) * r); nor.push(Math.cos(w) * nr, ny, Math.sin(w) * nr); ins.push(inside ? 1 : 0); if (i < n - 1 && j < seg) { const p = base + i * (seg + 1) + j, m = p + seg + 1; inside ? idx.push(p, p + 1, m, p + 1, m + 1, m) : idx.push(p, m, p + 1, p + 1, m, m + 1); } } }); };
  add(prof, false); add([[2.72, 0], [2.3, .4], [1.75, 1.5], [1.4, 3], [.9, 3.9], [.01, 4.05]], true); add([[.01, -.75], [.42, -.55], [.55, -.2], [.36, .15], [.1, .4], [.08, 3.2]], false); add([[.34, 4.3], [.5, 4.55], [.3, 4.75], [.01, 4.8]], false);
  const g = new THREE.InstancedBufferGeometry(), list = carillonBells(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('inside', new THREE.Float32BufferAttribute(ins, 1)); g.setIndex(idx);
  g.setAttribute('hang', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(b => b.slice(0, 4))), 4)); g.setAttribute('beat', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((b, i) => [b[4], (i * .618) % 1])), 2)); g.instanceCount = list.length; return g;
}

/** A net of thin cracks of even width (world units of p), jagged like broken glaze. Used for wounds here and on the Mute. */
export function crackLines(p, width = .06, freq = .85) {
  const jag = noise4(p.mul(freq * 5.3)), a = noise4(p.mul(freq).add(3.1)).r.add(jag.r.mul(.09)), b = noise4(p.mul(freq * 1.27).add(11.7)).g.add(jag.g.mul(.08)), px = length(p.fwidth()).max(1e-5);
  const away = n => n.abs().div(n.fwidth().max(1e-5)).mul(px).min(n.abs().mul(2.4 / freq)), d = min(away(a), away(b).add(width * .35)), w = max(float(width), px.mul(.8));
  return { line: smoothstep(w, w.mul(.45), d), halo: smoothstep(width * 7, 0, d) };
}

// ---- the ship -------------------------------------------------------------------------------------------------------
/** How each of the three hangs and strikes. sway: how far the bell itself swings; ham: the outside hammers' rest, lift, spring, damping and first kick. */
const RIGS = {
  bellwether: { axle: BELL.axle, lip: BELL.lip, wide: 1, tall: 1, sway: 1, clapper: 1, ham: { rest: .5, lift: 1, k: 70, c: 9, kick: 5.5 }, tint: '#ffffff', reach: 11.5 },
  carillon: { ...CARILLON.bell, sway: .8, clapper: .57, ham: null, tint: '#fff3e0', reach: CARILLON.reach },
  tocsin: { ...TOCSIN.bell, sway: .14, clapper: 0, ham: { rest: .75, lift: 1.9, k: 16, c: 4.4, kick: 5.2 }, tint: '#ff8a5c', reach: TOCSIN.reach },
};
export function createShip(stage, { quality = stage.quality, shadows = quality !== 'low', cloth = true, bell: first = 'bellwether' } = {}) {
  const root = new THREE.Group(), hull = new THREE.Group(); root.name = 'Bellwether'; hull.name = 'hull'; root.add(hull);
  const time = stage.env.timeUniform, lampV = LAMPS.map(l => new THREE.Vector4(l[0], l[1], l[2], l[3]));
  const U = {
    ring: uniform(0), age: uniform(9), wound: uniform(0), scar: uniform(0), flash: uniform(0), lamp: uniform(1), presence: uniform(1), heal: uniform(0),
    lamps: uniformArray(lampV, 'vec4'), tilt: uniform(0), hot: uniform(new THREE.Color('#ffd98a')), lampTint: uniform(new THREE.Color('#ffffff')), peal: uniform(0),
  };
  const D = DETAIL[quality] || 1;

  // Lamplight on wood and bronze, without adding lights to anyone else's scene. p, n in ship space.
  const lampLight = (p, n) => { let sum = float(0); for (let i = 0; i < LAMPS.length; i++) { const l = U.lamps.element(i), v = l.xyz.sub(p), d2 = dot(v, v).add(.12); sum = sum.add(max(dot(n, v).div(d2.sqrt()).mul(.8).add(.2), 0).mul(l.w).div(d2)); } return sum.mul(U.lamp).mul(vec3(1, .56, .2).mul(U.lampTint)).mul(3.4); };
  // Wounds: the same cracks are dark while they are open and gold once they are mended.
  const cracks = (p, thin) => {
    const c = crackLines(p, thin), w = noise4(p.mul(.21).add(7.7)), rank = clamp(w.r.mul(.9).add(.5), .02, .98), grown = u => smoothstep(rank.sub(.05), rank.add(.05), u).mul(smoothstep(0, .04, u)), open = grown(U.wound);
    return { open: c.line.mul(open), gold: c.line.mul(grown(U.scar)), halo: c.halo.mul(open) };
  };

  // ---- bell metal ----
  const tex = ornamentFor(quality), bellMetal = iron => {
    const bellMat = new THREE.MeshStandardNodeMaterial(); bellMat.name = iron ? 'alarm metal' : 'bell metal'; bellMat.side = THREE.DoubleSide;
    const inside = attribute('inside', 'float'), st = uv(), s = texture(tex, st), p = positionGeometry, v = st.y;
    const n1 = fbm(p.mul(.8), 4), n2 = noise4(p.mul(5.3)), pits = noise4(p.mul(17));
    const drip = noise4(vec3(atan(p.z, p.x).mul(7.5), p.y.mul(.42), 1.7)).r.mul(.62).add(noise4(vec3(atan(p.z, p.x).mul(19), p.y.mul(.7), 5.1)).r.mul(.38));
    const out = inside.oneMinus();
    // Verdigris lies in the hollows and runs down from the cordons; hands and weather keep the high places bright.
    const green = clamp(smoothstep(.42, .95, s.a.add(n1.mul(.42)).add(drip.mul(.36)).sub(s.b.mul(.85))).mul(.85).add(smoothstep(.55, 1.0, n1.add(drip.mul(.7)).add(.12)).mul(.5)), 0, 1).mul(out);
    const high = smoothstep(.28, .8, s.b).mul(out), leaf = high.mul(smoothstep(-.42, .12, n2.r.mul(.65).add(n1.mul(.5))));
    let bronze = mix(color('#5b3413'), color('#b9742f'), clamp(n1.mul(.5).add(.5).add(n2.g.mul(.14)), 0, 1));
    bronze = mix(bronze, color('#d08a3c'), high.mul(.55)); bronze = mix(bronze, color('#f1b748'), leaf.mul(.9));
    const patina = mix(color('#2f6d61'), color('#7fc4ab'), clamp(n2.r.mul(.6).add(drip.mul(.5)).add(.5), 0, 1));
    const k = cracks(p, .03);
    // The Tocsin is iron: black in the hollows, red lead where the ornament stands up, worn to bare metal on the edges.
    const belt = max(smoothstep(.205, .215, v).mul(smoothstep(.255, .245, v)), smoothstep(.70, .71, v).mul(smoothstep(.80, .79, v))).mul(out), lead = clamp(max(high.mul(.85), belt), 0, 1).mul(smoothstep(-.5, -.1, n2.r.mul(.7).add(pits.g.mul(.5)))), rust = smoothstep(.15, .6, n1.add(drip.mul(.6))).mul(out);
    if (iron) { bronze = mix(mix(color('#14151b'), color('#4a4a52'), clamp(n1.mul(.5).add(n2.g.mul(.2)).add(.42), 0, 1)), color('#5a2a16'), rust.mul(.55)); bronze = mix(bronze, color('#d23a1e'), lead); bronze = mix(bronze, color('#c9b9a0'), smoothstep(.05, .0, v).mul(out).mul(.6)); }
    let base = iron ? bronze : mix(bronze, patina, green); base = base.mul(mix(float(1), float(.42), smoothstep(.35, .85, s.a).mul(out).mul(.7))); base = base.mul(mix(float(1), float(.4), inside));
    base = mix(base, vec3(.012, .008, .012), k.open); base = mix(base, color('#ffc654'), k.gold.mul(k.open.oneMinus()));
    bellMat.colorNode = base;
    bellMat.metalnessNode = (iron ? mix(float(.9), float(.25), max(lead, rust.mul(.6))) : mix(float(1), float(.12), green)).mul(k.open.oneMinus());
    bellMat.roughnessNode = clamp((iron ? mix(float(.46), float(.38), lead).add(rust.mul(.25)) : mix(mix(float(.4), float(.2), high), float(.82), green)).add(pits.r.mul(.1)).add(n2.g.mul(.07)).add(inside.mul(.2)), .14, 1);
    const q = vec3(s.xy, vec2(s.xy.mul(2).sub(1)).length().pow(2).oneMinus().max(.05).sqrt().mul(.5).add(.5)), relief = normalMap(q, vec2(1.15, 1.15));
    bellMat.normalNode = normalize(mix(relief, normalView, inside).add(vec3(pits.r, pits.g, 0).mul(.05)));
    // Struck: the standing wave of a real bell, hot where the wall moves most, runs up from the lip.
    const th = atan(p.z, p.x), node = cos(th.mul(2)).pow(2).mul(.65).add(cos(th.mul(3).add(1)).pow(2).mul(.35)), climb = smoothstep(.22, 0, v.sub(U.age.mul(2.6)).abs()).mul(smoothstep(1.2, 0, U.age));
    const glow = U.ring.mul(node.mul(.8).add(.25)).mul(smoothstep(.85, 0, v).mul(.8).add(.25));
    const nl = normalLocal, hot = high.mul(glow).mul(3.4).add(glow.mul(.34)).add(climb.mul(high.mul(2.6).add(.35))).mul(out).add(U.ring.mul(inside).mul(smoothstep(.9, 0, v)).mul(node.mul(.5).add(.35)).mul(gridLine(v.mul(26).sub(U.age.mul(9)), 2).mul(.8).add(.35)).mul(.9));
    const ember = k.halo.mul(.16).add(k.open.mul(.5)).mul(sin(time.mul(2.1).add(p.y)).mul(.25).add(.75));
    bellMat.emissiveNode = color(iron ? '#ff6a2c' : '#ffb545').mul(hot).add(lampLight(p.add(vec3(0, BELL.lip, 0)), nl).mul(base).mul(1.6)).add(color('#ff5a26').mul(ember)).add(color('#ffcf6a').mul(k.gold.mul(k.open.oneMinus())).mul(float(.35).add(U.heal.mul(4)))).add(color('#ffe0a0').mul(U.flash).mul(.5));
    // The lip really moves: an exaggerated picture of the lowest note.
    bellMat.positionNode = Fn(() => { const q = positionLocal, a = atan(q.z, q.x), w = smoothstep(3.4, 0, q.y), b = cos(a.mul(2)).mul(sin(U.age.mul(52))).mul(U.ring).mul(w).mul(.075); return q.add(vec3(q.x, 0, q.z).mul(b).mul(.5)); })();
    return bellMat;
  };
  const bellMat = bellMetal(false), ironMat = bellMetal(true);

  // ---- the Carillon's small bells: one draw, each swinging out from the tower when the peal reaches it ----
  const tinyMat = new THREE.MeshStandardNodeMaterial(); tinyMat.name = 'small bells'; tinyMat.side = THREE.DoubleSide;
  {
    const hang = attribute('hang', 'vec4'), beat = attribute('beat', 'vec2'), since = U.age.sub(beat.x.mul(1.2)), told = select(since.greaterThan(0), exp(since.max(0).mul(-1.5)), float(0)).mul(U.peal), swing = told.mul(sin(since.mul(beat.y.mul(3).add(11)))).mul(.75).add(sin(time.mul(1.25).add(beat.y.mul(30))).mul(.055)), an = atan(hang.z, hang.x), dir = vec2(cos(an), sin(an));
    const lean = v => { const a = dot(v.xz, dir), c = cos(swing), s = sin(swing), a2 = a.mul(c).sub(v.y.mul(s)); return vec3(v.x.add(dir.x.mul(a2.sub(a))), v.y.mul(c).add(a.mul(s)), v.z.add(dir.y.mul(a2.sub(a)))); };
    tinyMat.positionNode = Fn(() => lean(positionLocal.mul(hang.w)).add(hang.xyz))(); const nv = varying(lean(normalLocal), 'vTinyN'), vg = varying(told, 'vTinyTold'), vs = varying(beat.y, 'vTinySeed'), p = positionGeometry, inside = attribute('inside', 'float'), n = noise4(p.mul(.9).add(vs.mul(30)));
    tinyMat.normalNode = normalize(transformNormalToView(normalize(nv)).mul(TSL.faceDirection).add(vec3(n.r, n.g, 0).mul(.06)));
    const green = smoothstep(.0, .5, n.r.add(vs.sub(.5).mul(.9)).add(smoothstep(-2.4, -.4, p.y).mul(.35))).mul(.85), base = mix(mix(color('#c9812f'), color('#f4c25a'), clamp(n.g.add(.5), 0, 1)), color('#74bfa6'), green).mul(inside.mul(-.6).add(1));
    tinyMat.colorNode = base; tinyMat.metalnessNode = mix(float(1), float(.15), green); tinyMat.roughnessNode = mix(float(.24), float(.7), green);
    tinyMat.emissiveNode = color('#ffb84a').mul(vg.mul(vg).mul(1.05)).add(base.mul(vec3(1, .62, .28)).mul(U.lamp).mul(.32)).add(base.mul(U.flash).mul(.6));
  }

  // ---- oak, gilt, copper, iron, rope and lit windows, in one material ----
  const fit = new THREE.MeshStandardNodeMaterial(); fit.name = 'ship fittings'; fit.side = THREE.DoubleSide;
  {
    const kind = attribute('kind', 'float'), is = k => smoothstep(.45, .3, kind.sub(k).abs()), p = positionGeometry, st = uv();
    const n1 = noise4(p.mul(.9)), n2 = noise4(p.mul(4.7)), n3 = noise4(p.mul(15)), grain = noise4(vec3(st.x.mul(.55), st.y.mul(11).add(n1.r.mul(.8)), n1.g.mul(.6))), fine = noise4(vec3(st.x.mul(1.1), st.y.mul(34), 3)).r, check = smoothstep(.34, .52, noise4(vec3(st.x.mul(.9), st.y.mul(24), 9)).g);
    let oak = mix(color('#24110a'), color('#a1622c'), clamp(grain.r.mul(.75).add(fine.mul(.5)).add(.4), 0, 1)).mul(check.mul(.7).oneMinus()).mul(gridLine(st.y.mul(17).add(noise4(vec3(st.x.mul(.45), st.y.mul(3), 4)).r.mul(1.5)), 1.5).mul(.6).oneMinus()).mul(gridLine(st.y.mul(49).add(noise4(vec3(st.x.mul(.8), st.y.mul(5), 6)).r.mul(3)), 1).mul(.3).oneMinus()); const seam = st.y.mul(1.0).fract().sub(.5).abs();
    oak = oak.mul(float(1).sub(smoothstep(.06, .01, float(.5).sub(st.y.mul(2.6).fract().sub(.5).abs())).mul(.55).mul(smoothstep(.75, .95, normalLocal.y)))); oak = oak.mul(seam.mul(0).add(1));
    const wear = clamp(n2.r.mul(.7).add(n3.r.mul(.4)).add(.55), 0, 1), gilt = mix(color('#8a5420'), color('#f0b44c'), smoothstep(.12, .5, wear)), brz = mix(color('#4a2508'), color('#c8782a'), clamp(n1.r.mul(.6).add(n2.g.mul(.3)).add(.55), 0, 1));
    const groove = st.x.mul(4.6).add(n2.r.mul(.12)).fract(), notch = smoothstep(.34, .06, groove.sub(.5).abs()), horn = mix(color('#f2b24a'), color('#5a2c0b'), notch.mul(.85)).mul(n1.r.mul(.25).add(.95)), rust = smoothstep(.1, .5, n1.g.add(n2.r.mul(.5))), cop = mix(mix(color('#2c6a5f'), color('#82cbb2'), clamp(n2.r.mul(.7).add(n3.g.mul(.4)).add(.5), 0, 1)), color('#a5582c'), rust.mul(.6)), ribs = smoothstep(.0, .12, st.y.mul(9).fract().sub(.5).abs());
    let base = oak.mul(is(OAK)).add(brz.mul(is(BRONZE))).add(gilt.mul(is(GILT))).add(cop.mul(ribs.mul(.35).add(.65)).mul(is(COPPER))).add(horn.mul(is(HORN))).add(color('#2a2622').mul(is(IRON))).add(color('#a08050').mul(is(ROPE)));
    // Limewash over planks: ivory, streaked green where the bells drip. Iron plate: seams and rivets on a world-sized grid. Red lead: chipped at the edges.
    const white = mix(color('#cfcbb8'), color('#fffaf0'), smoothstep(-.5, .2, grain.r.mul(.4).add(n1.r.mul(.4)).add(n3.r.mul(.2)))), drips = smoothstep(.12, .55, noise4(vec3(p.x.mul(2.6), p.y.mul(.35), p.z.mul(2.6))).r.add(n1.g.mul(.4))), lime = mix(white, color('#6fb8a2'), drips.mul(.45)).mul(gridLine(st.y.add(.02), 1.4).mul(.5).oneMinus());
    const cu = st.x.div(1.25), cv = st.y.div(.92), eu = fract(cu).sub(.5).abs().mul(1.25), ev = fract(cv).sub(.5).abs().mul(.92), seamU = float(.625).sub(eu), seamV = float(.46).sub(ev), seams = smoothstep(.035, .012, min(seamU, seamV)), rv = length(vec2(min(seamU, seamV).sub(.1), fract(select(seamU.lessThan(seamV), st.y, st.x).div(.2)).sub(.5).mul(.2))), rivet = smoothstep(.05, .032, rv), rusty = smoothstep(.12, .6, n1.g.add(n2.r.mul(.5)).add(seams.mul(.25)));
    const plate = mix(mix(color('#1f222d'), color('#737687'), clamp(n2.g.mul(.45).add(n1.r.mul(.5)).add(rivet.mul(.55)).add(.36), 0, 1)), color('#6b2f16'), rusty.mul(.5)).mul(seams.mul(.75).oneMinus()), chip = smoothstep(.24, .34, n2.r.mul(.7).add(n3.g.mul(.5))), lead = mix(mix(color('#5e0f0a'), color('#c2331a'), clamp(n1.r.mul(.7).add(n3.r.mul(.3)).add(n2.g.mul(.3)).add(.5), 0, 1)), color('#2b2a30'), chip);
    base = base.add(lime.mul(is(WHITE))).add(plate.mul(is(PLATE))).add(lead.mul(is(ENAMEL)));
    // Windows: lancets in threes, each with its own lamp behind; some dark, some with somebody passing.
    const wx = st.x, cell = floor(wx), fx = fract(wx).sub(.5).abs(), wy = st.y.oneMinus(), pointY = float(.62).add(sqrtPos(float(.34).sub(fx)).mul(.42)), glass = smoothstep(.36, .3, fx).mul(smoothstep(.14, .2, wy)).mul(smoothstep(pointY.add(.03), pointY, wy)).mul(smoothstep(.02, .05, fx.sub(.0).abs()).mul(.75).add(.25)).mul(smoothstep(.0, .03, wy.sub(.46).abs()).mul(.7).add(.3));
    const h = fract(sin(cell.mul(12.99).add(p.z.sign().mul(4.1))).mul(43758.5)), flick = noise4(vec3(cell.mul(.73), time.mul(.6), 2)).r.mul(.25).add(.9), pass = smoothstep(.2, .1, fract(time.mul(.045).add(h)).mul(1.6).sub(.3).sub(fx).abs());
    const lit = glass.mul(is(WINDOW)), stone = mix(color('#3b2413'), color('#c08a3c'), smoothstep(.02, .3, n2.r.mul(.3).add(.3)));
    base = base.add(stone.mul(is(WINDOW)).mul(lit.oneMinus()).mul(.8));
    const k = cracks(p, .026), hurt = is(OAK).max(is(BRONZE)).max(is(HORN)).max(is(WHITE)).max(is(PLATE)).max(is(ENAMEL)); base = mix(base, vec3(.01, .006, .01), k.open.mul(hurt)); base = mix(base, color('#ffc654'), k.gold.mul(k.open.oneMinus()).mul(hurt));
    fit.colorNode = base;
    fit.metalnessNode = is(PLATE).mul(rusty.mul(-.7).add(.85)).add(is(ENAMEL).mul(chip.mul(.6).add(.3))).add(is(BRONZE)).add(is(HORN)).add(is(GILT)).add(is(IRON).mul(.8)).add(is(COPPER).mul(rust.mul(.6))).add(k.gold.mul(is(OAK)).mul(k.open.oneMinus())).clamp(0, 1);
    fit.roughnessNode = is(OAK).mul(grain.g.mul(.14).add(.7)).add(check.mul(is(OAK)).mul(.2)).add(is(BRONZE).mul(n2.r.mul(.1).add(.34))).add(is(GILT).mul(n3.r.mul(.08).add(.24))).add(is(COPPER).mul(.62)).add(is(HORN).mul(notch.mul(.3).add(.3))).add(is(IRON).mul(.5)).add(is(ROPE).mul(.9)).add(is(WINDOW).mul(.5)).add(is(WHITE).mul(.7)).add(is(PLATE).mul(rusty.mul(.25).add(.44))).add(is(ENAMEL).mul(chip.mul(.15).add(.36))).clamp(.12, 1);
    fit.normalNode = normalize(normalView.add(TSL.cameraViewMatrix.transformDirection(TSL.modelWorldMatrix.transformDirection(attribute('sweepT', 'vec3'))).mul(groove.sub(.5).mul(smoothstep(.5, .3, groove.sub(.5).abs())).mul(-2.2)).mul(is(HORN))).add(vec3(grain.r.mul(is(OAK)).mul(.3).add(n2.r.mul(.09)).add(fine.mul(is(OAK)).mul(.3)), fine.mul(is(OAK)).mul(.42).add(n2.g.mul(.09)).sub(check.mul(is(OAK)).mul(.35)), 0)));
    fit.emissiveNode = vec3(1, .55, .19).mul(lit).mul(mix(float(.16), float(1.9), smoothstep(.12, .34, h))).mul(smoothstep(.9, .15, wy).mul(1.1).add(.22)).mul(noise4(vec3(wx.mul(3), wy.mul(4), 2)).r.mul(.35).add(1)).mul(flick).mul(pass.mul(.7).oneMinus()).mul(U.lamp).mul(U.lampTint).add(lampLight(p, normalLocal).mul(base).mul(1.5)).add(color('#ff5a26').mul(k.open.mul(.5).add(k.halo.mul(.1))).mul(hurt)).add(color('#ffcf6a').mul(k.gold.mul(k.open.oneMinus()).mul(hurt)).mul(float(.3).add(U.heal.mul(4)))).add(color('#ffcf7a').mul(is(GILT)).mul(U.ring).mul(.35)).add(base.mul(U.flash).mul(.8));
  }
  function sqrtPos(x) { return max(x, 0).sqrt(); }
  // Three ships in one: each has its own group, and only one group is ever seen.
  const kinds = {}, YARD = {
    bellwether: { bell: bellMat, frame: hullGeometry, yoke: yokeGeometry, clapper: clapperGeometry, hammer: hammerGeometry, lamps: LAMPS },
    carillon: { bell: bellMat, frame: d => carillonHull(TOOLS, d), clapper: clapperGeometry, tiny: smallBells, lamps: CARILLON.lamps, silks: CARILLON.silks },
    tocsin: { bell: ironMat, frame: d => tocsinHull(TOOLS, d), yoke: d => tocsinYoke(TOOLS, d), hammer: d => tocsinHammer(TOOLS, d), lamps: TOCSIN.lamps, silks: TOCSIN.silks },
  };
  const solid = []; let cur = null;
  for (const id of BELL_IDS) {
    const y = YARD[id], r = RIGS[id], group = new THREE.Group(), swing = new THREE.Group(), k = kinds[id] = { id, y, rig: r, group, swing, hammers: [], parts: [], lamps: y.lamps }; group.name = id; group.visible = false; swing.position.y = r.axle; group.add(swing); hull.add(group);
    const part = (name, make, mat, to) => { const m = new THREE.Mesh(shapeOf(name, D, make), mat); m.name = name; m.frustumCulled = false; to.add(m); k.parts.push([m, name, make]); solid.push(m); return m; };
    k.bell = part('bell', bellGeometry, y.bell, swing); k.bell.position.y = r.lip - r.axle; k.bell.scale.set(r.wide, r.tall, r.wide);
    part(id + ' frame', y.frame, fit, group); if (y.yoke) part(id + ' yoke', y.yoke, fit, swing); if (y.tiny) part('small bells', y.tiny, tinyMat, group);
    if (y.clapper) { k.clapper = part('clapper', y.clapper, fit, swing); k.clapper.scale.setScalar(r.clapper); k.clapper.position.y = r.lip + 4.0 * r.tall - r.axle; }
    if (id === 'bellwether') for (const i of [0, 1]) { const h = part('hammer', y.hammer, fit, group); h.position.set(i ? 2.95 : -2.95, 1.92, 0); h.rotation.y = i ? 0 : Math.PI; k.hammers.push(h); }
    if (id === 'tocsin') { const h = part('great hammer', y.hammer, fit, group); h.position.copy(TOCSIN.pivot); k.hammers.push(h); }
  }
  /** Finer or coarser. Only the ship that is seen changes at once; the others keep the shapes they have until they are chosen. */
  function shape(k, d) { if (k.d === d) return; k.d = d; for (const [m, name, make] of k.parts) m.geometry = shapeOf(name, d, make); }
  for (const id of BELL_IDS) kinds[id].d = D;

  // ---- shadows, only for her ----
  const key = stage.env.lights?.key; let shadowOn = false; const keyDir = key ? key.position.clone().sub(key.target.position).normalize() : V(-.7, .62, .34);
  if (shadows && key && !stage.renderer.shadowMap.enabled) {
    stage.renderer.shadowMap.enabled = true; stage.renderer.shadowMap.type = THREE.PCFShadowMap; key.castShadow = true; const s = key.shadow, c = s.camera; s.mapSize.setScalar(quality === 'ultra' ? 2048 : 1024); c.left = c.bottom = -11.5; c.right = c.top = 11.5; c.near = 1; c.far = 70; s.bias = -.0012; s.normalBias = .035; s.radius = 2.2;
  }
  shadowOn = !!key?.castShadow; for (const m of solid) m.castShadow = m.receiveShadow = shadowOn;

  // ---- lamps: a glass that burns, and a halo ----
  const glows = [], glowOf = lamps => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('lamp', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flat()), 4)); g.instanceCount = lamps.length; glows.push(g); return g; };
  const gm = new THREE.NodeMaterial(); gm.name = 'lamp glow'; gm.transparent = true; gm.depthWrite = false; gm.blending = THREE.AdditiveBlending; const vG = varying(vec3(0), 'vLamp');
  gm.vertexNode = Fn(() => { const l = attribute('lamp', 'vec4'), w = modelWorldMatrix.mul(vec4(l.xyz, 1)), c = cameraViewMatrix.mul(w), sc = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz); vG.assign(vec3(positionGeometry.xy, fract(l.x.mul(7.31)))); const toward = normalize(c.xyz).mul(l.w.mul(sc).mul(1.4)); return cameraProjectionMatrix.mul(vec4(c.xy.add(positionGeometry.xy.mul(l.w.mul(6.5)).mul(sc)).sub(toward.xy), c.z.sub(toward.z), 1)); })();
  gm.fragmentNode = Fn(() => { const r = length(vG.xy), f = noise4(vec3(time.mul(1.7), vG.z.mul(9), 1)).r.mul(.22).add(.95), a = exp(r.mul(r).mul(-90)).mul(6).add(exp(r.mul(-5.2)).mul(.62)).mul(smoothstep(1, .5, r)); return vec4(mix(vec3(1, .48, .14), vec3(1, .84, .55), exp(r.mul(-9))).mul(U.lampTint).mul(a).mul(f).mul(U.lamp).mul(U.presence), 1); })();
  for (const id of BELL_IDS) { const m = new THREE.Mesh(glowOf(kinds[id].lamps), gm); m.frustumCulled = false; m.renderOrder = 7; m.name = 'lamps'; kinds[id].group.add(m); }

  // ---- silks ----
  const SILKS = [
    { at: MASTS.main, len: 11.5, w: 1.15, n: 26, tone: 0, seed: 1 }, { at: V(-4.72, 7.45, 0), len: 6.6, w: .6, n: 16, tone: 1, seed: 2 }, { at: MASTS.fore, len: 7.6, w: .85, n: 20, tone: 0, seed: 3 },
    { at: MASTS.port, len: 8.4, w: .72, n: 20, tone: 1, seed: 4 }, { at: MASTS.star, len: 8.4, w: .72, n: 20, tone: 1, seed: 5 }, { at: V(-6.1, 5.8, 0), len: 4.6, w: .46, n: 14, tone: 0, seed: 6 },
  ];
  const ACROSS = 5, silkMat = cloth ? cloths() : null;
  if (cloth) for (const id of BELL_IDS) weave(kinds[id], kinds[id].y.silks || SILKS);
  function weave(kind, list) {
    const chains = kind.chains = [];
    let nv = 0; const idx = [], uvs = [], tone = [];
    for (const s of list) { const base = nv; chains.push({ ...s, base, p: Array.from({ length: s.n }, () => V(0, 0, 0)), q: Array.from({ length: s.n }, () => V(0, 0, 0)), anchor: V(0, 0, 0), ready: false }); for (let i = 0; i < s.n; i++) for (let j = 0; j < ACROSS; j++) { uvs.push(i / (s.n - 1), j / (ACROSS - 1)); tone.push(s.tone, s.len / s.w); if (i < s.n - 1 && j < ACROSS - 1) { const k = base + i * ACROSS + j; idx.push(k, k + 1, k + ACROSS, k + 1, k + ACROSS + 1, k + ACROSS); } } nv += s.n * ACROSS; }
    const g = new THREE.BufferGeometry(), dyn = n => { const a = new THREE.BufferAttribute(new Float32Array(nv * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
    g.setAttribute('position', dyn(3)); g.setAttribute('normal', dyn(3)); g.setAttribute('along', dyn(3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 2)); g.setIndex(idx);
    const o = kind.silk = new THREE.Mesh(g, silkMat); o.name = 'silks'; o.frustumCulled = false; o.visible = false; root.add(o);
  }
  function cloths() {
    const m = new THREE.NodeMaterial(); m.name = 'silk'; m.side = THREE.DoubleSide; m.alphaTest = .5;
    m.fragmentNode = Fn(() => {
      const st = uv(), t = attribute('tone', 'vec2'), Vv = normalize(cameraPosition.sub(positionWorld)).toVar(), N = normalize(varying(attribute('normal', 'vec3'))).toVar(), T = normalize(varying(attribute('along', 'vec3'))), L = normalize(vec3(-.7, .62, .34));
      N.assign(N.mul(dot(N, Vv).sign())); const across = st.y.sub(.5).abs().mul(2).toVar(), u = st.x.mul(t.y).toVar();
      TSL.Discard(smoothstep(.72, 1, st.x).mul(.96).greaterThan(across.add(.02)).and(st.x.greaterThan(.72)));
      const weave = noise4(vec3(u.mul(2.2), st.y.mul(5), t.x)).r.mul(.1).add(1), rip = noise4(vec3(u.mul(.8).sub(time.mul(1.4)), st.y.mul(1.2), t.x.mul(4))).toVar(); N.assign(normalize(N.add(T.mul(rip.r.mul(.42)))));
      const wine = mix(color('#7c1c1c'), color('#c23a22'), st.x.mul(.6)), saffron = mix(color('#d98a24'), color('#f3c768'), st.x), tone = t.x, sun = select(tone.greaterThan(.5).and(tone.lessThan(1.5)), float(1), float(0)), sea = select(tone.sub(2).abs().lessThan(.5), float(1), float(0)), soot = select(tone.greaterThan(2.5), float(1), float(0)), base = mix(wine, saffron, sun).toVar(); base.assign(mix(base, mix(color('#4f9c8a'), color('#dfe9d2'), st.x), sea)); base.assign(mix(base, color('#1d1516'), soot));
      const thread = mix(color('#e9b24a'), color('#d6452b'), soot);
      const edge = smoothstep(.74, .8, across).mul(smoothstep(.97, .92, across)), cell = u.mul(.62).fract().sub(.5).abs(), mot = smoothstep(.42, .36, cell.mul(2.4).add(across.mul(.9))).mul(smoothstep(.16, .22, cell.mul(2.4).add(across.mul(.9)))), dotm = smoothstep(.12, .08, cell.mul(2.4).add(across.mul(.9)));
      const gold = max(edge, max(mot, dotm)).mul(smoothstep(1, .9, st.x.sub(across.mul(.2)))).toVar();
      const dl = dot(N, L), diff = dl.mul(.5).add(.5).pow(1.4), back = max(dl.negate(), 0).mul(.45), H = normalize(L.add(Vv)), th = dot(T, H), sheen = pow(th.mul(th).oneMinus().max(0), 14).mul(max(dl, 0).mul(.7).add(.18));
      const c = base.mul(weave).mul(diff.mul(.95).add(back).add(.12)).add(base.add(.2).mul(sheen).mul(.5)).toVar(); c.assign(mix(c, thread.mul(diff.mul(.9).add(.2).add(sheen.mul(1.5))), gold.mul(mix(float(.95), float(.0), sun)))); c.assign(mix(c, color('#7c1c1c').mul(diff.add(.2)), gold.mul(sun).mul(.85)));
      c.addAssign(base.mul(U.ring).mul(.5)); return vec4(c.mul(U.presence), 1);
    })(); return m;
  }
  const W1 = V(), W2 = V(), W3 = V(), fw = V(), T1 = V(), T2 = V(), T3 = V(), scale = V(), UP = V(0, 1, 0); let acc = 0, gust = 0;
  function blow(dt, t) {
    const { silk, chains } = cur;
    hull.updateWorldMatrix(true, false); const M = hull.matrixWorld, sc = scale.setFromMatrixColumn(M, 0).length(); fw.setFromMatrixColumn(M, 0).normalize(); root.updateWorldMatrix(true, false);
    acc = Math.min(acc + dt, 1 / 20); const h = 1 / 90, pos = silk.geometry.attributes.position, nor = silk.geometry.attributes.normal, al = silk.geometry.attributes.along; gust *= Math.exp(-dt * 2.6);
    let steps = 0; while (acc >= h) { acc -= h; steps++; }
    for (const c of chains) {
      const n = c.n, L = c.len * sc / (n - 1); W1.copy(c.at).applyMatrix4(M);
      if (!c.ready || W1.distanceTo(c.anchor) > 6 * sc) { // first sight, or she was moved by hand: hang them where they would be
        for (let i = 0; i < n; i++) { if (c.ready) { W2.subVectors(W1, c.anchor); c.p[i].add(W2); c.q[i].add(W2); } else { c.p[i].copy(W1).addScaledVector(fw, -L * i).add(W2.set(0, -.02 * i * L, 0)); c.q[i].copy(c.p[i]); } }
      } c.ready = true; W3.copy(c.anchor); c.anchor.copy(W1);
      for (let s = 0; s < steps; s++) {
        const tt = t - (steps - s) * h; c.p[0].lerpVectors(W3, W1, (s + 1) / steps);
        for (let i = 1; i < n; i++) {
          const p = c.p[i], q = c.q[i], k = i / n, a = tt * 2.1 + c.seed * 1.7 - i * .42; W2.copy(p).sub(q).multiplyScalar(.965); q.copy(p); p.add(W2);
          // a steady breeze from ahead, a slow wander, and flutter that grows toward the tail
          const f = h * h * sc, wind = 30 + Math.sin(tt * .7 + c.seed) * 7 + gust * 60, sw = Math.sin(a) * (10 + 16 * k), up = Math.cos(a * 1.31 + 1) * (6 + 12 * k) - 5;
          p.x += (-fw.x * wind - fw.z * sw) * f; p.z += (-fw.z * wind + fw.x * sw) * f; p.y += up * f;
        }
        for (let it = 0; it < 5; it++) for (let i = 1; i < n; i++) { const a = c.p[i - 1], b = c.p[i]; W2.subVectors(b, a); const l = W2.length() || 1e-6, e = (l - L) / l; if (i === 1) b.addScaledVector(W2, -e); else { a.addScaledVector(W2, e * .5); b.addScaledVector(W2, -e * .5); } }
        c.p[0].lerpVectors(W3, W1, (s + 1) / steps);
      }
      if (!steps) c.p[0].copy(W1);
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1); T1.subVectors(c.p[Math.min(n - 1, i + 1)], c.p[Math.max(0, i - 1)]).normalize(); T2.copy(UP).addScaledVector(T1, -UP.dot(T1)); if (T2.lengthSq() < .02) T2.set(1, 0, 0); T2.normalize(); T3.crossVectors(T1, T2);
        const tw = Math.sin(t * .9 + c.seed * 2 - k * 4.4) * .75 * k + .45 * k + .25, cs = Math.cos(tw), sn = Math.sin(tw), wd = c.w * sc * (1 - k * .34) * .5;
        const wx = T2.x * cs + T3.x * sn, wy = T2.y * cs + T3.y * sn, wz = T2.z * cs + T3.z * sn, nx = T3.x * cs - T2.x * sn, ny = T3.y * cs - T2.y * sn, nz = T3.z * cs - T2.z * sn;
        for (let j = 0; j < ACROSS; j++) { const o = c.base + i * ACROSS + j, a = (j / (ACROSS - 1) * 2 - 1), cup = (1 - a * a) * wd * .28 * Math.sin(t * 1.7 - k * 9 + c.seed); pos.setXYZ(o, c.p[i].x + wx * wd * a + nx * cup, c.p[i].y + wy * wd * a + ny * cup, c.p[i].z + wz * wd * a + nz * cup); nor.setXYZ(o, nx, ny, nz); al.setXYZ(o, T1.x, T1.y, T1.z); }
      }
    }
    pos.needsUpdate = nor.needsUpdate = al.needsUpdate = true;
  }

  // ---- motion ----
  const st = { th: 0, om: 0, cl: 0, co: 0, ham: 0, hamV: 0, wind: 0, ring: 0, age: 9, shake: 0, side: 1, x: 0, z: 0, peal: 0, y: 0, head: 0, bank: 0, pitch: 0, vx: 0, vz: 0, hullF: 1, scar: 0, flash: 0, heal: 0, bob: true };
  const LIMIT = .235;
  const ship = {
    object3d: root, hull, uniforms: U, state: st, reflectionY: 0, get bell() { return cur.bell; }, get kind() { return cur.id; }, get lamps() { return cur.lamps; },
    /** Change which ship this is. Everything is already built and warm: it costs one frame of nothing. An unknown name is the Bellwether. */
    setBell(id) {
      if (!kinds[id]) id = 'bellwether'; if (cur && cur.id === id) return ship; if (cur) { cur.group.visible = false; if (cur.silk) cur.silk.visible = false; }
      cur = kinds[id]; shape(cur, DETAIL[quality] || 1); cur.group.visible = true; if (cur.silk) { cur.silk.visible = true; for (const c of cur.chains) c.ready = false; }
      cur.lamps.forEach((l, i) => lampV[i].set(l[0], l[1], l[2], l[3])); U.lampTint.value.set(cur.rig.tint); st.ham = cur.rig.ham?.rest ?? 0; st.hamV = 0; return ship;
    },
    /** Put her somewhere. y is the height of the deck. heading is the sim's angle. */
    place(x, y, z, heading = st.head) { st.x = x; st.y = y; st.z = z; st.head = heading; return ship; },
    setScale(k) { hull.scale.setScalar(k); for (const id in kinds) kinds[id].chains?.forEach(c => { c.ready = false; }); return ship; },
    /** Velocity in world units per second: she banks into turns and pitches as she surges. */
    motion(vx, vz, turn = 0) { const c = Math.cos(st.head), s = Math.sin(st.head), f = vx * c + vz * s; st.wantBank = clampN(-turn * .55 - (-vx * s + vz * c) * .012, -.3, .3); st.wantPitch = clampN(-f * .006, -.12, .12); },
    /** 0..1: draw the bell back just before a strike. */
    windup(k) { st.wind = k; },
    /** The clapper meets the bell on this very frame. */
    strike(power = 1) { st.side = st.th <= 0 ? 1 : -1; st.th = -st.side * clampN(Math.abs(st.th), .1, .19); st.om = st.side * .55 * Math.min(1.4, .75 + power * .25); st.cl = st.side * LIMIT; st.co = -st.side * 1.2; st.ham = 0; st.hamV = cur.rig.ham?.kick ?? 0; st.peal = Math.min(1.25, .7 + power * .2); st.ring = Math.min(1.5, .75 + power * .3); st.age = 0; st.wind = 0; gust = Math.min(1.4, gust + .8 * power); },
    /** A softer glow with no blow: ghost notes, sympathy. */
    hum(k = .4) { st.ring = Math.max(st.ring, k); st.age = Math.min(st.age, .25); },
    hurt(k = 1) { st.shake = Math.min(1.6, st.shake + k); gust = Math.min(1.5, gust + k * .5); },
    heal() { st.heal = 1; },
    flash(k = 1) { st.flash = Math.max(st.flash, k); },
    /** hull as a fraction. What was once broken and is whole again shows as gold. */
    setHull(f, scar = null) { const w = 1 - clampN(f, 0, 1); st.want = w * .92; st.scar = scar == null ? Math.max(st.scar, st.want) : scar; },
    setQuality(q) { if (q !== quality && DETAIL[q]) { quality = q; shape(cur, DETAIL[q]); } },
    /** World position of a named place: 'bell', 'mouth', 'prow', 'crown'. */
    anchor(name, out = V()) { const p = { bell: [0, 1, 0], mouth: [0, Math.min(-.6, cur.rig.lip), 0], prow: [8, 1.7, 0], crown: [0, 7, 0] }[name] || [0, 0, 0]; return hull.localToWorld(out.set(...p)); },
    update(dt, t) {
      const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
      for (let i = 0; i < n; i++) {
        const w0 = 3.45, pull = st.wind > 0 ? -st.side * .17 * st.wind : null; st.om += ((pull === null ? 0 : (pull - st.th) * 60) - w0 * w0 * st.th - (pull === null ? .55 : 9) * st.om) * h; st.th += st.om * h;
        const ca = -26 * (st.cl + st.th * .9) - 1.1 * st.co; st.co += ca * h; st.cl += st.co * h; if (Math.abs(st.cl) > LIMIT) { st.cl = Math.sign(st.cl) * LIMIT; st.co *= -.35; }
        const H = cur.rig.ham; if (!H) continue;
        if (st.wind > 0 && H.lift > 1.5) { // the great hammer: hauled back through most of the upbeat, then let fall, so that it lands on the beat
          const u = st.wind, to = u < .66 ? H.rest + (H.lift - H.rest) * Math.sin(u / .66 * Math.PI / 2) : H.lift * (1 - ((u - .66) / .34) ** 2); st.ham += (to - st.ham) * Math.min(1, h * 70); st.hamV = 0; continue; }
        const hg = st.wind > 0 ? H.lift * st.wind : H.rest; st.hamV += ((hg - st.ham) * H.k - st.hamV * H.c) * h; st.ham += st.hamV * h; if (st.ham < 0) { st.ham = 0; st.hamV = Math.abs(st.hamV) * .3; }
      }
      st.age += dt; st.ring *= Math.exp(-dt * 1.55); st.shake *= Math.exp(-dt * 4.2); st.flash *= Math.exp(-dt * 5); st.heal *= Math.exp(-dt * 1.3); const k = 1 - Math.exp(-dt * 3.2);
      st.bank += ((st.wantBank || 0) - st.bank) * k; st.pitch += ((st.wantPitch || 0) - st.pitch) * k; U.wound.value += ((st.want || 0) - U.wound.value) * (1 - Math.exp(-dt * 6)); U.scar.value += (st.scar - U.scar.value) * k;
      st.peal *= Math.exp(-dt * .25); U.peal.value = st.peal; U.ring.value = st.ring; U.age.value = st.age; U.flash.value = st.flash; U.heal.value = st.heal;
      const q = st.shake * st.shake * .35, bob = st.bob ? Math.sin(t * .9) * .16 : 0;
      hull.position.set(st.x + Math.sin(t * 47) * q, st.y + bob + Math.sin(t * 39 + 1) * q, st.z + Math.cos(t * 43) * q); hull.rotation.set(st.bank + (st.bob ? Math.sin(t * .63) * .022 : 0) + Math.sin(t * 36) * q * .1, -st.head, st.pitch + (st.bob ? Math.sin(t * .8 + 1) * .018 : 0), 'YXZ');
      cur.swing.rotation.z = st.th * cur.rig.sway; if (cur.clapper) cur.clapper.rotation.z = st.cl; for (const m of cur.hammers) m.rotation.z = cur.id === 'tocsin' ? st.ham : -st.ham;
      if (cur.silk) blow(dt, t);
      if (shadowOn && root.visible) { hull.getWorldPosition(W1); const s = scale.setFromMatrixColumn(hull.matrixWorld, 0).length(); const c = key.shadow.camera, r = cur.rig.reach * s; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.far = 70 * s; c.updateProjectionMatrix(); } key.target.position.copy(W1); key.position.copy(W1).addScaledVector(keyDir, 34 * s); key.target.updateMatrixWorld(); key.updateMatrixWorld(); }
    },
    dispose() { glows.forEach(g => g.dispose()); for (const m of [gm, bellMat, ironMat, tinyMat, fit, silkMat]) m?.dispose(); for (const id in kinds) kinds[id].silk?.geometry.dispose(); },
  };
  return ship.setBell(first);
}

/** The same hull drawn only in fine gold hatching: where she will be. Shares one geometry, costs one draw. */
function bellwetherOutline() {
  const G = [], V3 = V, side = [-1, 1];
  for (const s of side) G.push(sweep(Array.from({ length: 21 }, (_, i) => { const x = lerp(-HALF, HALF, i / 20); return V3(x, deckY(x), s * beam(x)); }), () => [.1, .1], GILT, { seg: 48, radial: 5, ref: V(0, 1, 0) }));
  const pr = curveOf(OUT); G.push(at(turned(Array.from({ length: 24 }, (_, i) => { const p = pr(i / 23); return [p[0], p[1]]; }), BRONZE, 40), 0, BELL.lip, 0)); G.push(sweep([V(6.3, 0, 0), V(7, 1.6, 0), V(7.2, 4, 0), V(8, 4.5, 0), V(8.5, 3.6, 0)], () => .1, GILT, { seg: 18, radial: 5 }));
  for (const s of side) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = 2.05 - t * 7.3, r = 1.55 * (1 - t) ** .85 + .16; pts.push(V(6.15 + Math.cos(a) * r, .95 + Math.sin(a) * r, s * (.32 + t ** .8 * 1.75))); } G.push(sweep(pts, t => lerp(.4, .05, t), BRONZE, { seg: 40, radial: 6 })); }
  for (let i = -4; i <= 4; i++) { const a = i * .235; G.push(sweep([V(-6.3, 0, i * .13), V(-6.3 - Math.cos(a) * 3, .5, i * .13 + Math.sin(a) * 3)], t => lerp(.12, .05, t), COPPER, { seg: 2, radial: 5, smooth: false })); }
  return THREE.mergeGeometries(G, false);
}
const outlineOf = id => shapeOf('outline ' + id, 0, () => id === 'carillon' ? carillonOutline(TOOLS) : id === 'tocsin' ? tocsinOutline(TOOLS) : bellwetherOutline());
export function createGhostShip(stage, { bell: first = 'bellwether' } = {}) {
  const g = new THREE.Group(), m = new THREE.NodeMaterial(), alpha = uniform(1); m.name = 'ghost ship'; m.side = THREE.DoubleSide; m.transparent = true; m.depthWrite = false;
  m.fragmentNode = Fn(() => { const N = normalize(normalWorld), Vv = normalize(cameraPosition.sub(positionWorld)), rim = dot(N, Vv).abs().oneMinus().pow(1.6), y = positionWorld.y.mul(3.2).add(positionWorld.x.mul(.5)), w = y.fwidth().max(.001), h = smoothstep(w.add(.24), float(.24), y.fract().sub(.5).abs()); return vec4(color('#ffd07a').mul(rim.mul(1.1).add(.25)), rim.mul(.75).add(h.mul(.3)).mul(alpha)); })();
  const each = {}; for (const id of BELL_IDS) { const o = each[id] = new THREE.Mesh(outlineOf(id), m); o.name = 'ghost ' + id; o.renderOrder = 9; o.frustumCulled = false; o.visible = false; g.add(o); } g.name = 'ghost ship';
  const setBell = id => { for (const k of BELL_IDS) each[k].visible = k === (each[id] ? id : 'bellwether'); }; setBell(first);
  return { object3d: g, alpha, setBell, place(x, y, z, h) { g.position.set(x, y, z); g.rotation.y = -h; }, dispose() { m.dispose(); } };
}
