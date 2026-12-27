// Draws a hollow as a small constellation of its real chambers and tunnels.
const cache = new Map();
export function emblem(spec, w = 200, hgt = 240) {
  const id = spec.id + spec.seed + w; if (cache.has(id)) return cache.get(id); const a = .62, ca = Math.cos(a), sa = Math.sin(a), pt = p => [p[1] * ca - p[3] * sa, -(p[2] * 1.25) + (p[1] * sa + p[3] * ca) * .42], at = {}; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const n of spec.nodes) { const [x, y] = pt(n), r = Math.max(...[].concat(n[4])) * .62; at[n[0]] = [x, y, r]; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); } const s = Math.min((w - 14) / (x1 - x0), (hgt - 14) / (y1 - y0)), X = x => (w / 2 + (x - (x0 + x1) / 2) * s).toFixed(1), Y = y => (hgt / 2 + (y - (y0 + y1) / 2) * s).toFixed(1); let o = '';
  for (const [p, q, , bow = 0] of spec.edges) { const A = at[p], B = at[q], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, f = Math.min(.45, A[2] / l), g = Math.min(.45, B[2] / l), ax = A[0] + dx * f, ay = A[1] + dy * f, bx = B[0] - dx * g, by = B[1] - dy * g, mx = (ax + bx) / 2 - dy / l * bow, my = (ay + by) / 2 + dx / l * bow; o += `<path class="way" d="M${X(ax)} ${Y(ay)}Q${X(mx)} ${Y(my)} ${X(bx)} ${Y(by)}"/>`; }
  for (const n of spec.nodes) { const [x, y, r] = at[n[0]], role = n[5]; o += `<circle class="room ${role}" cx="${X(x)}" cy="${Y(y)}" r="${(r * s).toFixed(1)}"/>`; if (role === 'chime') o += `<circle class="dot" cx="${X(x)}" cy="${Y(y)}" r="2.2"/>`; if (role === 'warden') o += `<circle class="room core" cx="${X(x)}" cy="${Y(y)}" r="${(r * s * .45).toFixed(1)}"/>`; if (role === 'start') o += `<circle class="dot" cx="${X(x)}" cy="${Y(y)}" r="1.4"/>`; }
  const out = `<svg class="emblem" viewBox="0 0 ${w} ${hgt}" aria-hidden="true">${o}</svg>`; cache.set(id, out); return out;
}
// Linear palette colour to a CSS colour, lifted so it reads on black
export const hue = (c, k = .22) => { const m = Math.max(...c, .001); return `rgb(${c.map(v => Math.round(255 * (Math.pow(v / m, .6) * (1 - k) + k))).join(' ')})`; };
