// Everything the course is made of: marquetry, baize, ply, lacquer, steel, and walls of painted toy blocks.
import { THREE, U, A, gridMask, checker, edgeDistance, fresnel } from '../../view/kit.mjs';
import { Fn, uv, vec2, vec3, float, color, mix, smoothstep, step, floor, fract, abs, max, min, mod, round, length, dot, sin, cos, atan, clamp, select, hash, texture, mx_noise_float, positionWorld, positionGeometry, normalGeometry, instanceIndex, fwidth, attribute } from 'three/tsl';

export const PAINT = { red: 0xac4030, blue: 0x456f8d, ochre: 0xd29c40, sage: 0x76946c, cream: 0xe9dcbc, terra: 0xc07a52 };
const h1 = (x) => hash(x.add(4096).mul(13).floor()); // stable per integer-ish seed
export const nse = mx_noise_float;
// palette lookup with a 0..1 key
const pick = (k, list) => { let c = color(list[0]); for (let i = 1; i < list.length; i++) c = mix(c, color(list[i]), step(i / list.length, k)); return c; };
export const paints = (k) => pick(k, [PAINT.red, PAINT.blue, PAINT.ochre, PAINT.sage, PAINT.cream, PAINT.terra, PAINT.blue, PAINT.red]);

/** Straight-grained timber. p: units, grain along p.x. returns 0 (dark line) .. 1 (light) */
export const grain = Fn(([p, seed]) => { const o = seed.mul(37.7), w = nse(vec3(p.x.mul(0.22), p.y.mul(0.8), o)).mul(0.9), rings = sin(p.y.mul(7).add(w.mul(9)).add(o)).mul(0.5).add(0.5), fibre = nse(vec3(p.x.mul(1.1), p.y.mul(23), o.add(3))).mul(0.5).add(0.5); return rings.mul(rings).mul(0.42).add(fibre.mul(0.58)); });
/** Sawn end of a log: growth rings. */
const endGrain = Fn(([p, seed]) => { const c = vec2(h1(seed.mul(91)).sub(0.5).mul(2.6), h1(seed.mul(53)).mul(-1.4).sub(0.4)), r = length(p.sub(c)).add(nse(vec3(p.mul(1.4), seed)).mul(0.14)); return smoothstep(0, 0.8, fract(r.mul(5.5))).mul(smoothstep(1, 0.85, fract(r.mul(5.5)))).mul(0.75).add(nse(vec3(p.mul(18), 1)).mul(0.12)).add(0.12); });

// little shapes let into the faces of some blocks, all about 0.5 across
const shapes = Fn(([q, k]) => {
  const ring = abs(length(q).sub(0.4)).sub(0.1), disc = length(q).sub(0.46), box = max(abs(q.x), abs(q.y)).sub(0.4), dia = abs(q.x).add(abs(q.y)).sub(0.56);
  const tri = max(abs(q.x).mul(0.866).add(q.y.mul(0.5)), q.y.negate()).sub(0.27), a = abs(mod(atan(q.x, q.y).add(6.2832 + 0.62832), 1.25664).sub(0.62832)), l = length(q), star = l.mul(cos(a)).sub(0.54).mul(0.375).add(l.mul(sin(a)).mul(0.928));
  const m = q.add(vec2(0, 0.06)), hx = abs(m.x), heart = select(m.y.add(hx).greaterThan(0.36), length(vec2(hx, m.y).sub(vec2(0.18, 0.18))).sub(0.255), max(length(vec2(hx, m.y).sub(vec2(0, 0.36))).mul(0.0), hx.sub(m.y).mul(0.7071).sub(0.255))), moon = max(length(q).sub(0.46), float(0.38).sub(length(q.sub(vec2(0.2, 0.1)))));
  const i = k.mul(8); return select(i.lessThan(1), disc, select(i.lessThan(2), star, select(i.lessThan(3), tri, select(i.lessThan(4), heart, select(i.lessThan(5), ring, select(i.lessThan(6), moon, select(i.lessThan(7), dia, box)))))));
});

/** The look of one face of one toy block. q: position from the centre of the face, half: half its size, id: any number,
 *  wp: a 3D point for wear and dirt. Returns { color, height, rough, coat } nodes. */
