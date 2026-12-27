// A cave as a drawing: the builder's board, its palette and the little pictures of caves. Canvas 2D, no images.
import { SYMS, S, at, compile } from './build.js?v=27';
export const INK = [
  { air: '#2a1a10', air2: '#33211a', rock: '#7a4a2a', dark: '#4b2b17', lit: '#c98a54' }, { air: '#0c2326', air2: '#12302f', rock: '#2f5a52', dark: '#1b3936', lit: '#69c0a4' },
  { air: '#1d1430', air2: '#271b3f', rock: '#594079', dark: '#36254e', lit: '#a684dd' }, { air: '#0c2130', air2: '#112c3e', rock: '#35596b', dark: '#1e3a4a', lit: '#76b4cc' }, { air: '#260c06', air2: '#33120a', rock: '#5e2c20', dark: '#371510', lit: '#dc6a3c' },
];
const rnd = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 144665) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
// one symbol in a cell one unit wide, y DOWN; what stands on a floor stands on y = 1
const ICON = {
  soft: (c, K, x, y) => { box(c, '#6d5a42', 0, 0, 1, 1); for (let i = 0; i < 6; i++) dot(c, 0.15 + rnd(x, y, i) * 0.7, 0.15 + rnd(x, y, i + 9) * 0.7, 0.1 + rnd(x, y, i + 20) * 0.1, i % 2 ? '#a08a66' : '#8a7450'); },
  hard: (c) => { box(c, '#3c3a3a', 0, 0, 1, 1); dot(c, 0.5, 0.5, 0.45, '#8d8b88'); dot(c, 0.42, 0.4, 0.25, '#aeaba6'); line(c, '#55524f', 0.07, 0.35, 0.15, 0.55, 0.5, 0.4, 0.85); },
  vein: (c, K, x, y) => { for (let i = 0; i < 4; i++) dot(c, 0.18 + rnd(x, y, i) * 0.64, 0.18 + rnd(x, y, i + 9) * 0.64, 0.13, i % 2 ? '#ffd766' : '#e8a126'); },
  gemv: (c, K, x, y) => { for (let i = 0; i < 3; i++) { const a = 0.22 + rnd(x, y, i) * 0.5, b = 0.22 + rnd(x, y, i + 9) * 0.5; poly(c, ['#e35bff', '#57d8ff', '#7dff9a'][i], a, b - 0.18, a + 0.14, b, a, b + 0.18, a - 0.14, b); } },
  ladder: (c) => { for (const x of [0.2, 0.72]) box(c, '#c99a5a', x, 0, 0.1, 1); for (const y of [0.15, 0.48, 0.81]) box(c, '#e0b473', 0.2, y, 0.62, 0.09); },
  rope: (c) => { line(c, '#e3c48c', 0.13, 0.5, 0, 0.5, 1); for (const y of [0.15, 0.45, 0.75]) line(c, '#9a7a44', 0.05, 0.42, y, 0.58, y + 0.12); },
  plank: (c) => { box(c, '#b9834a', 0, 0, 1, 0.26); box(c, '#7e5428', 0, 0.2, 1, 0.08); box(c, '#5c3c1c', 0.48, 0.02, 0.04, 0.2); },
  water: (c, K, x, y, top) => { box(c, 'rgba(50,140,190,.75)', 0, 0, 1, 1); if (top) { box(c, '#a8ecff', 0, 0, 1, 0.12); } else if (rnd(x, y) < 0.2) dot(c, 0.5, 0.5, 0.07, 'rgba(200,240,255,.6)'); },
  lava: (c, K, x, y, top) => { box(c, '#d8430f', 0, 0, 1, 1); if (rnd(x, y) < 0.5) dot(c, 0.3 + rnd(x, y, 2) * 0.4, 0.55, 0.16, '#ff9a2a'); if (top) box(c, '#ffd05a', 0, 0, 1, 0.16); },
  spikes: (c) => { for (const x of [0, 1 / 3, 2 / 3]) poly(c, '#d9dde0', x + 0.02, 1, x + 0.166, 0.3, x + 0.31, 1); box(c, '#6a6f74', 0, 0.92, 1, 0.08); },
  crumble: (c, K) => { box(c, K.lit, 0, 0, 1, 0.9); box(c, K.dark, 0, 0.72, 1, 0.18); line(c, K.dark, 0.06, 0.25, 0, 0.4, 0.4, 0.3, 0.8); line(c, K.dark, 0.06, 0.75, 0, 0.62, 0.5, 0.8, 0.85); },
  door: (c) => { for (const x of [0.1, 0.36, 0.62, 0.86]) box(c, '#b9bfc6', x, 0, 0.08, 1); box(c, '#7b828a', 0, 0.42, 1, 0.12); },
  gold: (c) => { dot(c, 0.36, 0.78, 0.18, '#e8a126'); dot(c, 0.64, 0.8, 0.16, '#ffc83a'); dot(c, 0.5, 0.6, 0.18, '#ffdf7a'); },
  gem: (c) => { poly(c, '#e0305a', 0.5, 0.95, 0.15, 0.5, 0.32, 0.28, 0.68, 0.28, 0.85, 0.5); poly(c, '#ff9ab4', 0.5, 0.95, 0.36, 0.5, 0.64, 0.5); },
  chest: (c) => { box(c, '#8a5a2a', 0.08, 0.42, 0.84, 0.58); box(c, '#b07a3c', 0.08, 0.3, 0.84, 0.26); box(c, '#ffd24a', 0.08, 0.52, 0.84, 0.08); box(c, '#ffd24a', 0.42, 0.48, 0.16, 0.22); },
  key: (c) => { c.strokeStyle = '#ffd24a'; c.lineWidth = 0.13; c.beginPath(); c.arc(0.32, 0.55, 0.17, 0, 7); c.stroke(); line(c, '#ffd24a', 0.13, 0.48, 0.55, 0.92, 0.55); line(c, '#ffd24a', 0.1, 0.72, 0.55, 0.72, 0.78); line(c, '#ffd24a', 0.1, 0.88, 0.55, 0.88, 0.74); },
  bat: (c) => { poly(c, '#b08ad0', 0.5, 0.35, 0.02, 0.12, 0.14, 0.62, 0.32, 0.5, 0.5, 0.72, 0.68, 0.5, 0.86, 0.62, 0.98, 0.12); dot(c, 0.5, 0.42, 0.16, '#7a55a0'); dot(c, 0.43, 0.4, 0.04, '#fff'); dot(c, 0.57, 0.4, 0.04, '#fff'); },
  crawler: (c) => { for (const x of [0.25, 0.5, 0.75]) line(c, '#2a1a10', 0.06, x, 0.75, x - 0.06, 1); c.fillStyle = '#c2502c'; c.beginPath(); c.arc(0.5, 0.82, 0.36, Math.PI, 0); c.fill(); dot(c, 0.86, 0.76, 0.1, '#8a2f18'); line(c, '#6a2412', 0.05, 0.5, 0.48, 0.5, 0.82); },
  stalac: (c, K) => { poly(c, K.lit, 0.15, 0, 0.85, 0, 0.5, 0.98); poly(c, K.rock, 0.5, 0, 0.85, 0, 0.5, 0.98); },
  geyser: (c, K) => { poly(c, K.rock, 0.1, 1, 0.34, 0.74, 0.66, 0.74, 0.9, 1); for (const [x, y, r] of [[0.5, 0.6, 0.1], [0.4, 0.36, 0.13], [0.62, 0.2, 0.15]]) dot(c, x, y, r, 'rgba(235,245,250,.75)'); },
  eel: (c) => { ICON.water(c, 0, 0, 0, false); line(c, '#d8ff7a', 0.15, 0.08, 0.62, 0.3, 0.38, 0.55, 0.62, 0.84, 0.4); dot(c, 0.86, 0.4, 0.1, '#f2ffb0'); },
  keg: (c) => { box(c, '#9a5a2a', 0.18, 0.36, 0.64, 0.64); box(c, '#50443a', 0.14, 0.44, 0.72, 0.09); box(c, '#50443a', 0.14, 0.82, 0.72, 0.09); line(c, '#e8d9b8', 0.06, 0.5, 0.36, 0.62, 0.16); dot(c, 0.64, 0.13, 0.08, '#ffb03a'); },
  camp: (c) => { line(c, '#7a5230', 0.13, 0.12, 0.96, 0.88, 0.8); line(c, '#7a5230', 0.13, 0.12, 0.8, 0.88, 0.96); poly(c, '#ff8a2a', 0.22, 0.8, 0.5, 0.08, 0.78, 0.8); poly(c, '#ffe07a', 0.36, 0.8, 0.5, 0.4, 0.64, 0.8); },
  lamp: (c) => { line(c, '#8a8f94', 0.08, 0.5, 1, 0.5, 0.42); dot(c, 0.5, 0.3, 0.27, 'rgba(255,200,90,.35)'); box(c, '#ffd77a', 0.36, 0.16, 0.28, 0.3); box(c, '#5a5046', 0.32, 0.1, 0.36, 0.08); },
  bounce: (c) => { box(c, '#f0dcc0', 0.38, 0.6, 0.24, 0.4); c.fillStyle = '#e8508a'; c.beginPath(); c.arc(0.5, 0.64, 0.42, Math.PI, 0); c.fill(); for (const [x, y] of [[0.3, 0.48], [0.55, 0.36], [0.74, 0.54]]) dot(c, x, y, 0.06, '#ffd9e8'); },
  tnt: (c) => { box(c, '#c8281c', 0.18, 0.3, 0.64, 0.7); box(c, '#ffe07a', 0.18, 0.52, 0.64, 0.2); line(c, '#e8d9b8', 0.06, 0.5, 0.3, 0.42, 0.1); },
  crate: (c) => { box(c, '#a8743c', 0.12, 0.26, 0.76, 0.74); line(c, '#6b4520', 0.08, 0.16, 0.3, 0.84, 0.96); c.strokeStyle = '#6b4520'; c.lineWidth = 0.08; c.strokeRect(0.16, 0.3, 0.68, 0.66); },
  geode: (c) => { dot(c, 0.5, 0.7, 0.32, '#8c8074'); dot(c, 0.52, 0.72, 0.19, '#6a3f9a'); poly(c, '#d9a8ff', 0.52, 0.58, 0.64, 0.74, 0.5, 0.88, 0.42, 0.72); },
  spider: (c) => { line(c, '#cfd6da', 0.04, 0.5, 0, 0.5, 0.45); for (const s of [-1, 1]) for (const a of [0, 1, 2]) line(c, '#d8cfe0', 0.05, 0.5, 0.6, 0.5 + s * 0.3, 0.42 + a * 0.14, 0.5 + s * 0.42, 0.6 + a * 0.16); dot(c, 0.5, 0.62, 0.2, '#8a7a9a'); dot(c, 0.44, 0.66, 0.04, '#ff5a4a'); dot(c, 0.56, 0.66, 0.04, '#ff5a4a'); },
  heart: (c) => { dot(c, 0.34, 0.5, 0.2, '#ff5a5a'); dot(c, 0.66, 0.5, 0.2, '#ff5a5a'); poly(c, '#ff5a5a', 0.155, 0.58, 0.845, 0.58, 0.5, 0.96); },
  oil: (c) => { box(c, '#c03a26', 0.24, 0.42, 0.52, 0.58); poly(c, '#8a2416', 0.24, 0.42, 0.4, 0.22, 0.6, 0.22, 0.76, 0.42); box(c, '#ffd77a', 0.36, 0.56, 0.28, 0.24); },
  dyn: (c) => { for (const x of [0.22, 0.42, 0.62]) box(c, '#e0402c', x, 0.4, 0.17, 0.6); box(c, '#3a2a20', 0.18, 0.62, 0.64, 0.1); line(c, '#e8d9b8', 0.05, 0.5, 0.4, 0.62, 0.15); dot(c, 0.64, 0.13, 0.07, '#ffd05a'); },
  flare: (c) => { line(c, '#e8508a', 0.17, 0.25, 0.95, 0.62, 0.4); dot(c, 0.68, 0.3, 0.2, 'rgba(255,120,180,.45)'); dot(c, 0.68, 0.3, 0.1, '#ffe0f0'); },
  feather: (c) => { box(c, '#8ad8ff', 0.3, 0.3, 0.26, 0.6); box(c, '#8ad8ff', 0.3, 0.7, 0.5, 0.26); poly(c, '#fff', 0.3, 0.36, 0.02, 0.2, 0.1, 0.52, 0.3, 0.6); },
  magnet: (c) => { c.strokeStyle = '#ff5a5a'; c.lineWidth = 0.2; c.beginPath(); c.arc(0.5, 0.56, 0.27, 0, Math.PI); c.stroke(); box(c, '#ff5a5a', 0.13, 0.36, 0.2, 0.22); box(c, '#ff5a5a', 0.67, 0.36, 0.2, 0.22); box(c, '#e8eef0', 0.13, 0.22, 0.2, 0.16); box(c, '#e8eef0', 0.67, 0.22, 0.2, 0.16); },
  rat: (c) => { c.fillStyle = '#a89888'; c.beginPath(); c.arc(0.42, 0.86, 0.3, Math.PI, 0); c.fill(); dot(c, 0.72, 0.76, 0.16, '#b8a898'); dot(c, 0.68, 0.6, 0.07, '#e8b8a8'); dot(c, 0.78, 0.74, 0.035, '#201010'); line(c, '#d8a898', 0.05, 0.12, 0.86, 0, 0.62); box(c, '#8a5a2a', 0.24, 0.42, 0.3, 0.2); },
};
// what a lift looks like: two cells wide, the digger's cage or the green way out
function lift(c, out) { box(c, 'rgba(0,0,0,.45)', 0.1, -2, 1.8, 3); c.strokeStyle = out ? '#7dff9a' : '#ffd27a'; c.lineWidth = 0.12; c.strokeRect(0.12, -1.6, 1.76, 2.5); box(c, out ? '#7dff9a' : '#ffd27a', 0.1, 0.86, 1.8, 0.14); const y = -0.4; if (out) poly(c, '#7dff9a', 0.55, y - 0.35, 1.45, y - 0.35, 1, y + 0.45); else { dot(c, 1, y - 0.5, 0.3, '#ffd27a'); box(c, '#5a8ac8', 0.74, y - 0.2, 0.52, 0.7); } }

