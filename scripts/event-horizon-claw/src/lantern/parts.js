// Lantern 8, part by part. Metres, origin at the centre of the glass, +Y up, front is +Z.
// Azimuth phi is measured from +Z toward +X.
import { Builder, profile, circle, rrect, spline, wallFrame, studFrame, at, vec } from './build.js';
const { PI, sin, cos, exp, hypot, max, min, sqrt, abs } = Math, D = PI / 180;

export const DIM = {
  glassOut: [0.046, 0.0735], glassIn: [0.0425, 0.0692], glassY: 0, glassYIn: 0.0002, neck: 0.0525, // ellipsoid half axes (radius, height), centres
  wireR: 0.0016, wireAt: 0.0543, wirePhi: [-40, 50, 140, -130].map((a) => a * D), ringR: 0.0573, ringY: -0.0235, ringW: 0.00125,
  stampPhi: 7 * D, stampY: -0.0892, fontR: 0.0555, hingePhi: 24 * D, solderPhi: -40 * D, thumbPhi: -9 * D, thumbY: 0.0285, seamPhi: 63 * D,
  filR: 0.00016, filC: [0, 0.0045, 0], filLen: 0.078,
};
// material ids understood by the shader
export const MAT = { TURNED: 0, WIRE: 1, FILED: 2, SOLDER: 3, SOOTY: 4, PORCELAIN: 5, WOOD: 6, STEEL: 7 };
const M = MAT;

const dent = (c, rad, dep) => (p) => { const d = hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / rad; return d < 1.6 ? (d < 1 ? -dep * (1 - d * d) ** 2 : 0) + dep * 0.1 * exp(-(((d - 1.08) / 0.22) ** 2)) : 0; };
const field = (...a) => (p, n, f) => { let h = 0; for (const q of a) h += q(p, n, f); return h; };
const oval = (a, k, o) => (p, n, f) => a * sin(k * f + o);

