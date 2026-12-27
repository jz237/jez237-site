// Everything that is drawn on the arena like ink on a chart: the pen (lines, arcs, small engraved signs), the marks that
// are always there (how whole each Mute is, what it means to do), and the plan preview.
//
//   const pen = createPen(stage, {segs, arcs, glyphs});  pen.begin(); pen.line(...); pen.arc(...); pen.glyph(...); pen.end();
//   const plan = createPreview(stage, mutes);            plan.show(state, sim, plan); plan.update(dt); plan.hide();
import * as THREE from '../vendor/three-bellwether.min.js';
import { BAR_TICKS, RING, SHROUD_R, traceLine } from './sim.js';
import { createGhostShip } from './shipmodel.js';
const { TSL } = THREE;
const { Fn, If, vec2, vec3, vec4, float, uniform, attribute, texture, mix, smoothstep, clamp, max, min, dot, length, normalize, sin, cos, exp, fract, floor, abs, select, positionGeometry, cameraProjectionMatrix, cameraViewMatrix, varying, fwidth } = TSL;

const TAU = Math.PI * 2, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const INK = { gold: lin('#e8b04a'), hot: lin('#ffdd96'), harm: lin('#ff5a38'), bone: lin('#efe5cf'), heal: lin('#6fc7ae'), slate: lin('#8d97bd'), dim: lin('#a07a3a'), plan: lin('#fff4d8'), night: lin('#0a0f26') };

// ---- a sheet of small signs, drawn once ------------------------------------------------------------------------------
const SHEET_W = 2048, SHEET_H = 1024, DISPLAY = '"IM Fell DW Pica", "IM Fell DW Pica SC", Georgia, "Times New Roman", serif', cells = {};
let sheet = null;
function drawSheet() {
  const cv = sheet.image, c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, SHEET_W, SHEET_H); c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  let x = 0, y = 0; const H = 128;
  // Green holds a soft dark plate behind the sign, red the sign itself.
  const cell = (name, w, draw) => { if (x + w > SHEET_W) { x = 0; y += H; } cells[name] = { u: x / SHEET_W, v: y / SHEET_H, w: w / SHEET_W, h: H / SHEET_H, a: w / H }; for (const pass of [0, 1]) { c.save(); c.beginPath(); c.rect(x, y, w, H); c.clip(); c.translate(x + w / 2, y + H / 2); c.globalCompositeOperation = 'lighter'; if (pass) { c.strokeStyle = c.fillStyle = '#f00'; } else { c.strokeStyle = c.fillStyle = '#0f0'; c.shadowColor = '#0f0'; c.shadowBlur = 12; } draw(pass ? 0 : 13); c.restore(); } x += w; };
  const text = (s, px, dy = .33) => g => { c.font = `${px}px ${DISPLAY}`; if (g) { c.lineWidth = g; c.strokeText(s, 0, px * dy); } c.fillText(s, 0, px * dy); };
  const st = (g, w, f) => { c.lineWidth = w + g; c.beginPath(); f(); c.stroke(); }, circ = (x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }, fl = (g, f) => { c.beginPath(); f(); c.fill(); if (g) { c.lineWidth = g; c.stroke(); } };
  for (let i = 1; i <= 24; i++) cell('-' + i, i > 9 ? 160 : 128, text('−' + i, 96));
  for (let i = 0; i <= 20; i++) cell('' + i, 128, text('' + i, 96));
  for (let i = 0; i < 4; i++) cell('b' + i, 128, g => { if (g) fl(8, () => circ(0, 0, 46)); st(g, 5, () => circ(0, 0, 46)); st(g, 2, () => circ(0, 0, 38)); c.font = `84px ${DISPLAY}`; c.fillText('' + (i + 1), 0, i < 2 ? 19 : 12); });
  // Chords: as many rings as arrived together, each through the middle of the others.
  for (let n = 2; n <= 5; n++) cell('c' + n, 128, g => { for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, d = n === 2 ? 15 : 17, r = n === 2 ? 28 : 25; st(g, 4.5, () => circ(Math.cos(a + (n === 2 ? Math.PI / 2 : 0)) * d, Math.sin(a + (n === 2 ? Math.PI / 2 : 0)) * d, r)); } st(g, 2, () => circ(0, 0, 53)); for (let i = 0; i < n * 4; i++) { const a = i / n / 4 * TAU - Math.PI / 2, l = i % 4 ? 4 : 8; st(g ? 6 : 0, 2.5, () => { c.moveTo(Math.cos(a) * 53, Math.sin(a) * 53); c.lineTo(Math.cos(a) * (53 + l), Math.sin(a) * (53 + l)); }); } });
  const bell = g => { fl(g, () => { c.moveTo(-34, 26); c.bezierCurveTo(-20, 16, -24, -12, -16, -28); c.bezierCurveTo(-10, -38, 10, -38, 16, -28); c.bezierCurveTo(24, -12, 20, 16, 34, 26); c.closePath(); }); fl(g, () => circ(0, 36, 8)); st(g, 4, () => c.arc(0, -40, 7, 0, TAU)); };
  cell('toll', 128, bell);
  cell('lance', 128, g => { st(g, 5, () => { c.moveTo(-46, 0); c.lineTo(36, 0); }); fl(g, () => { c.moveTo(54, 0); c.lineTo(24, -14); c.lineTo(32, 0); c.lineTo(24, 14); c.closePath(); }); st(g, 3, () => { c.moveTo(-44, 0); c.bezierCurveTo(-24, -26, 0, 26, 22, 0); }); });
  cell('chime', 128, g => { st(g, 5, () => { c.moveTo(-32, -34); c.lineTo(32, -34); }); [[-22, 26], [0, 40], [22, 14]].forEach(([x, l]) => st(g, 9, () => { c.moveTo(x, -22); c.lineTo(x, l); })); });
  cell('rest', 128, g => { st(g, 6, () => { c.moveTo(-26, 0); c.quadraticCurveTo(0, 24, 26, 0); }); fl(g, () => circ(0, -14, 5)); });
  cell('hush', 128, g => { for (const r of [18, 44]) st(g, r > 20 ? 5 : 4, () => { for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, q = r + (i % 2 ? 5 : -5); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } }); });
  cell('pierce', 128, g => { fl(g, () => { c.moveTo(-52, 0); c.lineTo(-6, -10); c.lineTo(54, 0); c.lineTo(-6, 10); c.closePath(); }); });
  cell('kill', 128, g => { for (const [a, b] of [[-1, -1], [1, -1]]) st(g, 8, () => { c.moveTo(a * 34, b * 34); c.lineTo(-a * 34, -b * 34); }); st(g, 4, () => { c.moveTo(0, -48); c.lineTo(48, 0); c.lineTo(0, 48); c.lineTo(-48, 0); c.closePath(); }); });
  cell('shut', 128, g => { st(g, 6, () => { c.moveTo(-42, -6); c.quadraticCurveTo(0, 30, 42, -6); }); for (const x of [-26, 0, 26]) st(g, 4, () => { c.moveTo(x, x ? 10 : 14); c.lineTo(x * 1.25, x ? 24 : 30); }); });
  cell('shade', 128, g => { fl(g, () => c.arc(-8, 0, 26, 0, TAU)); for (const y of [-26, -9, 9, 26]) st(g, 3.5, () => { c.moveTo(24, y); c.lineTo(52, y); }); });
  cell('star', 128, g => { fl(g, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? 18 : i % 4 ? 36 : 54; c.lineTo(Math.sin(a) * q, Math.cos(a) * q); } c.closePath(); }); });
  cell('arrive', 128, g => { st(g, 5, () => { c.rect(-40, -26, 80, 52); c.moveTo(-40, -26); c.lineTo(0, 8); c.lineTo(40, -26); }); });
  cell('arrow', 128, g => { fl(g, () => { c.moveTo(34, 0); c.lineTo(-24, -26); c.lineTo(-10, 0); c.lineTo(-24, 26); c.closePath(); }); });
  cell('mend', 128, g => { st(g, 9, () => { c.moveTo(0, -30); c.lineTo(0, 30); c.moveTo(-30, 0); c.lineTo(30, 0); }); st(g, 3, () => circ(0, 0, 46)); });
  // The second edition's signs: a hairy star, a leap, a snuffer's cone over a flame, a bell that answers from behind the sky.
  cell('comet', 128, g => { fl(g, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 2 ? 10 : 25; c.lineTo(24 + Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }); for (const [y, l] of [[-20, 40], [-10, 54], [0, 58], [10, 54], [20, 40]]) st(g, 3.4, () => { c.moveTo(4, y * .5); c.quadraticCurveTo(-16, y * .8, 6 - l, y * 1.3); }); });
  cell('leap', 128, g => { st(g, 5, () => { c.moveTo(-46, 26); c.bezierCurveTo(-34, -44, 26, -46, 40, 12); }); fl(g, () => { c.moveTo(44, 34); c.lineTo(22, 8); c.lineTo(41, 13); c.lineTo(57, 2); c.closePath(); }); fl(g, () => circ(-46, 28, 6)); });
  cell('snuff', 128, g => { fl(g, () => { c.moveTo(0, -36); c.lineTo(27, 14); c.lineTo(-27, 14); c.closePath(); }); st(g, 5, () => { c.moveTo(0, -34); c.bezierCurveTo(6, -56, 34, -50, 50, -30); }); st(g, 4, () => { c.moveTo(-14, 26); c.quadraticCurveTo(-20, 40, -8, 50); c.moveTo(0, 26); c.lineTo(0, 46); c.moveTo(14, 26); c.quadraticCurveTo(20, 40, 8, 50); }); });
  cell('answer', 128, g => { c.save(); c.scale(-.72, .72); c.translate(-14, 4); st(g, 6, () => { c.moveTo(-34, 26); c.bezierCurveTo(-20, 16, -24, -12, -16, -28); c.bezierCurveTo(-10, -38, 10, -38, 16, -28); c.bezierCurveTo(24, -12, 20, 16, 34, 26); c.closePath(); }); fl(g, () => circ(0, 38, 7)); c.restore(); for (const r of [40, 52]) st(g, 4, () => c.arc(6, -2, r, Math.PI * .8, Math.PI * 1.2)); });
  for (const w of ['dyad', 'triad', 'tetrad', 'full choir', 'shut', 'blocked', 'sheltered', 'snuffed', 'held', 'silenced', 'thrown back']) cell('w:' + w, w.length > 8 ? 512 : w.length > 5 ? 384 : 256, text(w, 84));
  if (y + H > SHEET_H) console.warn('the sheet of signs is full');
  sheet.needsUpdate = true;
}
function getSheet() {
  if (sheet) return sheet;
  const cv = Object.assign(document.createElement('canvas'), { width: SHEET_W, height: SHEET_H }); sheet = new THREE.CanvasTexture(cv); sheet.flipY = false; sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.anisotropy = 4; sheet.name = 'signs'; drawSheet();
  // The proper face may arrive after we do.
  try { document.fonts?.load(`64px "IM Fell DW Pica"`, 'dyad 0123').then(f => { if (f.length) drawSheet(); }, () => {}); } catch { /* Georgia will do */ }
  return sheet;
}
export const signs = () => { getSheet(); return cells; };