export function drawCell(c, k, K, x, y, top) {
  if (k === 'air') return;
  if (k === 'rock' || k === 'vein' || k === 'gemv') { const v = rnd(x, y); box(c, K.rock, 0, 0, 1.01, 1.01); c.globalAlpha = 0.16 + v * 0.24; box(c, K.dark, 0, 0, 1.01, 1.01); c.globalAlpha = 1; }
  if (ICON[k]) ICON[k](c, K, x, y, top);
}
// the whole plan, scaled to `s` pixels a cell with its left BOTTOM corner at (ox, oy)
export function drawPlan(c, P, s, ox, oy, o = {}) {
  const K = INK[P.b], M = o.M || compile(P), W = c.canvas.width, H = c.canvas.height, x0 = Math.max(0, Math.floor(-ox / s)), x1 = Math.min(P.w - 1, Math.ceil((W - ox) / s)), y0 = Math.max(0, Math.floor((oy - H) / s)), y1 = Math.min(P.h - 1, Math.ceil(oy / s));
  c.fillStyle = K.air; c.fillRect(ox, oy - P.h * s, P.w * s, P.h * s);
  const cell = (x, y, f, a = 1) => { c.save(); c.globalAlpha = a; c.translate(ox + x * s, oy - (y + 1) * s); c.scale(s, s); f(); c.restore(); };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const v = at(P, x, y), t = M.tiles[y * P.w + x], rim = x < 2 || y < 2 || x >= P.w - 2 || y >= P.h - 2, sym = SYMS[v];
    if (o.grid && (x + y) % 2) { c.fillStyle = K.air2; c.fillRect(ox + x * s, oy - (y + 1) * s, s, s); }
    if (t === 1) { cell(x, y, () => { drawCell(c, 'rock', K, x, y); if (rim) { c.globalAlpha = 0.4; box(c, '#000', 0, 0, 1.01, 1.01); c.globalAlpha = 1; } else { const open = (a, b) => { const q = M.tiles[b * P.w + a]; return q === 0 || q === 9 || q === 10; }; if (open(x, y + 1)) box(c, K.lit, 0, 0, 1.01, 0.16); if (open(x, y - 1)) box(c, K.dark, 0, 0.86, 1.01, 0.15); } }); continue; }
    const same = (b) => M.tiles[b * P.w + x] === t;
    if (t === 9 || t === 10) cell(x, y, () => ICON[t === 9 ? 'water' : 'lava'](c, K, x, y, !same(y + 1)));
    else if (t && sym.t === t) cell(x, y, () => drawCell(c, sym.k, K, x, y));
    if (sym.th && !rim && !(sym.k === 'eel' && t !== 9)) cell(x, y, () => ICON[sym.k](c, K, x, y));
  }
  const L = (q, out) => { c.save(); c.translate(ox + (q[0] - 1) * s, oy - (q[1] + 1) * s); c.scale(s, s); lift(c, out); c.restore(); }; L(P.s, false); L(P.e, true);
  if (o.marks) { c.strokeStyle = '#ff5a4a'; c.lineWidth = Math.max(1.5, s * 0.12); for (const [x, y] of [...M.leaks, ...M.lost]) c.strokeRect(ox + x * s + 1, oy - (y + 1) * s + 1, s - 2, s - 2); }
}
export function iconCanvas(k, b, px = 36) { const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = px * d; const c = cv.getContext('2d'), K = INK[b]; c.scale(px * d, px * d); if (k === 'in' || k === 'out') { c.scale(0.36, 0.36); c.translate(0.4, 1.9); lift(c, k === 'out'); } else { box(c, K.air, 0, 0, 1, 1); if (k === 'air') { c.setLineDash([0.12, 0.1]); c.strokeStyle = K.lit; c.lineWidth = 0.06; c.strokeRect(0.12, 0.12, 0.76, 0.76); } else { c.translate(0.08, 0.08); c.scale(0.84, 0.84); drawCell(c, k, K, 3, 4, true); } } return cv; }
export function thumb(P, w, h) { const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; cv.className = 'thumb'; const s = Math.min(cv.width / P.w, cv.height / P.h), c = cv.getContext('2d'); c.fillStyle = '#080503'; c.fillRect(0, 0, cv.width, cv.height); drawPlan(c, P, s, (cv.width - P.w * s) / 2, cv.height - (cv.height - P.h * s) / 2); return cv; }
