import {CatmullRomCurve3} from 'three/src/extras/curves/CatmullRomCurve3.js';
import {Vector3} from 'three/src/math/Vector3.js';
import {MathUtils} from 'three/src/math/MathUtils.js';
import {CUFF, PLOT, type HandShape, type V} from './HandField';
import {mulberry32} from './Textures';

// What the skin and the sleeves look like, as bare numbers: worked out beside
// the page (see HandWork), or in it where that cannot be had.

/** A map, four bytes a point. */
export interface Painted {data: Uint8Array<ArrayBuffer>; width: number; height: number}
/** The points of a sleeve row by row; up to `split` the index is the cuff, after it the arm. */
export interface Cloth {position: Float32Array; uv: Float32Array; fade: Float32Array; index: Uint32Array; split: number; rows: number; around: number}

const FINE = .28;

/** Folds and lines of the palm side, drawn from above, a little at a time: red the height, green the red of the blood, blue the veins, alpha how dark a fold is. */
export function* skinPaint(shape: HandShape, seed: number): Generator<void, Painted> {
  const W = Math.round(PLOT.w / FINE), H = Math.round(PLOT.d / FINE), rnd = mulberry32(seed);
  const height = new Float32Array(W * H), fold = new Float32Array(W * H), blood = new Float32Array(W * H), vein = new Float32Array(W * H);
  /** Goes along a soft curve through the points and leaves its mark; it fades out at both ends. */
  const draw = (points: number[][], wide: number, mark: (k: number, across: number, strength: number) => void, reach = 3, ends = .18) => {
    const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z))), n = Math.ceil(curve.getLength() / FINE * 1.4), p = new Vector3();
    const near = new Map<number, [number, number]>();
    for (let i = 0; i <= n; i++) {
      const t = i / n; curve.getPoint(t, p);
      const cx = (p.x - PLOT.x0) / FINE, cz = (p.z - PLOT.z0) / FINE, r = wide * reach / FINE, s = Math.min(1, t / ends, (1 - t) / ends);
      for (let b = Math.max(0, Math.ceil(cz - r)); b <= Math.min(H - 1, cz + r); b++) for (let a = Math.max(0, Math.ceil(cx - r)); a <= Math.min(W - 1, cx + r); a++) {
        const d = Math.hypot(a - cx, b - cz) * FINE / wide, k = b * W + a, was = near.get(k);
        if (d < reach && (!was || d < was[0])) near.set(k, [d, s]);
      }
    }
    for (const [k, [d, s]] of near) mark(k, d, s * s * (3 - 2 * s));
  };
  /** A fold: a narrow valley between two faint swellings. */
  const crease = (points: number[][], wide: number, depth: number, ends?: number) => draw(points, wide, (k, d, s) => {
    const v = Math.exp(-d * d * 1.6), rim = Math.exp(-((d - 1.7) ** 2) * 1.8) * .12;
    // No fold is as deep all along.
    const x = (k % W) * FINE, z = Math.floor(k / W) * FINE; s *= .72 + .28 * Math.sin(x * .41 + z * .29 + 2 * Math.sin(z * .17 + x * .09));
    height[k] += (rim - v) * depth * s; fold[k] = Math.max(fold[k], v * s * Math.min(1, depth / .5)); blood[k] = Math.max(blood[k], Math.exp(-d * d * .30) * s * depth * .55);
  }, 3, ends);
  const wobble = (points: number[][], by: number) => points.map(([x, z]) => [x + (rnd() - .5) * by, z + (rnd() - .5) * by]);
  // Across every joint of the fingers, square to the bone.
  for (const [i, j] of shape.joints.entries()) {
    yield; const thumb = i === 4, side = shape.tips[i].side, l = Math.hypot(side[0], side[2]) || 1, sx = thumb ? .92 : Math.abs(side[0]) / l, sz = thumb ? .38 : side[2] / l * Math.sign(side[0]);
    const across = (at: V, half: number, wide: number, depth: number, bow = 1.1) => crease(wobble([[-1, 0], [-.45, bow], [.45, bow], [1, 0]].map(([u, v]) => [at[0] + sx * half * u + sz * v, at[2] + sz * half * u + v]), .7), wide, depth, .22);
    const on = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t];
    if (thumb) {across(on(j[1], j[2], -.08), 9.5, .42, .30); across(on(j[1], j[2], .07), 9, .36, .24); across(on(j[0], j[1], .05), 9, .5, .24); continue;}
    const r = [10, 10.2, 9.6, 8.6][i];
    across(on(j[0], j[1], .45), r * 1.02, .52, .42, .6); if (i === 1 || i === 2) across(on(j[0], j[1], .54), r * .8, .36, .22, .4);
    across(on(j[1], j[2], -.045), r * .96, .46, .40); across(on(j[1], j[2], .05), r * .9, .40, .34);
    across(on(j[2], j[3], -.02), r * .85, .42, .36); if (i < 3) across(on(j[2], j[3], .10), r * .6, .3, .15);
  }
  // The lines of the palm: round the ball of the thumb, across the middle, and under the fingers.
  crease([[36, -75], [26, -69], [15, -57], [8, -41], [6, -24], [9, -8]], .62, .55, .10);
  yield; crease([[36, -75], [21, -70], [3, -64], [-14, -55], [-29, -44]], .52, .44, .16);
  yield; crease([[-45, -68], [-32, -72], [-14, -78], [2, -83], [13, -93], [15, -101]], .56, .48, .10);
  crease([[-1, -20], [-3, -45], [-5, -70]], .34, .20, .35); crease([[-24, -96], [-14, -91], [-3, -95]], .3, .16, .3);
  for (let i = 0; i < 60; i++) {
    if (i % 8 === 0) yield;
    const x = -38 + rnd() * 66, z = -96 + rnd() * 82, a = rnd() < .6 ? -.5 + rnd() * .7 : 1.1 + rnd() * .8, l = 5 + rnd() * 10;
    crease([[x, z], [x + Math.cos(a) * l * .5, z - Math.sin(a) * l * .5 + rnd() - .5], [x + Math.cos(a) * l, z - Math.sin(a) * l]], .20 + rnd() * .12, .03 + rnd() * rnd() * .13, .4);
  }
  // Two bracelets at the wrist, and what shines through the thin skin above it.
  yield; crease([[-26, 0], [-13, 3.4], [2, 4.2], [15, 3], [27, -2]], .55, .40, .14); crease([[-25, 8], [-9, 11], [8, 11], [24, 7]], .42, .22, .25);
  const [ax, , az] = shape.armway, v = (d: number, s: number) => [d * ax + s, d * az];
  const blue = (points: number[][], wide: number, strength: number) => draw(points, wide, (k, d, s) => {vein[k] = Math.max(vein[k], Math.exp(-d * d) * s * strength); height[k] += Math.exp(-d * d) * s * .1;}, 2.4, .25);
  blue([v(4, -9), v(28, -7), v(52, -13), v(82, -8), v(125, -15)], 1.5, .8); blue([v(52, -13), v(74, -1), v(100, 7), v(130, 6)], 1.3, .6); blue([v(6, 13), v(36, 17), v(70, 14), v(120, 22)], 1.6, .7); blue([v(-16, -4), v(4, -9)], 1.1, .4);
  // Where flesh is pressed or full of blood: the finger ends and the two balls of the palm.
  const flush = (x: number, z: number, rx: number, rz: number, s: number) => {
    for (let b = Math.max(0, Math.floor((z - rz * 2 - PLOT.z0) / FINE)); b < Math.min(H, (z + rz * 2 - PLOT.z0) / FINE); b++) for (let a = Math.max(0, Math.floor((x - rx * 2 - PLOT.x0) / FINE)); a < Math.min(W, (x + rx * 2 - PLOT.x0) / FINE); a++) {
      const q = ((a * FINE + PLOT.x0 - x) / rx) ** 2 + ((b * FINE + PLOT.z0 - z) / rz) ** 2; blood[b * W + a] = Math.min(1, blood[b * W + a] + Math.exp(-q) * s);
    }
  };
  yield; for (const t of shape.tips) flush(t.at[0], t.at[2] + 2, 10, 13, .62);
  for (const j of shape.joints.slice(0, 4)) for (const p of [j[1], j[2]]) flush(p[0], p[2], 10, 7, .2);
  flush(-34, -40, 13, 30, .5); flush(30, -34, 14, 24, .38); for (const [x, z] of [[17, -93], [-5, -95], [-26, -86]]) flush(x, z, 11, 7, .42);
  const data = new Uint8Array(W * H * 4), byte = (x: number) => Math.round(255 * Math.min(1, Math.max(0, x)));
  for (let k = 0; k < W * H; k++) {if (k % 32768 === 0) yield; const q = k * 4; data[q] = byte(.7 + height[k]); data[q + 1] = byte(blood[k]); data[q + 2] = byte(vein[k]); data[q + 3] = byte(fold[k]);}
  return {data, width: W, height: H};
}

