import { rOf, unplace, place, kl, raise } from './kerr.js'; import { Observer, hoverU, boost } from './observer.js'; import { guidePath, SEC, TH } from './worldlines.js'; import { anglesOf } from './view.js';
export const A = 0.8, D = Math.PI / 180, END = 720;
export const CHAPTERS = [[0, 'The Bent Star'], [70, 'The Far Side'], [150, 'Skimming'], [220, 'The Seven'], [290, 'Letting Go'], [360, 'One Minute'], [420, 'Four Minutes'], [660, 'From the Station']];
export const path = guidePath(A, 60);
export const tauAtR = (r) => { let lo = path.tau[0], hi = path.tau.at(-1); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, s = path.at(m); rOf(s[1], s[2], s[3], A) > r ? (lo = m) : (hi = m); } return lo; };
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
// --- time ----------------------------------------------------------------------------------------
export const TAU30 = tauAtR(30), S30 = path.at(TAU30), PH30 = unplace(S30[1], S30[2], S30[3], A).ph, T30 = S30[0], END_TAU = tauAtR(0.4);
const GO = 284, EASE = 12, REAL = 360; // release begins, ease length, true speed from here on
const W = (s) => { const x = s - GO; return x <= 0 ? 0 : x >= EASE ? x - EASE / 2 : EASE * ((x / EASE) ** 6 * 1 - 3 * (x / EASE) ** 5 + 2.5 * (x / EASE) ** 4); };
const X0 = W(REAL), K = 0.112, FAR = -TAU30 * SEC - 60, C = (FAR - X0) / (Math.exp(K * X0) - 1 - K * X0);
export const secondsAt = (s) => { if (s >= REAL) return s - 420; const x = X0 - W(s); return -60 - (x + C * (Math.exp(K * x) - 1 - K * x)); }; // own seconds from the crossing
export const tauAt = (s) => Math.min(secondsAt(s) / SEC, END_TAU);
export const EARLY = T30 - 48; // when the lantern dropped long before us crosses
export const RATE = 1.0; // station time, in GM/c³ per film second, before the fall and after it
export const stationT = (s) => (s < 660 ? T30 - (GO - s) * RATE : 10.5 + (s - 660) * 0.56);
// --- camera --------------------------------------------------------------------------------------
// Station keys: s, r, theta, phi, yaw, pitch, fov, roll (degrees). Angles are in the hovering frame; yaw 180 = outward.
const P0 = PH30 / D;
const KEYS = [
  [0, 72, 88.5, P0 - 40, 176, 9, 34, 0], [12, 72, 88.5, P0 - 39.7, 176, 7, 34, 0], [22, 71.5, 88.4, P0 - 38.6, 168, 3, 46, 0], [31, 71, 88.2, P0 - 36, 80, 3, 50, 0], [38, 70.5, 88, P0 - 32, 6, 1, 44, 0], [47, 70, 88, P0 - 24.6, 0, 0, 42, 0], [54, 70, 88, P0 - 21.4, 0, 0, 42, 0], [64, 69, 87.6, P0 - 13, 0, 0, 43, 0],
  [78, 64, 86.6, P0 - 8, 0, 0, 38, 0], [98, 44, 82.5, P0 - 4, 2, -0.6, 40, 2], [116, 39, 81.0, P0 + 2, 3, -0.8, 39, 3], [137, 29, 84.2, P0 + 12, 1, -0.4, 43, 5], [152, 22, 83.4, P0 + 22, -10, -2, 52, 5],
  [168, 13.5, 82.6, P0 + 48, -26, -3, 64, 5], [182, 9.2, 83.7, P0 + 92, -31, -3, 72, 7], [196, 7.6, 83.4, P0 + 142, -14, 0, 76, 4], [206, 11, 78, P0 + 200, 10, -4, 64, 0], [217, 27, 79.4, P0 + 322, 92, -2, 70, 0],
  [226, 30, 80, P0 + 356, 214, -4, 84, 0], [233, 30, 80, P0 + 360, 238, -4, 87, 0], [247, 30, 80, P0 + 360, 244, -4, 84, 0], [257, 30, 80, P0 + 360, 340, 0, 40, 0], [260, 30, 80, P0 + 360, 361, 0, 17, 0], [279, 30, 80, P0 + 360, 361, 0, 13, 0], [284, 30, 80, P0 + 360, 361, 0, 15, 0]];