// tin: the solder mesh shipped in assets (tools/lantern/solder.mjs). Its topology is too sensitive to rounding to rebuild per browser.
export function buildBrass(detail, tin) {
  const hi = detail === 'high', b = new Builder(), seg = hi ? 176 : 64, step = hi ? 0.0022 : 0.006, da = hi ? 0.27 : 0.6, W = (k) => hi ? k : max(5, Math.round(k * 0.5)), rs = hi ? 14 : 8;
  const P = (pts, closed = false) => profile(pts, { step, da, closed }), L = (pts, o = {}) => b.lathe(P(pts, o.closed), { ...o, seg: o.seg ? W(o.seg) : seg });
  const R = (deg, r, y) => at(deg * D, r, y);

  // ---- base -------------------------------------------------------------------------------
  // font: foot, wall (the 8 lives here), shoulder
  L([[0, -0.1183], [0.030, -0.1183, 0.001], [0.0335, -0.1200, 0.002], [0.0560, -0.1206, 0.002], [0.0590, -0.1245, 0.0011], [0.0622, -0.1245, 0.0014], [0.0624, -0.1212, 0.0013], [0.0606, -0.1196, 0.0012], [0.0580, -0.1130, 0.012], [0.0561, -0.1072, 0.0022], [0.0577, -0.1066, 0.0008], [0.0579, -0.1046, 0.0009], [0.0559, -0.1038, 0.0005], [DIM.fontR, -0.1026, 0.0007], [DIM.fontR, -0.0765, 0.0008], [0.0563, -0.0757, 0.0005], [0.0565, -0.0741, 0.0008], [0.0552, -0.0731, 0.0005], [0.0535, -0.0716, 0.0018], [0.0500, -0.0704, 0.0008], [0.0482, -0.0704]],
    { mat: [M.TURNED, 1], disp: hi ? field(dent(R(-66, 0.0555, -0.088), 0.0075, 0.0008), dent(R(38, 0.0605, -0.1185), 0.006, 0.0007), dent(R(-14, 0.0571, -0.1105), 0.0042, 0.0004), dent(R(160, 0.0555, -0.09), 0.012, 0.0011), oval(0.00007, 2, 0.4)) : null });
  // pierced air gallery
  b.pierced({ r: 0.0497, y0: -0.0708, y1: -0.0588, n: hi ? 30 : 30, hole: { a: 0.0021, l: 0.0012 }, per: hi ? 28 : 12, rings: hi ? 3 : 1, mat: [M.TURNED, 2], back: [M.SOOTY], phase: 0.05 });
  L([[0.0312, -0.0708], [0.0312, -0.0580]], { mat: [M.SOOTY, 0, 170], seg: 72 }); // draught tube behind the gallery
  // plate with rolled rim and the glass seat collar (one spinning)
  L([[0.0470, -0.0594], [0.0545, -0.0596, 0.0004], [0.0554, -0.0600, 0.0006], [0.0580, -0.0600, 0.0012], [0.0580, -0.0565, 0.0012], [0.0405, -0.0565, 0.0016], [0.0386, -0.0545, 0.0012], [0.0376, -0.0497, 0.0007], [0.0369, -0.0487, 0.00055], [0.0357, -0.0489, 0.0005], [0.0351, -0.0505, 0.0005], [0.0349, -0.0560, 0.0005], [0.0330, -0.0566]], { mat: [M.TURNED, 3], disp: hi ? dent(R(12, 0.050, -0.0565), 0.004, 0.0003) : null });
  // burner deck, socket and porcelain
  L([[0.0352, -0.0572], [0.0352, -0.0545, 0.0004], [0.0290, -0.0538, 0.002], [0.0170, -0.0530, 0.003], [0.0152, -0.0500, 0.0008], [0.0156, -0.0484, 0.0006], [0.0143, -0.0474, 0.0006], [0.0138, -0.0440, 0.0005], [0.0128, -0.0432, 0.0005], [0.0100, -0.0430]], { mat: [M.TURNED, 8, 90], seg: 120 });
  L([[0.0110, -0.0436], [0.0112, -0.0400, 0.0008], [0.0098, -0.0385, 0.0012], [0.0092, -0.0352, 0.0009], [0.0060, -0.0345, 0.0006], [0, -0.0343]], { mat: [M.PORCELAIN], seg: 90 });

  // ---- cage -------------------------------------------------------------------------------
  // top ring: glass seat above, hinge and bail carrier outside
  L([[0.0349, 0.0502], [0.0351, 0.0494, 0.0004], [0.0357, 0.0479, 0.0005], [0.0369, 0.0477, 0.00055], [0.0376, 0.0487, 0.0007], [0.0386, 0.0524, 0.0014], [0.0540, 0.0531, 0.0009], [0.0556, 0.0524, 0.0006], [0.0563, 0.0530, 0.0006], [0.0563, 0.0612, 0.0005], [0.0545, 0.0616, 0.0004], [0.0349, 0.0600, 0.0008]], { closed: true, mat: [M.TURNED, 4], disp: hi ? oval(0.00004, 2, 2) : null });
  const wr = DIM.wireR, ra = DIM.wireAt;
  DIM.wirePhi.forEach((f, k) => {
    const pts = []; const n = W(72); for (let i = 0; i <= n; i++) { const t = i / n, y = -0.0592 + 0.1128 * t; pts.push(at(f + 0.006 * sin(5 * t + k * 2), ra + 0.0007 * sin(PI * t) + 0.00018 * sin(9 * t + k * 1.7), y)); }
    b.sweep(pts, circle(wr, W(30)), { mat: [M.WIRE, 10 + k], bevel: 0.0004 });
    for (const top of [0, 1]) { // small brazed fillets where the wire enters the plates
      const y = top ? 0.0529 : -0.0565, s = top ? -1 : 1; b.f = { X: [1, 0, 0], Y: [0, s, 0], Z: [0, 0, s], O: at(f + 0.006 * sin(5 * top + k * 2), ra, y) };
      if (!(k === 0 && !top)) L([[wr + 0.0019, -0.0004], [wr + 0.0017, 0.00008, 0.0004], [wr + 0.0006, 0.0004, 0.0012], [wr + 0.0001, 0.0015, 0.0008], [wr - 0.0004, 0.0021]], { mat: [M.TURNED, 20, 120], seg: 40 }); b.f = null;
    }
  });
  // horizontal guard ring lashed to the uprights
  { const n = hi ? 160 : 64, pts = []; for (let i = 0; i <= n; i++) { const f = 2 * PI * i / n; pts.push(at(f, DIM.ringR + 0.00012 * sin(3 * f), DIM.ringY + 0.0003 * sin(2 * f + 1))); } pts[n] = pts[0].slice(); b.sweep(pts, circle(DIM.ringW, W(16)), { closed: true, up: [0, 1, 0], mat: [M.WIRE, 30] }); }
  DIM.wirePhi.forEach((f, k) => {
    const r0 = (ra + 0.0006 + DIM.ringR) / 2, F = wallFrame(f, r0, DIM.ringY + 0.0003 * sin(2 * f + 1)), w = 0.00036, turns = hi ? 3 : 2; b.f = F;
    for (const s of [1, -1]) { const pts = [], n = turns * W(20); for (let i = 0; i <= n; i++) { const t = i / n, a = 2 * PI * turns * t + k, h = 0.00262 + w, d = 0.00305 + w, off = (t - 0.5) * turns * 0.00078 + 0.00005 * sin(a * 3), q = Math.pow(abs(cos(a)), 0.75) * Math.sign(cos(a)) * d, z = Math.pow(abs(sin(a)), 0.75) * Math.sign(sin(a)) * (h + (s > 0 ? 0.0003 : 0)); pts.push([(q + off * 1) * 0.7071, (q * s - off * s) * 0.7071, z]); } b.sweep(pts, circle(w, W(8)), { mat: [M.WIRE, 40 + k], bevel: 0.0001 }); }
    // twisted tail
    const tail = []; for (let i = 0; i <= W(24); i++) { const t = i / W(24); tail.push([-0.0027 - 0.0022 * t, -0.0016 - 0.0008 * t + 0.0004 * sin(t * 16), 0.0026 - 0.0012 * t + 0.0004 * cos(t * 16)]); } b.sweep(tail, circle(w, W(8)), { mat: [M.WIRE, 44 + k], bevel: 0.0001 }); b.f = null;
  });

  // ---- lid, chimney, cap --------------------------------------------------------------------
  const lidD = hi ? field(dent(R(-27, 0.0500, 0.0800), 0.0085, 0.0011), dent(R(58, 0.0440, 0.0835), 0.005, 0.0005), dent(R(-150, 0.05, 0.08), 0.01, 0.001), oval(0.00005, 2, 1.1)) : null;
  L([[0.0535, 0.0640], [0.0540, 0.0622, 0.0004], [0.0562, 0.0621, 0.0005], [0.0563, 0.0722, 0.0006], [0.0574, 0.0729, 0.0006], [0.0575, 0.0744, 0.0008], [0.0560, 0.0752, 0.0006], [0.0520, 0.0790, 0.012], [0.0400, 0.0842, 0.014], [0.0335, 0.0892, 0.006], [0.0325, 0.0912, 0.0008], [0.0330, 0.0926, 0.0008], [0.0318, 0.0938, 0.0006], [0.0300, 0.0940]], { mat: [M.TURNED, 5], disp: lidD });
  L([[0.0308, 0.0930], [0.0322, 0.0888, 0.004], [0.0390, 0.0832, 0.012], [0.0510, 0.0780, 0.01], [0.0535, 0.0745, 0.002], [0.0540, 0.0625]].map(([r, y, f]) => [r - 0.0006, y, f]), { mat: [M.SOOTY, 0, 200], seg: 96 });
  b.pierced({ r: 0.0308, y0: 0.0930, y1: 0.1108, n: 14, hole: { a: 0.0036, l: 0.0040 }, per: hi ? 52 : 20, rings: hi ? 5 : 1, mat: [M.TURNED, 6, 40], back: [M.SOOTY, 0, 220], phase: 0.11 });
  L([[0.0290, 0.1098], [0.0312, 0.1098, 0.0004], [0.0326, 0.1106, 0.0007], [0.0326, 0.1120, 0.0007], [0.0318, 0.1130, 0.0006], [0.0350, 0.1131, 0.002], [0.0392, 0.1118, 0.0010], [0.0410, 0.1122, 0.0009], [0.0411, 0.1138, 0.0010], [0.0390, 0.1148, 0.0012], [0.0300, 0.1188, 0.016], [0.0130, 0.1222, 0.006], [0.0085, 0.1240, 0.002], [0.0060, 0.1252, 0.0012], [0.0056, 0.1268, 0.0012], [0.0078, 0.1288, 0.0024], [0.0070, 0.1322, 0.0030], [0, 0.1330]], { mat: [M.TURNED, 7], disp: hi ? field(dent(R(21, 0.0330, 0.1172), 0.0085, 0.0005), dent(R(-70, 0.04, 0.1135), 0.005, 0.0008)) : null });
  L([[0, 0.1130], [0.0290, 0.1105]], { mat: [M.SOOTY, 0, 230], seg: 64 });

  // ---- hinge: two rolled leaves on a peened pin -----------------------------------------------
  const strap = (pts, w, t, o = {}) => b.sweep(pts, rrect(w, t, o.r ?? 0.00016, hi ? 3 : 1, hi ? 8 : 2), { up: null, bevel: o.bevel ?? 0.00016, mat: o.mat ?? [M.FILED, 50], ...o.sw });
  {
    b.f = wallFrame(DIM.hingePhi, 0.0563, 0.0618); const r = 0.0563;
    b.bend = (p) => { const w = min(1, max(0, (abs(p[1]) - 0.0012) / 0.0022)); return [p[0], p[1], p[2] - p[0] * p[0] / (2 * r) * w * w * (3 - 2 * w)]; };
    const t = 0.0012, rc = 0.0016, zc = t / 2 + rc, kw = 0.0030, gap = 0.00017, full = 5 * kw + 4 * gap;
    for (const s of [1, -1]) { // s=1 upper leaf, -1 lower leaf
      const ys = (y) => y * s, plate = []; const len = s > 0 ? 0.0092 : 0.0080, n = W(30); for (let i = 0; i <= n; i++) plate.push([0, ys(len - (len - 0.0024) * i / n), t / 2]);
      b.sweep(plate, rrect(full, t, 0.00018, hi ? 3 : 1, hi ? 40 : 3), { up: () => [0, 0, 1], bevel: 0.00018, mat: [M.FILED, s > 0 ? 50 : 51, 0] });
      for (let k = 0; k < 5; k++) if ((k % 2 === 0) === (s < 0)) { // knuckle fingers: straight, then rolled about the pin
        const x = (k - 2) * (kw + gap), pts = [], ups = []; for (let i = 0; i <= 3; i++) { pts.push([x, ys(0.0030 - 0.0030 * i / 4), t / 2]); ups.push([0, 0, 1]); }
        const m = W(30), a1 = 318 * D; for (let i = 0; i <= m; i++) { const a = a1 * i / m, dy = -s * sin(a), dz = -cos(a); pts.push([x, dy * rc, zc + dz * rc]); ups.push([0, -dy, -dz]); }
        b.sweep(pts, rrect(kw, t, 0.00020, hi ? 3 : 1, hi ? 5 : 2), { up: (i) => ups[i], bevel: 0.0001, mat: [M.FILED, 52 + k, 20] });
      }
    }
    b.bend = null; const pin = b.f; b.f = { X: pin.Y, Y: pin.X, Z: pin.Z.map((v) => -v), O: vec.add(pin.O, pin.Z, zc) };
    L([[0, -0.00915], [0.0011, -0.0091, 0.0005], [0.00155, -0.0085, 0.0004], [0.00098, -0.0081, 0.0002], [0.00098, 0.0081, 0.0002], [0.0016, 0.0085, 0.0004], [0.0012, 0.0092, 0.0005], [0, 0.0093]], { mat: [M.STEEL, 60], seg: 28 });
    for (const s of [1, -1]) for (const x of [-0.0048, 0.0048]) { const f = DIM.hingePhi + x / r, sg = s > 0 ? 0.0068 : -0.0053; b.f = studFrame(f, r + 0.00125, 0.0618 + sg); L([[0.00185, -0.0004], [0.00180, 0.0002, 0.0003], [0.0012, 0.00072, 0.0009], [0, 0.0009]], { mat: [M.STEEL, 61 + (x > 0) + s, 0], seg: 28, disp: (p, n) => 0.00004 * sin(p[0] * 5200 + x * 9e3) * cos(p[2] * 4100 + s) }); } b.f = null;
  }
  // latch, opposite the hinge
  {
    b.f = wallFrame(DIM.hingePhi + PI, 0.0563, 0.0618); strap(spline([[0, 0.0088, 0.0007], [0, 0.004, 0.0007], [0, 0.001, 0.0016], [0, -0.0035, 0.0034], [0, -0.0062, 0.0030], [0, -0.0086, 0.0018], [0, -0.0106, 0.0030], [0, -0.0118, 0.0052]], W(8)), 0.0075, 0.0009, { mat: [M.FILED, 70], sw: { up: () => [0, 0, 1] } });
    b.f = studFrame(DIM.hingePhi + PI, 0.0563, 0.0618 - 0.0052); L([[0.0024, -0.0004], [0.0023, 0.0006, 0.0004], [0.0013, 0.0010, 0.0004], [0.0013, 0.0040, 0.0003], [0.0026, 0.0044, 0.0004], [0.0024, 0.0056, 0.0006], [0, 0.0062]], { mat: [M.STEEL, 71], seg: 32 });
    b.f = studFrame(DIM.hingePhi + PI, 0.0563 + 0.0011, 0.0618 + 0.0062); L([[0.0019, -0.0004], [0.0018, 0.0003, 0.0003], [0.0010, 0.0008, 0.0008], [0, 0.0010]], { mat: [M.STEEL, 72], seg: 28 }); b.f = null;
  }

  // ---- bail: riveted ears, wire, turned wooden grip ---------------------------------------------
  const pv = 0.0572, xe = 0.0594, tilt = 15 * D, H = 0.150, er = 0.0037, br = 0.0015;
  for (const s of [1, -1]) {
    b.f = studFrame(s * PI / 2, 0.0563, pv); L([[0.0046, -0.0008], [0.0045, 0.0006, 0.0004], [0.0036, 0.0013, 0.0004], [0.0021, 0.0014, 0.0003], [0.0021, 0.0047, 0.0002], [0.0036, 0.0049, 0.0003], [0.0036, 0.0060, 0.0005], [0.0020, 0.0070, 0.0010], [0, 0.0073]], { mat: [M.TURNED, 80 + s, 110], seg: 56 }); b.f = null;
  }
  {
    const pts = [], pl = (h, z, x) => [x, pv + h * cos(tilt) - z * sin(tilt), -h * sin(tilt) - z * cos(tilt)], half = [];
    const n = W(34); for (let i = 0; i <= n; i++) { const a = -292 * D * (1 - i / n); half.push([er * sin(a), er * cos(a), xe]); }
    // straight side, corner, top
    const s0 = half[half.length - 1]; for (let i = 1; i <= W(20); i++) { const t = i / W(20), h = s0[0] + (0.130 - s0[0]) * t, j = exp(-h / 0.006); half.push([h, s0[1] * j, xe + 0.0008 * sin(PI * t) + 0.0003 * sin(13 * t)]); }
    const cr = 0.020; for (let i = 1; i <= W(14); i++) { const a = PI / 2 * i / W(14); half.push([0.130 + cr * sin(a), 0, xe - cr * (1 - cos(a))]); }
    half.push([H, 0, 0.034], [H, 0, 0.02]);
    const wob = (h, z, x, k) => pl(h, z + 0.0005 * sin(h * 60 + k), x); for (const [h, z, x] of half) pts.push(wob(h, z, x, 1)); pts.push(pl(H, 0, 0)); for (const [h, z, x] of half.slice().reverse()) pts.push(wob(h, z, -x, 3));
    b.sweep(pts, circle(br, W(16)), { mat: [M.WIRE, 90], bevel: 0.0005 });
    const c = pl(H, 0, 0), Y = [1, 0, 0], X = [0, -cos(tilt), sin(tilt)]; b.f = { X, Y, Z: vec.cross(X, Y), O: c };
    L([[0.0018, -0.0310], [0.0042, -0.0312, 0.0008], [0.0050, -0.0300, 0.0010], [0.0050, -0.0288, 0.0006], [0.0045, -0.0282, 0.0004], [0.0055, -0.0262, 0.003], [0.0066, -0.0120, 0.03], [0.0068, 0, 0.05], [0.0066, 0.0120, 0.03], [0.0055, 0.0262, 0.003], [0.0045, 0.0282, 0.0004], [0.0050, 0.0288, 0.0006], [0.0050, 0.0300, 0.0010], [0.0042, 0.0312, 0.0008], [0.0018, 0.0310]], { mat: [M.WOOD, 91], seg: 64 });
    for (const s of [1, -1]) L([[0.0015, s * 0.0322 - 0.0008], [0.0041, s * 0.0322 - 0.0008, 0.0003], [0.0041, s * 0.0322 + 0.0006, 0.0004], [0.0015, s * 0.0322 + 0.0009]], { mat: [M.TURNED, 92 + s, 60], seg: 40 }); b.f = null;
  }

  // ---- switch key on the font -------------------------------------------------------------------
  { const f = 101 * D; b.f = studFrame(f, 0.0553, -0.0855); const tri = (x) => abs(((x / (2 * PI)) % 1 + 1) % 1 - 0.5) * 2;
    L([[0.0058, -0.0006], [0.0057, 0.0008, 0.0005], [0.0036, 0.0016, 0.0008], [0.0030, 0.0034, 0.0006], [0.0018, 0.0038, 0.0003], [0.0018, 0.0082, 0.0003], [0.0040, 0.0084, 0.0003], [0.0044, 0.0092, 0.0004]], { mat: [M.TURNED, 95, 30], seg: 56 });
    L([[0.0020, 0.0090], [0.0078, 0.0090, 0.0006], [0.0084, 0.0096, 0.0005], [0.0084, 0.0122, 0.0005], [0.0078, 0.0129, 0.0006], [0.0042, 0.0126, 0.0010], [0.0026, 0.0134, 0.0010], [0, 0.0137]], { mat: [M.TURNED, 96, 30], seg: hi ? 336 : 96, disp: hi ? (p, n, a) => { const r = hypot(p[0], p[2]), w = max(0, 1 - (0.0084 - r) / 0.0006); return -0.00034 * w * tri(a * 42) ** 2; } : null }); b.f = null; }

  // ---- the repair -------------------------------------------------------------------------------
  b.mesh(tin.P, tin.N, tin.I, [M.SOLDER, 100]);
  return b;
}

