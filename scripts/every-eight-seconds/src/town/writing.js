// The teacher's problem and the answer that runs out of the door. Glyphs are pen strokes (digits are x,y on a 0-9 grid), turned into a distance-field sheet.
import { rng } from './kit.js';
// ' ' separates points, ';' lifts the pen, a leading '!' keeps the corners sharp
const G = {
  0: '58 28 14 32 52 74 78 58', 1: '26 48 42', 2: '27 48 68 66 22 72', 3: '28 58 67 45 65 73 52 22', 4: '!58 24 74;!57 52', 5: '!68 28 26;26 56 74 62 32 22', 6: '68 36 23 42 63 65 45 24', 7: '!28 68 32;36 56', 8: '58 28 26 64 62 32 24 66 68 48', 9: '66 46 27 48 67 65 42',
  '+': '!47 43;!25 65', '-': '!25 65', '=': '!26 66;!24 64', '(': '58 35 34 51', ')': '38 55 54 31', '[': '!58 38 31 51', ']': '!38 58 51 31', '/': '!69 21', '<': '!67 25 63', '>': '!27 65 23', '|': '!49 41', ',': '43 31',
  sum: '!77 27 54 22 72', int: '78 58 47 43 32 12', prod: '!17 77;!27 22;!67 62', sqrt: '!04 24 41 58 88', par: '69 48 24 32 53 65 46', nab: '!27 77 42 27', inf: '35 16 14 33 55 76 74 55 35', all: '!18 42 78;!35 55', ex: '!28 68 62 22;!35 65', in: '68 38 25 32 62;!25 55', leq: '!68 25 63;!21 61', to: '!15 75;!57 75 53', dot: '45 46 56 55 45', sim: '24 36 54 66', neq: '!26 66;!24 64;!57 33', qm: '27 48 67 55 44 43;43 42', app: '27 38 56 67;24 35 53 64',
  x: '26 62;66 22', y: '26 34 54;66 54 31 20', z: '!26 66 22 62', a: '65 46 24 32 52 65;66 63 72', b: '39 32 52 64 46 34', c: '65 46 24 32 62', d: '65 46 24 32 52 65;69 62 72', f: '68 48 42 31;!25 65', g: '65 46 24 43 64 66;66 61 40 20', h: '39 32;34 46 65 62', i: '46 42 52;48 49', j: '56 51 30;58 59', k: '39 32;!66 34 62', m: '16 12;14 26 35 32;34 46 65 62', n: '26 22;24 46 65 62', p: '36 30;35 56 64 42 33', q: '65 46 24 42 64;66 60', r: '26 22;24 46 66', s: '66 36 35 64 62 32', t: '48 43 52 62;!26 66', u: '26 23 42 63 66;66 62', v: '!26 42 66', w: '16 22 45 62 76',
  al: '76 53 32 24 36 54 62 72', be: '30 38 58 66 45 64 42 32', ga: '26 46 43 40 53 76', de: '68 38 56 64 42 24 35 56', ep: '66 36 35 55 34 32 62', ze: '28 68 34 23 52 41', et: '26 34 32;34 56 65 60', th: '58 27 23 42 63 67 58;25 65', la: '28 48 62;45 22', mu: '26 20;23 42 62;66 63 72', xi: '69 38 46 56 35 33 63 51', pi: '16 76;36 32;56 53 62', rh: '30 35 56 65 53 33', si: '76 46 24 42 63 55 46', ta: '26 66;46 43 52', ph: '46 24 32 63 65 46;48 40', ps: '26 24 43 64 66;48 40', om: '26 13 22 43 44;43 52 73 66', Ga: '!22 28 68', De: '!12 48 72 12', Om: '22 32 24 27 48 67 64 52 62', Ph: '46 24 43 64 46;!48 42', La: '!22 48 62',
};
const NAMES = Object.keys(G), CAPS = { A: '!22 48 62;!34 54', D: '!28 22;28 57 64 42 22', E: '!68 28 22 62;!25 55', N: '!22 28 62 68', O: '58 28 14 32 52 74 78 58', R: '!22 28;28 58 66 25;!35 62', S: '67 48 27 35 64 62 42 23', T: '!18 78;!48 42' };
const ALL = [...NAMES, ...Object.keys(CAPS).map((k) => 'C' + k)], ID = Object.fromEntries(ALL.map((n, i) => [n, i + 1])), at = (n) => G[n] ?? CAPS[n.slice(1)];
export const COLS8 = 8;
function strokes(str) {
  const out = []; for (let part of str.split(';')) { const sharp = part[0] === '!'; if (sharp) part = part.slice(1); const p = part.split(' ').map((q) => [(+q[0] + 0.75) / 9.6, (+q[1] + 0.4) / 9.6]); if (sharp || p.length < 3) { out.push(p); continue; } const r = [], closed = Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 0.02, g = (i) => (closed ? p[(i + p.length - 1) % (p.length - 1)] : p[Math.min(p.length - 1, Math.max(0, i))]);
    for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; r.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t))); } r.push(p.at(-1)); out.push(r); } return out;
}
// sheet is 8 across and as many rows as needed, square cells of 64 px; value = distance to the pen line (0.5 = on it... 1 = half a cell away)
export function glyphs(THREE) {
  const C = 64, W = C * 8, H = C * 12, d = new Uint8Array(W * H).fill(255); ALL.slice(0, 96).forEach((n, id) => { const st = strokes(at(n)), gx = (id % 8) * C, gy = (id >> 3) * C; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const px = (x + 0.5) / C, py = (y + 0.5) / C; let m = 1; for (const s of st) for (let i = 0; i < s.length - 1; i++) { const [ax, ay] = s[i], [bx, by] = s[i + 1], ux = bx - ax, uy = by - ay, l = ux * ux + uy * uy || 1e-9, t = Math.min(1, Math.max(0, ((px - ax) * ux + (py - ay) * uy) / l)); m = Math.min(m, Math.hypot(px - ax - ux * t, py - ay - uy * t)); } d[(gy + y) * W + gx + x] = Math.min(255, 127.5 + m * 510); } });
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export const glyphCount = ALL.length;
const grid = (THREE, w, h, fill) => { const d = new Uint8Array(w * h * 4); fill((x, y, n, s = 1, dx = 0, dy = 0) => { const id = ID[n]; if (!id || id > 96 || x < 0 || x >= w || y < 0 || y >= h) return; const k = (y * w + x) * 4; d[k] = id; d[k + 1] = s * 128; d[k + 2] = 128 + dx * 255; d[k + 3] = 128 + dy * 255; }); const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
export function pages(THREE) {
  const R = rng(4711), V = 'x y z a b c d f g h k m n p q r s t u v w'.split(' ').filter((n) => ID[n] <= 96), K = 'al be ga de ep ze et th la mu xi pi rh si ta ph'.split(' ').filter((n) => ID[n] <= 96), D = '0 1 2 3 4 5 6 7 8 9'.split(' '), REL = '= = = < > leq app sim neq to'.split(' '), OP = '+ - + - / dot'.split(' ');
  const page = grid(THREE, 256, 128, (put) => {
    for (let y = 0; y < 128; y++) {
      let x = 2 + (y % 9 === 0 ? 0 : R.i(0, 10)); const end = R.is(0.22) ? R.i(120, 235) : 254; const w = () => R.r(-0.03, 0.03), g = (n, s = 0.94, dy = 0) => { put(x++, y, n, s * R.r(0.94, 1.03), w(), dy + w()); }, sup = (n) => g(n, 0.58, 0.2), sub = (n) => g(n, 0.55, -0.2);
      const atom = (dep) => { const k = R(); if (k < 0.28) { g(R.pick(V)); if (R.is(0.4)) sub(R.is(0.5) ? R.pick(D) : R.pick(V)); if (R.is(0.35)) sup(R.pick(D)); } else if (k < 0.52) { g(R.pick(K)); if (R.is(0.4)) sub(R.pick(V)); if (R.is(0.25)) sup(R.pick(D)); } else if (k < 0.62) { for (let i = R.i(1, 3); i--; ) g(R.pick(D)); } else if (k < 0.72) { g(R.pick(['sum', 'prod', 'int']), 1.04); sub(R.pick(V)); sub('='); sub(R.pick(D)); sup(R.is(0.4) ? 'inf' : R.pick(V)); atom(dep + 1); } else if (k < 0.86 && dep < 3) { g(R.pick(['f', 'g', 'h', 'ze', 'ph'].filter((n) => ID[n] <= 96))); g('('); expr(dep + 1, 2); g(')'); } else if (k < 0.93) { g('par'); sub(R.pick(V)); g(R.pick(K)); } else if (dep < 3) { g('['); expr(dep + 1, 3); g(']'); if (R.is(0.6)) sup(R.pick(D)); } };
      const expr = (dep, m) => { for (let i = R.i(1, m); i-- > 0 && x < end; ) { atom(dep); if (i) g(R.pick(OP), 0.8); } };
      while (x < end) { if (R.is(0.08)) { g(R.pick(['all', 'ex'])); g(R.pick(K)); g('in'); g(R.pick(V)); g(','); x++; } expr(0, 4); g(R.pick(REL)); expr(0, 4); if (R.is(0.35)) { g(','); x += R.i(1, 3); } }
    }
  });
  const box = grid(THREE, 48, 8, (put) => { const row = (y, x, list) => { for (const q of list) { const [n, s = 0.9, dy = 0] = Array.isArray(q) ? q : [q]; if (n !== ' ') put(x, y, n, s, ((x * 7) % 5) / 90 - 0.02, dy + ((x * 3) % 4) / 80 - 0.015); x++; } };
    row(6, 2, ['all', ' ', 'n', '>', '0', ',', ' ', ' ', 'ex', ' ', 'k', ' ', '<', ' ', ['inf'], ' ', '|', ' ', 'ph', ['k', 0.55, -0.2], '(', 'x', ')', ' ', '-', ' ', 'x', '|', '<', 'ep']);
    row(4, 2, [['sum', 1.05], ['k', 0.5, -0.24], ['=', 0.45, -0.24], ['1', 0.5, -0.24], ['inf', 0.5, 0.22], ' ', 'mu', '(', 'k', ')', '/', 'k', ['s', 0.55, 0.22], ' ', '-', ' ', ['int', 1.05], ['0', 0.5, -0.24], ['x', 0.5, 0.22], 'ph', '(', 't', ')', 'd', 't', ' ', '=', ' ', 'qm']);
    row(1, 4, ['CD', 'CO', ' ', 'CN', 'CO', 'CT', ' ', 'CE', 'CR', 'CA', 'CS', 'CE']); });
  return { page, box };
}
