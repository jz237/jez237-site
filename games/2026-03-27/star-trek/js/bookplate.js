// The bookbinder's drawer: paper, gold leaf, engraved figures and note shapes, shared by the song page, the poster
// and the ledger. Everything is drawn on a 2D canvas, and everything is deterministic: same input, same picture.
import { hash } from './ink.js';

export const FELL = '"IM Fell DW Pica", Georgia, "Times New Roman", serif';
export const FELL_SC = '"IM Fell DW Pica SC", "IM Fell DW Pica", Georgia, serif';
export const INK = '#2f2012', SEPIA = '#6a4b2b', RUBRIC = '#a32a17', MOSS = '#2b6556', GOLD = '#c48a2a', NIGHT = '#0f1a3e';
export const CHORD_NAMES = ['', '', 'dyad', 'triad', 'tetrad', 'full choir'];
const TAU = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

/** A small seeded generator; give it any mixture of words and numbers. */
export function seeded(...xs) {
  let a = hash(xs.join('|')) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** book.css, in case the page did not bring it along. */
export function bindCss() {
  if (typeof document === 'undefined' || document.querySelector('link[href*="book.css"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = new URL('../book.css', import.meta.url).href;
  document.head.append(l);
}

/** The display faces, or Georgia if they do not arrive in time. */
export async function facesReady(ms = 1500) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const want = [`40px "IM Fell DW Pica"`, `italic 40px "IM Fell DW Pica"`, `40px "IM Fell DW Pica SC"`];
  await Promise.race([
    Promise.all(want.map((f) => document.fonts.load(f, 'Bellwether 0123').catch(() => 0))),
    new Promise((r) => setTimeout(r, ms)),
  ]);
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

// ------------------------------------------------------------------ paper
let paperTile = null;
/** One seamless square of vellum, 512 px: mottling, a lying grain and a few hairs. */
export function vellumTile() {
  if (paperTile) return paperTile;
  const N = 512, c = makeCanvas(N, N), g = c.getContext('2d', { willReadFrequently: true }),
    im = g.createImageData(N, N), d = im.data, r = seeded('vellum');
  const lattice = (nx, ny) => {
    const a = new Float32Array(nx * ny); for (let i = 0; i < a.length; i++) a[i] = r();
    const cols = Array.from({ length: N }, (_, x) => {
      const f = x / N * nx, i = Math.floor(f), u = f - i;
      return [i, (i + 1) % nx, u * u * (3 - 2 * u)];
    });
    return (y) => {
      const f = y / N * ny, j = Math.floor(f), k = (j + 1) % ny, v0 = f - j, v = v0 * v0 * (3 - 2 * v0);
      return (x) => {
        const [i, i1, u] = cols[x];
        return mix(mix(a[j * nx + i], a[j * nx + i1], u), mix(a[k * nx + i], a[k * nx + i1], u), v);
      };
    };
  };
  const A = lattice(4, 4), B = lattice(14, 14), C = lattice(60, 60), F = lattice(40, 210);
  for (let y = 0; y < N; y++) {
    const a = A(y), b = B(y), e = C(y), f = F(y);
    for (let x = 0; x < N; x++) {
      const k = (a(x) * .5 + b(x) * .32 + e(x) * .18 - .5) * 30 + (f(x) - .5) * 9 + (r() - .5) * 6, i = (y * N + x) * 4;
      d[i] = 233 + k * .8; d[i + 1] = 219 + k; d[i + 2] = 188 + k * 1.25; d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); g.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const x = 24 + r() * (N - 48), y = 24 + r() * (N - 48), l = 4 + r() * 17, q = r() * TAU;
    g.strokeStyle = r() < .6 ? 'rgba(80,52,26,.10)' : 'rgba(255,252,240,.22)'; g.lineWidth = .4 + r() * .6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(q) * l * .6, y + Math.sin(q) * l * .3, x + Math.cos(q) * l, y + Math.sin(q) * l);
    g.stroke();
  }
  return (paperTile = c);
}

/** Gold leaf for a shape about `size` across, laid at x, y. */
export function goldLeaf(g, x, y, size) {
  const k = g.createLinearGradient(x - size * .5, y - size * .6, x + size * .5, y + size * .6);
  k.addColorStop(0, '#f8e2a0');
  k.addColorStop(.3, '#dca640');
  k.addColorStop(.46, '#fbe9b4');
  k.addColorStop(.62, '#c98f2e');
  k.addColorStop(1, '#8f5d18');
  return k;
}

// ------------------------------------------------------------------ notes
// All shapes are drawn round 0,0 at a size where 1 is the gap between two staff lines.
function bellPath(g) {
  g.beginPath(); g.moveTo(0, -.72);
  g.bezierCurveTo(-.14, -.72, -.2, -.62, -.22, -.54);
  g.bezierCurveTo(-.5, -.44, -.56, -.12, -.6, .14);
  g.bezierCurveTo(-.62, .3, -.7, .4, -.86, .5);
  g.lineTo(.86, .5);
  g.bezierCurveTo(.7, .4, .62, .3, .6, .14);
  g.bezierCurveTo(.56, -.12, .5, -.44, .22, -.54);
  g.bezierCurveTo(.2, -.62, .14, -.72, 0, -.72);
  g.closePath();
}

export function starPath(g, points, R, r, turn = -Math.PI / 2) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + i / points * Math.PI, q = i % 2 ? r : R;
    g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  g.closePath();
}

function oval(g, y, w = .62, h = .42) { g.beginPath(); g.ellipse(0, y, w, h, -.36, 0, TAU); }

/**
 * One engraved note.
 * kind: toll, lance, chime, rest, chord, star, voice, hush, blot. s: gap between staff lines in px.
 * o: {n: waves in a chord or size of a blot, ink, stem: length in gaps, seed}
 */
export function drawNote(g, kind, x, y, s, o = {}) {
  const ink = o.ink || INK, stem = o.stem ?? 3;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = ink;
  if (kind === 'toll') {
    g.lineWidth = .11; g.beginPath(); g.moveTo(.74, .3); g.lineTo(.74, -stem); g.stroke();
    // one broad flag, like a pennant on a mast
    g.beginPath();
    g.moveTo(.74, -stem);
    g.bezierCurveTo(1.0, -stem + .62, 1.62, -stem + .6, 1.5, -stem + 1.5);
    g.bezierCurveTo(1.36, -stem + 1.0, .98, -stem + 1.0, .74, -stem + .74);
    g.closePath();
    g.fill();
    bellPath(g); g.fill(); g.beginPath(); g.arc(0, .68, .19, 0, TAU); g.fill();
    g.strokeStyle = o.paper || '#efe2c4';
    g.lineWidth = .07;
    g.beginPath();
    g.moveTo(-.5, .12);
    g.quadraticCurveTo(0, .28, .5, .12);
    g.moveTo(-.6, .3);
    g.quadraticCurveTo(0, .45, .6, .3);
    g.stroke();
  } else if (kind === 'lance') {
    g.rotate(-.72);
    g.beginPath();
    g.moveTo(-1.5, 0);
    g.quadraticCurveTo(-.2, -.4, 1.75, 0);
    g.quadraticCurveTo(-.2, .4, -1.5, 0);
    g.closePath();
    g.fillStyle = o.paper || '#f3e8cd';
    g.fill();
    g.lineWidth = .11;
    g.stroke();
    g.beginPath(); g.moveTo(-1.5, 0); g.lineTo(1.75, 0); g.stroke(); g.fillStyle = ink;
    g.beginPath(); g.moveTo(2.15, 0); g.lineTo(1.35, -.36); g.lineTo(1.6, 0); g.lineTo(1.35, .36); g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) {
      g.lineWidth = .08;
      g.beginPath();
      g.moveTo(-1.5 + i * .26, 0);
      g.lineTo(-1.82 + i * .26, -.34);
      g.moveTo(-1.5 + i * .26, 0);
      g.lineTo(-1.82 + i * .26, .34);
      g.stroke();
    }
  } else if (kind === 'chime') {
    g.lineWidth = .11;
    g.beginPath();
    g.moveTo(0, -.62);
    g.lineTo(0, -stem * .72);
    g.moveTo(-.3, -stem * .72);
    g.lineTo(.3, -stem * .72);
    g.stroke();
    g.beginPath();
    g.moveTo(0, -.72);
    g.lineTo(.48, 0);
    g.lineTo(0, .72);
    g.lineTo(-.48, 0);
    g.closePath();
    g.fillStyle = o.paper || '#f3e8cd';
    g.fill();
    g.stroke();
    g.fillStyle = ink; g.beginPath(); g.moveTo(-.48, 0); g.lineTo(.48, 0); g.lineTo(0, .72); g.closePath(); g.fill();
    g.lineWidth = .07;
    g.beginPath();
    g.arc(0, 0, .86, -.5, .5);
    g.moveTo(Math.cos(Math.PI - .5) * .86, Math.sin(Math.PI - .5) * .86);
    g.arc(0, 0, .86, Math.PI - .5, Math.PI + .5);
    g.stroke();
  } else if (kind === 'rest') {
    // a breath: a curl of air
    g.lineWidth = .13;
    g.beginPath();
    g.moveTo(-.5, .34);
    g.bezierCurveTo(-.05, .66, .62, .4, .56, -.06);
    g.bezierCurveTo(.5, -.5, -.08, -.46, -.1, -.08);
    g.bezierCurveTo(-.1, .16, .24, .16, .24, -.06);
    g.stroke();
  } else if (kind === 'chord') {
    const n = Math.min(5, Math.max(2, o.n || 2)), step = .92, top = -(n - 1) * step, up = -stem + top;
    g.lineWidth = .13; g.beginPath(); g.moveTo(.58, -.08); g.lineTo(.58, up); g.stroke();
    for (let i = 0; i < n; i++) {
      const yy = -i * step;
      oval(g, yy, .66, .46);
      g.fillStyle = o.flat ? '#d9a441' : goldLeaf(g, 0, yy, 1.3);
      g.fill();
      g.lineWidth = .1;
      g.stroke();
    }
    g.save();
    g.translate(.58, up - .1);
    starPath(g, 8, .3 + n * .09, .12);
    g.fillStyle = o.flat ? '#d9a441' : goldLeaf(g, 0, 0, 1);
    g.fill();
    g.lineWidth = .06;
    g.stroke();
    g.restore();
  } else if (kind === 'star') {
    starPath(g, 6, .56, .2); g.fillStyle = o.flat ? '#d9a441' : goldLeaf(g, 0, 0, 1.1); g.fill(); g.lineWidth = .07; g.stroke();
  } else if (kind === 'voice') {
    oval(g, 0, .56, .38); g.lineWidth = .13; g.fillStyle = o.paper || '#f3e8cd'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(.5, -.1); g.lineTo(.5, -stem * .8); g.lineWidth = .09; g.stroke();
  } else if (kind === 'hush') {
    // a note with its middle folded out: bone, inside a dark edge
    g.lineWidth = .1;
    g.beginPath();
    g.moveTo(-.7, -.34);
    g.lineTo(-.1, -.06);
    g.lineTo(.7, -.4);
    g.lineTo(.36, .36);
    g.lineTo(-.08, .12);
    g.lineTo(-.5, .42);
    g.closePath();
    g.fillStyle = '#fbf6e8';
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-.1, -.06);
    g.lineTo(-.08, .12);
    g.lineTo(-.7, -.34);
    g.moveTo(-.08, .12);
    g.lineTo(.7, -.4);
    g.lineWidth = .06;
    g.stroke();
  }
  g.restore();
}

