// The delft painter: a small brush engine that paints cobalt motifs onto canvases at load time.
// Everything is black on white here; darkness = how much cobalt. The glaze materials turn that into colour.
import { THREE } from '../../view/kit.mjs';
import { rng } from '../../sim/math.mjs';
const TAU = Math.PI * 2, { sin, cos, PI, min, max, abs, hypot, atan2 } = Math;
let R = rng(7); const jit = (a) => (R() - 0.5) * 2 * a;

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; return g; }
const curve = (P, n = 10, closed = false) => { // Catmull-Rom through the points
  const N = P.length, at = (i) => closed ? P[((i % N) + N) % N] : P[max(0, min(N - 1, i))], out = [];
  for (let k = 0; k < (closed ? N : N - 1); k++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)]; out.push([0, 1].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3))); }
  if (!closed) out.push(P[N - 1]); return out;
};
/** Loaded brush: thin where it lands and lifts, pigment pooling as it goes. */
function brush(g, P, w, a = 0.9, { closed = false, taper = 1, raw = false } = {}) {
  const Q = raw ? P : curve(P, 8, closed), n = Q.length; g.strokeStyle = '#000';
  for (let k = 0; k < n - (closed ? 0 : 1); k++) { const t = k / (n - 1), q = Q[(k + 1) % n], s = closed ? 1 : 1 - taper * (1 - min(1, sin(PI * min(1, t * 0.9 + 0.1)) * 1.5)); g.globalAlpha = a; g.lineWidth = max(w * 0.18, w * s); g.beginPath(); g.moveTo(...Q[k]); g.lineTo(...q); g.stroke(); }
  g.globalAlpha = 1;
}
/** Diluted wash inside an outline, with the darker tide mark a wash leaves at its edge. */
function wash(g, P, a = 0.25, { raw = false, edge = 0.006, line = 0 } = {}) {
  const Q = raw ? P : curve(P, 8, true); g.fillStyle = '#000'; g.beginPath(); Q.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.globalAlpha = a; g.fill(); g.strokeStyle = '#000';
  if (edge) { g.globalAlpha = min(1, a * 0.8); g.lineWidth = edge; g.stroke(); } if (line) { g.globalAlpha = 0.92; g.lineWidth = line; g.stroke(); } g.globalAlpha = 1;
}
const dab = (g, x, y, r, a = 0.9, sy = 1, rot = 0) => { g.globalAlpha = a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, r, r * sy, rot, 0, TAU); g.fill(); g.globalAlpha = 1; };
const arc = (cx, cy, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + cos(a) * r, cy + sin(a) * r]; });
const spiral = (cx, cy, r, a0, turns, n = 26) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, a = a0 + turns * TAU * t; return [cx + cos(a) * r * (1 - t * 0.9), cy + sin(a) * r * (1 - t * 0.9)]; });
const at = (g, x, y, s, rot, f) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); f(); g.restore(); };

