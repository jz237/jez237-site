// Kerr spacetime in ingoing Kerr–Schild coordinates, double precision.
// Units G = c = M = 1, signature (−,+,+,+), spin about +z.
// State vectors are [t,x,y,z, p_t,p_x,p_y,p_z] with p covariant.

export const rOf = (x, y, z, a) => {
  const b = x * x + y * y + z * z - a * a;
  const d = Math.sqrt(b * b + 4 * a * a * z * z);
  // stable for either sign of b
  return b >= 0 ? Math.sqrt((b + d) / 2) : Math.sqrt((2 * a * a * z * z) / (d - b));
};
export const horizons = (a) => { const s = Math.sqrt(Math.max(0, 1 - a * a)); return [1 + s, 1 - s]; };
export const place = (r, th, ph, a) => {
  const c = Math.cos(ph), s = Math.sin(ph), q = Math.sin(th);
  return [(r * c + a * s) * q, (r * s - a * c) * q, r * Math.cos(th)];
};
export const unplace = (x, y, z, a) => {
  const r = rOf(x, y, z, a);
  return { r, th: Math.acos(Math.max(-1, Math.min(1, z / r))), ph: Math.atan2(y, x) + Math.atan2(a, r) };
};
export const kl = (x, y, z, a) => {
  const r = rOf(x, y, z, a), A = r * r + a * a, D = r ** 4 + a * a * z * z;
  return { r, f: (2 * r ** 3) / D, l: [1, (r * x + a * y) / A, (r * y - a * x) / A, z / r] };
};
export const lower = (k, v) => {
  const s = k.l[0] * v[0] + k.l[1] * v[1] + k.l[2] * v[2] + k.l[3] * v[3];
  return [-v[0] + k.f * s, v[1] + k.f * s * k.l[1], v[2] + k.f * s * k.l[2], v[3] + k.f * s * k.l[3]];
};
export const raise = (k, p) => {
  const s = -p[0] + k.l[1] * p[1] + k.l[2] * p[2] + k.l[3] * p[3];
  return [-p[0] + k.f * s, p[1] - k.f * s * k.l[1], p[2] - k.f * s * k.l[2], p[3] - k.f * s * k.l[3]];
};
export const dot = (k, u, v) => { const w = lower(k, v); return u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3]; };

// Hamilton's equations. The same function carries light and falling bodies.
export function flow(s, a, o) {
  const x = s[1], y = s[2], z = s[3], pt = s[4], px = s[5], py = s[6], pz = s[7];
  const r = rOf(x, y, z, a), r2 = r * r, A = r2 + a * a, D = r2 * r2 + a * a * z * z;
  const f = (2 * r2 * r) / D, lx = (r * x + a * y) / A, ly = (r * y - a * x) / A, lz = z / r;
  const S = -pt + lx * px + ly * py + lz * pz;
  const rx = (r2 * r * x) / D, ry = (r2 * r * y) / D, rz = (r * z * A) / D;
  const fr = (6 * r2) / D - (8 * r2 * r2 * r2) / (D * D), fz = (-4 * r2 * r * a * a * z) / (D * D);
  const K = (x * px + y * py) / A - ((lx * px + ly * py) * 2 * r) / A - (z * pz) / r2;
  const h = 0.5 * S * S, q = f * S;
  o[0] = -pt + q; o[1] = px - q * lx; o[2] = py - q * ly; o[3] = pz - q * lz; o[4] = 0;
  o[5] = h * fr * rx + q * (K * rx + (r * px - a * py) / A);
  o[6] = h * fr * ry + q * (K * ry + (a * px + r * py) / A);
  o[7] = h * (fr * rz + fz) + q * (K * rz + pz / r);
  return o;
}
const N = 8, mk = () => new Float64Array(N);
const k1 = mk(), k2 = mk(), k3 = mk(), k4 = mk(), k5 = mk(), k6 = mk(), k7 = mk(), w = mk();
// one Dormand–Prince 5(4) step; returns the scaled error, result in out
export function dp5(s, h, a, out, tol) {
  flow(s, a, k1);
  for (let i = 0; i < N; i++) w[i] = s[i] + h * (k1[i] / 5);
  flow(w, a, k2);
  for (let i = 0; i < N; i++) w[i] = s[i] + h * ((3 / 40) * k1[i] + (9 / 40) * k2[i]);
  flow(w, a, k3);
  for (let i = 0; i < N; i++) w[i] = s[i] + h * ((44 / 45) * k1[i] - (56 / 15) * k2[i] + (32 / 9) * k3[i]);
  flow(w, a, k4);
  for (let i = 0; i < N; i++) w[i] = s[i] + h * ((19372 / 6561) * k1[i] - (25360 / 2187) * k2[i] + (64448 / 6561) * k3[i] - (212 / 729) * k4[i]);
  flow(w, a, k5);
  for (let i = 0; i < N; i++) w[i] = s[i] + h * ((9017 / 3168) * k1[i] - (355 / 33) * k2[i] + (46732 / 5247) * k3[i] + (49 / 176) * k4[i] - (5103 / 18656) * k5[i]);
  flow(w, a, k6);
  for (let i = 0; i < N; i++) out[i] = s[i] + h * ((35 / 384) * k1[i] + (500 / 1113) * k3[i] + (125 / 192) * k4[i] - (2187 / 6784) * k5[i] + (11 / 84) * k6[i]);
  flow(out, a, k7);
  let e = 0;
  for (let i = 0; i < N; i++) {
    const d = h * ((71 / 57600) * k1[i] - (71 / 16695) * k3[i] + (71 / 1920) * k4[i] - (17253 / 339200) * k5[i] + (22 / 525) * k6[i] - (1 / 40) * k7[i]);
    const q = d / (tol * (1 + Math.max(Math.abs(s[i]), Math.abs(out[i]))));
    e = Math.max(e, Math.abs(q));
  }
  return e;
}
export const grow = (e) => Math.min(4, Math.max(0.15, 0.9 * Math.pow(Math.max(e, 1e-10), -0.2)));