KEYS.forEach((k) => { if (k[0] >= 0 && k[0] < 200 && k[4] > 170) k[4] = k[4]; });
// Fall keys: s, yaw, pitch, fov, weight of "face the lanterns"
const FALL = [
  [284, 1, 0, 15, 0], [298, 0, 0, 56, 0], [318, -10, 5, 74, 0], [336, -4, 4, 80, 0], [350, 0, 2, 78, 0.4], [364, 0, 0, 52, 1], [380, 0, 0, 30, 1], [398, 0, 0, 22, 1], [414, 0, 0, 19, 1], [423, 0, 0, 19, 1], [437, 6, 0, 72, 0.8],
  [452, 78, 6, 70, 0], [468, 150, 5, 72, 0], [482, 178, 2, 70, 0], [502, 184, 2, 68, 0], [516, 206, 4, 66, 0], [534, 250, 1, 62, 0], [548, 268, -4, 44, 0], [560, 274, -3, 46, 0], [576, 300, 0, 70, 0], [592, 346, 0, 84, 0], [612, 356, 0, 86, 0], [636, 350, 0, 84, 0], [660, 344, 0, 82, 0]];
const LAST = [[660, 0, 0, 26, 0.4], [672, 0, 0, 16, 0.9], [684, 0, 0, 13, 1], [700, 0, 0, 11, 1], [702, 0, 0, 12, 0.9], [709, 96, 4, 46, 0], [714.5, 178, 1.2, 20, 0], [720, 179, 1.0, 17, 0]];
// Monotone cubic through the keys: no overshoot, continuous velocity.
export function curve(keys, s, col) {
  const n = keys.length; if (s <= keys[0][0]) return keys[0][col]; if (s >= keys[n - 1][0]) return keys[n - 1][col]; let i = 0; while (keys[i + 1][0] < s) i++;
  const sl = (j) => (keys[j + 1][col] - keys[j][col]) / (keys[j + 1][0] - keys[j][0]), m = (j) => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = keys[i + 1][0] - keys[i][0], u = (s - keys[i][0]) / h, y0 = keys[i][col], y1 = keys[i + 1][col];
  return (1 + 2 * u) * (1 - u) ** 2 * y0 + u * (1 - u) ** 2 * h * m(i) + u * u * (3 - 2 * u) * y1 + u * u * (u - 1) * h * m(i + 1);
}
const KL = KEYS.map((k) => { const q = k.slice(); q[1] = Math.log(k[1]); return q; });
export function observerAt(s) {
  if (s < GO || s >= 660) { const S = s >= 660 ? 284 : s, r = Math.exp(curve(KL, S, 1)), X = [stationT(s), ...place(r, curve(KEYS, S, 2) * D, (s >= 660 ? P0 : curve(KEYS, S, 3)) * D, A)]; return { o: new Observer(A, X, hoverU(X, A)), mode: 'hover' }; }
  const st = path.at(tauAt(s)), fall = Observer.fromState(A, st); const k = smooth((s - GO) / EASE); if (k >= 1) return { o: fall, mode: 'fall' };
  // the push that turns a hovering frame into the falling one (ledger: the station gives us a shove)
  const h = new Observer(A, fall.X, hoverU(fall.X, A)), w = h.cov, g = -(w[0][0] * fall.u[0] + w[0][1] * fall.u[1] + w[0][2] * fall.u[2] + w[0][3] * fall.u[3]), v = [1, 2, 3].map((i) => (w[i][0] * fall.u[0] + w[i][1] * fall.u[1] + w[i][2] * fall.u[2] + w[i][3] * fall.u[3]) / g);
  return { o: new Observer(A, fall.X, boost(h, v.map((q) => q * k))), mode: 'release' };
}
export function lookAt(s, lanternDir) {
  if (s < GO) return { yaw: curve(KEYS, s, 4), pitch: curve(KEYS, s, 5), fov: curve(KEYS, s, 6), roll: curve(KEYS, s, 7) };
  const K2 = s < 660 ? FALL : LAST; let yaw = curve(K2, s, 1), pitch = curve(K2, s, 2), w = curve(K2, s, 4); const fov = curve(K2, s, 3);
  if (w > 0 && lanternDir) { const [y, p] = anglesOf(lanternDir); yaw += w * (((y / D - yaw + 540) % 360) - 180); pitch += w * (p / D - pitch); }
  return { yaw, pitch, fov, roll: 0 };
}
export const chapterAt = (s) => { let i = 0; while (i < CHAPTERS.length - 1 && s >= CHAPTERS[i + 1][0]) i++; return i; };
// The gas lights from the inside outward as the second chapter opens (ledger).
export const diskLit = (s) => (s < 66 ? 0 : s > 92 ? 30 : 1 + 29 * smooth((s - 66) / 26) ** 1.5);
// Exposure choices: the eye's bias, in stops.
const EV = [[0, 0.2], [26, 0.1], [36, -0.7], [58, -0.7], [74, -0.2], [100, 0], [180, -0.1], [250, 0], [261, -1.5], [281, -1.5], [292, 0], [350, 0], [374, -2.7], [398, -3.2], [423, -3.2], [437, -0.5], [470, -0.35], [560, -0.35], [585, 0], [600, 0], [660, 0], [661, -0.4], [669, -1.7], [700, -1.7], [707, 0], [714, -0.8], [720, -0.8]];
export const evAt = (s) => curve(EV, s, 1);
export const fadeAt = (s) => (s < 5 ? smooth(s / 5) : s >= 659.995 && s < 663 ? 0 : s < 669 && s >= 663 ? smooth((s - 663) / 6) : s > 716 ? 1 - smooth((s - 716.5) / 3.2) : 1);
// Lantern 8 in the local frame, metres: right (spinward), up, back (outward), then how far its marked face is
// turned from us in degrees. It drifts; nothing holds it.
const L8 = [[0, 0.004, 0.122, 0.205, -8], [6, 0.006, 0.112, 0.225, -2], [13, 0.030, 0.034, 0.335, 10], [19, 0.105, 0.0, 0.52, 22], [27, 0.52, -0.05, 0.72, 40], [40, 0.95, -0.6, 0.25, 60], [66, 0.4, -1.1, 0.1, 70], [283, 0.4, -1.1, -0.2, 70], [298, 0.60, -0.36, -0.86, 60], [330, 0.52, -0.33, -0.88, 46], [360, 0.30, -0.37, -0.90, 30], [430, 0.27, -0.37, -0.90, 20], [446, 0.34, -0.66, -0.62, 24], [474, 0.70, -0.62, 0.30, 34], [497, 0.40, -0.17, 0.72, 30], [510, 0.38, -0.13, 0.70, 30], [532, -0.30, -0.07, 0.34, -30], [545, -0.232, -0.030, -0.004, -16], [553, -0.205, 0.040, -0.008, 4], [561, -0.225, 0.058, -0.012, 14], [576, -0.55, -0.26, -0.26, 30], [592, 0.02, -0.40, -0.90, 40], [630, 0.12, -0.37, -0.92, 30], [660, 0.18, -0.38, -0.92, 24]];
export const lantern8 = (s) => { if (s >= 660) return null; const p = [curve(L8, s, 1), curve(L8, s, 2), curve(L8, s, 3)]; return { p, turn: Math.atan2(-p[0], -p[2]) / D + curve(L8, s, 4) }; };
// The lens, in pixels of blur at 1080 lines: [far sky, lantern]. It starts on the lantern and racks past it.
const LENS = [[0, 30, 0], [12.5, 24, 0], [17.5, 0, 9], [28, 0, 5], [40, 0, 0], [535, 0, 0], [544, 13, 0], [560, 13, 0], [568, 0, 0]];
export const lensAt = (s) => [curve(LENS, s, 1), curve(LENS, s, 2)];
// The pulsar's beat. At the station it is one a second (its small blue shift there, 1.035, is taken as the unit).
// Through the fall it follows the true shift of light from straight behind; from 06:00 on nothing is scaled.
const GP = 0.25, PH = [GO]; const gFall = (s) => { const { o } = observerAt(s), g = o.gSky([-1, 0, 0]); const k = smooth((s - GO) / (REAL - GO)); return s < REAL ? g / (1.035 + (1 - 1.035) * k) : g; };
export const pulsarG = (s) => (s <= GO || s >= 660 ? 1 : gFall(s));
export function pulsarPhase(s) { if (s <= GO || s >= 660) return s; const i = (s - GO) / GP, n = Math.floor(i); while (PH.length <= n + 1) { const a = GO + (PH.length - 1) * GP; PH.push(PH.at(-1) + (GP * (pulsarG(a + 1e-6) + 4 * pulsarG(a + GP / 2) + pulsarG(Math.min(a + GP, 659.999)))) / 6); } return PH[n] + (PH[n + 1] - PH[n]) * (i - n); }
