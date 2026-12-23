// The bay, as one function: ground height in metres at (x, z). Sea level is 0. Same numbers in GLSL (terrainGLSL).
// The eye stands on the hill at (0, 215, 0) and looks along -Z. The first light is at (0, 52290 m away).
const fr = (x) => x - Math.floor(x), h2 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453), S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; }
export function fbm(x, y, n) { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y); const q = x * 1.6 + y * 1.2; y = -x * 1.2 + y * 1.6; x = q + 13.7; a *= 0.5; } return s; }
export const ridged = (x, y, n) => { let a = 0.5, s = 0, w = 1; for (let i = 0; i < n; i++) { let v = 1 - Math.abs(noise(x, y)); v *= v * w; w = Math.min(1, v * 1.6); s += a * v; const q = x * 1.6 + y * 1.2; y = -x * 1.2 + y * 1.6; x = q + 7.1; a *= 0.5; } return s; };
// signed distance-like field of the bay: > 0 is water
export function bay(x, z) {
  const d = -z, wob = 420 * fbm(x / 2600, z / 2600, 4) + 60 * fbm(x / 320 + 9, z / 320, 3);
  const near = d - (2200 + 0.035 * Math.abs(x) + 0.0000105 * x * x * (x < 0 ? 0.55 : 1)) + wob * S(400, 2600, Math.abs(x + 200)); // the town's own shore is straight and built
  const half = 3300 + 0.27 * d + 1100 * Math.sin(d / 5200 + 0.6), right = half - x + wob * 1.6, left = half * 1.2 + x + wob * 1.6 + 60000 * S(21000, 30000, d) * (1 - S(38000, 44000, d)); // open sea to the left, far out
  const far = 45200 - d + 900 * fbm(x / 5200 + 3, 1.7, 3) - 0.02 * Math.abs(x);
  // a long headland from the left, an island farther out on the right, and a rock with a light on it
  const seg = (ax, az, bx, bz, w) => { const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u) - w * (1 - 0.55 * u); }, w2 = wob * 0.55;
  if (z > 1200) { const w3 = 700 * fbm(x / 3000 + 4, z / 3000, 4), a = seg2(x, z, -26000, 5200, -6200, 5200, 2300, 1100), b2 = seg2(x, z, -6200, 5200, 1500, 8200, 1100, 520), c2 = seg2(x, z, 1500, 8200, 7800, 14500, 520, 300); return Math.max(a, b2, c2) + w3 * 0.6; } // a long arm of the sea, hidden behind our hill
  return Math.min(near, right, left, far, seg(-9000, -11800, -1900, -9700, 900) + w2, Math.hypot((x - 3300) / 1.7, z + 18200) - 1050 + w2, Math.hypot(x - 900, z + 6400) - 85 + wob * 0.05);
}
function seg2(x, z, ax, az, bx, bz, wa, wb) { const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return mix(wa, wb, u) - Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u); }
export const RIVER = [[5200, -900], [3900, -1250], [3000, -1500], [2100, -1660], [1430, -1800], [1020, -1990], [900, -2260]]; // from the hills, past the mill, to the sea
export function riverDist(x, z) { let m = 1e9; for (let i = 0; i < RIVER.length - 1; i++) { const [a, b] = RIVER[i], [c, d] = RIVER[i + 1], u = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * u, z - b - (d - b) * u)); } return m; }
export function height(x, z) {
  const b = bay(x, z), d = -z, r = Math.hypot(x, z); let land = Math.min(60, -b * 0.03);
  // our hill: a long grassy shoulder that falls toward the town
const hx = Math.exp(-((x / 1500) ** 2)), top = 193 * hx + 30 * (1 - hx); // the brow is close, so the town lies open below us
  const fall = d <= 0 ? 0 : d < 120 ? 0.13 * d + 0.00096 * d * d : 29.4 + 0.36 * (d - 120), low = 16, raw = top - fall * (0.25 + 0.75 * hx), hill = (raw > low + 40 ? raw : raw < low - 40 ? low : low + (raw - low + 40) ** 2 / 160) * (1 - S(700, 1500, d)) * (1 - 0.35 * S(500, 3500, -d));
  // dry hills on both flanks and behind
  const flank = S(2300, 6500, Math.abs(x - 300) + Math.max(0, 900 - d) * 0.9), rg = ridged(x / 5200 + 2.3, z / 5200 + 1.1, 6), back = S(900, 5200, -d);
  const hills = (120 + 760 * rg * rg) * Math.max(flank, back) * S(0, 5200, -b) + 26 * fbm(x / 700, z / 700, 4) * Math.max(flank, back);
  const town = S(480, 1100, d) * (4 + 24 * S(2150, 1250, d)) * (1 - S(1900, 2600, Math.abs(x)));
  let y = Math.max(hill + town, 0) + hills + land * 0.35 + 2.2 * fbm(x / 160, z / 160, 3) * S(30, 300, r) * (1 - S(700, 1100, d) * (1 - S(1900, 2600, Math.abs(x))));
  if (d > 5000 && d < 40000) y += S(0, 1100, -b) * (70 + 190 * ridged(x / 2600 + 8, z / 2600, 4));
  if (d > 40000) y = (40 + 560 * ridged(x / 9000 + 5, z / 9000, 5) ** 2) * S(0, 3500, -b); // the far shore
  if (z > 60) { // inland: the ground falls away into a wide valley, then range behind range
    const B = S(120, 1500, z), rr = Math.hypot(x * 0.8, z), sh = S(0, 1600, -b), R1 = ridged(x / 5200 + 1.7, z / 4300 + 0.4, 6), R2 = ridged(x / 13000 + 4.1, z / 9500 + 2.2, 6), floor = 16 + 34 * S(0, 2500, -b) + 22 * fbm(x / 900, z / 900, 4);
    const far2 = floor + sh * (S(2600, 8200, rr) * 620 * R1 * R1 * 1.5 + S(9000, 26000, rr) * 1500 * R2 * R2 * 1.35 + S(1500, 3600, rr) * 90 * R1); y = mix(y, Math.max(far2, 0.9), B); }
  if (x < -9000 && x > -13500 && z > 0 && z < 2600) { const px = x + 15.6, pz = z + 9.05, l = -px * 0.995805 + pz * 0.091502, c = px * 0.091502 + pz * 0.995805 - 0; const g = Math.exp(-(((l - 11555) / 300) ** 2)); y += 125 * g * Math.exp(-((c / 620) ** 2)) - 122 * Math.exp(-(((l - 11555) / 520) ** 2)) * Math.exp(-((c / 66) ** 2)); } // the notch in the ridge
  const rv = riverDist(x, z); y = mix(Math.min(y, 1.2 + S(900, 5200, x) * 34), y, S(17, 75, rv)) - 3.2 * (1 - S(8, 19, rv));
  return b > -30 ? mix(y, -0.4 - Math.min(40, Math.max(0, b) * 0.02), S(-30, 6, b)) : Math.max(y, 0.8);
}
// Places. y is the ground there. Buildings stand on these pads (the ground is levelled for `pad` metres).
export const PLACES = { hill: [0, 0], fence: [0, -9], hospital: [-430, -1180], school: [-690, -1640], tower: [470, -1640], harbor: [-80, -2200], mill: [745, -1830], ferry: [-420, -2215], church: [40, -1500], farm: [-2700, -1150] };
