// Everything made of paper: baked fibre texture, palette, course materials and the shared craft-paper material.
import { THREE, U, A, gridMask, edgeDistance, fresnel, bump } from '../../view/kit.mjs';
import { Fn, uv, mix, color, float, vec2, vec3, vec4, smoothstep, fract, floor, sin, cos, abs, min, max, dot, clamp, texture, positionWorld, positionLocal, normalWorld, normalWorldGeometry, positionGeometry, normalView, normalLocal, transformNormalToView, attribute, fwidth, sqrt, length, step, uniform, hash, faceDirection, mod, normalize, select } from 'three/tsl';

export const PAL = { cream: 0xf7ecd6, apricot: 0xf6bf8a, coral: 0xe8694a, red: 0xd23a2c, rose: 0xdc7f86, mustard: 0xe9ab3c, teal: 0x2f8f8e, sky: 0x9cc7d2, sage: 0x8fae7f, plum: 0x6f3f63, night: 0x3b3663, kraft: 0xb98455, brass: 0xc99a4a, ink: 0x40394f };
export const SUN = new THREE.Vector3(-0.5, 0.76, 0.38).normalize();
export const sunDir = vec3(SUN.x, SUN.y, SUN.z), glowCol = color(0xff9a52);

// ---------- one small tiling texture carries every paper detail ----------
// r: soft wash (large clouds), g: granulation (pigment settling in the tooth), b: fibres, a: cold-press tooth height
let baked = null;
function bake() {
  const n = 512, d = new Uint8Array(n * n * 4), rnd = (() => { let a = 77; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const lattice = (p) => Float32Array.from({ length: p * p }, rnd), grids = new Map();
  const vn = (x, y, p, k) => { const id = p * 10 + k; let g = grids.get(id); if (!g) grids.set(id, (g = lattice(p))); const fx = (x / n) * p, fy = (y / n) * p, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[(j % p) * p + (i % p)], b = g[(j % p) * p + ((i + 1) % p)], c = g[((j + 1) % p) * p + (i % p)], e = g[((j + 1) % p) * p + ((i + 1) % p)]; return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v; };
  const fib = new Float32Array(n * n); // short curved fibres, wrapped at the borders
  for (let k = 0; k < 900; k++) { let x = rnd() * n, y = rnd() * n, a = rnd() * 6.28; const L = 14 + rnd() * 40, w = (rnd() - 0.5) * 0.09, s = rnd() < 0.5 ? 0.5 : -0.35; for (let i = 0; i < L; i++) { x += Math.cos(a); y += Math.sin(a); a += w; const q = (((Math.floor(y) % n) + n) % n) * n + (((Math.floor(x) % n) + n) % n); fib[q] = s * Math.sin((i / L) * Math.PI); } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const wash = vn(x, y, 3, 0) * 0.45 + vn(x, y, 7, 0) * 0.28 + vn(x, y, 15, 0) * 0.16 + vn(x, y, 31, 0) * 0.11, tooth = vn(x, y, 48, 1) * 0.5 + vn(x, y, 96, 1) * 0.32 + vn(x, y, 190, 1) * 0.18, gran = vn(x, y, 80, 2) * 0.45 + vn(x, y, 160, 2) * 0.35 + rnd() * 0.2, k = (y * n + x) * 4;
    d[k] = 255 * Math.min(1, Math.max(0, (wash - 0.5) * 1.9 + 0.5)); d[k + 1] = 255 * Math.min(1, Math.max(0, (gran - 0.5) * 1.8 + 0.5)); d[k + 2] = 255 * Math.min(1, Math.max(0, 0.5 + fib[y * n + x])); d[k + 3] = 255 * Math.min(1, Math.max(0, (tooth - 0.5) * 1.7 + 0.5));
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export const grainTex = () => (baked ||= bake());
export const grain = (p, scale) => texture(grainTex(), p.mul(scale));

/** Light that has come through the sheet from behind, warmed by the pulp. */
export const through = (base, amount) => { const n = normalWorldGeometry.mul(faceDirection); return base.mul(glowCol).mul(clamp(dot(n, sunDir).negate().mul(0.75).add(0.28), 0, 1).mul(amount)); };

const pick = (h, cols) => { let c = color(cols[0]); cols.slice(1).forEach((x, i) => { c = mix(c, color(x), step((i + 1) / cols.length, h)); }); return c; };

export function courseMaterials(kit, course) {
  // One number per piece, 0..1. The order of assembly arrives interpolated, a hair different in every pixel, so it is turned back into the
  // whole number it was before it is scrambled; otherwise a piece may flicker between two colours.
  const [lo, hi] = course?.orderRange || [0, 100], pieceHash = (k = 1) => fract(sin(floor(A.build.w.mul(hi - lo || 1).add(0.5)).mul(5.51 * k).add(k)).mul(437.58));
  // ---- watercolour sheet, ruled in pencil, folded and flattened again ----
  const sheet = (washes, { base = PAL.cream, wash = 1.0, seedK = 1, creases = 1, rough = 0.93 } = {}) => {
    const p = uv(), g1 = grain(p, 0.021), g2 = grain(p.yx, 0.31), h = pieceHash(seedK), e = edgeDistance(), l = A.local, paint = pick(h, washes);
    const wob = e.add(g1.g.sub(0.5).mul(0.12)).add(g1.r.sub(0.5).mul(0.34)); // where the wash stops, never ruler straight
    const body = smoothstep(0.1, 0.24, wob), pool = smoothstep(0.1, 0.25, wob).mul(smoothstep(0.62, 0.27, wob)); // pigment gathers at the edge of the puddle
    const cloudy = smoothstep(0.12, 0.88, g1.r).mul(0.9).add(0.14).mul(g2.g.mul(0.5).add(0.72));
    let c = mix(color(base), paint, clamp(body.mul(cloudy).mul(wash).add(pool.mul(0.42)), 0, 1)); c = c.mul(g2.b.sub(0.5).mul(0.22).add(1)).mul(g2.a.sub(0.5).mul(0.1).add(1));
    const lead = smoothstep(0.24, 0.66, g2.a.add(g2.g.mul(0.35))), ruled = gridMask(p, float(0.045)).mul(lead.mul(0.42).add(0.3)); c = mix(c, color(PAL.ink), ruled); // pencil skips over the tooth
    const fold = (x) => abs(x), fx = fold(l.x.sub(l.z.mul(0.5))), fy = fold(l.y.sub(l.w.mul(0.5))), rub = max(smoothstep(0.05, 0, fx), smoothstep(0.05, 0, fy)).mul(creases);
    c = mix(c, color(0xfffaf0), rub.mul(0.6)); const deckle = smoothstep(0.075, 0.02, e.add(g2.a.sub(0.5).mul(0.07))); c = mix(c, color(0xfffbf2), deckle.mul(0.9));
    const height = g2.a.mul(0.012).add(fx.min(fy).min(0.9).mul(-0.028 * creases)).add(smoothstep(0, 0.09, e).mul(0.018));
    return kit.mat({ course: true, color: c, rough, bumpHeight: height, bumpStrength: 1, emissive: through(c, 0.1) });
  };
  // ---- the cut edge of layered card: liner, flutes, coloured board, flutes, liner ----
  const strata = () => {
    const l = A.local, x = l.x, y = l.y, D = l.w, h = pieceHash(2.3), g = grain(vec2(x, y), 0.27), top = step(A.face, 1.5), aa = fwidth(y).mul(0.75).add(0.002);
    const band = (a, b) => smoothstep(float(a).sub(aa), float(a).add(aa), y).mul(smoothstep(float(b).add(aa), float(b).sub(aa), y));
    const flute = (a, b, pitch, ph) => { const m = (a + b) / 2, amp = (b - a) / 2 - 0.012, k = 6.28318 / pitch, s = sin(x.mul(k).add(ph)), c0 = cos(x.mul(k).add(ph)), d = abs(y.sub(m).sub(s.mul(amp))).div(sqrt(c0.mul(amp * k).pow(2).add(1))), far = smoothstep(0.1, 0.34, fwidth(x).mul(k / 6.28)); const w = smoothstep(float(0.03).add(aa), float(0.03).sub(aa).max(0), d), under = smoothstep(-0.02, 0.1, y.sub(m).sub(s.mul(amp))); return { m: mix(w, float(0.42), far), under }; };
    const board = pick(h, [PAL.coral, PAL.teal, PAL.mustard, PAL.rose, PAL.night]), kraft = color(0xc4905e).mul(g.g.mul(0.24).add(0.86)), pale = color(0xe9cfa6), hole = mix(color(0x6a3a2a), color(0xa86440), smoothstep(0.2, 0.9, g.r));
    let c = pale; const f1 = flute(0.09, 0.42, 0.74, 0.3), f2 = flute(0.68, 1.0, 0.74, 2.1);
    c = mix(c, mix(hole, kraft.mul(1.12), f1.m), band(0.09, 0.42)); c = mix(c, board.mul(g.a.mul(0.16).add(0.9)), band(0.48, 0.61)); c = mix(c, mix(hole, kraft.mul(1.12), f2.m), band(0.68, 1.0)); c = mix(c, board.mul(0.86), band(1.06, 1.3));
    const lines = band(0.42, 0.435).add(band(0.61, 0.622)).add(band(1.045, 1.06)).add(band(0.074, 0.09)); c = mix(c, color(0x6b3b26), lines.mul(0.55)); c = mix(c, color(0xfffaf0), band(-0.1, 0.05).mul(0.9));
    const under = color(0xd9a878).mul(grain(positionWorld.xz, 0.2).g.mul(0.2).add(0.88)); c = mix(under, c, top); const holes = band(0.09, 0.42).mul(f1.m.oneMinus()).add(band(0.68, 1.0).mul(f2.m.oneMinus())).mul(top);
    return kit.mat({ course: true, color: c, rough: 0.92, emissive: through(c, 0.34).add(color(0xff7a2e).mul(holes.mul(0.05))) });
  };
  // ---- baker's twine ----
  const twine = () => { const p = uv(), s = fract(p.y.mul(5.97).add(p.x.mul(2.6))), k = floor(p.y.mul(5.97).add(p.x.mul(2.6))), str = mod(k, 3), c = mix(color(PAL.red), color(0xfff3df), step(1.5, str)), r = s.sub(0.5), f = grain(vec2(p.x.mul(3), p.y.add(p.x)), 0.9).b; return kit.mat({ course: true, color: c.mul(smoothstep(0, 0.28, s).mul(smoothstep(1, 0.72, s)).mul(0.5).add(0.55)).mul(f.mul(0.3).add(0.85)), rough: 0.8, sheen: 0.5, sheenColor: 0xffd0b0, bumpHeight: sqrt(max(float(0.25).sub(r.mul(r)), 0.001)).mul(0.09), bumpStrength: 0.8 }); };
  // ---- half-pipe: a strip of ruled drawing paper, coral on its outside ----
  const gutter = () => {
    const p = uv(), l = A.local, g1 = grain(p, 0.03), g2 = grain(p.yx, 0.31), rule = smoothstep(0.05, 0.02, abs(fract(p.y).sub(0.5)).sub(0.5).abs()), mid = abs(l.x.sub(l.z.mul(0.5)));
    const lead = g2.a.mul(0.7).add(0.3), dash = smoothstep(0.06, 0.035, mid).mul(step(0.42, fract(p.y.mul(0.5)))); let a = mix(color(PAL.cream), color(0xf2b591), g1.r.mul(smoothstep(0.2, 1.5, mid)).mul(0.9)); a = mix(a, color(PAL.ink), rule.mul(lead).mul(0.5)); a = mix(a, color(PAL.ink), max(smoothstep(0.035, 0.012, abs(mid.sub(1))), 0).mul(lead).mul(0.4)); a = mix(a, color(PAL.red), dash.mul(0.8));
    const pleat = abs(fract(p.y.mul(0.5)).sub(0.5)).mul(2), b = mix(color(PAL.coral), color(PAL.apricot), pleat.mul(0.6)).mul(g2.g.mul(0.2).add(0.88)), c = mix(b, a, step(0, faceDirection)).mul(g2.b.sub(0.5).mul(0.2).add(1));
    return kit.mat({ course: true, side: THREE.DoubleSide, color: c, rough: 0.9, emissive: through(c, 0.42), bumpHeight: g2.a.mul(0.012), bumpStrength: 1 });
  };
  // ---- painted card (rulers, planes, stamps use custom models; this is for anything left over) ----
  const card = (c, o = {}) => { const g = grain(uv(), 0.27); return kit.mat({ course: true, color: color(c).mul(g.g.mul(0.18).add(0.9)).mul(g.b.sub(0.5).mul(0.2).add(1)), rough: 0.88, ...o }); };
  // ---- wooden school ruler, used for the long bridge ----
  const ruler = () => {
    const l = A.local, W = l.z, D = l.w, x = l.x, y = l.y, g = grain(vec2(x.mul(0.12), y.mul(1.6)), 0.35), g2 = grain(vec2(x.mul(0.05), y.mul(3)), 0.6), top = step(A.face, 0.5), e = min(y, D.sub(y)), tick = (per, len2, w) => { const d = abs(fract(x.div(per).add(0.5)).sub(0.5)).mul(per); return smoothstep(float(w).add(fwidth(x)), float(w).sub(fwidth(x).mul(0.5)).max(0), d).mul(step(e.sub(0.1), len2)).mul(step(0.08, e)); };
    let c = mix(color(0xe7b56c), color(0xb97a37), g.r.mul(0.7).add(g2.g.mul(0.3))); c = mix(c, color(PAL.night), max(max(tick(1, 0.62, 0.022), tick(0.5, 0.42, 0.016)), tick(0.1, 0.24, 0.009)).mul(0.85)); c = mix(c, color(PAL.ink), smoothstep(0.03, 0.012, abs(fract(x.add(0.5)).sub(0.5))).mul(0.22)); c = mix(c, color(PAL.red), smoothstep(0.045, 0.03, abs(e.sub(0.045))).mul(0.8));
    return kit.mat({ course: true, color: mix(color(0xa86a30).mul(g2.g.mul(0.3).add(0.8)), c, top), rough: 0.42, coat: 0.5, coatRough: 0.25 });
  };
  const target = () => { const l = A.local, q = max(abs(l.x.sub(l.z.mul(0.5))), abs(l.y.sub(l.w.mul(0.5)))), h = l.z.mul(0.5), k = floor(h.sub(q).div(0.32)), fr = fract(h.sub(q).div(0.32)), g = grain(uv(), 0.29), c = mix(color(PAL.mustard), color(PAL.coral), mod(k, 2)); const m = mix(c, color(0xfff4dd), step(4, k)); return kit.mat({ course: true, color: m.mul(g.g.mul(0.16).add(0.9)).mul(smoothstep(0, 0.16, fr).mul(0.22).add(0.78)), rough: 0.8, bumpHeight: abs(fr.sub(0.5)).mul(mod(k, 2).mul(2).sub(1)).mul(0.14), emissive: m.mul(0.12) }); };
  return {
    floor: sheet([0xf3b98d, 0xf0a7a0, 0xf2cd86, 0xeab4b6]), floor2: sheet([0x8fc3cd, 0x93bfc4, 0xa7c9b6], { seedK: 1.7, wash: 0.95 }), ramp: sheet([0xea8260, 0xe98a5a], { base: 0xfbe3c6, seedK: 3.1, wash: 1.05, creases: 0 }),
    channel: gutter(), wall: card(PAL.teal), rail: twine(), side: strata(), accent: ruler(), metal: kit.mat({ course: true, color: PAL.brass, metal: 1, rough: 0.3 }), glass: kit.mat({ course: true, color: 0xdff0f2, opacity: 0.3, rough: 0.05, side: THREE.DoubleSide }), ice: card(0xd6f3ff, { rough: 0.1 }), sticky: card(PAL.sage), bouncy: target(),
  };
}

/** Craft paper for anything folded with fold.mjs: colour per vertex, fibres from the texture, light through thin sheets.
 *  motion(p, fx) may return a moved local position (fx = the aFx attribute). */
export function craft(kit, { thin = 0.6, rough = 0.88, motion = null, side = THREE.DoubleSide, tint = null, xray = true, emissive = null, coat = 0, detail = 0.33, course = false, flat = false } = {}) {
  const v = attribute('color', 'vec3'), g = grain(uv(), detail); let c = v.mul(g.g.mul(0.16).add(0.92)).mul(g.b.sub(0.5).mul(0.24).add(1)).mul(g.a.sub(0.5).mul(0.12).add(1)); if (tint) c = tint(c);
  let glow = through(c, thin); if (emissive) glow = glow.add(emissive(c));
  const m = kit.mat({ color: c, rough, side, emissive: glow, xray, coat, course, flat }); if (motion) m.positionNode = motion(positionLocal, attribute('aFx', 'vec4')); return m;
}
