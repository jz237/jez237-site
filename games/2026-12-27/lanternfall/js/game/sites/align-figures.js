// The pictures of the Scattered chime, cut from coloured glass. A picture is a handful of coloured fields; each field is broken into a few irregular panes, and every pane is a thin slab of its own.
// Units: half the height of a picture. Each vertex knows its place in the picture, its pane, how far it is from the pane's edge, and how far it bulges when the finished picture becomes a thing with a back and a front.
import * as THREE from '../../../vendor/three.module.min.js';
import { rng } from '../../core/noise.js';
const { sin, cos, PI, hypot, min, max, abs, sqrt } = Math;
// a smooth line through points (a point said twice is a corner)
const curve = (p, step = 5) => { const n = p.length / 2, o = [], P = i => { i = max(0, min(n - 1, i)); return [p[i * 2], p[i * 2 + 1]]; }; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; if (hypot(b[0] - c[0], b[1] - c[1]) < 1e-6) continue; for (let k = 0; k < step; k++) { const t = k / step; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } o.push(P(n - 1)); return o; };
const flip = l => l.map(([x, y]) => [-x, y]).reverse(), disc = (x, y, r, n = 16, ry = r) => Array.from({ length: n }, (_, i) => [x + sin(i / n * 2 * PI) * r, y + cos(i / n * 2 * PI) * ry]);
const arc = (x, y, r0, r1, a, b, n = 9) => { const o = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; o.push([x + sin(t) * r1, y + cos(t) * r1]); } for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; o.push([x + sin(t) * r0, y + cos(t) * r0]); } return o; };
// The outline of a turned thing: its half-width at a height
const width = p => y => { for (let i = 0; i < p.length - 1; i++) if (y <= p[i][1] && y >= p[i + 1][1]) return p[i][0] + (p[i + 1][0] - p[i][0]) * (p[i][1] - y) / max(1e-6, p[i][1] - p[i + 1][1]); return y > p[0][1] ? p[0][0] : p[p.length - 1][0]; };
// the part of it between two heights, its ends bowed as one sees a round thing from a little below
const slice = (w, a, b, bow = .10, bow2 = bow) => { const o = [], N = 10; for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * w(a); o.push([x, a - bow * w(a) * (1 - (i / N * 2 - 1) ** 2)]); } for (let i = 1; i < 6; i++) { const y = a + (b - a) * i / 6; o.push([w(y), y]); } for (let i = N; i >= 0; i--) { const x = (i / N * 2 - 1) * w(b); o.push([x, b - bow2 * w(b) * (1 - (i / N * 2 - 1) ** 2)]); } for (let i = 5; i > 0; i--) { const y = a + (b - a) * i / 6; o.push([-w(y), y]); } return o; };

