// The hours of the open ground. e: height of the sun in degrees. sunC: its strength. top belt rim rimS: the sky overhead, half way up, at the ground, at the ground under the sun. stars. dust: how thick the far air is. amb: how strongly the sky lights. expo: exposure. Between two of them everything is blended
export const HOURS = [
  { e: 24, sunC: [7.0, 5.0, 3.0], top: [.014, .040, .120], belt: [.060, .105, .22], rim: [.26, .24, .33], rimS: [.86, .56, .32], stars: .5, dust: .00024, amb: 1.0, expo: .95 },
  { e: 14, sunC: [5.6, 3.3, 1.62], top: [.010, .020, .058], belt: [.085, .062, .135], rim: [.23, .135, .20], rimS: [.95, .44, .17], stars: 1, dust: .00036, amb: 1.25, expo: 1.0 },
  { e: 5, sunC: [4.6, 1.65, .52], top: [.008, .012, .040], belt: [.075, .035, .085], rim: [.20, .075, .115], rimS: [1.15, .34, .08], stars: 1.2, dust: .00046, amb: 1.45, expo: 1.05 },
  { e: 0, sunC: [1.2, .30, .10], top: [.006, .009, .032], belt: [.045, .024, .070], rim: [.13, .045, .085], rimS: [.70, .16, .05], stars: 1.4, dust: .00046, amb: 1.6, expo: 1.15 },
  { e: -6, sunC: [.34, .46, .80], top: [.0035, .007, .020], belt: [.012, .020, .050], rim: [.030, .045, .085], rimS: [.075, .062, .095], stars: 1.6, dust: .00036, amb: 1.6, expo: 1.4 }
];
const KEYS = Object.keys(HOURS[0]);
export function hourAt(e, out = {}, H = HOURS) { let i = 0; while (i < H.length - 2 && e < H[i + 1].e) i++; const a = H[i], b = H[i + 1], t = Math.max(0, Math.min(1, (a.e - e) / (a.e - b.e))); for (const k of KEYS) out[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * t) : a[k] + (b[k] - a[k]) * t; out.e = e; return out; }
