// The test country of the prototype (d16, "ground"). Everything here is a stand-in for the map of place.md; what stays is the form of the file:
// { half, moon, az, steps, clouds, edge: { out(x, z), roof }, height(x, z), and if a height is not enough: box, shape(x, y, z, sofar, column), column(x, z), rough(x, y, z) }
// height: metres, y up, for ANY x and z (it is asked out to 2700 m). It must be cheap: about 600,000 calls when the hollow is built.
import { noise, fbm, ridged, clamp, smooth } from '../../core/noise.js';
// craters: x, z, radius, depth of the floor, height of the rim, how flat the floor is
const CRATERS = [[-176, -168, 92, 30, 12, .55], [205, 96, 46, 15, 6, .2], [-250, 60, 30, 9, 4, 0], [120, -40, 22, 7, 3, 0], [30, 268, 38, 10, 5, .2], [-70, 190, 17, 5, 2, 0], [262, -120, 26, 8, 3, 0], [-20, -262, 34, 10, 4, .2], [-150, 262, 24, 7, 3, 0],
  [520, -420, 170, 55, 26, .5], [-620, 260, 210, 60, 30, .5], [-120, 760, 260, 70, 36, .6], [980, 380, 330, 90, 44, .6], [-980, -560, 300, 80, 46, .5], [330, -1150, 380, 90, 50, .6], [1500, -300, 260, 80, 40, .5]];
// the rift: its middle line and half its width
const RIFT = [[-460, -30, 30], [-330, -26, 26], [-236, -52, 21], [-140, -30, 22], [-60, -52, 25], [22, -8, 27], [96, 44, 24], [150, 126, 22], [236, 176, 24], [330, 168, 30], [470, 214, 40]];
const seg = (x, z) => { let b = 1e9, w = 0, at = 0, run = 0; for (let i = 0; i < RIFT.length - 1; i++) { const p = RIFT[i], q = RIFT[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz, t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / L2), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (d < b) { b = d; w = p[2] + (q[2] - p[2]) * t; at = run + t * Math.sqrt(L2); } run += Math.sqrt(L2); } R[0] = b; R[1] = w; R[2] = at / run; return R; }, R = [0, 0, 0];
export default {
  half: 352, moon: 22000, edge: { out: (x, z) => Math.hypot(x, z) - 296, roof: [60, 78] },
  height(x, z) {
    const r2 = x * x + z * z, r = Math.sqrt(r2), wide = smooth(330, 900, r);
    let h = -9 + 15 * noise(x * .0042, 3, z * .0042) + 6 * noise(x * .011, 9, z * .011) + 1.5 * noise(x * .034, 5, z * .034);
    // tablelands: the high ground is cut off flat, with one step on the way up
    { const m = noise(x * .0063 + 11, 1, z * .0063) + .22 * noise(x * .024, 2, z * .024), e = .16 * smooth(330, 420, r), t = smooth(.18 - e, .25 + e, m) * 17 + smooth(.36 - e, .41 + e, m) * 15; /* outside the volume the ground has a point every five metres and more: nothing steep there */ h += t * (1 - .4 * wide); }
    for (const c of CRATERS) { const dx = x - c[0], dz = z - c[1], q = Math.sqrt(dx * dx + dz * dz) / c[2]; if (q > 2.4) continue; const e = q + .06 * noise(x * .03 + c[0], 4, z * .03); h += e < 1 ? c[4] - (c[3] + c[4]) * (1 - smooth(c[5], 1, e)) : c[4] * Math.exp(-(e - 1) * 4.2) * (1 - smooth(1.8, 2.4, q)); }
    if (r < 640) { seg(x + 7 * noise(x * .02, 7, z * .02), z + 7 * noise(x * .02, 8, z * .02)); const w = R[1], k = R[0] / w, fade = 1 - smooth(430, 600, r); if (k < 1.7) { const deep = 40 + 7 * noise(R[2] * 9, 6, 0), wall = smooth(.62, .92, k) * .62 + smooth(1.02, 1.16, k) * .38; h = h - deep * (1 - wall) * fade; } }
    // the mountains stand beyond the horizon; toward the sun and opposite it the land stays low, so that both skies come down to the ground
    if (r > 380) { const a = Math.atan2(z, x), gap = Math.max(smooth(.30, .92, Math.cos(a - SUNA)), .8 * smooth(.55, .95, Math.cos(a - SUNA - 2.45))), m = ridged(x * .0021 + 5, 2, z * .0021, 4), k = smooth(400, 1000, r); h += k * (1 - gap) * Math.max(0, m - .42) * 520 + k * 12 * noise(x * .008, 12, z * .008); }
    return h - r2 / (2 * this.moon);
  },
  // az: the upright plane the sun moves in (radians from +x toward +z). steps: the hours of the hollow, in degrees
  az: -.72, steps: [14, 11, 8, 4.5], clouds: [[-40, 40, 60, 38], [150, -90, 48, 30], [90, 230, 66, 34]],
};
const SUNA = -.72;