/**
 * A shirt sleeve with its cuff turned up twice. It goes on over the elbow and up
 * to the visitor's own shoulder, beneath the place the case is looked at from:
 * so it leaves by the picture's edge, as one's own arm does, and its end is not
 * seen. Metres, in the hand's frame.
 */
export function sleeveCloth(shape: HandShape, seed: number): Cloth {
  const rnd = mulberry32(seed), A = new Vector3(...shape.armway), start = new Vector3(1, 23, 4).addScaledVector(A, CUFF - 8), flat = new Vector3(A.x, 0, A.z).normalize();
  const elbow = start.clone().addScaledVector(A, 128), up = elbow.clone().add(new Vector3(flat.x * 60 + 26, 2, 165)), far = up.clone().add(new Vector3(38, -14, 270)), last = far.clone().add(new Vector3(36, 10, 330)), out = last.clone().add(new Vector3(34, 50, 640)), end = out.clone().add(new Vector3(20, 90, 1020));
  const path = new CatmullRomCurve3([start, start.clone().addScaledVector(A, 60), elbow, up, far, last, out, end].map(p => p.multiplyScalar(.001))), length = path.getLength() * 1000;
  // Along the arm (mm) and out from it: in from under the fold, round it, over the two turns, and on.
  const profile: [number, number][] = [[20, 33], [4, 36], [-1, 38], [-3, 40.5], [-1.5, 43.2], [4, 44.6], [14, 45], [24, 45.4], [31, 45.3], [34.5, 44.2], [35.5, 42.4], [36.5, 41.2]];
  // Fuller towards the shoulder, and closed there.
  const {smoothstep} = MathUtils;
  for (let d = 42; d < length; d += d < 620 ? 7 : d < 1200 ? 14 : 24) profile.push([d, (41 + Math.min(d, 150) * .065 + 34 * smoothstep(d, 300, 2300)) * Math.sqrt(1 - .98 * smoothstep(d, length - 160, length))]);
  const around = 72, position: number[] = [], uv: number[] = [], index: number[] = [], fade: number[] = [], p = new Vector3(), t = new Vector3(), u = new Vector3(), w = new Vector3();
  const phase = Array.from({length: 8}, () => rnd() * 6.28);
  profile.forEach(([d, r], i) => {
    const s = Math.min(.999, Math.max(0, d) / length); path.getPointAt(s, p); path.getTangentAt(s, t); if (d < 0) p.addScaledVector(t, d * .001);
    u.set(0, 1, 0).cross(t).normalize(); w.crossVectors(t, u);
    for (let j = 0; j <= around; j++) {
      const a = j / around * Math.PI * 2, rolled = 1 - MathUtils.smoothstep(d, 34, 44), bend = Math.exp(-(((d - 135) / 48) ** 2));
      // Slack cloth: a few slanting folds, closer together in the crook of the elbow.
      const e = d + 22 * Math.sin(d * .019 + a + phase[7]) + 9 * Math.sin(d * .047 - a * 2 + phase[6]), full = .55 + .45 * Math.sin(d * .013 + a * 1 + phase[3]);
      const folds = Math.sin(a * 2 + e * .031 + phase[0]) * 2.2 + (Math.sin(a * 3 - e * .055 + phase[1]) * 1.3 + Math.sin(a * 5 + e * .09 + phase[2]) * .6) * full + bend * (Math.max(0, Math.sin(a)) * Math.sin(d * .30 + Math.sin(a * 2 + phase[3]) * 1.4) * 2.6)
        + Math.exp(-(((d - 360) / 110) ** 2)) * (.6 + .4 * Math.sin(a + 2.6)) * Math.sin(d * .062 + 1.5 * Math.sin(a + phase[1]) + .8 * Math.sin(a * 2 + d * .011 + phase[5])) * 4.2;
      const slack = Math.sin(a * 2 + phase[4]) * .7 + Math.sin(a * 5 + d * .05 + phase[5]) * .35 + Math.sin(a * 9 + phase[6] + d * .2) * .16;
      const q = r + folds * (1 - rolled) * (1 - .4 * smoothstep(d, 500, 1000)) + slack * rolled * (r > 39 ? 1 : .4), wide = 1.06;
      p.toArray(position, position.length); const k = position.length - 3;
      for (let c = 0; c < 3; c++) position[k + c] += (u.getComponent(c) * Math.cos(a) * q * wide + w.getComponent(c) * Math.sin(a) * q * .94) * .001;
      uv.push(a * 42, d + i * .001); fade.push(1 - smoothstep(d, length - 450, length - 40));
      if (i && j) {const b = position.length / 3 - 1, c = b - around - 1; index.push(c - 1, c, b - 1, c, b, b - 1);}
    }
  });
  const whole = profile.filter(([d]) => d < 120).length * around * 6;
  // Whoever looks into the sleeve from behind sees it dark before the arm begins.
  const row = profile.findIndex(([d]) => d > 100) * (around + 1), ring = position.length / 3, lining: number[] = [];
  for (let j = 0; j <= around; j++) {position.push(...position.slice((row + j) * 3, (row + j) * 3 + 3)); uv.push(0, 0); fade.push(0);}
  path.getPointAt(85 / length, p); position.push(...p.toArray()); uv.push(0, 0); fade.push(0);
  for (let j = 0; j < around; j++) lining.push(ring + j, ring + j + 1, ring + around + 1);
  const cuff = whole - around * 6;
  return {position: new Float32Array(position), uv: new Float32Array(uv), fade: new Float32Array(fade), index: new Uint32Array([...lining, ...index]), split: lining.length + cuff, rows: profile.length, around};
}