/** An ink blot where the ship was hurt. */
export function drawBlot(g, x, y, s, hurt, seed, ink = '#241509') {
  const r = seeded('blot', seed, hurt), R = s * (.75 + Math.min(6, hurt) * .3);
  g.save(); g.translate(x, y); g.fillStyle = ink; g.strokeStyle = ink; g.globalAlpha *= .9;
  const n = 13, pts = Array.from({ length: n }, (_, i) => {
    const a = i / n * TAU, q = R * (.62 + r() * .42);
    return [Math.cos(a) * q, Math.sin(a) * q * .86];
  });
  g.beginPath();
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (!i) g.moveTo(mx, my);
    else g.quadraticCurveTo(p[0], p[1], mx, my);
  });
  g.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); g.fill();
  for (let i = 0, k = 5 + hurt * 2; i < k; i++) {
    const a = r() * TAU, d = R * (1.05 + r() * 1.25), q = R * (.05 + r() * .13);
    if (r() < .28) {
      g.lineWidth = q * .6;
      g.beginPath();
      g.moveTo(Math.cos(a) * R * .7, Math.sin(a) * R * .62);
      g.lineTo(Math.cos(a) * d * .8, Math.sin(a) * d * .7);
      g.stroke();
    }
    g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d * .88, q * 1.3, q, a, 0, TAU); g.fill();
  }
  // the wet edge keeps a little of the red it was mixed from
  g.globalAlpha *= .55;
  g.strokeStyle = '#7c1f10';
  g.lineWidth = Math.max(.7, s * .08);
  g.beginPath();
  g.ellipse(-R * .12, -R * .12, R * .4, R * .3, .4, 3.5, 5.4);
  g.stroke();
  g.restore();
}