// ---- the pen ---------------------------------------------------------------------------------------------------------
const kits = new WeakMap();
function kit(stage) {
  let k = kits.get(stage); if (k) return k;
  const U = { px: uniform(500), at: uniform(-999), time: stage.env.timeUniform }, blend = m => { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; return m; };
  const perPx = z => cameraProjectionMatrix.element(1).y.mul(U.px).div(max(z.negate(), 1));          // css pixels per world unit at view depth z
  const ping = bt => select(bt.lessThan(-.5), float(0), exp(U.at.sub(bt).abs().mul(select(U.at.lessThan(bt), float(-.35), float(-.075)))));

  const sm = blend(new THREE.NodeMaterial()); sm.name = 'pen line'; const vS = varying(vec4(0), 'vSeg'), vS1 = varying(vec4(0), 'vSeg1'), vS2 = varying(vec4(0), 'vSeg2');
  sm.vertexNode = Fn(() => {
    const p = attribute('s0', 'vec4'), q = attribute('s1', 'vec4'), c = attribute('s2', 'vec4'), e = attribute('s3', 'vec4'), d = p.zw.sub(p.xy).toVar(), L = max(length(d), .001).toVar(), dir = d.div(L).toVar(), nrm = vec2(dir.y.negate(), dir.x);
    const mid = cameraViewMatrix.mul(vec4(mix(p.x, p.z, positionGeometry.x), c.w, mix(p.y, p.w, positionGeometry.x), 1)), ppu = perPx(mid.z).toVar(), w = max(q.x, float(1.15).div(ppu)).toVar(), over = min(q.x.mul(ppu).div(1.15), 1), pad = w.add(float(1).div(ppu));
    const along = positionGeometry.x.mul(L), pos = p.xy.add(dir.mul(along)).add(nrm.mul(positionGeometry.y).mul(pad)); vS.assign(vec4(along.add(q.z), positionGeometry.y.mul(pad), w, over.max(.45))); vS1.assign(vec4(q.y, q.w, e.x, e.y)); vS2.assign(vec4(c.xyz, float(1).div(ppu)));
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(pos.x, c.w, pos.y, 1)));
  })();
  sm.fragmentNode = Fn(() => {
    const s = vS.x, v = vS.y.abs().toVar(), w = vS.z, px = vS2.w.mul(.8).toVar(), style = floor(vS1.x.add(.5)), run = U.time.mul(vS1.z), a = smoothstep(w.add(px), w.sub(px), v).toVar();
    If(style.equal(1), () => { const f = fract(s.sub(run).div(3.2)).mul(3.2); a.mulAssign(smoothstep(px.negate(), px, f).mul(smoothstep(float(2).add(px), float(2).sub(px), f))); });
    If(style.equal(2), () => { const f = fract(s.sub(run).div(2.1)).sub(.5).mul(2.1); a.assign(smoothstep(w.add(px), w.sub(px), length(vec2(f, vS.y)))); });
    If(style.equal(3), () => { a.mulAssign(max(smoothstep(w.mul(.62).sub(px), w.mul(.62).add(px), v), smoothstep(w.mul(.2).add(px), w.mul(.2), v))); });
    If(style.equal(4), () => { // a band of danger: edges, hatching, and a slow drift the way it will strike
      const edge = smoothstep(px.mul(1.6).add(.22), float(.22), v.sub(w.sub(.3)).abs()), h = fract(s.add(vS.y.abs().mul(.9)).sub(run).div(3)).sub(.5).abs().mul(3), hp = px.add(.01); a.mulAssign(edge.mul(.95).max(smoothstep(hp.add(.42), hp.negate().add(.42), h).mul(.5)).add(.1)); });
    const k = ping(vS1.w); return vec4(vS2.xyz.mul(k.mul(1.6).add(1)), clamp(a.mul(vS1.y).mul(vS.w).mul(k.add(1)), 0, 1));
  })();

  const am = blend(new THREE.NodeMaterial()); am.name = 'pen arc'; const vA = varying(vec4(0), 'vArcA'), vA1 = varying(vec4(0), 'vArcB'), vA2 = varying(vec4(0), 'vArcC'), vA3 = varying(vec4(0), 'vArcD'), vA4 = varying(vec2(0), 'vArcE');
  am.vertexNode = Fn(() => {
    const p = attribute('a0', 'vec4'), q = attribute('a1', 'vec4'), c = attribute('a2', 'vec4'), e = attribute('a3', 'vec4'), t = positionGeometry.x, an = mix(q.x, q.y, t).toVar(), dir = vec2(cos(an), sin(an)), at0 = p.xy.add(dir.mul(p.z)), z = cameraViewMatrix.mul(vec4(at0.x, p.w, at0.y, 1)).z, ppu = perPx(z).toVar();
    const w = max(q.z, float(1.1).div(ppu)).toVar(), pad = w.add(float(1).div(ppu)).add(select(q.w.equal(3), float(1.5), float(0))), r = p.z.add(positionGeometry.y.mul(pad)); vA.assign(vec4(t, an, positionGeometry.y.mul(pad), w)); vA1.assign(vec4(q.w, p.z, q.y.sub(q.x), min(q.z.mul(ppu).div(1.1), 1).max(.4))); vA2.assign(c); vA3.assign(e); vA4.assign(vec2(float(1).div(ppu), 0));
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(p.x.add(dir.x.mul(r)), p.w, p.y.add(dir.y.mul(r)), 1)));
  })();
  am.fragmentNode = Fn(() => {
    const style = floor(vA1.x.add(.5)), v = vA.z.toVar(), w = vA.w, px = vA4.x.mul(.8).toVar(), R = vA1.y, s = vA.y.mul(R).toVar(), col = vA2.xyz.toVar(), a = smoothstep(w.add(px), w.sub(px), v.abs()).toVar(), alpha = vA2.w.mul(vA1.w).toVar(), run = U.time.mul(vA3.w);
    If(style.equal(1).or(style.equal(2)), () => { const n = max(floor(R.mul(vA1.z.abs()).div(select(style.equal(1), float(3.4), float(2.0)))), 1), f = fract(vA.x.mul(n).add(run)).sub(.5).abs().mul(vA1.z.abs().mul(R).div(n)), half = select(style.equal(1), float(1.05), w); If(style.equal(1), () => { a.mulAssign(smoothstep(half.add(px), half.sub(px), f)); }).Else(() => { a.assign(smoothstep(w.add(px), w.sub(px), length(vec2(f, v)))); }); });
    If(style.equal(3), () => { const n = max(floor(R.mul(vA1.z.abs()).div(2.6)), 3), f = fract(vA.x.mul(n)).sub(.5).abs().mul(2), d = v.sub(f.mul(1.9).sub(.9)); a.assign(smoothstep(w.add(px), w.sub(px), d.abs())); });
    If(style.equal(4), () => { // a dial: n teeth. x: how many stay, y: how many there are now; those between are about to go
      const n = vA3.x, f = vA.x.mul(n), i = floor(f), arc = R.mul(vA1.z).div(n), g = min(float(.42), arc.mul(.16)), e = fract(f).sub(.5).abs().mul(arc), body = smoothstep(px, px.negate(), e.sub(arc.mul(.5).sub(g))), rim = max(smoothstep(px.mul(1.4), 0, e.sub(arc.mul(.5).sub(g)).abs()), smoothstep(px.mul(1.4), 0, v.abs().sub(w.sub(px)).abs())).mul(body.max(.01));
      const stay = select(i.lessThan(vA3.y), float(1), float(0)), here = select(i.lessThan(vA3.z), float(1), float(0)), going = here.sub(stay), beat = sin(U.time.mul(5.5)).mul(.5).add(.5), way = floor(vA3.w.add(.5));
      const mark = select(way.lessThan(.5), vec3(...INK.hot).mul(1.35), select(way.lessThan(1.5), vec3(...INK.harm).mul(1.2), vec3(...INK.heal))); col.assign(mix(col, mark, going)); a.mulAssign(body.mul(stay.mul(.95).add(going.mul(beat.mul(.75).add(.25)))).add(rim.mul(select(here.greaterThan(.5), float(.9), float(.4))))); });
    If(style.equal(5), () => { const n = floor(R.mul(vA1.z).div(1.6)), f = fract(vA.x.mul(n)).sub(.5).abs().mul(1.6); a.assign(max(smoothstep(px.mul(1.3), 0, v.add(w).sub(px).abs()), smoothstep(px, 0, f.sub(.02)).mul(smoothstep(w.add(px), w.sub(px), v.abs())))); });
    return vec4(col, clamp(a.mul(alpha), 0, 1));
  })();

  const gm = blend(new THREE.NodeMaterial()); gm.name = 'pen sign'; const vG = varying(vec2(0), 'vSignUv'), vG2 = varying(vec4(0), 'vSignC'), vG3 = varying(float(0), 'vSignP'), tex = texture(getSheet());
  gm.vertexNode = Fn(() => {
    const p = attribute('g0', 'vec4'), r = attribute('g1', 'vec4'), c = attribute('g2', 'vec4'), e = attribute('g3', 'vec4'), asp = r.z.mul(SHEET_W).div(r.w.mul(SHEET_H)), mv = cameraViewMatrix.mul(vec4(p.xyz, 1)).toVar(), ppu = perPx(mv.z).toVar(), k = ping(e.w).toVar(), size = max(p.w, abs(e.y).div(ppu)).mul(k.mul(.35).add(1)).toVar();
    const q = positionGeometry.xy; vG.assign(vec2(r.x.add(r.z.mul(q.x.mul(.5).add(.5))), r.y.add(r.w.mul(q.y.mul(-.5).add(.5))))); vG2.assign(c); vG3.assign(k);
    // turn >= 100 lies flat on the ink, turned by (turn - 100); otherwise it faces you
    const flat = e.x.greaterThan(50), an = e.x.sub(100), h = size.mul(.5), lay = vec3(q.x.mul(asp).mul(cos(an)).add(q.y.mul(sin(an))), 0, q.x.mul(asp).mul(sin(an)).sub(q.y.mul(cos(an)))).mul(h).add(p.xyz);
    const lift = e.z.mul(size), near = cameraProjectionMatrix.mul(vec4(mv.xy.add(vec2(q.x.mul(asp), q.y).mul(h)).add(vec2(0, lift)), mv.z, 1)); return select(flat, cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(lay, 1))), near);
  })();
  gm.fragmentNode = Fn(() => { const s = tex.sample(vG), ink = smoothstep(.25, .75, s.r), plate = smoothstep(.05, .75, s.g).mul(.93); return vec4(mix(vec3(.004, .006, .016), vG2.xyz.mul(vG3.mul(1.5).add(1)), ink), max(ink, plate).mul(vG2.w)); })();
  // Signs must read over anything, so they ignore depth.
  gm.depthTest = false;
  kits.set(stage, k = { U, sm, am, gm }); return k;
}