// ---------- motifs, drawn about the origin, roughly one unit across ----------
const leaf = (g, x, y, l, a, d = 0.75) => at(g, x, y, l, a, () => { wash(g, [[0, 0], [0.35, -0.2], [1, 0], [0.4, 0.18]], d * 0.6, { edge: 0.03 }); brush(g, [[0, 0], [0.5, -0.02], [1, 0]], 0.07, 0.95); });
function flower(g, petals = 8, r = 0.3, layers = 2) {
  for (let l = 0; l < layers; l++) { const q = r * (1 - l * 0.36), o = l * 0.4; for (let k = 0; k < petals; k++) at(g, 0, 0, q, (k / petals) * TAU + o, () => { wash(g, [[0.2, -0.1], [0.6, -0.36], [0.98, -0.16], [1.02, 0.14], [0.62, 0.34], [0.2, 0.1]], 0.2 + l * 0.2, { edge: 0, line: 0.045 }); brush(g, [[0.32, 0], [0.8, 0]], 0.08, 0.6); }); }
  dab(g, 0, 0, r * 0.23, 0.95); for (let k = 0; k < 7; k++) dab(g, cos(k / 7 * TAU) * r * 0.36, sin(k / 7 * TAU) * r * 0.36, r * 0.05);
}
function wave(g) { // the great curling wave
  wash(g, [[-0.46, 0.34], [-0.4, 0.02], [-0.16, -0.26], [0.14, -0.3], [0.32, -0.12], [0.26, 0.04], [0.12, -0.06], [0, -0.02], [0.02, 0.16], [0.2, 0.28], [0.46, 0.34]], 0.62, { edge: 0, line: 0.03 });
  for (const s of [0.86, 0.68, 0.5]) { g.strokeStyle = '#fff'; g.lineWidth = 0.026; g.beginPath(); curve([[-0.42 * s - 0.02, 0.33], [-0.36 * s, 0.03], [-0.13, -0.26 * s], [0.13, -0.28 * s]], 8).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); }
  for (const [x, y, r] of [[0.33, -0.1, 0.05], [0.25, 0.06, 0.045], [0.39, 0.02, 0.028], [0.17, -0.02, 0.04], [0.3, 0.14, 0.022]]) { brush(g, arc(x, y, r, 0, TAU), 0.02, 0.9, { closed: true, raw: true }); }
  brush(g, [[-0.46, 0.4], [-0.2, 0.37], [0.1, 0.41], [0.46, 0.37]], 0.03);
}
function fish(g, f = 1) {
  g.scale(f, 1); const B = [[-0.38, 0], [-0.16, -0.17], [0.12, -0.18], [0.34, -0.03], [0.36, 0.03], [0.12, 0.16], [-0.16, 0.13]];
  wash(g, [[-0.32, 0], [-0.5, -0.2], [-0.44, 0], [-0.5, 0.2]], 0.6, { line: 0.02 }); wash(g, [[-0.1, -0.14], [0.02, -0.32], [0.14, -0.17]], 0.5, { line: 0.018 }); wash(g, [[-0.05, 0.12], [0, 0.26], [0.1, 0.14]], 0.5, { line: 0.018 }); wash(g, B, 0.2, { line: 0.028 });
  for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) { const x = -0.2 + i * 0.1 + (j & 1) * 0.05, y = j * 0.075 - 0.01; if (abs(y) < 0.13 - abs(x) * 0.18) brush(g, arc(x, y, 0.045, -1.2, 1.2, 6), 0.018, 0.85, { raw: true }); }
  brush(g, arc(0.17, 0, 0.13, -1, 1, 8), 0.022, 0.9, { raw: true }); dab(g, 0.27, -0.045, 0.024); g.scale(f, 1);
}
function boat(g, sails = 2) {
  wash(g, [[-0.36, 0.12], [-0.42, 0.02], [-0.2, 0.1], [0.2, 0.1], [0.44, 0], [0.3, 0.24], [-0.26, 0.24]], 0.75, { line: 0.02 });
  for (const [x, h, w] of sails === 2 ? [[-0.12, 0.46, 0.2], [0.18, 0.36, 0.17]] : [[0, 0.5, 0.26]]) { brush(g, [[x, 0.1], [x, 0.04 - h]], 0.022); const S = [[x - w * 0.7, 0], [x - w * 0.85, -h * 0.5], [x - w * 0.3, -h], [x + w * 0.35, -h * 0.86], [x + w * 0.6, -h * 0.4], [x + w * 0.5, 0.02]]; wash(g, S, 0.2, { line: 0.02 }); for (let k = 1; k < 5; k++) brush(g, [[x - w * 0.82, -h * k / 5 + 0.01], [x + w * 0.52, -h * k / 5.6]], 0.014, 0.9); }
  for (const y of [0.31, 0.38]) brush(g, [[-0.44 + jit(0.04), y], [-0.2, y - 0.025], [0, y], [0.2, y - 0.025], [0.44, y]], 0.018, 0.75);
}
function bird(g) { wash(g, [[-0.06, 0.02], [-0.42, -0.22], [-0.1, -0.2], [0.08, -0.06]], 0.6, { line: 0.02 }); wash(g, [[0, 0], [0.02, -0.36], [0.2, -0.24], [0.16, -0.02]], 0.35, { line: 0.02 }); wash(g, [[0.32, -0.04], [0.2, -0.1], [0, -0.02], [-0.26, 0.14], [-0.02, 0.12], [0.2, 0.06]], 0.8); brush(g, [[-0.22, 0.12], [-0.42, 0.26]], 0.03); brush(g, [[-0.2, 0.13], [-0.36, 0.34]], 0.03); brush(g, [[0.32, -0.04], [0.42, -0.01]], 0.018); }
function blossom(g) { brush(g, [[-0.42, 0.36], [-0.2, 0.12], [0.02, 0.06], [0.16, -0.16], [0.4, -0.34]], 0.05); brush(g, [[0.02, 0.06], [0.22, 0.1], [0.36, 0.24]], 0.03); for (const [x, y, s] of [[-0.18, -0.04, 0.17], [0.16, -0.2, 0.19], [0.28, 0.16, 0.15], [-0.3, 0.2, 0.12]]) at(g, x, y, 1, x * 9, () => flower(g, 5, s, 1)); for (const [x, y] of [[0.36, -0.36], [0.05, -0.08], [0.38, 0.28]]) dab(g, x, y, 0.028, 0.8); }
function lotus(g) { for (const [a, s, d] of [[-1.15, 0.36, 0.25], [1.15, 0.36, 0.25], [-0.62, 0.42, 0.35], [0.62, 0.42, 0.35], [0, 0.46, 0.5]]) at(g, 0, 0.12, s, a - PI / 2, () => wash(g, [[0, 0], [0.5, -0.28], [1, 0], [0.5, 0.28]], d, { edge: 0, line: 0.05 })); brush(g, [[0, 0.14], [0.03, 0.3], [-0.03, 0.44]], 0.026); leaf(g, 0, 0.3, 0.32, 0.25); leaf(g, 0, 0.34, 0.32, PI - 0.25); }
function crab(g) { wash(g, [[-0.22, 0], [-0.12, -0.14], [0.12, -0.14], [0.22, 0], [0.12, 0.13], [-0.12, 0.13]], 0.55, { line: 0.024 }); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) brush(g, [[s * 0.18, 0.02 + k * 0.045], [s * (0.34 - k * 0.02), k * 0.1], [s * (0.4 - k * 0.04), 0.14 + k * 0.11]], 0.022); brush(g, [[s * 0.17, -0.08], [s * 0.32, -0.16], [s * 0.27, -0.3]], 0.03); wash(g, [[s * 0.25, -0.26], [s * 0.34, -0.4], [s * 0.26, -0.36], [s * 0.18, -0.42], [s * 0.2, -0.28]], 0.75); dab(g, s * 0.06, -0.17, 0.02); } }
function cloud(g) { for (const [x, y, r, t] of [[-0.14, 0, 0.2, 1.3], [0.14, -0.06, 0.24, -1.4], [0.02, 0.16, 0.14, 1.2]]) brush(g, spiral(x, y, r, t > 0 ? PI : 0, t), 0.036); brush(g, [[-0.34, 0.02], [-0.42, 0.2], [-0.12, 0.3], [0.3, 0.26], [0.44, 0.1]], 0.03); }
function butterfly(g) { for (const s of [-1, 1]) { wash(g, [[0, -0.02], [s * 0.18, -0.34], [s * 0.42, -0.26], [s * 0.3, 0]], 0.35, { line: 0.026 }); wash(g, [[0, 0.02], [s * 0.28, 0.04], [s * 0.3, 0.26], [s * 0.12, 0.28]], 0.6, { line: 0.022 }); dab(g, s * 0.28, -0.2, 0.045, 0.9); brush(g, [[0, -0.12], [s * 0.05, -0.28], [s * 0.12, -0.36]], 0.014); } dab(g, 0, 0.03, 0.03, 1, 5.5); }
function shell(g) { for (let k = -4; k <= 4; k++) brush(g, [[0, 0.3], [k * 0.05, 0], [k * 0.095, -0.26 + abs(k) * 0.045]], 0.03, 0.85); wash(g, [[0, 0.32], [-0.36, 0], [-0.4, -0.12], [-0.22, -0.3], [0, -0.34], [0.22, -0.3], [0.4, -0.12], [0.36, 0]], 0.18, { line: 0.026 }); wash(g, [[0, 0.24], [-0.12, 0.36], [0.12, 0.36]], 0.8); }
function pagoda(g) { for (let k = 0; k < 4; k++) { const y = 0.3 - k * 0.19, w = 0.3 - k * 0.05; brush(g, [[-w - 0.07, y - 0.13], [-w * 0.6, y - 0.09], [0, y - 0.115], [w * 0.6, y - 0.09], [w + 0.07, y - 0.13]], 0.05, 0.95); for (const x of [-0.6, -0.2, 0.2, 0.6]) brush(g, [[x * w, y], [x * w, y - 0.09]], 0.022, 0.85); brush(g, [[-w * 0.75, y], [w * 0.75, y]], 0.018, 0.8); } brush(g, [[0, -0.36], [0, -0.48]], 0.024); }
function tulip(g) { brush(g, [[0, 0.44], [0.02, 0.2], [0, -0.06]], 0.034); leaf(g, 0.01, 0.38, 0.42, -0.95); leaf(g, 0, 0.4, 0.4, PI + 0.85); for (const [a, d] of [[-0.45, 0.4], [0.45, 0.4], [0, 0.65]]) at(g, 0, 0.0, 0.42, a - PI / 2, () => wash(g, [[0, 0], [0.42, -0.24], [1, 0], [0.42, 0.24]], d, { edge: 0, line: 0.055 })); }
function scallops(g) { for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const x = -0.5 + i * 0.25 + (j & 1) * 0.125, y = -0.5 + j * 0.25; for (const [r, a] of [[0.12, 1], [0.08, 0], [0.045, 1]]) { dab(g, x, y, r + 0.008, 0.85); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r - 0.012, 0, TAU); g.fill(); } } }