// ------------------------------------------------------------------ copperplate: hatched figures of folded paper
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const ringOf = (n, r, y, off = 0) => Array.from({ length: n }, (_, i) => {
  const a = (i + off) / n * TAU;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

/** Rule a convex polygon with parallel strokes. */
function hatch(g, P, angle, gap, phase) {
  const c = Math.cos(angle), s = Math.sin(angle), d = P.map((p) => -p[0] * s + p[1] * c), lo = Math.min(...d), hi = Math.max(...d);
  for (let v = Math.ceil((lo - phase) / gap) * gap + phase; v < hi; v += gap) {
    const cut = [];
    for (let i = 0; i < P.length; i++) {
      const j = (i + 1) % P.length, a = d[i] - v, b = d[j] - v;
      if (a * b < 0) {
        const t = a / (a - b);
        cut.push([mix(P[i][0], P[j][0], t), mix(P[i][1], P[j][1], t)]);
      }
    }
    if (cut.length > 1) {
      const [a, b] = cut;
      g.moveTo(mix(a[0], b[0], .04), mix(a[1], b[1], .04));
      g.lineTo(mix(a[0], b[0], .95), mix(a[1], b[1], .95));
    }
  }
}

/**
 * Engrave a folded figure. faces: [{p:[[x,y,z],...], tone}], tone: undefined paper, 'hollow', 'heart', 'glass'.
 * known false: only the empty outline, as a figure nobody has seen yet.
 */
export function engrave(g, faces, { x = 0, y = 0, size = 100, yaw = -.7, pitch = .34, known = true, ink = '#2a2b4a' } = {}) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const turn = ([a, b, c]) => { const X = a * cy + c * sy, Z = -a * sy + c * cy; return [X, b * cp - Z * sp, b * sp + Z * cp]; };
  const L = [-.45, .74, .5];
  let list = faces.map((f) => ({ v: f.p.map(turn), tone: f.tone }));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const f of list)
    for (const v of f.v) {
      x0 = Math.min(x0, v[0]);
      x1 = Math.max(x1, v[0]);
      y0 = Math.min(y0, v[1]);
      y1 = Math.max(y1, v[1]);
    }
  const k = size / Math.max(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  list = list.map((f) => ({
    ...f, z: f.v.reduce((a, v) => a + v[2], 0) / f.v.length,
    s: f.v.map((v) => [x + (v[0] - mx) * k, y - (v[1] - my) * k])
  })).sort((a, b) => a.z - b.z);
  const path = (G, P) => { G.beginPath(); P.forEach((p, i) => G[i ? 'lineTo' : 'moveTo'](p[0], p[1])); G.closePath(); };
  if (!known) {
    // the union of all faces, reduced to its own edge
    const T = g.getTransform(), c = makeCanvas(g.canvas.width, g.canvas.height),
      q = c.getContext('2d', { willReadFrequently: true });
    q.setTransform(T);
    q.lineJoin = 'round'; q.strokeStyle = SEPIA; q.lineWidth = 3; for (const f of list) { path(q, f.s); q.stroke(); }
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .8; for (const f of list) { path(q, f.s); q.fill(); q.stroke(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= .75; g.drawImage(c, 0, 0); g.restore(); return;
  }
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = ink; g.lineWidth = Math.max(1.4, size * .0125); for (const f of list) { path(g, f.s); g.stroke(); }
  const gap0 = Math.max(1.9, size * .0155), thin = Math.max(.45, size * .0038);
  list.forEach((f, i) => {
    let n = cross(sub(f.v[1], f.v[0]), sub(f.v[f.v.length - 1], f.v[0]));
    const l = Math.hypot(...n) || 1;
    n = n.map((q) => q / l);
    if (n[2] < 0) n = n.map((q) => -q);
    const lit = clamp01((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) * .62 + .42), dark = f.tone === 'hollow' ? 1 : 1 - lit;
    path(g, f.s);
    g.fillStyle = f.tone === 'hollow'
      ? '#23233f'
      : f.tone === 'heart'
        ? '#e8b551'
        : f.tone === 'glass'
          ? '#aeb9cf'
          : `rgb(${Math.round(mix(250, 190, dark))},${Math.round(mix(243, 186, dark))},${Math.round(mix(226, 196, dark))})`;
    g.fill();
    if (f.tone !== 'hollow') {
      const a = Math.atan2(n[1], n[0]) + (f.tone === 'glass' ? 1 : Math.PI / 2 * .9);
      g.strokeStyle = f.tone === 'heart' ? '#7a4a12' : ink;
      g.lineWidth = thin;
      g.globalAlpha = .82;
      g.beginPath();
      if (dark > .26) hatch(g, f.s, -a, gap0 * mix(2.3, .82, clamp01((dark - .26) / .6)), i * 1.7 % gap0);
      if (dark > .62) hatch(g, f.s, -a + 1.05, gap0 * 1.25, i % gap0);
      g.stroke(); g.globalAlpha = 1;
    }
    path(g, f.s); g.strokeStyle = ink; g.lineWidth = thin * 1.75; g.stroke();
  });
  g.restore();
}

const FIGURES = {
  mote(F) {
    const N = [1.45, .02, 0], C = [.15, .34, 0], T = [-1.35, .16, 0], B = [.1, -.26, 0];
    for (const s of [-1, 1]) {
      const W = [.15, .02, s * .2]; F(N, C, W); F(C, T, W); F(N, W, B); F(W, T, B);
      const wing = (x0, x1, f, len, sweep) => {
        const u = [0, Math.sin(f), Math.cos(f) * s], v = [0, Math.sin(f + .5), Math.cos(f + .5) * s],
          a = [x0, .1, s * .08], b = [x1, .1, s * .08];
        const p = add3(add3(a, u, len * .72), [-sweep * .35, 0, 0]),
          q = add3(add3(b, u, len * .66), [-sweep * .7, 0, 0]), m = lerp3(p, q, .5),
          tip = add3(add3(m, v, len * .95), [-sweep * .8, 0, 0]);
        F(a, p, q); F(a, q, b); F(p, tip, m); F(m, tip, q);
      };
      wing(.95, -.2, .66, 1.3, .75); wing(-.25, -1.05, .3, .9, .85);
    }
  },
  hush(F, H) {
    const n = 10, K = 6, h = 2.05, rows = [];
    for (let k = 0; k <= K; k++) {
      const u = k / K, r = Math.sin(Math.PI * (u * .8 + .12)) ** .7 * (k % 2 ? .88 : 1.04);
      rows.push(ringOf(n, r, (u - .5) * h, (k % 2) * .5));
    }
    for (let k = 0; k < K; k++)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = rows[k], b = rows[k + 1];
        if (k % 2) {
          F(a[i], a[j], b[j]);
          F(a[i], b[j], b[i]);
        } else {
          F(a[i], a[j], b[i]);
          F(a[j], b[j], b[i]);
        }
      }
    rows[0].forEach((p, i) => F(p, rows[0][(i + 1) % n], [0, -h * .5 - .7, 0]));
    const top = rows[K]; H(...top);
    for (let i = 0; i < n; i++) {
      const p = top[i], q = top[(i + 1) % n], m = lerp3(p, q, .5), l = Math.hypot(m[0], m[2]),
        ap = add3(m, [m[0] / l * 1.15, .62, m[2] / l * 1.15]);
      F(p, lerp3(m, ap, .45).map((v, z) => v + (z === 1 ? .1 : 0)), ap);
      F(q, lerp3(m, ap, .45).map((v, z) => v + (z === 1 ? .1 : 0)), ap);
    }
    for (const w of [0, 2.1, 4.2])
      F([Math.cos(w) * .12, -h * .5 - .5, Math.sin(w) * .12], [Math.cos(w) * .34, -h * .5 - 1.5, Math.sin(w) * .34],
        [-Math.sin(w) * .14, -h * .5 - .6, Math.cos(w) * .14]);
  },
  needle(F, H) {
    const L = 3.1, w = .33, h = .42, gap = .09;
    for (const s of [-1, 1]) {
      const z = (v) => s * (v + gap), N = [L, 0, z(0)], B = [-L * .8, .04, z(0)], U = [.1, h, z(0)],
        D = [-.1, -h * .75, z(0)], S = [.35, .02, z(w)], S2 = [-.9, .03, z(w * .85)];
      F(N, U, S); F(U, S2, S); F(U, B, S2); F(N, S, D); F(S, S2, D); F(S2, B, D); H(N, U, B, D);
      F([-.75, .08, z(w * .6)], [-1.35, .3, z(.62)], [-2.4, .24, z(1.05)], [-1.5, .06, z(w * .35)]);
      F([1.35, .1, z(w * .45)], [.45, .18, z(.72)], [.8, .06, z(w * .6)]);
    }
  },
  shroud(F) {
    const n = 26, rr = [.16, .55, 1.05, 1.5, 1.85], rows = rr.map((r, j) => Array.from({ length: n }, (_, i) => {
      const w = i / n * TAU, ridge = i % 2 ? -1 : 1, u = r / 1.85,
        wave = Math.sin(2 * w + 1) * .13 * u * u + Math.sin(3 * w) * .08 * u,
        q = r * (j === 4 ? (ridge > 0 ? 1.05 : .86) : 1);
      return [Math.cos(w) * q, -.25 + .85 * (1 - u * u) + ridge * .1 * u + wave - (j === 4 ? .22 : 0), Math.sin(w) * q];
    }));
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++) {
        const m = (i + 1) % n;
        F(rows[j][i], rows[j][m], rows[j + 1][m], rows[j + 1][i]);
      }
    rows[0].forEach((p, i) => F(p, rows[0][(i + 1) % n], [0, 1.05, 0]));
    for (let i = 0; i < n; i += 2) {
      const p = rows[4][i], l = Math.hypot(p[0], p[2]), o = [-p[2] / l * .045, 0, p[0] / l * .045];
      F(add3(p, o), add3(p, o, -1), add3(add3(p, o, -.6), [0, -.42 - (i % 4) * .1, 0]),
        add3(add3(p, o, .6), [0, -.42 - (i % 4) * .1, 0]));
    }
  },
  glutton(F, H) {
    const r = seeded('glutton'), n = 9, prof = [[-1.05, .5], [-.62, .98], [-.05, 1.12], [.48, .98], [.82, .74]];
    const rows = prof.map(([x, R], k) => Array.from({ length: n }, (_, i) => {
      const w = (i + (k % 2) * .5) / n * TAU, j = (r() - .5) * .16;
      return [x + j * .6, Math.cos(w) * R * (1 + j) * .94 + .1, Math.sin(w) * R * (1 + j) * 1.08];
    }));
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = rows[k], b = rows[k + 1];
        if (k % 2) {
          F(a[i], a[j], b[j]);
          F(a[i], b[j], b[i]);
        } else {
          F(a[i], a[j], b[i]);
          F(a[j], b[j], b[i]);
        }
      }
    rows[0].forEach((p, i) => F(p, rows[0][(i + 1) % n], [-1.42, .2, 0])); const M = rows[4]; H(...M);
    for (let i = 0; i < n; i++) {
      const p = M[i], q = M[(i + 1) % n], m = lerp3(p, q, .5), dy = m[1] - .1, l = Math.hypot(dy, m[2]),
        len = i % 2 ? .95 : 1.2,
        ap = [m[0] + Math.cos(.62) * len, m[1] + dy / l * .58 * len, m[2] + m[2] / l * .58 * len],
        mid = add3(lerp3(m, ap, .4), [0, dy / l * .12, m[2] / l * .12]);
      F(p, mid, ap);
      F(mid, q, ap);
    }
    for (const s of [-1, 1])
      for (const x of [-.55, .4])
        F([x - .2, -.75, s * .35], [x + .25, -.75, s * .55], [x + .1, -1.36, s * .62]);
    for (let i = 0; i < 5; i++) {
      const w = (i / 4 - .5) * 2.2, o = [-.62, Math.cos(w) * .95 + .1, Math.sin(w) * 1.02],
        d = [0, -Math.sin(w) * .2, Math.cos(w) * .2];
      F(add3(o, d), add3(o, d, -1), [-1.2, Math.cos(w) * 1.55 + .1, Math.sin(w) * 1.6]);
    }
  },
  mirrorling(F, H, G) {
    const T = [-.12, 2.05, 0], B = [.1, -1.15, 0], c = [.16, .42, 0];
    for (const s of [-1, 1]) {
      const R = [0, .42, s * .82], i = (p) => add3(lerp3(c, p, .78), [.02, 0, 0]);
      G(i(T), i(R), c);
      G(i(R), i(B), c);
      F(T, R, i(R), i(T));
      F(R, B, i(B), i(R));
      const psi = .72, O = add3(R, [-Math.sin(psi) * .95, .28, s * Math.cos(psi) * .95]),
        O2 = add3(O, [-Math.sin(psi + .7) * .6, -.1, s * Math.cos(psi + .7) * .6]);
      F(T, O, R); F(R, O, B); F(lerp3(T, O, .45), O2, O); F(O, O2, lerp3(O, B, .55));
    }
    F(add3(T, [0, 0, -.12]), add3(T, [0, 0, .12]), [-.16, 2.55, 0]);
  },
  // An ear folded out of a letter: a pleated shell round a dark opening, standing on its envelope.
  eaves(F, H) {
    const n = 22, P = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = mix(-2.5, 2.75, u), pleat = i % 2 ? .1 : -.1,
        R = (1.5 - .62 * u + .16 * Math.sin(u * 7)) * (1 + pleat * .5), y = .62 + (u < .5 ? .1 : -.05);
      P.push([
        [.42 + pleat * 1.6 - Math.abs(a) * .03, y + Math.cos(a) * R * 1.12, Math.sin(a) * R * .86],
        [-.06, y - .1 + Math.cos(a) * R * .52, Math.sin(a) * R * .42],
        [-.5, y - .12 + Math.cos(a) * R * .2, Math.sin(a) * R * .16]
      ]);
    }
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; F(a[0], b[0], b[1], a[1]); F(a[1], b[1], b[2], a[2]); }
    H(...P.filter((_, i) => i % 2 === 0).map((p) => p[2]));
    // the little fold in front of the opening
    F([.5, .55, -.62], [.62, .1, -.3], [.02, .5, -.2]); F([.62, .1, -.3], [.1, -.05, .05], [.02, .5, -.2]);
    // the envelope it was going to go in
    const A = [.62, -1.0, -1.05], B = [.62, -1.0, 1.05], C = [-.62, -1.0, 1.05], D = [-.62, -1.0, -1.05], k = .5,
      up = (p) => [p[0], p[1] + k, p[2]];
    F(A, B, up(B), up(A));
    F(B, C, up(C), up(B));
    F(D, A, up(A), up(D));
    F(up(A), up(B), [-.05, -.12, 0]);
    F(up(B), up(C), [-.05, -.12, 0]);
    F(up(C), up(D), [-.05, -.12, 0]);
    F(up(D), up(A), [-.05, -.12, 0]);
  },
  // A cone on a long handle, going somewhere.
  snuffer(F, H) {
    const n = 12, ax = [.5, -.86, 0], tip = [-.1, .95, 0], c = add3(tip, ax, 1.9), u = [.86, .5, 0],
      rim = (r, off, d = 0) => Array.from({ length: n }, (_, i) => {
        const a = (i + off) / n * TAU;
        return add3(add3(add3(c, u, Math.cos(a) * r), [0, 0, 1], Math.sin(a) * r), ax, d);
      });
    const a = rim(.88, 0), b = rim(.52, .5, -.85), lip = rim(1.1, .5, .12); H(...a);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      F(a[i], a[j], b[i]);
      F(a[j], b[j], b[i]);
      F(b[i], b[j], tip);
      F(a[i], a[j], lip[i]);
    }
    // the handle: a folded strip with a ring to hold it by
    const h0 = add3(tip, ax, .5), h1 = [-2.9, 1.55, 0], w = [0, .1, 0], z = [0, 0, .12];
    for (const s of [-1, 1]) {
      F(add3(h0, w), h1, add3(h0, z, s));
      F(add3(h0, w, -1), h1, add3(h0, z, s));
    }
    const loop = (r) => Array.from({ length: 9 }, (_, i) => {
      const q = i / 9 * TAU;
      return [-3.25 + Math.cos(q) * r, 1.62 + Math.sin(q) * r, i % 2 ? .08 : -.08];
    }), o = loop(.46), p = loop(.25);
    for (let i = 0; i < 9; i++) {
      const j = (i + 1) % 9;
      F(o[i], o[j], p[j], p[i]);
    }
    // two small feet, in a hurry
    for (const s of [-1, 1]) {
      const x = s * .36;
      F([.3 + x, -.25, s * .3], [.62 + x, -.3, s * .3], [.18 + x * 2, -1.35, s * .34]);
      F([.18 + x * 2, -1.35, s * .34], [.75 + x * 2, -1.42, s * .4], [.3 + x * 2, -1.16, s * .3]);
    }
  },
  // Two strokes with nothing between them, and the leaves they hold apart.
  caesura(F) {
    for (const s of [-1, 1]) {
      const K = 8, rows = [];
      for (let k = 0; k <= K; k++) {
        const u = k / K, y = mix(-1.1, 2.0, u), z = s * .66 + (u - .5) * .95,
          w = (.1 + .44 * u ** .8 * (1 - .75 * Math.max(0, u - .82) / .18)) * (k === K ? .25 : 1),
          d = .22 * Math.sqrt(Math.sin(Math.min(1, u + .15) * Math.PI)) + .03, q = k % 2 ? .07 : -.07;
        rows.push([[d, y, z + q], [0, y + .07, z + w], [-d, y, z - q], [0, y - .07, z - w]]);
      }
      for (let k = 0; k < K; k++)
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          F(rows[k][i], rows[k][j], rows[k + 1][j]);
          F(rows[k][i], rows[k + 1][j], rows[k + 1][i]);
        }
      const f = [0, -1.6, rows[0][0][2]];
      for (let i = 0; i < 4; i++) {
        F(rows[0][i], rows[0][(i + 1) % 4], f);
        F(rows[K][i], rows[K][(i + 1) % 4], add3(rows[K][0], [-.1, .3, .1]));
      }
      for (let k = 1; k < K; k += 2) {
        const p = rows[k][s > 0 ? 1 : 3], q = rows[k + 1][s > 0 ? 1 : 3];
        F(p, q, [p[0] - .25, p[1] + .6, p[2] + s * .42]);
      }
    }
  },
  // A book opened all the way round.
  unsung(F, H, G, C) {
    const n = 20, K = 6, page = (a, k, R0) => {
      const u = k / K, y = mix(-.85, 1.15, u), R = (.62 + .62 * Math.sin(Math.min(1, u * .86 + .12) * Math.PI) ** .7) * R0;
      return [Math.cos(a) * R, y, Math.sin(a) * R];
    };
    for (let i = 0; i < n; i++) {
      const w = i / n * TAU, d = .5 * Math.PI / n, R = i % 2 ? .88 : 1.08,
        core = (k, a) => [Math.cos(a) * .16, mix(-.75, 1.0, k / K), Math.sin(a) * .16];
      for (const s of [-1, 1])
        for (let k = 0; k < K; k++)
          F(core(k, w), core(k + 1, w), page(w + s * d, k + 1, R), page(w + s * d, k, R));
    }
    for (let i = 0; i < 11; i++) {
      const w = (i + .5) / 11 * TAU, c = [Math.cos(w), 0, Math.sin(w)], o = [-c[2] * .2, 0, c[0] * .2],
        b = [c[0] * .5, -.7, c[2] * .5];
      F(add3(b, o), [c[0] * 1.72, -1.1 + (i % 3) * .1, c[2] * 1.72], add3(b, o, -1));
    }
    // the masks it looks out of
    for (const a of [-.55, .5, 1.75, -1.8]) {
      const c = [Math.cos(a) * 1.42, .55, Math.sin(a) * 1.42], t = [-Math.sin(a), 0, Math.cos(a)],
        o = [Math.cos(a) * .22, 0, Math.sin(a) * .22], T = add3(c, [0, .72, 0]), B = add3(c, [0, -.72, 0]),
        m = add3(c, o);
      for (const s of [-1, 1]) {
        const q = add3(c, t, s * .4);
        F(T, q, m);
        F(q, B, m);
      }
    }
    C([-.05, 1.05, -.12], [.2, 1.3, 0], [0, 1.75, .02]); C([.2, 1.3, 0], [-.05, 1.05, .16], [0, 1.75, .02]);
  },
};
const built = new Map();
/** The faces of a Mute, for engrave(). */
export function muteFigure(id) {
  if (!built.has(id)) {
    const out = [], put = (tone) => (...p) => { out.push({ p, tone }); };
    (FIGURES[id] || FIGURES.mote)(put(), put('hollow'), put('glass'), put('heart')); built.set(id, out);
  }
  return built.get(id);
}