export function createPen(stage, { segs = 200, arcs = 80, glyphs = 80, order = 10 } = {}) {
  const K = kit(stage), group = new THREE.Group(), pools = []; group.name = 'pen';
  const pool = (names, geo, mat, cap, ro) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', geo.attributes.position); g.setIndex(geo.index); const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 16), 16, 1); buf.setUsage(THREE.DynamicDrawUsage); names.forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, i * 4))); g.instanceCount = 1; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = ro; m.visible = false; group.add(m); const p = { m, g, buf, a: buf.array, cap, n: 0 }; pools.push(p); return p; };
  const strip = n => { const p = [], ix = []; for (let i = 0; i <= n; i++) { p.push(i / n, -1, 0, i / n, 1, 0); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
  const S = pool(['s0', 's1', 's2', 's3'], strip(1), K.sm, segs, order), A = pool(['a0', 'a1', 'a2', 'a3'], strip(112), K.am, arcs, order + .1), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const G = pool(['g0', 'g1', 'g2', 'g3'], q, K.gm, glyphs, order + 4);
  const pen = {
    object3d: group, uniforms: K.U,
    begin() { S.n = A.n = G.n = 0; },
    /** style: 0 solid, 1 dashed, 2 dotted, 3 engraved double, 4 danger band. width is half thickness. bt: bar tick it belongs to. */
    line(x0, z0, x1, z1, { w = .16, style = 0, c = INK.gold, a = 1, y = .45, u = 0, run = 0, bt = -1 } = {}) { if (S.n >= S.cap) return; const b = S.a, o = S.n++ * 16; b[o] = x0; b[o + 1] = z0; b[o + 2] = x1; b[o + 3] = z1; b[o + 4] = w; b[o + 5] = style; b[o + 6] = u; b[o + 7] = a; b[o + 8] = c[0]; b[o + 9] = c[1]; b[o + 10] = c[2]; b[o + 11] = y; b[o + 12] = run; b[o + 13] = bt; },
    path(pts, o = {}) { let u = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = Math.hypot(c - a, d - b); if (l < .02) continue; pen.line(a, b, c, d, { ...o, u }); u += l; } return u; },
    /** style: 0 solid, 1 dashed, 2 dotted, 3 toothed (the Mute), 4 dial {n, stay, now, way}, 5 graduated. */
    arc(x, z, R, { a0 = 0, a1 = TAU, w = .16, style = 0, c = INK.gold, a = 1, y = .45, n = 0, stay = 0, now = 0, way = 0, run = 0 } = {}) { if (A.n >= A.cap || R <= 0) return; const b = A.a, o = A.n++ * 16; b[o] = x; b[o + 1] = z; b[o + 2] = R; b[o + 3] = y; b[o + 4] = a0; b[o + 5] = a1; b[o + 6] = w; b[o + 7] = style; b[o + 8] = c[0]; b[o + 9] = c[1]; b[o + 10] = c[2]; b[o + 11] = a; b[o + 12] = n; b[o + 13] = stay; b[o + 14] = now; b[o + 15] = style === 4 ? way : run; },
    /** A sign from the sheet. size in world units, never below px css pixels. flat: angle to lie on the ink, or null to face you. lift: heights above the point. */
    glyph(name, x, y, z, { size = 4, px = 18, c = INK.gold, a = 1, flat = null, lift = 0, bt = -1 } = {}) { const s = signs()[name]; if (!s || G.n >= G.cap) return; const b = G.a, o = G.n++ * 16; b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = size; b[o + 4] = s.u; b[o + 5] = s.v; b[o + 6] = s.w; b[o + 7] = s.h; b[o + 8] = c[0]; b[o + 9] = c[1]; b[o + 10] = c[2]; b[o + 11] = a; b[o + 12] = flat === null ? 0 : 100 + flat; b[o + 13] = px; b[o + 14] = lift; b[o + 15] = bt; },
    end() { K.U.px.value = stage.height * .5; for (const p of pools) { p.m.visible = p.n > 0; if (p.n) { p.g.instanceCount = p.n; p.buf.needsUpdate = true; } } },
    dispose() { for (const p of pools) p.g.dispose(); },
  };
  return pen;
}

// ---- what is always drawn: how whole they are, what they cover ----------------------------------------------------------
const angleTo = (x0, z0, x1, z1) => Math.atan2(z1 - z0, x1 - x0);
export function lerpPath(path, tick) { if (!path || !path.length) return null; const f = Math.min(path.length - 1, Math.max(0, tick / 6)), i = Math.min(path.length - 2, Math.floor(f)); if (i < 0) return path[0]; const k = f - i, a = path[i], b = path[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }

// ---- the preview -----------------------------------------------------------------------------------------------------
export function createPreview(stage, mutes, { shipScale = 1, shipY = 3 } = {}) {
  const ink = createPen(stage, { segs: 420, arcs: 120, glyphs: 110, order: 11 }), live = createPen(stage, { segs: 24, arcs: 100, glyphs: 8, order: 10.5 }), ghost = createGhostShip(stage), group = new THREE.Group(); group.name = 'preview'; ghost.object3d.scale.setScalar(shipScale); ghost.object3d.visible = false; group.add(ink.object3d, live.object3d, ghost.object3d);
  let S = null, P = null, st = null, clock = 0, held = null, mute = false, hidden = true, waves = [], fade = 0, loss = new Map(), lastUnit = .15, floor = 0, lastFloor = 0, drawnAt = -9, signsAt = []; const LOOP = 2.9, REST = .55;
  const cam = () => { const e = stage.camera.matrixWorld.elements; return { rx: e[0], rz: e[2] }; };

  function harmAt(h) { const p = lerpPath(S.shipPath, h.bt); return p || [st.ship.x, st.ship.z]; }
  function draw() {
    ink.begin(); loss.clear(); if (!S) { ink.end(); return; }
    const U1 = lastUnit = view.unit(); drawnAt = clock; const sh = st.ship, ev = S.events, path = S.shipPath, far = path.reduce((m, p) => Math.max(m, Math.hypot(p[0] - sh.x, p[1] - sh.z)), 0), slots = P?.slots || [null, null, null, null];
    // Danger first, so everything else lies over it. Only what will really happen under this plan is drawn.
    const hurtLines = S.harm.filter(h => h.source === 'line'), hurtRings = S.harm.filter(h => h.source === 'ring' || h.source === 'echo');
    for (const e of ev) if (e.t === 'line') {
      const hit = hurtLines.some(h => Math.abs(h.bt - e.bt) < 2), a = hit ? .95 : .42; ink.line(e.x0, e.z0, e.x1, e.z1, { w: RING.lineHalf, style: 4, c: INK.harm, a, y: .38, run: 9, bt: e.bt });
      const L = Math.hypot(e.x1 - e.x0, e.z1 - e.z0) || 1, k = Math.min(13, L * .3) / L; ink.glyph('b' + Math.floor(e.bt / 60), e.x0 + (e.x1 - e.x0) * k, .6, e.z0 + (e.z1 - e.z0) * k, { size: 6.4, px: 28, c: hit ? INK.hot : INK.bone, a: 1, bt: e.bt });
    } else if (e.t === 'muteRing') {
      const w = e.wave; if (!w) continue; ink.arc(w.x, w.z, 5.4, { style: 3, w: .2, c: INK.harm, a: .8, y: .5 }); ink.glyph('b' + Math.min(3, Math.floor(e.bt / 60)), w.x, .6, w.z, { size: 6.2, px: 27, c: INK.harm, a: 1, lift: -1.05, bt: e.bt });
    }
    for (const h of hurtRings) { // where the front will find you
      const p = harmAt(h), R = Math.hypot(p[0] - h.x, p[1] - h.z), a = angleTo(h.x, h.z, p[0], p[1]), da = Math.min(.9, 15 / Math.max(R, 4)); if (R > 3) { ink.arc(h.x, h.z, R, { a0: a - da, a1: a + da, style: 3, w: .42, c: INK.harm, a: 1, y: .55 }); ink.arc(h.x, h.z, R - 2.2, { a0: a - da * .8, a1: a + da * .8, w: .14, c: INK.harm, a: .6, y: .55 }); }
    }
    drawSky(ev, U1);
    // Where the tolls will have reached one beat on: crossings of these circles are where chords live.
    for (const w of S.waves) if (w.team === 'bell' && (w.src === 'toll' || w.src === 'harmonic' || w.src === 'canon' || w.src === 'answer') && w.tick0 >= S.tick0 - 1) ink.arc(w.x, w.z, w.speed, { style: 1, w: .11, c: INK.gold, a: .34, y: .42 });
    for (const e of ev) {
      if (e.t === 'lance') { let u = 0; for (let i = 1; i < e.points.length; i++) { const [a, b] = e.points[i - 1], [c, d] = e.points[i], L = Math.hypot(c - a, d - b); ink.line(a, b, c, d, { w: .3, style: 0, c: INK.hot, a: .95, y: .7, bt: e.bt, u }); ink.line(a, b, c, d, { w: .55, style: 2, c: INK.gold, a: .3, y: .6, u, run: 22 }); u += L; } const n = e.points.length; if (n > 1) { const [a, b] = e.points[n - 2], [c, d] = e.points[n - 1]; ink.glyph('arrow', c, .7, d, { size: 3.4, px: 14, c: INK.hot, flat: angleTo(a, b, c, d), bt: e.bt });
        // Something stands in the way: a bar where it stops, and the rest of the wish only faintly.
        const s = slots[Math.round(e.bt / 60)], o = e.points[0]; if (n === 2 && s?.type === 'lance' && s.tx != null) { const want = Math.hypot(s.tx - o[0], s.tz - o[1]), got = Math.hypot(c - o[0], d - o[1]), met = (e.hits || []).some(h => (h?.id ?? h) === s.tid); if (!met && want - got > 7) { const l = got || 1, ux = (c - o[0]) / l, uz = (d - o[1]) / l; ink.line(c, d, s.tx, s.tz, { w: .16 + 1.4 * U1, style: 1, c: INK.bone, a: .5, y: .6 }); ink.line(c - uz * 3, d + ux * 3, c + uz * 3, d - ux * 3, { w: .5 + 2 * U1, c: INK.night, a: .9, y: .76 }); ink.line(c - uz * 3, d + ux * 3, c + uz * 3, d - ux * 3, { w: .5, c: INK.plan, a: 1, y: .8 }); ink.glyph('shut', c, 6, d, { size: 5, px: 30, c: INK.plan, lift: .5, bt: e.bt }); } } } }
      if (e.t === 'gong') { const w = e.wave; ink.arc(w.x, w.z, 4.4, { w: .2, c: INK.hot, a: .85, y: .5 }); ink.arc(w.x, w.z, 5.3, { style: 2, w: .16, c: INK.gold, a: .7, y: .5, run: .3 }); }
      if (e.t === 'chime') { ink.arc(e.x, e.z, 2.6, { w: .2, c: INK.hot, a: .95 }); ink.arc(e.x, e.z, 34, { style: 2, w: .13, c: INK.gold, a: .16 }); ink.glyph('chime', e.x, 1.4, e.z, { size: 4.6, px: 20, c: INK.hot, bt: e.bt, lift: .5 }); }
      if (e.t === 'silenced') ink.glyph('shut', e.x, 1, e.z, { size: 4, px: 17, c: INK.slate, bt: e.bt });
      if (e.t === 'sheltered') { const p = harmAt(e); ink.glyph('shade', p[0], .8, p[1], { size: 4.6, px: 19, c: INK.heal, bt: e.bt, lift: -1 }); }
      if (e.t === 'spawn') ink.glyph('arrive', e.x, .8, e.z, { size: 4.4, px: 18, c: INK.bone, a: .9 });
    }
    // Her course: an engraved double line with the four beats on it.
    if (far > 1.2) { ink.path(path, { w: .62 + 3 * U1, c: INK.night, a: .86, y: .7 }); ink.path(path, { w: .62, style: 3, c: INK.plan, a: 1, y: .75 }); const n = path.length, e = path[n - 1], b = path[Math.max(0, n - 4)]; if (Math.hypot(e[0] - b[0], e[1] - b[1]) > .4) ink.glyph('arrow', e[0], .8, e[1], { size: 4, px: 17, c: INK.plan, flat: angleTo(b[0], b[1], e[0], e[1]) }); }
    drawBeats(ev, path, slots, far, U1);

    // The Mute: where each goes, what it loses, where chords fall.
    const by = new Map(); for (const h of S.hits) { const k = h.part || h.id; let g = by.get(k); if (!g) by.set(k, g = { id: h.id, part: h.part, dmg: 0, chord: 0, shut: 0, hp: 0, last: h, best: h, marks: [] }); g.dmg += h.dmg; g.hp = h.hp; g.last = h; if (h.shut || (h.guard && !h.dmg)) g.shut++; if (h.chord >= 2 && !h.shut) { const m = g.marks[g.marks.length - 1]; if (m && h.chord > m.chord && h.bt - m.bt <= 45) g.marks[g.marks.length - 1] = h; else g.marks.push(h); } if (h.chord > g.chord) { g.chord = h.chord; g.best = h; } }
    const kills = new Set(ev.filter(e => e.t === 'kill').map(e => e.id));
    for (const m of st.mutes) {
      if (m.hp <= 0) continue; const p = S.mutePaths[m.id]; if (m.type === 'eaves') { drawLeaps(m, p, ev, U1); continue; } if (p && !m.boss) { const e = p[p.length - 1], L = Math.hypot(e[0] - m.x, e[1] - m.z); if (L > m.r + 2.2) { ink.path(p.filter((_, i) => i % 4 === 0 || i === p.length - 1), { style: 2, w: .17, c: INK.bone, a: .5, y: .5 }); const b = p[Math.max(0, p.length - 4)]; ink.glyph('arrow', e[0], .55, e[1], { size: 2.8, px: 11, c: INK.bone, a: .8, flat: angleTo(b[0], b[1], e[0], e[1]) }); } }
    }
    for (const g of by.values()) {
      const m = st.mutes.find(q => q.id === g.id); const dead = kills.has(g.id); loss.set(g.part || g.id, { dmg: g.dmg, dead });
      // One seal for each of them: the fullest chord it will be caught in.
      const h = g.marks.reduce((m, q) => !m || q.chord > m.chord ? q : m, null); if (h) ink.glyph('c' + Math.min(5, h.chord), h.x, 1.2, h.z, { size: 6 + h.chord * 1.1, px: 28 + h.chord * 4, c: INK.hot, a: 1, bt: h.bt });
      const pt = g.part && m?.parts ? m.parts.find(q => q.id === g.part) : null, x = pt ? pt.x : m ? m.x : g.last.x, z = pt ? pt.z : m ? m.z : g.last.z, r = pt ? pt.r : m ? m.r : 3;
      if (g.dmg > 0 && m?.boss) ink.glyph('-' + Math.min(24, g.dmg), x, r * 1.5 + 3, z, { size: 5.6, px: 25, c: INK.hot, lift: .75 }); else if (g.shut && !g.dmg) ink.glyph('shut', x, r * 1.5 + 3, z, { size: 4.6, px: 20, c: INK.slate, lift: .6 });
      if (dead) ink.glyph('kill', x, .8, z + r * 1.35 + 1.5, { size: 4.6, px: 21, c: INK.hot, bt: g.last.bt });
    }
    // Harm to her: seals where it lands, gathered when they fall together.
    const seals = []; for (const h of S.harm) { const p = harmAt(h), s = seals.find(q => Math.hypot(q.x - p[0], q.z - p[1]) < 6 && Math.abs(q.bt - h.bt) < 50); if (s) s.dmg += h.dmg; else seals.push({ x: p[0], z: p[1], dmg: h.dmg, bt: h.bt }); }
    seals.forEach((s, i) => { ink.arc(s.x, s.z, 5.6, { style: 3, w: .3, c: INK.harm, a: 1, y: .8 }); ink.glyph('-' + Math.min(24, s.dmg), s.x, 7.5, s.z, { size: 7.6, px: 38, c: INK.harm, lift: 1.05 + (i % 2) * .15, bt: s.bt }); });
    // What the star will gain, as teeth on its own dial.
    const gain = S.final.star.lit && !st.star.lit ? st.star.need : S.final.star.kindle, lit = ev.some(e => e.t === 'ignite'), R = st.star.r * 1.62; if (!st.star.lit) { const to = lit ? st.star.need : Math.min(st.star.need, gain); if (to > st.star.kindle) ink.arc(0, 0, R + 2.4, { a0: -Math.PI / 2, a1: Math.PI * 1.5, w: .5, style: 4, n: st.star.need, stay: st.star.kindle, now: to, way: 0, c: INK.dim, a: .95, y: .5 }); else if (to < st.star.kindle) ink.arc(0, 0, R + 2.4, { a0: -Math.PI / 2, a1: Math.PI * 1.5, w: .5, style: 4, n: st.star.need, stay: to, now: st.star.kindle, way: 1, c: INK.dim, a: .95, y: .5 }); if (lit) ink.glyph('star', 0, st.star.r + 2, 0, { size: 13, px: 46, c: INK.hot, lift: .45 }); }
    ink.end();
  }

  /**
   * The four beats, each a numbered coin with the sign of its sound. They stand beside the course; if she hardly moves they
   * stand in a row below her; and where the row would lie on the sentence, two by two at her side.
   */
  function drawBeats(ev, path, slots, far, U1) {
    const sh = st.ship, gap = Math.max(6.4, 31 * U1), PX = 31, near = far < gap * 3, mid = lerpPath(path, 120), tilt = Math.max(.35, Math.sin((stage.rig.now?.tilt || 45) * Math.PI / 180)), down = U1 / tilt;
    // Everything is set out in pixels round the place on the page, so that no sign can lie on another whatever the framing.
    const px = (x, z) => stage.project(x, .8, z), foot = (lastFloor = floor || stage.height - stage.rig.insets.bottom) - PX * .62, row = [mid[0], mid[1] + far * .3 + 10 + gap * 1.05], two = near && px(row[0], row[1]).y > foot, SIDE = PX * .98;
    let side = path[path.length - 1][0] > sh.x + 1 ? -1 : 1; if (two) { const p = px(mid[0] + side * (13 + gap * 3.5), mid[1]); if (p.x < 18 || p.x > stage.width - 18) side = -side; }
    const marks = [0, 1, 2, 3].map(i => {
      const t = i * 60; if (t > S.ticks) return null; const p = lerpPath(path, t), q = lerpPath(path, Math.min(t + 18, 240)), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, nz = (q[0] - p[0]) / d, s = nz >= 0 ? 1 : -1;
      const a = slots[i], fired = !ev.some(e => e.t === 'fizzle' && e.slot === i), sound = a && fired && a.type !== 'rest' ? a.type : null, column = i % 2 ? 1 : -1;
      // Two by two, the sound stands on the outer side of its number, never over the number of another row.
      const m = { i, sound, px: p[0], pz: p[1], beside: two ? column : 0 };
      if (two) { m.x = mid[0] + side * (13 + gap * 2.1) + column * gap * .55; m.z = mid[1] + (i < 2 ? -.58 : .58) * PX * 1.08 * down; } else if (near) { m.x = mid[0] + (i - 1.5) * gap; m.z = row[1]; } else { m.x = p[0] + nx * s * 5.4; m.z = p[1] + nz * s * 5.4; }
      return m;
    }).filter(Boolean);
    if (two) { const low = Math.max(0, ...marks.map(m => px(m.x, m.z).y - foot)); for (const m of marks) m.z -= low * down; }
    if (!near) for (const m of marks) if (px(m.x, m.z).y > foot) m.z = m.pz - 9 - gap * .4;
    // Push apart whatever still overlaps. A number and the sound above it are one box, twice as tall as it is wide.
    const at = marks.map(m => px(m.x, m.z)), tall = m => (m.sound && !m.beside ? SIDE : 0);
    if (!two) for (let k = 0; k < 24; k++) { let still = true; for (let i = 0; i < marks.length; i++) for (let j = i + 1; j < marks.length; j++) {
      const a = at[i], b = at[j], dx = b.x - a.x, dy = b.y - a.y, ox = PX - Math.abs(dx), oy = PX + (dy > 0 ? tall(marks[j]) : tall(marks[i])) - Math.abs(dy); if (ox <= .5 || oy <= .5) continue; still = false;
      if (ox <= oy) { const s = (dx < 0 ? -1 : 1) * ox * .5; a.x -= s; b.x += s; } else { const s = (dy < 0 ? -1 : 1) * oy * .5; a.y -= s; b.y += s; }
      for (const p of [a, b]) p.y = Math.min(p.y, foot);
    } if (still) break; }
    marks.forEach((m, i) => { for (let k = 0; k < 3; k++) { const p = px(m.x, m.z); m.x += (at[i].x - p.x) * U1; m.z += (at[i].y - p.y) * down; } });
    if (two) marks.forEach((m, i) => { at[i] = px(m.x, m.z); });
    signsAt = []; const cx = cam().rx, cz = cam().rz;
    for (const m of marks) {
      const act = !!m.sound, sx = m.x + m.beside * cx * SIDE * U1, sz = m.z + m.beside * cz * SIDE * U1; ink.line(m.px, m.pz, m.x, m.z, { w: .1, c: INK.plan, a: .6, y: .72 }); ink.arc(m.px, m.pz, .7, { w: .3 + 2 * U1, c: INK.night, a: .9, y: .78 }); ink.arc(m.px, m.pz, .7, { w: .3, c: act ? INK.hot : INK.plan, a: 1, y: .8 });
      ink.glyph('b' + m.i, m.x, .8, m.z, { size: 6.4, px: 36, c: act ? INK.hot : INK.plan, a: act ? 1 : .86, bt: m.i * 60 }); if (act) ink.glyph(m.sound, sx, .8, sz, { size: 5.8, px: 30, c: INK.hot, lift: m.beside ? 0 : .98, bt: m.i * 60 });
      signsAt.push([m.x, m.z, 0]); if (act) signsAt.push([sx, sz, m.beside ? 0 : SIDE]);
    }
  }

  /** What the sky itself will do this bar: the comet's road, the answers, the tide's pull, the second star's round. */
  function drawSky(ev, U1) {
    const c = st.comet, coin = (k, x, z, col, o) => ink.glyph('b' + Math.max(0, Math.min(3, k)), x, .75, z, { size: 5.8, px: 27, c: col, ...o });
    if (c && c.bar - st.bar <= 1) {
      const now = c.bar === st.bar, dx = c.x1 - c.x0, dz = c.z1 - c.z0, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, k = 3 / L, x0 = c.x0 + dx * k, z0 = c.z0 + dz * k, x1 = c.x1 - dx * k, z1 = c.z1 - dz * k, yaw = Math.atan2(uz, ux);
      if (now) { // this bar: the whole width it will burn, and where it is on each beat
        ink.line(x0, z0, x1, z1, { w: c.r, style: 4, c: INK.harm, a: .5, y: .36, run: 26 });
        for (let i = 0; i < 4; i++) {
          const t = i * 60; if (t < c.bt0 || t > c.bt1) continue;
          const f = (t - c.bt0) / (c.bt1 - c.bt0), x = c.x0 + dx * f, z = c.z0 + dz * f;
          ink.line(x - uz * (c.r + 1), z + ux * (c.r + 1), x + uz * (c.r + 1), z - ux * (c.r + 1), { w: .2 + U1, c: INK.harm, a: 1, y: .6, bt: t });
          const s = Math.hypot(x - uz * 20, z + ux * 20) < Math.hypot(x + uz * 20, z - ux * 20) ? 1 : -1, off = c.r + 3 + 15 * U1;
          coin(i, x - uz * off * s, z + ux * off * s, INK.harm, { bt: t });
        }
        ink.glyph('arrow', x1 - ux * 3, .8, z1 - uz * 3, { size: 6, px: 24, c: INK.harm, flat: yaw });
      } else { ink.line(x0, z0, x1, z1, { w: .16, style: 1, c: INK.harm, a: .5, y: .4 }); for (const s of [-1, 1]) ink.line(x0 - uz * c.r * s, z0 + ux * c.r * s, x1 - uz * c.r * s, z1 + ux * c.r * s, { w: .09, c: INK.harm, a: .28, y: .4 }); ink.glyph('arrow', x1 - ux * 3, .8, z1 - uz * 3, { size: 4, px: 16, c: INK.harm, a: .7, flat: yaw }); }
      if (!now) ink.glyph('comet', c.x0 + ux * 10, .8, c.z0 + uz * 10, { size: 6.5, px: 30, c: INK.harm, a: .8 });
    }
    // Answers: a second bell across the star from the first. The thin line ties each to the toll it answers.
    if (st.sky === 'echo') for (const w of S.waves) if (w.src === 'answer' && w.tick0 >= S.tick0) {
      const bt = w.tick0 - S.tick0, own = bt >= 120;
      if (own) ink.line(-w.x, -w.z, w.x, w.z, { w: .1, style: 2, c: INK.gold, a: .3, y: .4 });
      ink.arc(w.x, w.z, 4.6, { w: .2, c: INK.hot, a: .9, y: .5 });
      ink.glyph('answer', w.x, 1, w.z, { size: 6, px: 28, c: INK.hot, bt });
      coin(Math.round(bt / 60), w.x + 5 + 16 * U1, w.z, INK.hot, { bt });
    }
    // The tide: how far each stone and chime will have been carried round.
    if (st.tide) for (const g of st.gongs) {
      const h = S.final.gongs.find(q => q.id === g.id), R = Math.hypot(g.x, g.z);
      if (!h || Math.hypot(h.x - g.x, h.z - g.z) < 1.2) continue;
      const a = Math.atan2(g.z, g.x), way = Math.sign(st.tide.w) || 1, b = Math.atan2(h.z, h.x), turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      ink.arc(0, 0, R, { a0: Math.min(a, a + turn), a1: Math.max(a, a + turn), style: 1, w: .2, c: INK.gold, a: .95, y: .5 });
      ink.arc(h.x, h.z, 2.8, { w: .13, c: INK.gold, a: .8, y: .5 });
      ink.glyph('arrow', Math.cos(b - way * 2.6 / R) * R, .7, Math.sin(b - way * 2.6 / R) * R, { size: 5, px: 22, c: INK.gold, flat: b + way * Math.PI / 2 });
    }
    // The second star: its road this bar, and a spark where it will be when a ring kindles it.
    const q = st.star2;
    if (q) {
      const to = q.a + q.w * S.ticks / 60;
      ink.arc(0, 0, q.d, { a0: Math.min(q.a, to), a1: Math.max(q.a, to), style: 1, w: .17, c: INK.bone, a: .8, y: .5 });
      ink.glyph('arrow', Math.cos(to) * q.d, .7, Math.sin(to) * q.d, { size: 3.4, px: 15, c: INK.bone, a: .95, flat: to + Math.sign(q.w) * Math.PI / 2 });
      let n = 0;
      for (const e of ev) if (e.t === 'kindle' && e.two && n++ < 6) {
        const a = q.a + q.w * e.bt / 60;
        ink.glyph('star', Math.cos(a) * (q.d + q.r + 2.5), 1.2, Math.sin(a) * (q.d + q.r + 2.5), { size: 3.4, px: 16, c: INK.hot, bt: e.bt });
      }
    }
    // Snuffers that will reach the star: what they pinch out, on the side they come from.
    let k = 0;
    for (const e of ev) if (e.t === 'snuff' && e.id) {
      const p = lerpPath(S.mutePaths[e.id], e.bt), l = p ? Math.hypot(p[0], p[1]) || 1 : 1, x = p ? p[0] / l : 0, z = p ? p[1] / l : 1, r = st.star.r + 1.5;
      ink.arc(0, 0, r + .6, { a0: Math.atan2(z, x) - .55, a1: Math.atan2(z, x) + .55, style: 3, w: .34, c: INK.harm, a: 1, y: .8 });
      ink.glyph('snuff', x * r, 9 + k * 3, z * r, { size: 6.4, px: 30, c: INK.harm, bt: e.bt, lift: .4 });
      ink.glyph('-' + Math.min(24, e.lost), x * r, 9 + k * 3, z * r, { size: 6.4, px: 32, c: INK.harm, bt: e.bt, lift: 1.35 });
      k++;
    }
  }
  /** An Eavesdrop goes in jumps, one for each sound: a hoop for each, with the beat that wakes it. */
  function drawLeaps(m, p, ev, U1) {
    if (!p) return; const jumps = [];
    for (const e of ev) if (e.t === 'leap' && e.id === m.id) {
      const l = jumps[jumps.length - 1]; if (l && e.bt - l.bt < 5) continue; jumps.push(e);
    }
    for (let i = 0; i < jumps.length; i++) {
      const e = jumps[i], a = lerpPath(p, e.bt), end = Math.min(jumps[i + 1]?.bt ?? 999, e.bt + 60, (p.length - 1) * 6), b = lerpPath(p, end), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 1.5) continue;
      const bites = S.harm.some(h => h.source === 'bite' && h.bt >= e.bt && h.bt <= end + 2 && Math.hypot(h.x - b[0], h.z - b[1]) < 14), col = bites ? INK.harm : INK.bone, ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d;
      ink.line(a[0], a[1], b[0], b[1], { w: .24 + U1 * .8, style: 1, c: col, a: .9, y: .6 });
      ink.glyph('arrow', b[0], .7, b[1], { size: 4, px: 17, c: col, flat: Math.atan2(uz, ux), bt: e.bt });
      // it stopped short of the sound
      if (e.x != null && Math.hypot(e.x - b[0], e.z - b[1]) > 5) ink.line(b[0], b[1], e.x, e.z, { w: .1, style: 2, c: col, a: .4, y: .5 });
      const s = uz > 0 ? 1 : -1;
      ink.glyph('leap', a[0] + ux * d * .45 - uz * s * (3 + 10 * U1), 1, a[1] + uz * d * .45 + ux * s * (3 + 10 * U1), { size: 5, px: 24, c: col, bt: e.bt });
      if (jumps.length > 1 || e.bt > 5) ink.glyph('b' + Math.min(3, Math.round(e.bt / 60)), a[0] + ux * d * .45 - uz * s * (3 + 10 * U1), 1, a[1] + uz * d * .45 + ux * s * (3 + 10 * U1), { size: 4, px: 20, c: col, bt: e.bt, lift: -.95 });
    }
  }

  const view = {
    object3d: group, loss, /** The lowest line on the page the beats may reach. */ get floor() { return floor; }, set floor(y) { floor = y; },
    /** Where the beats and their sounds stand on the page just now. */
    spots() { return S && !hidden ? signsAt.map(([x, z, up]) => { const p = stage.project(x, .8, z); return { x: p.x, y: p.y - up, behind: p.behind }; }) : []; },
    setBell(id) { ghost.setBell(id); },
    /** World units under one css pixel in the middle of the arena. */
    unit() { const a = stage.project(0, 0, 0), b = stage.project(10, 0, 0); return 10 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)); },
    /** The whole bar to come. sim is simulateBar's result, plan the plan it was made from. */
    show(state, sim, plan) { st = state; S = sim; P = plan; hidden = !sim; waves = sim ? sim.waves : []; if (hidden) { ink.begin(); ink.end(); live.begin(); live.end(); ghost.object3d.visible = false; loss.clear(); } else draw(); },
    /** Hold the ghosts at one bar tick (a scrubber), or null to let them play round and round. */
    hold(t) { held = t; }, /** No ghosts: the real things are being shown at that moment instead. */ quiet(q) { mute = q; }, get sim() { return S; }, get tick() { return S ? now() : null; }, get active() { return !hidden; },
    update(dt) {
      if (hidden) return; clock += dt; const t = now();
      if (S && clock - drawnAt > .16 && (Math.abs(view.unit() / lastUnit - 1) > .035 || (floor && Math.abs(floor - lastFloor) > 4))) draw();                  // the camera has moved since these marks were set out
      ink.uniforms.at.value = t; live.begin(); if (mute) { live.end(); ghost.object3d.visible = false; return; }
      const hem = 2 * lastUnit, T = S.tick0 + t, on = held === null ? Math.min(1, t / 14) * Math.min(1, Math.max(0, (S.ticks + 14 - t) / 14)) : 1;
      for (const w of waves) { const R = w.speed * (T - w.tick0) / 60; if (R <= .2 || R > w.maxR) continue; const k = 1 - .55 * R / w.maxR; if (w.team === 'bell') { const t0 = w.power >= 2 ? .3 : .2; live.arc(w.x, w.z, R, { w: t0 + hem, c: INK.night, a: .62 * k * on, y: .58 }); live.arc(w.x, w.z, R, { w: t0, c: w.src === 'answer' ? INK.gold : INK.plan, a: .92 * k * on, y: .6 }); } else live.arc(w.x, w.z, R, { style: 3, w: .28, c: INK.harm, a: .95 * k * on, y: .6 }); }
      const p = lerpPath(S.shipPath, t), q = lerpPath(S.shipPath, Math.max(0, t - 6)), moved = Math.hypot(p[0] - st.ship.x, p[1] - st.ship.z); ghost.object3d.visible = moved > 1.5; if (ghost.object3d.visible) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); ghost.place(p[0], shipY, p[1], d > .1 ? angleTo(q[0], q[1], p[0], p[1]) : st.ship.heading); ghost.alpha.value = .9 * on; }
      // The comet and the second star at that same moment.
      const c = st.comet;
      if (c && c.bar === st.bar && t >= c.bt0 && t <= c.bt1) {
        const f = (t - c.bt0) / (c.bt1 - c.bt0), x = c.x0 + (c.x1 - c.x0) * f, z = c.z0 + (c.z1 - c.z0) * f;
        live.arc(x, z, c.r, { w: .4, c: INK.harm, a: on, y: .7 });
        live.glyph('comet', x, .9, z, { size: 7.5, px: 34, c: INK.harm, a: on, flat: Math.atan2(c.z1 - c.z0, c.x1 - c.x0) });
      }
      const s2 = st.star2;
      if (s2) {
        const a = s2.a + s2.w * t / 60;
        live.arc(Math.cos(a) * s2.d, Math.sin(a) * s2.d, s2.r + .8, { w: .2, c: INK.hot, a: .8 * on, y: .6 });
      }
      live.end(); fade = on;
    },
    /** Where a Mute (or part) will be at the ghost's moment; null when it is not moving or already gone. */
    at(id) { if (hidden) return null; const p = S.mutePaths[id] || S.partPaths[id], t = now(); if (!p || t / 6 > p.length - .5) return null; return lerpPath(p, t); }, get strength() { return fade; },
    dispose() { ink.dispose(); live.dispose(); ghost.dispose(); },
  };
  function now() { if (held !== null) return Math.min(held, S.ticks); return Math.min(S.ticks + 14, (clock % (LOOP + REST)) / LOOP * BAR_TICKS); }
  return view;
}
export { SHROUD_R, traceLine, angleTo };