const corners = (g, kind = 0) => { for (let k = 0; k < 4; k++) at(g, 0, 0, 1, k * PI / 2, () => { if (kind === 0) { brush(g, spiral(-0.37, -0.45, 0.07, -PI / 2, 0.9), 0.026, 0.85); brush(g, spiral(-0.45, -0.37, 0.07, PI, -0.9), 0.026, 0.85); dab(g, -0.44, -0.44, 0.035, 0.95); } else if (kind === 1) { wash(g, [[-0.5, -0.5], [-0.28, -0.5], [-0.36, -0.36], [-0.5, -0.28]], 0.8); dab(g, -0.31, -0.31, 0.02, 0.9); } else { dab(g, -0.43, -0.43, 0.028, 0.9); dab(g, -0.36, -0.43, 0.016, 0.8); dab(g, -0.43, -0.36, 0.016, 0.8); } }); };

const MOTIFS = [() => (g) => wave(g), () => (g) => fish(g), () => (g) => flower(g, 8, 0.34, 3), () => (g) => boat(g), () => (g) => bird(g), () => (g) => blossom(g), () => (g) => lotus(g), () => (g) => crab(g), () => (g) => cloud(g), () => (g) => butterfly(g), () => (g) => shell(g), () => (g) => pagoda(g), () => (g) => tulip(g), () => (g) => boat(g, 1), () => (g) => fish(g, -1), () => (g) => scallops(g)].map((f) => f());
export const TILES = 24; // 0-15 pictures, 16-19 quiet tiles, 20-23 border tiles