/** From where each looks most like itself. */
export const POSE = {
  mote: { yaw: -.95, pitch: .62 }, hush: { yaw: .2, pitch: .5 }, needle: { yaw: -.5, pitch: .95 },
  shroud: { yaw: .2, pitch: .36 }, glutton: { yaw: -.85, pitch: .22 },
  mirrorling: { yaw: -1.15, pitch: .12 },
  eaves: { yaw: -1.02, pitch: .16 }, snuffer: { yaw: -.34, pitch: .1 }, caesura: { yaw: -1.35, pitch: .12 },
  unsung: { yaw: -1.2, pitch: .3 },
};

// ------------------------------------------------------------------ engraved bells
const SHAPES = {
  bellwether: [[0, .26], [.035, .4], [.09, .48], [.18, .52], [.42, .56], [.62, .625], [.78, .72], [.9, .87], [.96, .97], [1, 1]],
  tocsin: [[0, .34], [.05, .5], [.12, .57], [.3, .6], [.5, .64], [.68, .72], [.8, .82], [.9, .95], [1, 1]],
  small: [[0, .22], [.06, .38], [.16, .46], [.4, .52], [.65, .6], [.82, .74], [.94, .94], [1, 1]],
};
const bellR = (pts, u) => {
  for (let i = 1; i < pts.length; i++)
    if (u <= pts[i][0]) {
      const a = pts[i - 1], b = pts[i];
      return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
    }
  return 1;
};