// Filament: a hairpin of carbon with one curl, and its leads
export function filamentPath() {
  const p = [[-0.0036, -0.0215, 0.0002], [-0.0044, -0.0150, 0.0001], [-0.0040, -0.0080, -0.0003], [-0.0018, -0.0022, -0.0007], [0.0014, 0.0022, -0.0008]];
  const c = [0.0002, 0.0086], r = 0.0050; for (let i = 0; i <= 9; i++) { const a = (-38 + 256 * i / 9) * D; p.push([c[0] + r * cos(a), c[1] + r * 1.12 * sin(a), -0.0007 + 0.0015 * i / 9]); }
  p.push([-0.0012, 0.0022, 0.0009], [0.0020, -0.0022, 0.0007], [0.0042, -0.0080, 0.0003], [0.0045, -0.0150, 0], [0.0036, -0.0215, -0.0002]); return p;
}
export function buildLeads(detail = 'high') { // drawn with the brass, kept out of its bake
  const b = new Builder(), k = detail === 'high' ? 8 : 6; b.f = null;
  for (const s of [1, -1]) b.sweep(spline([[s * 0.0030, -0.0350, 0], [s * 0.0031, -0.0290, 0], [s * 0.0037, -0.0240, 0], [s * 0.0036, -0.0212, 0]], 6), circle(0.00021, k), { mat: [MAT.STEEL, 110], bevel: 0.00005 });
  const hook = [[0, -0.0350, -0.0012], [0.0002, -0.0200, -0.0022], [0, 0, -0.0026], [0.0002, 0.0120, -0.0022], [0.0002, 0.0148, -0.0010], [0.0002, 0.0148, 0.0004], [0.0002, 0.0137, 0.0007]]; b.sweep(spline(hook, 8), circle(0.00009, k), { mat: [MAT.STEEL, 111], bevel: 0.00002 });
  return b;
}
export function buildFilament(detail = 'high') { const b = new Builder(); b.sweep(spline(filamentPath(), detail === 'high' ? 10 : 5), circle(DIM.filR, detail === 'high' ? 8 : 5), { mat: [0] }); return b; }
export function buildBulb(detail = 'high') { const b = new Builder(); b.lathe(profile([[0.0062, -0.0350], [0.0076, -0.0325, 0.003], [0.0090, -0.0240, 0.012], [0.0128, -0.0030, 0.03], [0.0125, 0.0100, 0.016], [0.0060, 0.0235, 0.012], [0.0018, 0.0262, 0.003], [0.0012, 0.0290, 0.001], [0, 0.0295]], { step: 0.0012, da: 0.1 }), { seg: detail === 'high' ? 64 : 32 }); return b; }
export function buildGlobe(detail = 'high') { // outer skin only; the wall and everything behind it is traced in the shader
  const b = new Builder(), [a, h] = DIM.glassOut, n = detail === 'high' ? 56 : 32, pr = []; let s = 0; for (let i = 0; i <= n; i++) { const y = -DIM.neck + 2 * DIM.neck * i / n, v = (y - DIM.glassY) / h, r = a * sqrt(1 - v * v); const nn = [r / (a * a), (y - DIM.glassY) / (h * h)], l = hypot(...nn); if (i) s += hypot(r - pr[i - 1].r, y - pr[i - 1].y); pr.push({ r, y, nr: nn[0] / l, ny: nn[1] / l, s }); } b.lathe(pr, { seg: detail === 'high' ? 128 : 64 }); return b;
}