const tex = (g, { repeat = false, aniso = 8 } = {}) => { const t = new THREE.CanvasTexture(g.canvas); t.anisotropy = aniso; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** Tile pictures as a texture array: 24 hand-painted tiles. */
export function tileArray(size = 256) {
  R = rng(11); const data = new Uint8Array(size * size * TILES), put = (k, draw) => { const g = canvas(size); g.save(); g.translate(size / 2, size / 2); g.scale(size, size); draw(g); g.restore(); const d = g.getImageData(0, 0, size, size).data; for (let i = 0, o = k * size * size; i < size * size; i++) data[o + i] = 255 - d[i * 4]; };
  MOTIFS.forEach((m, k) => put(k, (g) => { at(g, 0, 0, k === 15 ? 1 : 0.76, 0, () => m(g)); if (k !== 15) corners(g, [0, 1, 0, 2][k % 4]); }));
  put(16, (g) => corners(g, 0)); put(17, (g) => { corners(g, 2); flower(g, 6, 0.09, 1); }); put(18, (g) => { corners(g, 1); }); put(19, (g) => { corners(g, 0); for (let k = 0; k < 4; k++) at(g, 0, 0, 1, k * PI / 2, () => leaf(g, 0.03, 0, 0.13, 0)); });
  put(20, (g) => { for (const y of [-0.42, 0.42]) brush(g, [[-0.5, y], [0.5, y]], 0.05, 0.95, { taper: 0, raw: true }); for (let k = 0; k < 2; k++) at(g, -0.25 + k * 0.5, 0, 0.62, k * PI, () => cloud(g)); });
  put(21, (g) => { g.fillStyle = '#000'; g.globalAlpha = 0.9; g.fillRect(-0.5, -0.5, 1, 1); g.globalAlpha = 1; g.fillStyle = '#fff'; for (const s of [0, 1]) for (let k = 0; k < 8; k++) at(g, 0, 0, 0.44 - s * 0.24, k / 8 * TAU + s * 0.4, () => { g.beginPath(); g.ellipse(0.62, 0, 0.34, 0.2, 0, 0, TAU); g.globalAlpha = 0.95; g.fill(); }); g.globalAlpha = 1; dab(g, 0, 0, 0.07); });
  put(22, (g) => { for (let k = -3; k <= 3; k++) { brush(g, [[k * 0.25 - 0.5, -0.5], [k * 0.25 + 0.5, 0.5]], 0.022, 0.8, { taper: 0, raw: true }); brush(g, [[k * 0.25 + 0.5, -0.5], [k * 0.25 - 0.5, 0.5]], 0.022, 0.8, { taper: 0, raw: true }); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dab(g, -0.375 + i * 0.25, -0.5 + j * 0.25 + 0.0, 0.026, 0.9); });
  put(23, (g) => scallops(g));
  const t = new THREE.DataArrayTexture(data, size, size, TILES); t.format = THREE.RedFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const sea = (g, y0, y1, x0 = 0, x1 = 1, rows = 5) => { for (let k = 0; k < rows; k++) { const y = y0 + (y1 - y0) * (k + 0.5) / rows, n = 5; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + (k & 1) * 0.5 + 0.1 + jit(0.12)) / n; const w = (x1 - x0) / n * 0.7; brush(g, [[x, y], [x + w * 0.3, y - 0.008], [x + w * 0.6, y + 0.002], [x + w, y - 0.004]], 0.004 + k * 0.0006, 0.75); } } };
const hill = (g, x, y, w, h, d = 0.3) => { wash(g, [[x - w, y], [x - w * 0.6, y - h * 0.5], [x - w * 0.15, y - h], [x + w * 0.2, y - h * 0.8], [x + w * 0.5, y - h * 0.85], [x + w, y]], d, { edge: 0.002, line: 0.004 }); for (let k = 0; k < 5; k++) brush(g, [[x - w * 0.5 + k * w * 0.22, y - h * 0.45 + jit(h * 0.1)], [x - w * 0.42 + k * w * 0.2, y - h * 0.1]], 0.005, 0.55); };
const willow = (g, x, y, s) => { brush(g, [[x, y], [x + s * 0.06, y - s * 0.4], [x - s * 0.03, y - s * 0.8]], s * 0.06); for (let k = 0; k < 11; k++) { const a = -1 + k * 0.2, bx = x + a * s * 0.42; brush(g, [[x - s * 0.02, y - s * 0.76], [(x + bx) / 2, y - s * (0.98 - abs(a) * 0.1)], [bx, y - s * 0.7], [bx + a * s * 0.05, y - s * (0.28 + 0.12 * R())]], s * 0.017, 0.85); for (let j = 0; j < 5; j++) dab(g, bx + jit(s * 0.025), y - s * (0.68 - j * 0.07), s * 0.016, 0.7, 2.2, 0.2); } };
const frame = (g, w = 0.05) => { for (const [i, t, a] of [[0.006, 0.008, 1], [w, 0.005, 0.95], [w * 1.16, 0.002, 0.8]]) { g.strokeStyle = '#000'; g.globalAlpha = a; g.lineWidth = t; g.strokeRect(i, i, 1 - i * 2, 1 - i * 2); } g.globalAlpha = 1; const n = 20; for (let e = 0; e < 4; e++) at(g, 0.5, 0.5, 1, e * PI / 2, () => { for (let k = 0; k < n; k++) { const x = -0.5 + w + (k + 0.5) * (1 - w * 2) / n; brush(g, spiral(x, -0.5 + w * 0.52, w * 0.36, k & 1 ? 0 : PI, k & 1 ? 1.1 : -1.1), 0.0042, 0.9); } }); };

/** Large pictures that spread over a whole floor of tiles. */
export function tableau(kind, size = 1024) {
  R = rng(kind + 40); const g = canvas(size); g.scale(size, size); g.fillStyle = '#fff';
  if (kind === 0) { // a junk under full sail
    hill(g, 0.24, 0.5, 0.2, 0.13, 0.16); hill(g, 0.8, 0.49, 0.17, 0.17, 0.14); at(g, 0.82, 0.29, 0.13, 0, () => pagoda(g)); brush(g, [[0.06, 0.505], [0.5, 0.5], [0.94, 0.505]], 0.004, 0.8);
    at(g, 0.47, 0.6, 0.78, -0.03, () => boat(g)); at(g, 0.14, 0.6, 0.16, 0, () => boat(g, 1)); sea(g, 0.7, 0.92, 0.08, 0.92, 6); for (const [x, y, s] of [[0.2, 0.82, 0.2], [0.78, 0.8, 0.22]]) at(g, x, y, s, 0, () => wave(g)); for (const [x, y, s] of [[0.16, 0.19, 0.17], [0.7, 0.15, 0.14]]) at(g, x, y, s, 0, () => cloud(g)); for (const [x, y] of [[0.3, 0.27], [0.36, 0.23], [0.24, 0.32]]) brush(g, [[x - 0.022, y - 0.012], [x, y], [x + 0.022, y - 0.012]], 0.005);
  } else if (kind === 1) { // two carp chasing each other round a lotus
    for (const s of [0, 1]) at(g, 0.5, 0.5, 1, s * PI, () => { at(g, 0.0, -0.27, 0.5, 0.12, () => fish(g)); at(g, 0.29, 0.02, 0.2, 1.2, () => cloud(g)); }); at(g, 0.5, 0.48, 0.34, 0, () => lotus(g)); for (const r of [0.41, 0.425]) brush(g, arc(0.5, 0.5, r, 0, TAU, 90), 0.0035, 0.8, { closed: true, raw: true }); for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; at(g, 0.5 + cos(a) * 0.395, 0.5 + sin(a) * 0.395, 0.05, a + PI / 2, () => wave(g)); } for (let k = 0; k < 4; k++) at(g, 0.5 + (k & 1 ? 0.36 : -0.36), 0.5 + (k & 2 ? 0.36 : -0.36), 0.14, 0, () => flower(g, 8, 0.36, 2));
  } else { // willow pattern: bridge, pagoda, two birds
    hill(g, 0.28, 0.6, 0.24, 0.2, 0.14); hill(g, 0.86, 0.5, 0.14, 0.12, 0.12); at(g, 0.27, 0.45, 0.34, 0, () => pagoda(g)); willow(g, 0.52, 0.64, 0.42);
    const B = (t, o) => [0.56 + t * 0.3, 0.66 - sin(t * PI) * 0.09 + o]; for (const o of [0, 0.02, 0.055]) brush(g, Array.from({ length: 12 }, (_, k) => B(k / 11, o - 0.03)), o ? 0.006 : 0.009, 0.95, { taper: 0.4 }); for (let k = 0; k < 9; k++) brush(g, [B(k / 8, -0.03), B(k / 8, 0.025)], 0.005); brush(g, arc(0.71, 0.7, 0.07, PI, TAU), 0.007); for (const [x, y, f] of [[0.62, 0.16, 1], [0.76, 0.2, -1]]) at(g, x, y, 0.17, 0, () => { g.scale(f, 1); bird(g); }); at(g, 0.7, 0.86, 0.22, 0, () => boat(g, 1)); sea(g, 0.7, 0.93, 0.07, 0.93, 6); at(g, 0.16, 0.8, 0.18, 0, () => lotus(g)); at(g, 0.18, 0.16, 0.16, 0, () => cloud(g));
  }
  frame(g); return tex(g);
}