/** One bell of height h hanging with its crown at x, y. w: how wide its mouth is against its height. */
function oneBell(g, x, y, h, w, shape, { ink = INK, detail = 1, clapper = true } = {}) {
  const pts = SHAPES[shape], R = h * w / 2, tilt = .16, N = 40, at = (u) => [R * bellR(pts, u), y + h * u];
  g.save(); g.strokeStyle = ink; g.lineJoin = g.lineCap = 'round';
  if (clapper) {
    g.lineWidth = h * .022;
    g.beginPath();
    g.moveTo(x, y + h * .8);
    g.lineTo(x, y + h * 1.1);
    g.stroke();
    g.beginPath();
    g.arc(x, y + h * 1.13, h * .062, 0, TAU);
    g.fillStyle = goldLeaf(g, x, y + h * 1.13, h * .12);
    g.fill();
    g.lineWidth = h * .009;
    g.stroke();
  }
  // the dark inside of the mouth
  g.beginPath(); g.ellipse(x, y + h, R, R * tilt, 0, 0, TAU); g.fillStyle = '#33200f'; g.fill(); g.lineWidth = h * .012; g.stroke();
  const outline = () => {
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const [r, yy] = at(i / N);
      g[i ? 'lineTo' : 'moveTo'](x - r, yy);
    }
    g.ellipse(x, y + h, R, R * tilt * .55, 0, Math.PI, 0, true);
    for (let i = N; i >= 0; i--) {
      const [r, yy] = at(i / N);
      g.lineTo(x + r, yy);
    }
    g.closePath();
  };
  outline();
  const m = g.createLinearGradient(x - R, 0, x + R, 0);
  m.addColorStop(0, '#a9742a');
  m.addColorStop(.2, '#e6b85a');
  m.addColorStop(.36, '#fdeebb');
  m.addColorStop(.55, '#dba443');
  m.addColorStop(.82, '#9a6420');
  m.addColorStop(1, '#6d4214');
  g.fillStyle = m;
  g.fill();
  // engraver's arcs: each follows the bell round, longer where it is darker
  g.save();
  outline();
  g.clip();
  const rows = Math.round(mix(26, 74, detail));
  g.lineWidth = Math.max(.4, h * .0036);
  g.globalAlpha = .78;
  g.beginPath();
  for (let i = 2; i < rows; i++) {
    const u = i / rows, [r, yy] = at(u), from = .98 - .24 * Math.sin(u * 5 + 1) - (i % 3) * .12;
    g.moveTo(x + r * Math.cos(from), yy + r * tilt * Math.sin(from));
    g.ellipse(x, yy, r, r * tilt, 0, from, 0, true);
    const b = Math.PI - .34 - (i % 2) * .16;
    g.moveTo(x + r * Math.cos(b), yy + r * tilt * Math.sin(b));
    g.ellipse(x, yy, r, r * tilt, 0, b, Math.PI, false);
  }
  g.stroke(); g.globalAlpha = 1;
  if (detail > .3) {
    g.lineWidth = Math.max(.4, h * .0036);
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const u = .5 + i / 26 * .5, [r, yy] = at(u), a0 = .1 + i % 2 * .05;
      g.moveTo(x + r * Math.cos(a0), yy + r * tilt * Math.sin(a0) - 1);
      g.lineTo(x + r * Math.cos(.62), yy + r * tilt * Math.sin(.62) + h * .02);
    }
    g.globalAlpha = .5;
    g.stroke();
    g.globalAlpha = 1;
  }
  // bands
  const band = (u, k = 1) => {
    const [r, yy] = at(u);
    g.lineWidth = h * .009 * k;
    g.beginPath();
    g.ellipse(x, yy, r, r * tilt, 0, 0, Math.PI);
    g.stroke();
  };
  for (const u of shape === 'tocsin' ? [.14, .17, .7, .74, .9] : shape === 'small' ? [.2, .78] : [.13, .16, .34, .5, .76, .79, .91])
    band(u);
  if (detail > .3 && shape !== 'small') { // a frieze of lozenges between two bands
    const u = shape === 'tocsin' ? .44 : .42, [r, yy] = at(u), q = h * (shape === 'tocsin' ? .05 : .034);
    for (let i = 1; i < 14; i++) {
      const a = i / 14 * Math.PI, cx = x + r * Math.cos(a), k = Math.sin(a);
      g.beginPath();
      const c = yy + r * tilt * Math.sin(a);
      g.moveTo(cx, c - q);
      g.lineTo(cx + q * .62 * k, c);
      g.lineTo(cx, c + q);
      g.lineTo(cx - q * .62 * k, c);
      g.closePath();
      g.fillStyle = i % 2 ? '#7c1f10' : '#fdeebb';
      g.fill();
      g.lineWidth = h * .006;
      g.stroke();
    }
  }
  g.restore(); outline(); g.lineWidth = h * .017; g.stroke();
  // the crown it hangs by
  const [r0] = at(0);
  g.lineWidth = h * .03;
  g.beginPath();
  g.moveTo(x - r0 * .55, y + h * .01);
  g.bezierCurveTo(x - r0 * .8, y - h * .16, x - r0 * .1, y - h * .16, x, y - h * .05);
  g.bezierCurveTo(x + r0 * .1, y - h * .16, x + r0 * .8, y - h * .16, x + r0 * .55, y + h * .01);
  g.stroke();
  g.strokeStyle = '#d9a441';
  g.lineWidth = h * .014;
  g.stroke();
  g.restore();
}