export function blockFace({ q, half, id, wp, natural = 0.4, symbols = 0.3, tone = null, inlay = true }) {
  const r = 0.17, k = h1(id.mul(1.7).add(3)), k2 = h1(id.mul(3.1).add(11)), k3 = h1(id.mul(5.3).add(23)), k4 = h1(id.mul(7.9).add(41));
  const b = abs(q).sub(half).add(r), inside = length(max(b, 0)).add(min(max(b.x, b.y), 0)).sub(r).negate().toVar(); // distance from the rounded outline
  const big = step(0.8, min(half.x, half.y)), rough1 = nse(wp.mul(3.1)), rough2 = nse(wp.mul(vec3(9, 5, 9)));
  const lines = mix(grain(q.add(vec2(id, 0)), k3), endGrain(q, k3), step(0.62, k4)), bare = mix(color(0xb07a42), color(0xefd3a0), lines.mul(0.8).add(0.12)).mul(k2.mul(0.24).add(0.86));
  const painted = tone || paints(k), isBare = step(k2, natural), chip = smoothstep(0.02, 0.07, inside.sub(rough1.mul(0.075)).sub(rough2.mul(0.05)).sub(0.035)), scuff = smoothstep(0.52, 0.62, rough1.mul(0.7).add(rough2.mul(0.5))).oneMinus();
  const coatOf = isBare.oneMinus().mul(chip).mul(scuff);
  const sh = shapes(q, k3), has = step(k4, symbols).mul(big).mul(inlay ? 1 : 0), sym = smoothstep(0.025, -0.025, sh).mul(has), frame = smoothstep(0.035, 0.0, abs(inside.sub(0.27)).sub(0.03)).mul(has);
  const light = mix(painted.mul(rough2.mul(0.07).add(1)), mix(color(0xf3e6c6), color(PAINT.ochre), step(0.7, k).mul(step(k, 0.86))), max(sym, frame).mul(0.92)), ink = mix(bare, paints(k3).mul(0.8), max(sym, frame).mul(0.8));
  const c = mix(ink, light, coatOf), gap = smoothstep(0.0, 0.075, inside), dirt = smoothstep(0, 0.45, inside).mul(0.16).add(0.84);
  return { color: c.mul(gap.mul(0.86).add(0.14)).mul(dirt).mul(k4.mul(0.16).add(0.92)), height: smoothstep(0, 0.17, inside).mul(0.13).add(coatOf.mul(0.008)).add(max(sym, frame).mul(-0.012)).add(lines.mul(coatOf.oneMinus()).mul(0.006)), rough: mix(float(0.72), float(0.42), coatOf).add(rough2.mul(0.06)), coat: coatOf.mul(0.35), inside };
}

/** Material for free-standing rounded blocks (instanced or not). size: [x,y,z] of the geometry; colours come from the
 *  instance number, or from `tone`. */
export function blockMaterial(kit, size, o = {}) {
  const n = normalGeometry, p = positionGeometry, ax = abs(n), fx = step(ax.y, ax.x).mul(step(ax.z, ax.x)), fy = step(ax.x, ax.y).mul(step(ax.z, ax.y)).mul(fx.oneMinus()), q = mix(mix(p.xy, p.xz, fy), p.zy, fx), S = size.map((v) => v / 2), half = mix(mix(vec2(S[0], S[1]), vec2(S[0], S[2]), fy), vec2(S[2], S[1]), fx);
  const f = blockFace({ q, half: half.add(0.02), id: (o.id || float(instanceIndex)).mul(7).add(o.seed || 0).add(o.symbolPerFace === false ? 0 : fx.mul(0)), wp: p.add(vec3(float(instanceIndex).mul(3.7), 0, o.seed || 0)), ...o });
  return kit.mat({ color: f.color.mul(smoothstep(-0.02, 0.02, f.inside).mul(0.3).add(0.7)), rough: f.rough, coat: f.coat, coatRough: 0.35, bumpHeight: f.height.mul(0.35), xray: o.xray ?? true });
}