/** Round plate seen from above. kind 0 floral saucer, 1 dragon-scale charger with a compass, 2 sea floor of the great dish */
export function plate(kind, size = 1024) {
  R = rng(kind + 60); const g = canvas(size); g.scale(size, size); g.translate(0.5, 0.5); g.scale(0.5, 0.5); const ring = (r, w, a = 0.92) => brush(g, arc(0, 0, r, 0, TAU, 120), w, a, { closed: true, raw: true }), around = (n, r, s, f, o = 0) => { for (let k = 0; k < n; k++) { const a = (k + o) / n * TAU; at(g, cos(a) * r, sin(a) * r, s, a + PI / 2, () => f(k)); } };
  if (kind === 0) { ring(0.975, 0.03, 1); ring(0.925, 0.008); around(16, 0.82, 0.24, (k) => (k & 1 ? cloud(g) : flower(g, 8, 0.36, 2))); ring(0.7, 0.012); ring(0.67, 0.006); around(28, 0.6, 0.13, () => wash(g, [[-0.36, -0.5], [-0.4, 0.1], [0, 0.5], [0.4, 0.1], [0.36, -0.5]], 0.45, { edge: 0, line: 0.07 })); ring(0.52, 0.012); flower(g, 12, 0.46, 4); }
  else if (kind === 1) { ring(0.985, 0.024, 1); around(48, 0.93, 0.075, () => wash(g, [[-0.5, 0.5], [0, -0.5], [0.5, 0.5]], 0.85, { raw: true })); ring(0.885, 0.01); around(12, 0.76, 0.3, (k) => [wave, lotus, wave, blossom][k % 4](g)); ring(0.62, 0.02, 1); ring(0.59, 0.006); for (const [n, r, d, o] of [[8, 0.5, 0.28, 0.5], [8, 0.56, 0.85, 0]]) for (let k = 0; k < n; k++) { const a = (k + o) / n * TAU, q = (b, s) => [cos(b) * s, sin(b) * s]; wash(g, [[0, 0], q(a - PI / 8, r * 0.36), q(a, r)], d, { raw: true, line: 0.008 }); wash(g, [[0, 0], q(a + PI / 8, r * 0.36), q(a, r)], d * 0.25, { raw: true, line: 0.008 }); } ring(0.2, 0.01); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.13, 0, TAU); g.fill(); ring(0.13, 0.014); flower(g, 8, 0.12, 2); }
  else { around(20, 0.86, 0.26, (k) => [fish, wave, shell, wave, lotus][k % 5](g)); ring(0.72, 0.01); ring(0.7, 0.004); around(12, 0.54, 0.26, (k) => [cloud, fish, crab][k % 3](g)); ring(0.38, 0.01); around(8, 0.24, 0.24, (k) => (k & 1 ? fish(g) : lotus(g))); ring(0.985, 0.02); }
  return tex(g, { aniso: 8 });
}

