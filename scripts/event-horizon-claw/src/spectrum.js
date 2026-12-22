// Colour from physics: CIE 1931 (multi-lobe fit, Wyman et al. 2013), Planck's law, linear Rec.2020.
const lobe = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
export const cie = (l) => [
  1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
  0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
  1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8)];
export const XYZ2020 = [[1.7166512, -0.3556708, -0.2533663], [-0.6666844, 1.6164812, 0.0157685], [0.0176399, -0.0427706, 0.9421031]];
export const mul = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const c2 = 1.438777e7; // nm K
export const planck = (l, T) => 1e14 / (l ** 5 * Math.expm1(Math.min(700, c2 / (l * T))));
export function blackbody(T) { const s = [0, 0, 0]; for (let l = 360; l <= 830; l += 5) { const b = planck(l, T), c = cie(l); for (let i = 0; i < 3; i++) s[i] += b * c[i] * 5; } return s; }
const Y0 = blackbody(6000)[1]; // luminance unit: a 6000 K surface
export const bbRGB = (T) => mul(XYZ2020, blackbody(T).map((q) => q / Y0));
// Planck table: chroma (rgb / luminance) and log2 luminance against log2 T
export const BB = { lo: Math.log2(300), hi: Math.log2(3e6), n: 1024 };
export function planckTable() {
  const d = new Float32Array(BB.n * 4);
  for (let i = 0; i < BB.n; i++) { const T = 2 ** (BB.lo + ((BB.hi - BB.lo) * i) / (BB.n - 1)), x = blackbody(T), Y = Math.max(x[1], 1e-300), c = mul(XYZ2020, x.map((q) => q / Y)); d.set([c[0], c[1], c[2], Math.max(-60, Math.log2(Y / Y0))], i * 4); }
  return d;
}
// Line table: response to a narrow line of unit power at wavelength λ (thermal/turbulent width kept)
export const LN = { lo: 360, hi: 800, n: 1024 };
export function lineTable(width = 3) {
  const d = new Float32Array(LN.n * 4);
  for (let i = 0; i < LN.n; i++) { const l0 = LN.lo + ((LN.hi - LN.lo) * i) / (LN.n - 1), s = [0, 0, 0]; let w = 0; for (let k = -6; k <= 6; k++) { const q = Math.exp(-0.5 * (k / 2) ** 2), c = cie(l0 + (k * width) / 2); w += q; for (let j = 0; j < 3; j++) s[j] += q * c[j]; } const edge = Math.min(1, (l0 - LN.lo) / 20, (LN.hi - l0) / 40); d.set([...mul(XYZ2020, s.map((q) => (q / w) * Math.max(0, edge))), 0], i * 4); }
  return d;
}
export const spectrumGLSL = /* glsl */ `
uniform sampler2D tSpec; // row 0: Planck, row 1: lines
vec3 bb(float T){ float u=(log2(max(T,1.))-${BB.lo.toFixed(6)})/${(BB.hi - BB.lo).toFixed(6)}; vec4 q=textureLod(tSpec,vec2(clamp(u,0.,1.)*${((BB.n - 1) / BB.n).toFixed(8)}+${(0.5 / BB.n).toFixed(8)},.25),0.); return q.rgb*exp2(q.a)*step(0.,u); }
vec3 line(float l){ float u=(l-${LN.lo}.)/${LN.hi - LN.lo}.; return u<=0.||u>=1.?vec3(0.):textureLod(tSpec,vec2(u*${((LN.n - 1) / LN.n).toFixed(8)}+${(0.5 / LN.n).toFixed(8)},.75),0.).rgb; }
`;
