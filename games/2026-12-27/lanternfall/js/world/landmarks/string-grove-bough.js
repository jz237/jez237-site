// One bough of a mountain fir, seen from above, drawn needle by needle into a picture when the grove is built (less than half a second, once in a visit). u runs from the trunk to the tip, v across.
//   red: how light this needle is, and how deep it lies · green: how young, 0 the old wood .. 1 this year's tip · blue: which way it leans across the bough, .5 upright · alpha: is there anything here
// Two boughs lie above each other: the lower half of the picture is a full one, the upper half an old one that has lost much. Every smaller picture is made by hand so that it covers as much as the first: far away a tree must not get thin, and nothing may shimmer.
import { THREE } from './string-kit.js';
const W = 512, H = 512, HALF = 256; let made = null;
const rng = s => () => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, s | 61); return ((s ^ s >>> 14) >>> 0) / 4294967296; };
function draw() {
  const C = new Float32Array(W * H * 4), Z = new Float32Array(W * H).fill(-1);
  // a stroke from a to b, r wide at its foot, thinner at its end. z: what lies higher covers what lies lower
  const stroke = (y0, ax, ay, bx, by, r, z, tone, young, lean) => {
    const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1e-6, x0 = Math.max(1, Math.floor(Math.min(ax, bx) - r - 1)), x1 = Math.min(W - 2, Math.ceil(Math.max(ax, bx) + r + 1)), v0 = Math.max(4, Math.floor(Math.min(ay, by) - r - 1)), v1 = Math.min(HALF - 5, Math.ceil(Math.max(ay, by) + r + 1));
    for (let y = v0; y <= v1; y++) for (let x = x0; x <= x1; x++) { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / q)), e = Math.hypot(x - ax - dx * t, y - ay - dy * t), k = Math.min(1, Math.max(0, r * (1 - .75 * t) + .5 - e)); if (k <= 0) continue; const i = x + W * (y + y0), o = i * 4, zz = z + t * .02; C[o + 3] = Math.max(C[o + 3], k); if (k > .35 && zz > Z[i]) { Z[i] = zz; C[o] = tone * (.72 + .28 * t); C[o + 1] = young * (.45 + .55 * t); C[o + 2] = lean; } }
  };
  const bough = (y0, seed, full) => {
    const R = rng(seed), mid = HALF / 2, L = W - 30;
    // needles stand on both sides of a twig, forward, denser and shorter toward its end
    const clothe = (ax, ay, bx, by, len, z, y) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), n = Math.ceil(l / 2.15), a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const t = (i + R()) / n; if (R() > full + .25 * t) continue; for (const s of [1, -1]) { const w = a0 + s * (.62 + .5 * R()) * (1 - .45 * t), m = len * (.65 + .6 * R()) * (1 - .35 * t), px = ax + dx * t, py = ay + dy * t; stroke(y0, px, py, px + Math.cos(w) * m, py + Math.sin(w) * m, .95 + .35 * R(), z + R() * .5, .34 + .50 * R() + .16 * t, y(t) * (.6 + .5 * R()), .5 + .42 * Math.sin(w)); } } for (let i = 0; i < 3; i++) stroke(y0, bx, by, bx + Math.cos(a0 + (i - 1) * .35) * len * .75, by + Math.sin(a0 + (i - 1) * .35) * len * .75, 1.1, z + .6, .95, y(1), .5); };
    let y = mid, wob = 0; const spine = t => mid + Math.sin(t * 3.1 + seed) * 5 + Math.sin(t * 7.3) * 2.5; void y; void wob;
    // the wood itself, thick at the trunk
    for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24; stroke(y0, 2 + a * L, spine(a), 2 + b * L, spine(b), 4.2 * (1 - a) ** .8 + 1, 0, .16, 0, .5); }
    const n = 19; for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const t = .05 + .93 * ((i + (s > 0 ? .1 : .6) + .35 * R()) / n), x0 = 2 + t * L, yy = spine(t), out = Math.min(1, t / .22) ** .7 * Math.max(0, 1 - t) ** .62, l = (18 + 132 * out) * (.68 + .5 * R()); if (R() > full * 1.05 + .08) continue; // here one has broken off: a gap, and the sky in it
      const a = s * (1.02 - .42 * t + .22 * (R() - .5)), bx = Math.min(W - 18, x0 + Math.cos(a) * l), by = yy + Math.sin(a) * l * (.80 + .1 * R()), z = 1 + R() * 2; const bend = .16 * l * (R() * .6 + .4), mx = (x0 + bx) / 2 - Math.sin(a) * 0 + bend * .3, my = (yy + by) / 2 + s * bend * .35;
      stroke(y0, x0, yy, mx, my, 2.0, z - .5, .20, 0, .5); stroke(y0, mx, my, bx, by, 1.5, z - .5, .24, .1, .5); const young = q => Math.max(0, (.30 + .7 * q) * (.5 + .5 * t)); clothe(x0, yy, mx, my, 13, z, q => young(q * .5) * .35); clothe(mx, my, bx, by, 11.5, z, q => young(.5 + q * .5));
      // and twigs on the twig
      const m = Math.floor(l / 17); for (let k = 0; k < m; k++) for (const e of [1, -1]) { const q = (k + .7 + .3 * R()) / (m + .6), sx = q < .5 ? x0 + (mx - x0) * q * 2 : mx + (bx - mx) * (q * 2 - 1), sy = q < .5 ? yy + (my - yy) * q * 2 : my + (by - my) * (q * 2 - 1), w = a + e * (.72 + .2 * R()), j = l * .34 * (1 - q * .55) * (.6 + .6 * R()); if (R() > full + .05) continue; clothe(sx, sy, sx + Math.cos(w) * j, sy + Math.sin(w) * j, 9.5, z + .3, p => young(.35 + .65 * p)); }
    }
    clothe(L * .55, spine(.55), L * .8, spine(.8), 12, 3, q => .4 + .3 * q); clothe(L * .8, spine(.8), L, spine(1), 11, 3.2, q => .6 + .4 * q);
  };
  bough(0, 7, .97); bough(HALF, 23, .62); return C;
}
// Smaller pictures: colours are weighed by what is there, and the edge of what counts as there is moved until each covers what the first did. Each half by itself, since a thin bough must stay thin
function levels(C) {
  const out = [], share = (A, w, h, half, cut, k) => { let n = 0; for (let y = half * h / 2; y < (half + 1) * h / 2; y++) for (let x = 0; x < w; x++) if (A[(x + w * y) * 4 + 3] * k > cut) n++; return n / (w * h / 2); }, bytes = (A, n) => { const B = new Uint8Array(n * 4); for (let i = 0; i < B.length; i++) B[i] = Math.max(0, Math.min(255, Math.round(A[i] * 255))); return B; };
  // what is empty takes the colour of what is near, or a rim of black would creep in
  let A = C, w = W, h = H; const want = [0, 1].map(k => share(A, w, h, k, .5, 1)), chain = [[A, w, h]];
  while (w > 1 || h > 1) { const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), N = new Float32Array(W2 * H2 * 4); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let a = 0, r = 0, g = 0, b = 0, m = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const q = (Math.min(w - 1, x * 2 + i) + w * Math.min(h - 1, y * 2 + j)) * 4, e = A[q + 3] + 1e-4; a += A[q + 3]; r += A[q] * e; g += A[q + 1] * e; b += A[q + 2] * e; m += e; } const o = (x + W2 * y) * 4; N[o] = r / m; N[o + 1] = g / m; N[o + 2] = b / m; N[o + 3] = a / 4; } A = N; w = W2; h = H2; chain.push([A, w, h]); }
  for (let i = chain.length - 2; i >= 0; i--) { const [P, pw, ph] = chain[i], [Q, qw, qh] = chain[i + 1]; for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const o = (x + pw * y) * 4; if (P[o + 3] > .02) continue; const q = (Math.min(qw - 1, x >> 1) + qw * Math.min(qh - 1, y >> 1)) * 4; P[o] = Q[q]; P[o + 1] = Q[q + 1]; P[o + 2] = Q[q + 2]; } }
  for (const [P, pw, ph] of chain) { const B = Float32Array.from(P); if (pw < W && ph >= 4) for (const k of [0, 1]) { let lo = .2, hi = 8; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (share(P, pw, ph, k, .5, m) < want[k]) lo = m; else hi = m; } for (let y = k * ph / 2; y < (k + 1) * ph / 2; y++) for (let x = 0; x < pw; x++) B[(x + pw * y) * 4 + 3] *= (lo + hi) / 2; } out.push({ data: bytes(B, pw * ph), width: pw, height: ph }); }
  return out;
}
export function boughs() {
  if (made) return made; const L = levels(draw()), t = new THREE.DataTexture(L[0].data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType); t.mipmaps = L; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.needsUpdate = true; return made = t;
}