/** Painted wrap for a vase: u once around, v from foot (0) to lip (1). kind 0 peony scroll, 1 landscape, 2 blue ground, 3 waves and carp */
export function wrap(kind, w = 2048, h = 1024) {
  R = rng(kind + 80); const g = canvas(w, h), W = 2; g.scale(h, h); g.translate(0, 1); g.scale(1, -1); // x 0..2, y 0..1 upward
  const row = (n, y, s, f, o = 0) => { for (let k = -1; k <= n; k++) at(g, (k + 0.5 + o) * W / n, y, s, PI, () => { g.scale(-1, 1); f(((k % n) + n) % n); }); }, line = (y, t, a = 0.95) => { g.globalAlpha = a; g.fillStyle = '#000'; g.fillRect(0, y - t / 2, W, t); g.globalAlpha = 1; }, lappet = (d) => wash(g, [[-0.46, 0.5], [-0.46, -0.05], [0, -0.5], [0.46, -0.05], [0.46, 0.5]], d, { edge: 0, line: 0.07 });
  if (kind === 2) { // reserved white flowers on solid cobalt
    g.fillStyle = '#000'; g.globalAlpha = 0.88; g.fillRect(0, 0.07, W, 0.84); g.globalAlpha = 0.25; for (let k = 0; k < 900; k++) dab(g, R() * W, 0.07 + R() * 0.84, 0.01 + R() * 0.03, 0.1); g.globalAlpha = 1; line(0.05, 0.012); line(0.94, 0.02); const white = (x, y, r, n) => { g.fillStyle = '#fff'; for (let k = 0; k < n; k++) at(g, x, y, r, k / n * TAU, () => { g.beginPath(); g.ellipse(0.62, 0, 0.42, 0.25, 0, 0, TAU); g.fill(); }); dab(g, x, y, r * 0.3, 0.9); };
    g.strokeStyle = '#fff'; g.lineWidth = 0.008; for (let k = 0; k < 6; k++) { const x = k * W / 6; g.beginPath(); curve([[x, 0.16], [x + 0.12, 0.3], [x + 0.03, 0.46], [x + 0.17, 0.62], [x + 0.1, 0.8]], 10).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); white(x + 0.17, 0.3, 0.075, 8); white(x + 0.06, 0.52, 0.09, 8); white(x + 0.21, 0.71, 0.07, 6); white(x + 0.3, 0.48, 0.035, 5); white(x + 0.32, 0.84, 0.03, 5); white(x + 0.02, 0.18, 0.03, 5); } return tex(g, { repeat: true });
  }
  line(0.012, 0.024); line(0.05, 0.006); row(24, 0.1, 0.085, () => lappet(0.35)); line(0.152, 0.008); line(0.17, 0.004);
  if (kind === 3) { row(12, 0.24, 0.15, () => wave(g)); row(12, 0.35, 0.15, () => wave(g), 0.5); row(6, 0.53, 0.3, () => fish(g)); row(12, 0.7, 0.11, () => cloud(g)); }
  else if (kind === 1) { for (const o of [0, W / 2]) { g.save(); g.translate(o, 0.8); g.scale(1, -1); hill(g, 0.2, 0.5, 0.2, 0.26, 0.2); hill(g, 0.76, 0.46, 0.2, 0.18, 0.13); at(g, 0.2, 0.2, 0.2, 0, () => pagoda(g)); willow(g, 0.47, 0.52, 0.42); at(g, 0.77, 0.42, 0.26, 0, () => boat(g)); sea(g, 0.5, 0.62, 0, 1, 5); at(g, 0.72, 0.1, 0.13, 0, () => cloud(g)); at(g, 0.36, 0.08, 0.1, 0, () => bird(g)); g.restore(); } }
  else { for (let k = 0; k < 4; k++) { const x = k * W / 4 + 0.25, S = k & 1 ? 1 : -1; brush(g, [[x - 0.25, 0.47 - S * 0.12], [x - 0.12, 0.47 + S * 0.16], [x + 0.08, 0.47 + S * 0.15], [x + 0.25, 0.47 + S * 0.12]], 0.014); at(g, x, 0.46, 0.5, 0, () => flower(g, 9, 0.32, 3)); for (const [a, b, r] of [[-0.19, 0.17, 0.6], [0.19, 0.2, 2.4], [-0.18, -0.17, -0.7], [0.2, -0.15, -2.3], [-0.06, 0.23, 1.2], [0.07, -0.23, -1.3]]) leaf(g, x + a, 0.46 + b, 0.12, r); brush(g, spiral(x + 0.24, 0.62, 0.05, 0, 1.2), 0.009); brush(g, spiral(x + 0.24, 0.3, 0.05, 1, -1.2), 0.009); } }
  line(0.772, 0.004); line(0.79, 0.01); row(16, 0.845, 0.08, (k) => (k & 1 ? cloud(g) : flower(g, 6, 0.42, 1))); line(0.9, 0.008); row(40, 0.94, 0.045, () => lappet(0.7)); line(0.985, 0.03); return tex(g, { repeat: true });
}