const beam = (g, a, b, w, ink) => { // a squared timber with its grain
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = [-dy / l * w / 2, dx / l * w / 2];
  g.beginPath();
  g.moveTo(a[0] + n[0], a[1] + n[1]);
  g.lineTo(b[0] + n[0], b[1] + n[1]);
  g.lineTo(b[0] - n[0], b[1] - n[1]);
  g.lineTo(a[0] - n[0], a[1] - n[1]);
  g.closePath();
  g.fillStyle = '#d8bf8e';
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = Math.max(.8, w * .1);
  g.stroke();
  g.lineWidth = Math.max(.35, w * .035);
  g.beginPath();
  for (const k of [-.24, -.05, .1, .2, .3, .38]) {
    const s = Math.abs(k * 7 % .3), e = 1 - Math.abs(k * 11 % .25);
    g.moveTo(a[0] + dx * s + n[0] * k * 2, a[1] + dy * s + n[1] * k * 2);
    g.lineTo(a[0] + dx * e + n[0] * k * 2, a[1] + dy * e + n[1] * k * 2);
  }
  g.stroke();
};
/** The bell you sail, centred on x, y in a square of `size`. */
export function drawBell(g, id, x, y, size, { known = true, ink = INK } = {}) {
  if (!known) {
    const T = g.getTransform(), c = makeCanvas(g.canvas.width, g.canvas.height),
      q = c.getContext('2d', { willReadFrequently: true });
    q.setTransform(T);
    drawBell(q, id, x, y, size, { ink });
    // keep only the edge of the figure
    const e = makeCanvas(c.width, c.height), k = e.getContext('2d', { willReadFrequently: true }), o = Math.max(1, T.a) * .9;
    for (const [a, b] of [
      [o, 0], [-o, 0], [0, o], [0, -o], [o * .7, o * .7], [-o * .7, -o * .7], [o * .7, -o * .7], [-o * .7, o * .7]
    ])
      k.drawImage(c, a, b);
    k.globalCompositeOperation = 'destination-out';
    k.drawImage(c, 0, 0);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = SEPIA;
    k.fillRect(0, 0, e.width, e.height);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= .75; g.drawImage(e, 0, 0); g.restore(); return;
  }
  const s = size;
  if (id === 'carillon') {
    const w = s * .46, top = y - s * .44;
    for (const k of [-1, 1]) beam(g, [x + k * w, y + s * .48], [x + k * w * .84, top], s * .035, ink);
    const rows = [[3, .2, .15], [4, .15, .42], [5, .12, .65]]; for (const [n, h, u] of rows) {
      const yy = top + s * u - s * .055, half = mix(w * .84, w, u) + s * .03; beam(g, [x - half, yy], [x + half, yy], s * .03, ink);
      for (let i = 0; i < n; i++)
        oneBell(g, x + (i - (n - 1) / 2) * (half * 1.72 / n), yy + s * .038, s * h, .98, 'small', { ink, detail: .1 });
    }
    beam(g, [x - w * 1.02, top - s * .01], [x + w * 1.02, top - s * .01], s * .04, ink); starAt(g, x, top - s * .06, s * .05, ink);
  } else if (id === 'tocsin') {
    const top = y - s * .4;
    for (const k of [-1, 1]) {
      beam(g, [x + k * s * .49, y + s * .46], [x + k * s * .36, top - s * .04], s * .055, ink);
      beam(g, [x + k * s * .43, y + s * .08], [x + k * s * .24, top], s * .035, ink);
    }
    beam(g, [x - s * .46, top], [x + s * .46, top], s * .075, ink);
    g.strokeStyle = ink;
    g.lineWidth = s * .014;
    g.beginPath();
    for (const k of [-.05, .05]) {
      g.moveTo(x + s * k, top - s * .045);
      g.lineTo(x + s * k, top + s * .09);
    }
    g.stroke();
    oneBell(g, x, top + s * .1, s * .56, 1.18, 'tocsin', { ink });
  } else { oneBell(g, x, y - s * .4, s * .76, .98, 'bellwether', { ink }); }
}

