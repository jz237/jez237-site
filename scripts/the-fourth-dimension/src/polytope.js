// R^4, Euclidean metric. Each body has circumradius 2 and side 2.
// Cell membership is explicit: sections are not flattened projections.
import { V, PI, TAU, H, sin, cos, clamp, mix, smooth, fade } from './math.js';
const EPS = 1e-7;
const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
const axes = Array.from({ length: 4 }, (_, i) => [0, 1, 2, 3].map((j) => +(i === j)));
const cube = Array.from({ length: 16 }, (_, i) => axes.map((_, j) => (i & (1 << j) ? 1 : -1)));
const cells24 = [];
for (let a = 0; a < 4; a++)
  for (let b = a + 1; b < 4; b++)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) cells24.push(axes.map((_, k) => Math.SQRT2 * (k === a ? i : k === b ? j : 0)));
const poles = axes.flatMap((a) => [a, a.map((x) => -x)]);
function topology(name, points, normals) {
  const edges = [],
    cells = [],
    faces = [];
  for (let j = 0; j < points.length; j++)
    for (let i = 0; i < j; i++) {
      const d = points[i].reduce((s, x, k) => s + (x - points[j][k]) ** 2, 0);
      if (Math.abs(d - 4) < EPS) edges.push([i, j]);
    }
  for (const n of normals) {
    const levels = points.map((p) => dot(n, p)),
      high = Math.max(...levels);
    cells.push(levels.flatMap((d, i) => (Math.abs(d - high) < EPS ? [i] : [])));
  }
  for (let j = 0; j < cells.length; j++)
    for (let i = 0; i < j; i++) {
      const face = cells[i].filter((v) => cells[j].includes(v));
      if (face.length < 3) continue;
      const ordered = [face[0]];
      while (ordered.length < face.length) {
        const v = ordered.at(-1);
        ordered.push(
          face.find(
            (f) =>
              !ordered.includes(f) && edges.some(([a, b]) => (a === v && b === f) || (b === v && a === f))
          )
        );
      }
      faces.push(ordered);
    }
  return { name, points, edges, cells, faces };
}
export const hypercube = topology('Tesseract', cube, poles);
export const cell24 = topology('24-cell', cells24, [...poles, ...cube.map((p) => p.map((x) => x * 0.5))]);
export function plane(p, i, j, angle) {
  const q = p.slice(),
    a = cos(angle),
    b = sin(angle);
  q[i] = a * p[i] - b * p[j];
  q[j] = b * p[i] + a * p[j];
  return q;
}
export function rotate4(p, angles) {
  let q = p;
  for (let i = 0; i < 3; i++) q = plane(q, i, 3, angles[i]);
  return q;
}
export function projection(p, d = 3) {
  if (d <= 2) throw Error('The eye must be outside the circumsphere.');
  return V(...p.slice(0, 3)).multiplyScalar(d / (d - p[3]));
}
// Intersection P ∩ {w=h}. First intersect the 1-skeleton. Each boundary
// polygon of the solid section is the cut through one original 3-cell.
export function section(top, points, h) {
  const result = { p: [], e: [], faces: [] },
    incidents = [];
  function add(p, at) {
    let i = result.p.findIndex((q) => q.distanceToSquared(p) < EPS * EPS);
    if (i < 0) {
      i = result.p.length;
      result.p.push(p);
      incidents.push(new Set());
    }
    incidents[i].add(at);
    return i;
  }
  for (const [a, b] of top.edges) {
    const p = points[a],
      q = points[b],
      u = p[3] - h,
      v = q[3] - h;
    if (Math.abs(u) < EPS) add(V(...p.slice(0, 3)), a);
    if (Math.abs(v) < EPS) add(V(...q.slice(0, 3)), b);
    if (u * v < 0 && Math.abs(u) > EPS && Math.abs(v) > EPS) {
      const t = -u / (v - u);
      add(V(mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)), [a, b]);
    }
  }
  const seen = new Set(),
    edges = new Set();
  const center = result.p.reduce((s, p) => s.add(p), V()).divideScalar(result.p.length || 1);
  for (const cell of top.cells) {
    if (cell.every((i) => Math.abs(points[i][3] - h) < EPS)) continue;
    const verts = incidents.flatMap((v, i) =>
      [...v].some((ab) => (Array.isArray(ab) ? ab.every((j) => cell.includes(j)) : cell.includes(ab)))
        ? [i]
        : []
    );
    if (verts.length < 3 || seen.has(verts.join())) continue;
    seen.add(verts.join());
    const c = verts.reduce((s, i) => s.add(result.p[i]), V()).divideScalar(verts.length);
    const x = result.p[verts[0]].clone().sub(c).normalize(),
      n = V();
    for (const i of verts) {
      n.crossVectors(x, result.p[i].clone().sub(c));
      if (n.lengthSq() > EPS) break;
    }
    if (n.lengthSq() <= EPS) continue;
    n.normalize();
    if (n.dot(c.clone().sub(center)) < 0) n.negate();
    const y = V().crossVectors(n, x);
    const angle = (i) => {
      const a = result.p[i].clone().sub(c);
      return Math.atan2(a.dot(y), a.dot(x));
    };
    verts.sort((i, j) => angle(i) - angle(j));
    result.faces.push(verts);
    verts.forEach((i, k) => {
      const j = verts[(k + 1) % verts.length],
        key = Math.min(i, j) * 1000 + Math.max(i, j);
      if (!edges.has(key)) {
        edges.add(key);
        result.e.push([i, j]);
      }
    });
  }
  return result;
}
export function model(state) {
  const poly = state.solid === 24 ? cell24 : hypercube;
  const pts = poly.points.map((p) => rotate4(p, state.angle));
  const height = state.slice * Math.max(...pts.map((p) => Math.abs(p[3])));
  const projected = { p: pts.map((p) => projection(p)), e: poly.edges, faces: poly.faces };
  const sliced = section(poly, pts, height);
  return { poly, projected, sliced, pts, height };
}
export function exhibit(t) {
  const plan = fade(t, 374.5, 381, 387.35, 392.4);
  const swapping = 1 - fade(t, 397.5, 399.87, 400.03, 402.5);
  const solid = t >= 400 ? 24 : 8;
  const a = t - 360;
  const angle =
    solid === 8
      ? [0.47 + 0.095 * a, -0.3 + 0.058 * a, 0.39 + 0.054 * a].map((x) => x * (1 - plan))
      : [0.32 + (a - 40) * 0.102, 0.94 + (a - 40) * 0.067, -0.64 + (a - 40) * 0.057];
  const show = solid === 8 ? fade(t, 388.5, 390.5, 396.8, 398) : fade(t, 411, 414, 431, 434);
  return {
    solid,
    angle,
    plan,
    mode: show > 0.998 ? 'section' : 'projection',
    section: show,
    slice: solid === 8 ? 0.76 * sin((t - 390) * 0.84) : 0.71 * sin((t - 412) * 0.365),
    scale: (1.51 + 0.73 * plan) * Math.max(0.00001, swapping),
    spin: false,
    labels: false,
  };
}