/** Repeating border strips, stacked: 0 spiral scroll, 1 petals, 2 waves, 3 key pattern. u repeats, v 0..1 covers one strip of four. */
export function strips(w = 1024, h = 512) {
  R = rng(99); const g = canvas(w, h), S = w / 8; g.scale(S, S); for (let r = 0; r < 4; r++) { g.save(); g.beginPath(); g.rect(0, r, 8, 1); g.clip(); g.translate(0, r + 0.5); g.fillStyle = '#000'; for (const y of [-0.46, 0.42]) g.fillRect(0, y, 8, 0.05); for (let k = -1; k < 9; k++) at(g, k + 0.5, 0, 1, 0, () => { if (r === 0) { brush(g, spiral(0, 0, 0.3, k & 1 ? 0 : PI, k & 1 ? 1.5 : -1.5), 0.075); leaf(g, 0.24, k & 1 ? -0.24 : 0.24, 0.24, k & 1 ? -0.5 : 0.5); } else if (r === 1) for (const o of [-0.25, 0.25]) wash(g, [[o - 0.2, -0.38], [o - 0.22, 0.05], [o, 0.36], [o + 0.22, 0.05], [o + 0.2, -0.38]], 0.5, { edge: 0, line: 0.05 }); else if (r === 2) { at(g, 0, 0.02, 0.98, 0, () => wave(g)); } else brush(g, [[-0.5, 0.26], [-0.34, 0.26], [-0.34, -0.26], [0.34, -0.26], [0.34, 0.14], [-0.08, 0.14], [-0.08, -0.04], [0.12, -0.04]], 0.08, 0.95, { raw: true, taper: 0 }); }); g.restore(); }
  return tex(g, { repeat: true });
}