const GOLD = [1, .46, .04], AMBER = [1, .20, .015], HONEY = [1, .60, .14], RED = [.95, .085, .035], SEA = [.05, .50, .62], BLUE = [.06, .24, .95], PALE = [1, .74, .36], ROSE = [1, .20, .24], SKY = [.16, .56, 1], LEAF = [.16, .66, .30], NIGHT = [.10, .13, .62];
const BELL = width(curve([.17, .76, .33, .67, .42, .48, .455, .14, .52, -.20, .66, -.50, .84, -.72], 5)), LAMP = width([[.14, .66], [.30, .58], [.54, .40], [.54, .32], [.46, .30], [.50, -.50], [.60, -.54], [.62, -.72], [.40, -.80]]);
// f: fields [outline, colour, panes]; z(x, y): how far it stands out at that place once it is whole
export const PICTURES = {
  bell: { name: 'bell', z: (x, y) => { if (y < -.81) return sqrt(max(0, .135 ** 2 - x * x - (y + .955) ** 2)); const w = y > .77 ? .10 : y < -.90 ? .14 : BELL(max(-.72, y)); return sqrt(max(0, w * w - x * x)); }, f: [
    [arc(0, .87, .065, .155, -PI, 0), HONEY, 2], [arc(0, .87, .065, .155, 0, PI), HONEY, 2], [slice(BELL, .76, .56, -.05, .10), AMBER, 3], [slice(BELL, .56, .20, .10), GOLD, 7], [slice(BELL, .20, .02, .10), BLUE, 6], [slice(BELL, .02, -.34, .10), GOLD, 8], [slice(BELL, -.34, -.56, .10), AMBER, 6], [slice(BELL, -.56, -.72, .10), PALE, 5], [disc(0, -.955, .135), HONEY, 2]] },
  lantern: { name: 'lantern', z: (x, y) => { const w = y > .67 ? .06 : LAMP(max(-.8, y)); return sqrt(max(0, w * w - x * x)) * .92; }, f: [
    [arc(0, .80, .15, .23, -2.6, 0), HONEY, 2], [arc(0, .80, .15, .23, 0, 2.6), HONEY, 2], [slice(LAMP, .66, .40, -.05, .10), RED, 6], [slice(LAMP, .40, .30, .10), HONEY, 4],
    [[[-.46, .27], [-.24, .235], [0, .225], ...curve([0, .20, -.05, .06, -.17, -.10, -.21, -.24, -.15, -.38, 0, -.44], 4), [0, -.55], [-.26, -.54], [-.50, -.50]], SEA, 6], [flip([[-.46, .27], [-.24, .235], [0, .225], ...curve([0, .20, -.05, .06, -.17, -.10, -.21, -.24, -.15, -.38, 0, -.44], 4), [0, -.55], [-.26, -.54], [-.50, -.50]]), SEA, 6],
    [[...curve([0, .20, -.05, .06, -.17, -.10, -.21, -.24, -.15, -.38, 0, -.44, 0, -.44, .15, -.38, .21, -.24, .17, -.10, .05, .06, 0, .20], 4).slice(0, -1)], AMBER, 5], [slice(LAMP, -.52, -.71, .10), RED, 5], [slice(LAMP, -.71, -.80, .10, .02), HONEY, 3]] },
  // a swallow from above. Folded along its middle when it flies
  bird: { name: 'bird', z: x => abs(x), wings: true, f: [
    [[...curve([0, .98, .035, .84, .13, .76, .14, .62, .11, .52], 4), ...flip(curve([0, .98, .035, .84, .13, .76, .14, .62, .11, .52], 4)).slice(0, -1)], HONEY, 2], [[...curve([.11, .52, .19, .34, .19, .06, .12, -.22, .05, -.36], 4), ...flip(curve([.11, .52, .19, .34, .19, .06, .12, -.22, .05, -.36], 4))], ROSE, 5],
    ...[1, -1].flatMap(s => [[curve([.12, .50, .40, .60, .74, .62, .74, .62, .70, .38, .60, .24, .60, .24, .36, .20, .19, .04, .19, .04, .19, .34, .12, .50], 3), SKY, 5], [curve([.74, .62, 1.06, .52, 1.30, .26, 1.42, -.08, 1.42, -.08, 1.12, .06, .86, .10, .86, .10, .60, .24, .60, .24, .70, .38, .74, .62], 3), BLUE, 5], [curve([.60, .24, .86, .10, .86, .10, .66, -.06, .40, -.12, .13, -.18, .13, -.18, .18, -.06, .19, .04, .19, .04, .36, .20, .60, .24], 3), NIGHT, 4], [curve([.05, -.36, .12, -.22, .12, -.22, .22, -.44, .36, -.72, .48, -1.0, .48, -1.0, .24, -.78, .08, -.58, .05, -.36], 3), SEA, 3]].map(([p, c, n]) => [s > 0 ? p : flip(p), c, n]))] }
};