// The guided path: free fall from rest at infinity, L = 0, constant theta.
export function fallU(r, th, a) {
  const c = Math.cos(th), S = r * r + a * a * c * c, Q = Math.sqrt(2 * r * (r * r + a * a));
  return { rdot: -Q / S, ur: (-2 * r) / (2 * r + Q) };
}
export function gradR(x, y, z, a) {
  const r = rOf(x, y, z, a), D = r ** 4 + a * a * z * z;
  return [(r ** 3 * x) / D, (r ** 3 * y) / D, (r * z * (r * r + a * a)) / D];
}
export function fallState(r, th, ph, t, a) {
  const [x, y, z] = place(r, th, ph, a), g = gradR(x, y, z, a), { ur } = fallU(r, th, a);
  return [t, x, y, z, -1, ur * g[0], ur * g[1], ur * g[2]];
}
// Local frame: u, then inward (−r), up (+z), spinward (+phi), orthonormalised in that order.
export function tetrad(X, u, a) {
  const [, x, y, z] = X, k = kl(x, y, z, a), r = k.r;
  // 'inward' is straight at the coordinate centre. This is the choice that reproduces the brief's
  // table (docs/PHYSICS.md records the two alternatives and how they differ).
  const inward = [0, -x, -y, -z];
  const seeds = [inward, [0, 0, 0, 1], [0, -y, x, 0]];
  const e = [u.slice()];
  for (const s of seeds) {
    let v = s.slice();
    for (let pass = 0; pass < 2; pass++)
      for (let j = 0; j < e.length; j++) {
        const c = dot(k, v, e[j]) * (j ? 1 : -1);
        for (let i = 0; i < 4; i++) v[i] -= c * e[j][i];
      }
    const n = Math.sqrt(dot(k, v, v));
    e.push(v.map((q) => q / n));
  }
  return e;
}
// Light arriving from local direction n = [inward, up, spinward]; observed energy 1.
export function arriving(X, e, n, a) {
  const k = kl(X[1], X[2], X[3], a), v = [0, 1, 2, 3].map((i) => e[0][i] - n[0] * e[1][i] - n[1] * e[2][i] - n[2] * e[3][i]);
  return [X[0], X[1], X[2], X[3], ...lower(k, v)];
}
export const spinOf = (s) => s[1] * s[6] - s[2] * s[5]; // L = x p_y − y p_x

// Trace back along a ray. Returns fate 'sky' | 'black' | 'near' and the end state.
export function trace(s0, a, { far = 4000, tol = 1e-10, visit, steps = 6000 } = {}) {
  let s = Float64Array.from(s0), n = new Float64Array(8), h = -0.02 * Math.max(0.2, rOf(s[1], s[2], s[3], a));
  const rp = 1 + Math.sqrt(1 - a * a);
  for (let i = 0; i < steps; i++) {
    const e = dp5(s, h, a, n, tol);
    if (e > 1 || !Number.isFinite(e)) { h *= Number.isFinite(e) ? grow(e) : 0.2; if (Math.abs(h) < 1e-15) return { fate: 'black', s, i }; continue; }
    if (visit && visit(s, n, h)) return { fate: 'stop', s: n, i };
    const q = s; s = n; n = q;
    const r = rOf(s[1], s[2], s[3], a), P = Math.hypot(s[5], s[6], s[7]);
    if (r > far) return { fate: 'sky', s, i };
    if (Math.abs(r - rp) < 1e-3 && P > 3e3) return { fate: 'black', s, i };
    h *= grow(e);
  }
  return { fate: 'black', s, i: steps };
}
// Direction on the far sky: the last bit of bending beyond `far` is first-order.
export function skyDir(s, a) {
  const v = flow(s, a, mk()), m = Math.hypot(v[1], v[2], v[3]), d = [-v[1] / m, -v[2] / m, -v[3] / m];
  const R = Math.hypot(s[1], s[2], s[3]), c = (d[0] * s[1] + d[1] * s[2] + d[2] * s[3]) / R;
  const q = [0, 1, 2].map((i) => s[i + 1] / R - c * d[i]), sn = Math.hypot(...q);
  if (sn > 1e-9) { const w = ((2 / R) * sn) / (1 + c) / sn; for (let i = 0; i < 3; i++) d[i] -= w * q[i]; }
  const L = Math.hypot(...d);
  return d.map((q2) => q2 / L);
}
// Carter's constants, for the exact fate of a ray.
export function constants(s, a) {
  const { r, th } = unplace(s[1], s[2], s[3], a), E = -s[4], L = spinOf(s), st = Math.sin(th), ct = Math.cos(th);
  const ph = Math.atan2(s[2], s[1]) + Math.atan2(a, r), c = Math.cos(ph), q = Math.sin(ph);
  const pth = (r * c + a * q) * ct * s[5] + (r * q - a * c) * ct * s[6] - r * st * s[7];
  return { r, th, E, L, Q: pth * pth + ct * ct * ((L * L) / (st * st) - a * a * E * E) };
}