/** Tileable surface data: R crackle lines, G glaze waviness height, B blotchy tone, A fine speckle. */
export function glaze(size = 512) {
  R = rng(5); const n = 9, P = Array.from({ length: n * n }, (_, k) => [((k % n) + 0.15 + R() * 0.7) / n, (((k / n) | 0) + 0.15 + R() * 0.7) / n]), D = new Uint8Array(size * size * 4), phases = Array.from({ length: 26 }, (_, k) => [Math.round(jit(1) * (k < 9 ? 3 : 9)), Math.round(jit(1) * (k < 9 ? 3 : 9)), R() * TAU, 1 / (1 + (k < 9 ? 0 : 1.6))]);
  // whole waves on a square of whole pixels: each only ever takes `size` values; and the cells' points, three deep past the edges
  const T = new Float64Array(26 * size), WX = new Int32Array(26), WY = new Int32Array(26), at = new Int32Array(26), W = n + 6, PX = new Float64Array(W * W), PY = new Float64Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const ix = i - 3, iy = j - 3, p = P[(((iy % n) + n) % n) * n + (((ix % n) + n) % n)]; PX[j * W + i] = p[0] + Math.floor(ix / n); PY[j * W + i] = p[1] + Math.floor(iy / n); } phases.forEach(([i, j, p, q], k) => { WX[k] = (i + size) % size; WY[k] = (j + size) % size; for (let e = 0; e < size; e++) T[k * size + e] = sin(e / size * TAU + p) * q; });
  const bend = Float64Array.from({ length: size }, (_, x) => sin(x / size * TAU * 4) * 0.006);
  for (let y = 0; y < size; y++) { const v = y / size, lean = sin(v * TAU * 3 + 1) * 0.006; for (let k = 0; k < 26; k++) at[k] = (WY[k] * y) % size; for (let x = 0; x < size; x++) { const u = x / size, wx = u + lean, wy = v + bend[x]; let a = 81, b = 81; const cx = Math.floor(wx * n) + 3, cy = Math.floor(wy * n) + 3; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const ix = cx + i, iy = cy + j; if (ix < 0 || iy < 0 || ix >= W || iy >= W) continue; const k = iy * W + ix, dx = PX[k] - wx, dy = PY[k] - wy, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } a = Math.sqrt(a); b = Math.sqrt(b);
    let s = 0, m = 0; for (let k = 0; k < 26; k++) { const c = T[k * size + at[k]]; if (k < 9) m += c; s += c; let q = at[k] + WX[k]; if (q >= size) q -= size; at[k] = q; } const o = (y * size + x) * 4; D[o] = 255 * max(0, 1 - (b - a) * size / 2.6); D[o + 1] = 127 + s * 14; D[o + 2] = 127 + m * 20; D[o + 3] = R() * 255; } }
  const t = new THREE.DataTexture(D, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