// ---------- ruler ----------
function rulerTexture(kit) {
  if (typeof document === 'undefined') return new THREE.Texture(); const W = 256, H = 4096, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); /* drawn by the processor: at the start the graphics process is too busy to be waited for */ g.fillStyle = '#fff'; const mm = H / 195.2; // 12.2 units of 16 mm
  for (let k = 0; k * mm < H; k++) { const L = k % 10 === 0 ? 62 : k % 5 === 0 ? 44 : 27, w = k % 10 === 0 ? 5 : 3.4; g.fillRect(0, k * mm - w / 2 + 14, L, w); if (k % 2 === 0) g.fillRect(W - (k % 20 === 0 ? 58 : 30), k * mm - w / 2 + 14, 80, w); if (k % 10 === 0 && k) { g.save(); g.translate(98, k * mm + 14); g.rotate(-Math.PI / 2); g.font = '600 50px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(k / 10), 0, 0); g.restore(); } }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.generateMipmaps = true; kit.disposables.push(t); return t;
}

export function materials(kit) {
  const P = uv(), edge = edgeDistance(), cell = floor(P), f = fract(P), ch = checker(P).round(), id = cell.x.mul(31).add(cell.y.mul(57)), kh = h1(id), far = clamp(fwidth(P.x).add(fwidth(P.y)).mul(4), 0, 1);
  const seam = smoothstep(0.0, 0.05, edge), arris = smoothstep(0, 0.11, edge).mul(0.055); // rounded, sanded edge of every board
  // One-unit marquetry squares, grain turned a quarter in each neighbour, ebony stringing between them
  const tile = ({ a, b, a2 = a, b2 = b, band = 0x8d3b22, line = 0x3b2414, motif = null, turn = 1, dark = 0.16 }) => {
    const g = grain(mix(P, P.yx, ch.mul(turn)), kh.mul(9).add(ch)), base = mix(mix(color(a), color(a2), g), mix(color(b), color(b2), g), ch).mul(kh.mul(dark).add(1 - dark / 2)); let c = motif ? motif(base, g) : base;
    const string = gridMask(P, float(0.055)), border = smoothstep(0.2, 0.17, edge), hair = smoothstep(0.03, 0.012, abs(edge.sub(0.2))); c = mix(c, color(line), string.mul(0.82)); c = mix(c, mix(color(band), color(band).mul(1.5), g), border); c = mix(c, color(line), hair.mul(0.8));
    const worn = nse(positionWorld.mul(0.55)).mul(0.5).add(0.5); return kit.mat({ course: true, color: c.mul(seam.mul(0.6).add(0.4)), rough: g.mul(0.12).add(worn.mul(0.16)).add(0.3), coat: 0.35, coatRough: worn.mul(0.2).add(0.16), bumpHeight: arris.sub(string.mul(0.012).mul(far.oneMinus())).add(g.mul(0.004).mul(far.oneMinus())) });
  };
  const q = f.sub(0.5), diamond = abs(q.x).add(abs(q.y));
  const floor1 = tile({ a: 0xd8b480, a2: 0xf3dfb8, b: 0xba8c56, b2: 0xdcb988, motif: (c, g) => { const star = max(min(abs(q.x).mul(2.6).add(abs(q.y)), abs(q.y).mul(2.6).add(abs(q.x))), diamond.mul(0.9)), on = step(0.86, kh); return mix(c, mix(color(0x5c2a18), color(0x8e4a2a), g), smoothstep(0.36, 0.34, star).mul(on)); } });
  const floor2 = tile({ a: 0xdcc090, a2: 0xf4e2bb, b: 0x54737c, b2: 0x86a3a5, band: 0x7a4a26, motif: (c, g) => mix(c, mix(color(0xdcc090), color(0xf4e2bb), g), smoothstep(0.17, 0.15, diamond).mul(ch)) });
  const ramp = tile({ a: 0xcf9455, a2: 0xeec184, b: 0xaa6c39, b2: 0xd39a5e, band: 0x7a3520, line: 0x3c1c0f });
  // steam-bent strips for the half-pipe
  const strips = P.x.mul(1.9), sid = floor(strips), sg = grain(P.yx, h1(sid.mul(3).add(7))), hoop = smoothstep(0.05, 0.02, abs(fract(P.y.div(4)).sub(0.5)).mul(4).sub(0.16)), sf = abs(fract(strips).sub(0.5));
  const channel = kit.mat({ course: true, side: THREE.DoubleSide, color: mix(mix(mix(color(0xc08a4c), color(0xeccb92), sg), mix(color(0xa86a34), color(0xd9a566), sg), step(0.5, h1(sid.mul(5)))).mul(smoothstep(0.5, 0.465, sf).mul(0.7).add(0.3)), color(0x7f3a20), gridMask(vec2(0.25, P.y), float(0.06)).mul(0.35)), rough: sg.mul(0.15).add(0.32), coat: 0.4, coatRough: 0.2, bumpHeight: smoothstep(0.5, 0.42, sf).mul(0.03) });
  // green baize, stitched on the unit grid, in a cherry frame
  const nap = nse(vec3(P.mul(14), 0)).mul(0.5).add(nse(vec3(P.mul(43), 4)).mul(0.5)), brushed = nse(vec3(P.mul(0.35), 9)), stitch = gridMask(P, float(0.05)).mul(step(0.32, fract(P.x.add(P.y).mul(5)))), frame = smoothstep(0.44, 0.4, edge), fg = grain(P, float(3));
  const sticky = kit.mat({ course: true, color: mix(mix(mix(color(0x1d5638), color(0x35805a), nap.mul(0.35).add(brushed.mul(0.3)).add(0.5)), color(0xc9d8a0), stitch.mul(0.62)), mix(color(0x6d2a18), color(0xa24d2c), fg), frame).mul(smoothstep(0.02, 0.06, abs(edge.sub(0.42))).mul(0.45).add(0.55)).mul(seam.mul(0.6).add(0.4)), rough: mix(float(0.97), float(0.38), frame), sheen: frame.oneMinus().mul(0.5), sheenColor: 0x9fd9a8, bumpHeight: arris.add(nap.mul(0.018).mul(frame.oneMinus()).mul(far.oneMinus())).add(frame.mul(0.05)) });
  // steel ruler and brass gutter share a slot; the ruler is the piece 1.7 units wide
  const isRuler = step(1.6, A.local.z).mul(step(A.local.z, 1.8)), ink = texture(rulerTexture(kit), vec2(P.x.div(1.7), P.y.div(12.2).oneMinus())).a, brushedS = nse(vec3(P.x.mul(60), P.y.mul(1.6), 0)).mul(0.5).add(0.5), top = step(A.face, 0.5);
  const metal = kit.mat({ course: true, side: THREE.DoubleSide, metal: 1, color: mix(mix(color(0xc78a35), color(0xf0c274), brushedS), mix(mix(color(0x868e95), color(0xb4bcc2), brushedS), color(0x14181c), ink.mul(top)), isRuler), rough: mix(float(0.26), float(0.5), isRuler).add(brushedS.mul(0.1)).add(ink.mul(0.2).mul(isRuler)) });
  // cherry handrail, French polished
  const rail = kit.mat({ course: true, color: mix(color(0x7c1f12), color(0xc4482a), grain(P.mul(vec2(1, 2)), float(2))), rough: 0.34, coat: 0.9, coatRough: 0.12 });
  // xylophone bars: every piece takes the next colour and lights up as it is struck
  const k = floor(float(59).sub(P.x).div(1.25)).clamp(0, 8), hue = pick(k.div(8).add(0.02), [0xc23b2c, 0xdb7430, 0xe3ad38, 0x8fae4a, 0x3f9a78, 0x3a86a8, 0x46619f, 0x7d4f92]), bw = grain(P.yx.mul(1.4), k), l = A.local, pin = length(vec2(l.x.sub(l.z.mul(0.5)), min(l.y, l.w.sub(l.y)).sub(0.42))), rung = smoothstep(1.5, 0.3, abs(U.marble.x.sub(float(59).sub(k.add(0.5).mul(1.25))))).mul(smoothstep(1.6, 0.6, abs(U.marble.y.sub(float(5.9).sub(k.add(0.6).mul(0.3))))));
  const gapX = smoothstep(0.0, 0.09, min(l.x, l.z.sub(l.x))), accent = kit.mat({ course: true, color: mix(hue.mul(bw.mul(0.3).add(0.8)), color(0xf5e3b2), smoothstep(0.13, 0.11, pin)).mul(gapX.mul(0.85).add(0.15)).mul(seam.mul(0.5).add(0.5)), rough: 0.34, coat: 0.7, coatRough: 0.25, emissive: hue.mul(rung).mul(0.9), bumpHeight: smoothstep(0, 0.16, min(edge, gapX.mul(0.16))).mul(0.07).add(smoothstep(0.14, 0.09, pin).mul(0.04)) });

  // ---- the sides: stacks of toy blocks under a plywood deck ----
  const L = A.local, long = step(1.2, L.z), y = P.y, H = float(1.95), row = floor(y.div(H)), odd = mod(row, 2).mul(step(1.2, L.z).mul(step(L.z, 2.4)).oneMinus()), pieceSeed = h1(A.build.x.mul(3.1).add(A.build.z.mul(7.7)).round()).mul(400).floor();
  const n = max(1, round(L.z.div(2.7))), w = mix(float(2.7), L.z.div(n), long), sx = P.x.div(w).add(odd.mul(0.5)), col = floor(sx.sub(0.0005)), lo = mix(col.sub(odd.mul(0.5)), max(col.sub(odd.mul(0.5)), 0), long).mul(w), hi = mix(col.add(1).sub(odd.mul(0.5)), min(col.add(1).sub(odd.mul(0.5)), n), long).mul(w);
  const deck = float(0.52), topY = y.add(L.y).sub(deck), y0 = row.mul(H), y1 = min(y0.add(H), topY), bq = vec2(P.x.sub(lo.add(hi).mul(0.5)), y.sub(y0.add(y1).mul(0.5))), bh = vec2(hi.sub(lo).mul(0.5), y1.sub(y0).mul(0.5)), bid = row.mul(71).add(col.mul(17)).add(pieceSeed);
  const face = blockFace({ q: bq, half: bh, id: bid, wp: positionWorld }), isDeck = max(step(L.y, deck), step(L.w, 1)), under = step(1.5, A.face), layer = fract(L.y.mul(9.5)), ply = mix(mix(color(0xe9cf9c), color(0xc79a5e), nse(vec3(P.x.mul(2), y.mul(30), 2)).mul(0.5).add(0.5)), color(0x8a5a30), smoothstep(0.36, 0.44, layer).mul(smoothstep(1.0, 0.92, layer)).mul(0.75)), deckBottom = mix(smoothstep(0.52, 0.45, L.y), float(1), step(L.w, 1));
  const sideColor = mix(face.color, ply.mul(deckBottom.mul(0.75).add(0.25)), isDeck);
  const side = kit.mat({ course: true, color: mix(sideColor, mix(color(0xa87443), color(0xd6a86c), grain(P, float(5))), under), rough: mix(face.rough, float(0.6), max(isDeck, under)), coat: face.coat.mul(isDeck.oneMinus()).mul(under.oneMinus()), coatRough: 0.4, bumpHeight: mix(face.height.mul(0.75), smoothstep(0, 0.1, L.y).mul(0.05), isDeck).mul(under.oneMinus()).mul(clamp(float(1.3).sub(fwidth(P.y).mul(9)), 0, 1)) });
  // free walls: small painted bricks
  const wl = A.local, wq = vec2(fract(wl.x.div(1.02)).sub(0.5).mul(1.02), wl.y.sub(wl.w.mul(0.5))), wall = (() => { const rows = max(1, round(wl.w.div(1))), rh = wl.w.div(rows), rr = floor(wl.y.div(rh)), o = mod(rr, 2).mul(0.5), cx = floor(wl.x.div(1.02).add(o)), g2 = blockFace({ q: vec2(fract(wl.x.div(1.02).add(o)).sub(0.5).mul(1.02), wl.y.sub(rr.add(0.5).mul(rh))), half: vec2(0.51, rh.mul(0.5)), id: cx.mul(3).add(rr.mul(29)).add(5), wp: positionWorld, natural: 0.2, inlay: false }); return kit.mat({ course: true, color: g2.color, rough: g2.rough, coat: g2.coat, bumpHeight: g2.height.mul(0.6) }); })();
  const plain = (c, o = {}) => kit.mat({ course: true, color: c, ...o });
  return { floor: floor1, floor2, ramp, channel, wall, rail, side, accent, metal, sticky, glass: plain(0xcfe8f0, { opacity: 0.3, rough: 0.04, side: THREE.DoubleSide }), ice: plain(0xdff2f6, { rough: 0.06, coat: 1 }), bouncy: plain(0xd46a7c, { rough: 0.5, coat: 0.4 }) };
}