// ---- the glass cutter
const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
const middle = p => { let a = 0, x = 0, y = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const c = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += c; x += (p[j][0] + p[i][0]) * c; y += (p[j][1] + p[i][1]) * c; } return abs(a) < 1e-9 ? p[0] : [x / a / 3, y / a / 3]; };
const inside = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
// the side of a line (through m, away from n) that stays
const cut = (p, mx, my, nx, ny) => { const o = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = (p[j][0] - mx) * nx + (p[j][1] - my) * ny, b = (p[i][0] - mx) * nx + (p[i][1] - my) * ny; if (a <= 0 !== b <= 0) { const t = a / (a - b); o.push([p[j][0] + (p[i][0] - p[j][0]) * t, p[j][1] + (p[i][1] - p[j][1]) * t]); } if (b <= 0) o.push(p[i]); } return o; };
const tidy = p => { const o = []; for (const q of p) if (!o.length || hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > .006) o.push(q); while (o.length > 3 && hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < .006) o.pop(); return o; };
function breakUp(poly, n, r) {
  let bx = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of poly) bx = [min(bx[0], x), min(bx[1], y), max(bx[2], x), max(bx[3], y)]; const S = []; for (let g = 0; S.length < n && g < 4000; g++) { const x = bx[0] + r() * (bx[2] - bx[0]), y = bx[1] + r() * (bx[3] - bx[1]); if (inside(poly, x, y)) S.push([x, y]); }
  let cells = []; for (let k = 0; k < 7; k++) { cells = S.map((s, i) => { let c = poly; for (let j = 0; j < S.length; j++) if (j !== i) c = cut(c, (s[0] + S[j][0]) / 2, (s[1] + S[j][1]) / 2, S[j][0] - s[0], S[j][1] - s[1]); return tidy(c); }); if (k < 6) cells.forEach((c, i) => { if (c.length > 2) { const m = middle(c); S[i] = [S[i][0] + (m[0] - S[i][0]) * .8, S[i][1] + (m[1] - S[i][1]) * .8]; } }); } // evened out, but not wholly: glass breaks as it likes
  return cells.filter(c => c.length > 2 && abs(area(c)) > .0012);
}
export const PANES = 48;
const RIM = .024, made = {};
// { geo, n, mid: [x, y of each pane, its size], hue: [colour of each pane], half: half its width }
export function picture(id) {
  if (made[id]) return made[id]; const F = PICTURES[id], r = rng(7 + id.length * 131), pos = [], ap = [], ac = [], col = [], ix = [], mid = [], hue = []; let half = 0;
  for (const [poly, c, n] of F.f) for (let q of breakUp(area(poly) < 0 ? [...poly].reverse() : poly, n, r)) {
    if (mid.length >= PANES) break; const k = mid.length, m = middle(q), N = q.length, tone = .62 + r() * .62, tilt = r() * .16 - .08; let reach = 0; for (const v of q) { reach = max(reach, hypot(v[0] - m[0], v[1] - m[1])); half = max(half, abs(v[0])); }
    mid.push([m[0], m[1], reach]); const C = [max(0, c[0] * tone + tilt * .5), c[1] * tone * (1 + tilt), max(0, c[2] * tone - tilt * .3)]; hue.push(C);
    // set in from the edge by the width of the lead, less where the pane is small
    const w = min(RIM, reach * .3), inn = q.map((v, i) => { const a = q[(i + N - 1) % N], b = q[(i + 1) % N]; let x1 = v[1] - a[1], y1 = a[0] - v[0], x2 = b[1] - v[1], y2 = v[0] - b[0]; const l1 = hypot(x1, y1) || 1, l2 = hypot(x2, y2) || 1; x1 /= l1; y1 /= l1; x2 /= l2; y2 /= l2; let nx = x1 + x2, ny = y1 + y2; const L = hypot(nx, ny) || 1; nx /= L; ny /= L; const e = min(w / max(.45, nx * x1 + ny * y1), hypot(v[0] - m[0], v[1] - m[1]) * .55); return [v[0] - nx * e, v[1] - ny * e]; });
    const put = (v, e, back) => { pos.push(v[0], v[1], e); ap.push(k, back, F.z(v[0], v[1]), F.z(m[0], m[1])); ac.push(m[0], m[1]); col.push(...C); return pos.length / 3 - 1; };
    const tri = THREE.ShapeUtils.triangulateShape(inn.map(v => new THREE.Vector2(...v)), []); for (const back of [0, 1]) { const A = q.map(v => put(v, 0, back)), B = inn.map(v => put(v, 1, back)); for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(A[i], A[j], B[j], A[i], B[j], B[i]); } for (const [a, b, d] of tri) ix.push(B[a], B[b], B[d]); }
    { const A = q.map(v => put(v, 0, 0)), B = q.map(v => put(v, 0, 1)); for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(A[i], B[i], B[j], A[i], B[j], A[j]); } }
  }
  const g = new THREE.InstancedBufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', pos, 3); f('aP', ap, 4); f('aM', ac, 2); f('color', col, 3); f('normal', new Float32Array(pos.length), 3); f('uv', new Float32Array(pos.length / 3 * 2), 2); g.setIndex(ix); g.instanceCount = 1;
  return made[id] = { id, geo: g, n: mid.length, mid, hue, half, wings: !!F.wings };
}