export function starAt(g, x, y, r, ink = INK, points = 8, gold = true) {
  g.save();
  g.translate(x, y);
  starPath(g, points, r, r * .36);
  g.fillStyle = gold ? goldLeaf(g, 0, 0, r * 2) : '#f6eeda';
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = Math.max(.6, r * .07);
  g.lineJoin = 'round';
  g.stroke();
  g.beginPath();
  for (let i = 0; i < points; i++) {
    const a = -Math.PI / 2 + i / points * TAU;
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.lineWidth *= .6;
  g.globalAlpha *= .7;
  g.stroke();
  g.restore();
}

// ------------------------------------------------------------------ reading a song
/** Where a pitch sits on a stave, in half gaps from its lowest line, folded so that it never leaves the page. */
export function rung(pitch, lo = -1, hi = 8) {
  let p = Math.round(Number.isFinite(pitch) ? pitch : 2);
  while (p > hi) p -= 7;
  while (p < lo) p += 7;
  return Math.min(hi, Math.max(lo, p));
}

const BELLS_OWN = { toll: 1, lance: 1, chime: 1 };
/**
 * The song as marks on paper: every bar with its marks, each placed from 0 to 1 along the bar. The page and the poster
 * both read it this way, so both write exactly the same music. Missing pieces are left out, never an error.
 * mark: {kind, t, u, pitch (half gaps above the lowest line), n, v (0..1), d (length as a part of the bar), voice (index or -1)}
 */
export function readSong(song) {
  if (!song || !Array.isArray(song.bars) || !song.bars.length) return null;
  const given = (song.sections || []).filter((s) => s && Number.isFinite(s.t0)),
    notes = (song.notes || []).filter((n) => n && Number.isFinite(n.t));
  const bars = song.bars.map((b, i) => ({
    i, t0: +b.t || 0, t1: 0, node: b.node, name: b.name || '', kind: b.kind || 'mute', slots: b.slots || [], chord: b.chord | 0,
    hurt: b.hurt | 0, kindle: b.kindle | 0, won: !!b.won, answer: !!b.answer, marks: [], section: null,
  }));
  const gaps = bars.slice(1).map((b, i) => b.t0 - bars[i].t0).sort((a, b) => a - b),
    usual = gaps.length ? gaps[gaps.length >> 1] : 2;
  bars.forEach((b, i) => { // a bar is never stretched over the silence that follows it
    const next = bars[i + 1] ? bars[i + 1].t0 : song.seconds || b.t0 + usual;
    b.t1 = b.t0 + Math.max(.05, Math.min(next - b.t0, usual * 1.6));
  });
  const find = (t) => {
    let lo = 0, hi = bars.length - 1;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (bars[m].t0 <= t + 1e-3) lo = m;
      else hi = m - 1;
    }
    return bars[lo];
  };

  const sections = [];
  for (const b of bars) {
    const q = given.find((s) => b.t0 >= s.t0 - 1e-3 && b.t0 < s.t1 - 1e-3) || null, last = sections[sections.length - 1];
    if (last && (q ? last.of === q : last.node === b.node)) last.bars.push(b);
    else sections.push({
      of: q, node: b.node, name: q?.name || b.name, kind: b.kind, voice: q?.voice || null, coda: !!q?.coda, bars: [b],
      won: false
    });
    b.section = sections[sections.length - 1];
  }
  const voices = [];
  for (const s of sections) {
    s.won = s.bars[s.bars.length - 1].won;
    if (s.voice && !voices.includes(s.voice)) voices.push(s.voice);
    s.voices = voices.slice();
  }

  const put = (n, kind, voice, o) => {
    const b = find(n.t); if (n.t > b.t1 + .02) return; const len = b.t1 - b.t0;
    b.marks.push({
      kind, t: n.t, u: clamp01((n.t - b.t0) / len), n: n.n | 0, v: Number.isFinite(n.v) ? n.v : .7,
      d: (n.d || 0) / len, voice, ...o
    });
  };
  const own = notes.some((n) => BELLS_OWN[n.kind]);
  for (const n of notes) {
    if (n.kind === 'voice') {
      const v = voices.indexOf(n.by ?? n.voice);
      put(n, 'voice', v, { pitch: rung(n.pitch, v < 0 ? 2 : 0, v < 0 ? 9 : 7) });
    } else put(n, n.kind, -1, { pitch: rung(n.pitch, 0, 7) });
  }
  // the choir's part under the tune
  for (const n of song.parts || []) {
    const v = voices.indexOf(n?.role === 'dum' || n?.role === 'tek' ? 'drum' : n?.role);
    if (v < 0 || !Number.isFinite(n.t)) continue;
    put(n, 'part', v, { pitch: n.role === 'dum' ? 1 : n.role === 'tek' ? 5 : rung(Math.log2(Math.max(.05, n.r || 1)) * 7, 0, 7) });
  }
  for (const b of bars) {
    for (let i = 0; i < 4; i++) {
      const s = b.slots[i], u = i / 4 + .005, t = mix(b.t0, b.t1, u);
      if (!s) {
        if (!b.marks.some((m) => m.voice < 0 && m.kind !== 'part' && m.kind !== 'voice' && Math.abs(m.u - u) < .06))
          b.marks.push({ kind: 'rest', t, u, pitch: 3, n: 1, v: .5, d: .2, voice: -1 });
      } else if (!own)
        b.marks.push({ kind: s, t, u, pitch: s === 'toll' ? 1 : s === 'lance' ? 4 : 6, n: 1, v: .8, d: .25, voice: -1 });
    }
    if (b.hurt > 0 && !b.answer) {
      const h = b.marks.find((m) => m.kind === 'hush'), u = h ? Math.min(.94, h.u + .04) : .62;
      b.marks.push({ kind: 'blot', t: mix(b.t0, b.t1, u), u, pitch: 2, n: b.hurt, v: 1, d: 0, voice: -1 });
    }
    b.marks.sort((p, q) => p.t - q.t);
  }
  return {
    seconds: song.seconds || bars[bars.length - 1].t1, won: !!(song.won ?? bars[bars.length - 1].won), bars,
    sections, voices
  };
}
