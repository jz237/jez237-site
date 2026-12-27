// Light and matter: curtains of sound that stand on every wave front, plucked strings for lances, cuts for needles,
// gold leaf, paper scraps, and the great engraved seals that open where rings arrive together. Fixed pools, no garbage.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, gridLine } from './noise.js';
const { TSL } = THREE;
const { Fn, If, Discard, vec2, vec3, vec4, float, uniform, attribute, mix, smoothstep, step, clamp, max, min, pow, dot, cross, length, normalize, sin, cos, atan, exp, fract, floor, select,
  positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, color, varying } = TSL;
const TAU = Math.PI * 2, SIGH = { fall: 1.2, drag: 1.1 };

export const FX_QUALITY = { ultra: { sparks: 7000, k: 1, seg: 320 }, high: { sparks: 5000, k: .7, seg: 256 }, medium: { sparks: 2600, k: .42, seg: 176 }, low: { sparks: 1200, k: .22, seg: 112 } };
const quadGeo = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const stripGeo = n => { const g = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let i = 0; i <= n; i++) { p.push(i / n, 0, 0, i / n, 1, 0); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
const inst = (g, names, cap) => { const b = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 4 * names.length), 4 * names.length, 1); b.setUsage(THREE.DynamicDrawUsage); names.forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); return b; };

export function createFx(stage, { quality = stage.quality } = {}) {
  const Q = { ...(FX_QUALITY[quality] || FX_QUALITY.high) }, group = new THREE.Group(), T = uniform(0), time = stage.env.timeUniform, field = stage.env.medium.field; group.name = 'fx'; let clock = 0;
  const mesh = (g, m, order, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.renderOrder = order; o.visible = false; group.add(o); return o; };

  // ---- curtains: the front of a ring, standing up out of the ink --------------------------------------------------------
  const WC = 40, wg = stripGeo(Q.seg), wb = inst(wg, ['w0', 'w1'], WC); let wn = 0;
  const wv = varying(vec4(0), 'vCurtain'), ww = varying(vec4(0), 'vCurtainW');
  const front = (h, lean) => Fn(() => { const a = attribute('w0', 'vec4'), an = positionGeometry.x.mul(TAU), d = vec2(cos(an), sin(an)), y = positionGeometry.y, r = a.z.add(y.mul(lean)), p = a.xy.add(d.mul(r)); wv.assign(vec4(an, y, a.z, 0)); ww.assign(attribute('w1', 'vec4')); const f = field(a.xy.add(d.mul(max(a.z.sub(.6), 0)))); wv.w.assign(f.y); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(p.x, y.mul(h).add(f.x.mul(1.3)), p.y, 1))); })();
  const bellMat = new THREE.NodeMaterial(); bellMat.name = 'curtain'; bellMat.transparent = true; bellMat.depthWrite = false; bellMat.blending = THREE.AdditiveBlending; bellMat.side = THREE.DoubleSide;
  bellMat.vertexNode = front(attribute('w1', 'vec4').x.mul(3.4).add(1.2), 1.5);
  bellMat.fragmentNode = Fn(() => {
    const y = clamp(wv.y, 0, 1), s = wv.x.mul(wv.z), n = noise4(vec3(s.mul(.16), y.mul(1.1).sub(time.mul(1.6)), ww.z.mul(9))).toVar(), live = smoothstep(.02, .16, wv.w).mul(ww.x);
    const strings = gridLine(s.mul(1.25), 1.2).mul(smoothstep(1, .1, y.add(n.r.mul(.55)))).mul(.5), veil = pow(y.oneMinus(), 2.6).mul(.34), lip = smoothstep(.09, 0, y).mul(.9);
    return vec4(mix(color('#e89a2c'), color('#ffe2a4'), y.oneMinus().pow(5)).mul(strings.add(veil).add(lip)).mul(live).mul(n.g.mul(.35).add(.85)), 1); })();
  const muteMat = new THREE.NodeMaterial(); muteMat.name = 'torn front'; muteMat.transparent = true; muteMat.depthWrite = false; muteMat.side = THREE.DoubleSide;
  muteMat.vertexNode = front(float(2.7), -.5);
  muteMat.fragmentNode = Fn(() => { // a wall of torn teeth: bone outside, vermilion where it is cut
    const n = max(floor(wv.z.mul(TAU).div(2.5)), 5), u = wv.x.div(TAU).mul(n), i = floor(u), h = fract(sin(i.mul(12.99).add(ww.z.mul(40))).mul(43758.5)), f = fract(u).sub(.5).abs().mul(2), top = float(.34).add(h.mul(.66)).mul(f.oneMinus()), y = wv.y, live = ww.x.mul(1.5).min(1), px = y.fwidth().add(f.fwidth());
    const body = smoothstep(px, px.negate(), y.sub(top)), side = select(fract(u).lessThan(.5), float(1), float(.52)), cut = smoothstep(.07, 0, top.sub(y)).max(smoothstep(.06, 0, y));
    return vec4(mix(color('#efe4cc').mul(side).mul(.86), color('#e2492c').mul(1.1), cut), body.mul(live).mul(.94)); })();
  const curtains = mesh(wg, bellMat, 8, 'curtains'), mg = wg.clone(); mg.setAttribute('position', wg.attributes.position); mg.setIndex(wg.index); const mb = inst(mg, ['w0', 'w1'], 24), torn = mesh(mg, muteMat, 8.2, 'torn fronts'); let mn = 0;

  // ---- strings and cuts -------------------------------------------------------------------------------------------------
  const SC = 40, sg = stripGeo(72), sb = inst(sg, ['l0', 'l1', 'l2'], SC); let sAt = 0; for (let i = 0; i < SC; i++) sb.array[i * 12 + 4] = -99;
  const lv = varying(vec4(0), 'vString'), lk = varying(vec4(0), 'vStringK');
  const strMat = new THREE.NodeMaterial(); strMat.name = 'string'; strMat.transparent = true; strMat.depthWrite = false; strMat.side = THREE.DoubleSide; strMat.blending = THREE.AdditiveBlending;
  strMat.vertexNode = Fn(() => { // plucked: the lance is a string that keeps sounding after the blow
    const p = attribute('l0', 'vec4'), k = attribute('l1', 'vec4'), e = attribute('l2', 'vec4'), u = positionGeometry.x, v = positionGeometry.y.mul(2).sub(1), age = T.sub(k.x).toVar(), d = p.zw.sub(p.xy), L = max(length(d), .01), dir = d.div(L), nrm = vec2(dir.y.negate(), dir.x);
    const wob = sin(u.mul(Math.PI)).mul(cos(age.mul(46))).add(sin(u.mul(Math.PI * 3)).mul(cos(age.mul(97))).mul(.45)).add(sin(u.mul(Math.PI * 5)).mul(cos(age.mul(151))).mul(.25)).mul(exp(age.mul(-4.2))).mul(k.w).mul(L.div(60).min(1.3)).mul(smoothstep(.02, .1, age));
    const c = mix(p.xy, p.zw, u).add(nrm.mul(wob)), mid = vec3(c.x, e.x, c.y), view = normalize(cameraPosition.sub(mid)), side = normalize(cross(vec3(dir.x, 0, dir.y), view)), w = k.z.mul(6), pos = mid.add(side.mul(v).mul(w)); lv.assign(vec4(u.mul(L), v.mul(6), age, L)); lk.assign(vec4(k.y, e.y, e.z, k.z)); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(pos, 1))); })();
  strMat.fragmentNode = Fn(() => {
    const age = lv.z, head = age.sub(lk.y).mul(900), on = smoothstep(0, 4, head.sub(lv.x)).mul(select(age.greaterThan(lk.y), float(1), float(0))), v = lv.y.abs(), life = exp(age.sub(lk.y).mul(-3.4)).mul(smoothstep(lk.x, lk.x.mul(.6), age)), n = noise4(vec3(lv.x.mul(.35), lv.y.mul(.5), age.mul(3)));
    const core = exp(v.mul(v).mul(-2.6)).mul(3.4), halo = exp(v.mul(-1.15)).mul(.42), curl = smoothstep(.5, .1, v.sub(sin(lv.x.mul(.9).sub(age.mul(26))).mul(1.7).abs().add(.8)).abs()).mul(.5).mul(exp(age.mul(-6)));
    return vec4(mix(color('#ff9a2a'), color('#ffedc0'), core.min(1)).mul(core.add(halo.mul(n.r.mul(.6).add(1))).add(curl)).mul(on).mul(life), 1); })();
  const strings = mesh(sg, strMat, 9, 'strings');
  const cg = stripGeo(56), cb = inst(cg, ['l0', 'l1', 'l2'], 16); let cAt = 0; for (let i = 0; i < 16; i++) cb.array[i * 12 + 4] = -99;
  const cutMat = new THREE.NodeMaterial(); cutMat.name = 'cut'; cutMat.transparent = true; cutMat.depthWrite = false; cutMat.side = THREE.DoubleSide;
  cutMat.vertexNode = Fn(() => { const p = attribute('l0', 'vec4'), k = attribute('l1', 'vec4'), e = attribute('l2', 'vec4'), u = positionGeometry.x, v = positionGeometry.y.mul(2).sub(1), age = T.sub(k.x), d = p.zw.sub(p.xy), L = max(length(d), .01), dir = d.div(L), nrm = vec2(dir.y.negate(), dir.x), c = mix(p.xy, p.zw, u).add(nrm.mul(v).mul(k.z)); lv.assign(vec4(u.mul(L), v.mul(k.z), age, L)); lk.assign(vec4(k.y, e.y, e.z, k.z)); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(c.x, e.x, c.y, 1))); })();
  cutMat.fragmentNode = Fn(() => { // the sheet of the sky is scored, torn open, and closes again
    const age = lv.z, x = lv.x, head = age.mul(1100), on = smoothstep(0, 6, head.sub(x)), tooth = fract(x.div(2.3)).sub(.5).abs().mul(2).mul(.8).add(noise4(vec3(x.mul(.5), lk.z, 1)).r.mul(.6)), wide = exp(age.mul(-3.6)).mul(lk.w.mul(.8)).mul(smoothstep(0, 5, x)).mul(smoothstep(lv.w, lv.w.sub(9), x)), v = lv.y.abs().sub(tooth.sub(.5).mul(wide).mul(.95)).toVar(), px = lv.y.fwidth().mul(.8);
    const hole = smoothstep(px, px.negate(), v.sub(wide.mul(.62))), lip = smoothstep(px, px.negate(), v.sub(wide.mul(.62)).abs().sub(wide.mul(.1).add(.05))), red = smoothstep(px, px.negate(), v.sub(wide.mul(.98)).abs().sub(.07)), sp = smoothstep(3.6, 0, lv.y.abs()).mul(exp(age.mul(-14))), a = max(max(hole.mul(.96), lip), max(red.mul(.9), sp.mul(.6)));
    return vec4(mix(mix(vec3(.001, .001, .004), color('#f3e8d2'), lip.max(sp)), color('#ff5230').mul(1.5), red.mul(lip.oneMinus())), a.mul(on).mul(smoothstep(lk.x, lk.x.mul(.7), age))); })();
  const cuts = mesh(cg, cutMat, 9.2, 'cuts');

  // ---- gold leaf ---------------------------------------------------------------------------------------------------------
  const PC = Q.sparks, pg = quadGeo(), pb = inst(pg, ['p0', 'p1', 'p2', 'p3'], PC); let pAt = 0, pLast = -99, pDirty = false; for (let i = 0; i < PC; i++) pb.array[i * 16 + 3] = -99;
  const pv = varying(vec4(0), 'vLeaf'), pc = varying(vec3(0), 'vLeafC');
  const leafMat = new THREE.NodeMaterial(); leafMat.name = 'gold leaf'; leafMat.transparent = true; leafMat.depthWrite = false; leafMat.blending = THREE.AdditiveBlending;
  leafMat.vertexNode = Fn(() => {
    const a = attribute('p0', 'vec4'), b = attribute('p1', 'vec4'), c = attribute('p2', 'vec4'), g = attribute('p3', 'vec4'), age = T.sub(a.w).toVar(), k = age.div(b.w).toVar(), drag = c.x, w = vec4(0).toVar(); w.assign(vec4(2, 2, 2, 1));
    If(k.lessThan(1).and(k.greaterThanEqual(0)), () => {
      const glide = float(1).sub(exp(drag.mul(age).negate())).div(drag), p = a.xyz.add(b.xyz.mul(glide)).toVar(); p.y.addAssign(c.y.mul(age).mul(age).mul(.5)); const n = noise4(p.mul(.11).add(vec3(0, age.mul(.35), g.w.mul(3)))); p.addAssign(vec3(n.r, n.g.mul(.5), n.r.sub(n.g)).mul(age.min(1.4)).mul(2.1));
      p.assign(mix(p, g.xyz, k.mul(k).mul(k.mul(-2).add(3)).mul(step01(g.w)))); const mv = cameraViewMatrix.mul(vec4(p, 1)), fade = smoothstep(1, .45, k).mul(smoothstep(0, .02, k)), size = c.z.mul(fade.mul(.6).add(.4)), sp = age.mul(g.w.abs().mul(9).add(3)).add(g.w.mul(40)), q = positionGeometry.xy, r = vec2(q.x.mul(cos(sp)).sub(q.y.mul(sin(sp))), q.x.mul(sin(sp)).add(q.y.mul(cos(sp)))).mul(vec2(1, cos(sp.mul(1.7)).abs().mul(.75).add(.25)));
      pv.assign(vec4(q, fade, cos(sp.mul(2.3)).mul(.5).add(.5))); w.assign(cameraProjectionMatrix.mul(vec4(mv.xy.add(r.mul(size)), mv.z, 1)));
      const hue = c.w; pc.assign(select(hue.lessThan(.5), mix(vec3(1, .62, .18), vec3(1, .86, .5), fract(g.w.abs().mul(7.3))), select(hue.lessThan(1.5), vec3(1, .2, .08), select(hue.lessThan(2.5), vec3(.24, .78, .62), vec3(.9, .82, .66)))));
    }); return w; })();
  function step01(w) { return select(w.lessThan(0), float(1), float(0)); }                          // a negative seed means: fly to p3.xyz
  leafMat.fragmentNode = Fn(() => { const d = pv.x.abs().add(pv.y.abs()), f = smoothstep(1, .55, d); return vec4(pc.mul(f.mul(pv.w.pow(6).mul(4.2).add(.55))).mul(pv.z), 1); })();
  const leaves = mesh(pg, leafMat, 9.5, 'gold leaf');
  function spark(x, y, z, vx, vy, vz, life, size, { drag = 1.6, fall = -3, hue = 0, seed = Math.random(), to = null, wait = 0 } = {}) { const a = pb.array, o = pAt * 16; pAt = (pAt + 1) % PC; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = clock + wait; a[o + 4] = vx; a[o + 5] = vy; a[o + 6] = vz; a[o + 7] = life; a[o + 8] = drag; a[o + 9] = fall; a[o + 10] = size; a[o + 11] = hue; a[o + 12] = to ? to[0] : 0; a[o + 13] = to ? to[1] : 0; a[o + 14] = to ? to[2] : 0; a[o + 15] = to ? -seed - .01 : seed + .01; pLast = Math.max(pLast, clock + wait + life); pDirty = true; }

  // ---- scraps of paper ----------------------------------------------------------------------------------------------------
  const RC = 420, rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -.6, 0, 1.1, -.5, 0, .1, .3, .35, .1, .3, .35, 1.1, -.5, 0, .3, 1.2, 0, -1, -.6, 0, .1, .3, .35, .3, 1.2, 0], 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute([0, -.35, .94, 0, -.35, .94, 0, -.35, .94, .5, .1, .86, .5, .1, .86, .5, .1, .86, -.6, .4, .7, -.6, .4, .7, -.6, .4, .7], 3)); const rb = inst(rg, ['p0', 'p1', 'p2'], RC); let rAt = 0, rLast = -99; for (let i = 0; i < RC; i++) rb.array[i * 12 + 3] = -99;
  const scrapMat = new THREE.NodeMaterial(); scrapMat.name = 'scraps'; scrapMat.side = THREE.DoubleSide; const rv = varying(vec4(0), 'vScrap');
  scrapMat.vertexNode = Fn(() => { const a = attribute('p0', 'vec4'), b = attribute('p1', 'vec4'), c = attribute('p2', 'vec4'), age = T.sub(a.w), k = age.div(b.w), w = vec4(2, 2, 2, 1).toVar(); If(k.lessThan(1).and(k.greaterThanEqual(0)), () => { const drag = float(2.1), p = a.xyz.add(b.xyz.mul(float(1).sub(exp(drag.mul(age).negate())).div(drag))).toVar(); p.y.addAssign(age.mul(age).mul(-1.1)); p.x.addAssign(sin(age.mul(2.4).add(c.y.mul(20))).mul(age).mul(.8)); const ax = normalize(vec3(sin(c.y.mul(31)), cos(c.y.mul(17)), sin(c.y.mul(53)))), an = age.mul(c.z).add(c.y.mul(12)), rot = v => v.mul(cos(an)).add(cross(ax, v).mul(sin(an))).add(ax.mul(dot(ax, v)).mul(cos(an).oneMinus())); rv.assign(vec4(rot(attribute('normal', 'vec3')), k)); w.assign(cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(p.add(rot(positionGeometry).mul(c.x).mul(smoothstep(1, .55, k))), 1)))); }); return w; })();
  scrapMat.fragmentNode = Fn(() => { const nl = dot(normalize(rv.xyz), normalize(vec3(-.7, .62, .34))).abs(); return vec4(mix(mix(color('#2b3157'), color('#f4ead3'), nl.mul(.85).add(.15)), color('#ffc04d').mul(1.8), smoothstep(.3, .95, rv.w)), 1); })();
  const scraps = mesh(rg, scrapMat, 0, 'scraps');
  function scrap(x, y, z, vx, vy, vz, life, size) { const a = rb.array, o = rAt * 12; rAt = (rAt + 1) % RC; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = clock; a[o + 4] = vx; a[o + 5] = vy; a[o + 6] = vz; a[o + 7] = life; a[o + 8] = size; a[o + 9] = Math.random(); a[o + 10] = (Math.random() - .5) * 18; a[o + 11] = 0; rLast = Math.max(rLast, clock + life); rb.needsUpdate = true; }

  // ---- seals: chords, harm, mending, great chords -----------------------------------------------------------------------------------------
  const FC = 28, fg = quadGeo(), fb = inst(fg, ['f0', 'f1'], FC); let fAt = 0, fLast = -99; for (let i = 0; i < FC; i++) fb.array[i * 8 + 4] = -99;
  const fv = varying(vec4(0), 'vSeal'), fk = varying(vec4(0), 'vSealK');
  const sealMat = new THREE.NodeMaterial(); sealMat.name = 'seal'; sealMat.transparent = true; sealMat.depthWrite = false; sealMat.blending = THREE.AdditiveBlending; sealMat.side = THREE.DoubleSide;
  sealMat.vertexNode = Fn(() => { const a = attribute('f0', 'vec4'), b = attribute('f1', 'vec4'), age = T.sub(b.x), k = age.div(b.y), w = vec4(2, 2, 2, 1).toVar(); If(k.lessThan(1).and(k.greaterThanEqual(0)), () => { const q = positionGeometry.xy, s = a.w.mul(float(1).sub(exp(age.mul(-9))).mul(.86).add(.14).add(age.mul(.1))); fv.assign(vec4(q.mul(1.12), age, k)); fk.assign(b); w.assign(cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(a.x.add(q.x.mul(s)), a.y, a.z.add(q.y.mul(s)), 1)))); }); return w; })();
  sealMat.fragmentNode = Fn(() => {
    const q = fv.xy, r = length(q).toVar(), an = atan(q.y, q.x).toVar(), age = fv.z, k = fv.w, n = fk.z, kind = fk.w, px = r.fwidth().mul(1.1).add(.0005).toVar(), out = vec3(0).toVar();
    const ln = (d, w) => smoothstep(px.add(w), float(w), d.abs()), sweep = smoothstep(0, .16, age.mul(3.4).sub(fract(an.div(TAU).add(.25)).mul(.8))), fade = smoothstep(1, .35, k).mul(smoothstep(0, .04, age));
    const rot = (p, t) => vec2(p.x.mul(cos(t)).sub(p.y.mul(sin(t))), p.x.mul(sin(t)).add(p.y.mul(cos(t))));
    If(kind.lessThan(.5), () => { // n rings through one another, a star of n points, a graduated limb
      const g = float(0).toVar(), spin = age.mul(.5), sec = float(TAU).div(n), p = rot(q, spin).toVar(), lobes = float(0).toVar();
      for (let i = 0; i < 5; i++) { const t = sec.mul(i).sub(Math.PI / 2), use = select(float(i).lessThan(n), float(1), float(0)), c = vec2(cos(t), sin(t)).mul(.3), d = length(p.sub(c)); g.addAssign(ln(d.sub(.36), .008).mul(use)); g.addAssign(ln(d.sub(.325), .002).mul(use).mul(.6)); lobes.addAssign(smoothstep(.36, .34, d).mul(use)); }
      const inner = smoothstep(n.sub(.4), n.sub(.1), lobes), b = rot(q, spin.negate().mul(1.4)), ba = atan(b.y, b.x), sp = fract(ba.div(sec)).sub(.5).abs().mul(2), pt = mix(float(.40), float(.80), pow(sp, 1.6)); g.addAssign(ln(r.sub(pt), .005).mul(smoothstep(.36, .5, r)).mul(.9));
      g.addAssign(ln(r.sub(.86), .007)); g.addAssign(ln(r.sub(.955), .003).mul(.8)); const tk = fract(an.div(TAU).mul(n.mul(12))).sub(.5).abs().div(n.mul(12)).mul(TAU).mul(r), big = fract(an.div(TAU).mul(n.mul(3))).sub(.5).abs().div(n.mul(3)).mul(TAU).mul(r); g.addAssign(smoothstep(px.add(.003), float(.003), tk).mul(smoothstep(.86, .87, r)).mul(smoothstep(.915, .905, r)).mul(.8)); g.addAssign(smoothstep(px.add(.006), float(.006), big).mul(smoothstep(.86, .87, r)).mul(smoothstep(.955, .945, r)));
      const burst = exp(age.mul(-7)).mul(exp(r.mul(-3.6))).mul(5), rays = pow(max(cos(an.mul(n.mul(4))), 0), 18).mul(exp(age.mul(-4.5))).mul(smoothstep(1, .1, r)).mul(1.1), hatch = gridLine(p.x.add(p.y).mul(34), 1).mul(inner).mul(.6);
      out.assign(mix(color('#f2a63a'), color('#ffe6ac'), inner.add(exp(age.mul(-5))).min(1)).mul(g.mul(sweep).mul(1.5).add(hatch.mul(sweep)).add(inner.mul(.35).mul(sweep))).add(color('#ffdf9c').mul(burst.add(rays)))); }).ElseIf(kind.lessThan(1.5), () => { // harm: a broken seal
      const gap = noise4(vec3(cos(an).mul(1.4), sin(an).mul(1.4), fk.x)).toVar(), tooth = fract(an.div(TAU).mul(26)).sub(.5).abs().mul(.13), rr = r.sub(.72).add(tooth).add(gap.g.mul(.05)), g = ln(rr, .02).mul(smoothstep(-.25, .05, gap.r)).add(ln(r.sub(.5), .005)), crack = ln(gap.g.mul(.35).add(noise4(vec3(q.mul(3.2), fk.x)).r.mul(.2)), .008).mul(smoothstep(.95, .3, r)).mul(smoothstep(.1, .25, r)); out.assign(color('#ff4a24').mul(g.mul(1.6).add(crack.mul(1.4)).add(exp(age.mul(-8)).mul(exp(r.mul(-3))).mul(2.5)))); }).ElseIf(kind.lessThan(2.5), () => { // mending: a ring that closes, with leaves
      const lf = pow(sin(an.mul(4)).abs(), .7).mul(.2).add(.5), done = smoothstep(0, .12, age.mul(1.7).sub(fract(an.div(TAU).add(.25)))); out.assign(color('#7fe0c2').mul(ln(r.sub(lf), .01).add(ln(r.sub(.8), .008)).mul(done).mul(1.2).add(exp(age.mul(-4)).mul(exp(r.mul(-3.4)))))); }).ElseIf(kind.greaterThan(3.5), () => { // a great chord: light thrown outward along the page, and a rim of gold running before it
      const run = float(1).sub(exp(age.mul(-4.2))), N = n.mul(8), f = fract(an.div(TAU).mul(N)).sub(.5).abs().mul(2), jag = noise4(vec3(cos(an).mul(5), sin(an).mul(5), fk.x)).r.mul(.22).add(.8), len = run.mul(jag).mul(mix(float(.62), float(1), step(.5, fract(an.div(TAU).mul(N).mul(.5)))));
      const beam = pow(f.oneMinus(), 5).mul(smoothstep(len, len.mul(.35), r)).mul(smoothstep(.02, .16, r)).mul(exp(age.mul(-3.6))).mul(1.35), rim = ln(r.sub(run.mul(.97)), .008).mul(2).add(ln(r.sub(run.mul(.9)), .003)).mul(exp(age.mul(-2.4))), core = exp(r.mul(-11)).mul(exp(age.mul(-6.5))).mul(3.4);
      out.assign(mix(color('#ffb347'), color('#fff0c8'), exp(r.mul(-3))).mul(beam.add(rim).add(core))); }).Else(() => { // shut, sheltered, blocked: a plain quiet ring
      out.assign(color('#9fb0dc').mul(ln(r.sub(.7), .012).add(ln(r.sub(.56), .003)).add(gridLine(q.y.mul(16), 1).mul(smoothstep(.56, .54, r)).mul(.35))).mul(.8)); });
    return vec4(out.mul(fade).mul(smoothstep(1.1, .97, r)), 1); })();
  const seals = mesh(fg, sealMat, 13, 'seals');
  function seal(x, y, z, size, life, n, kind) { const a = fb.array, o = fAt * 8; fAt = (fAt + 1) % FC; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = size; a[o + 4] = clock; a[o + 5] = life; a[o + 6] = n; a[o + 7] = kind; fLast = Math.max(fLast, clock + life); fb.needsUpdate = true; }

  // ---- windows: a kill made of three rings or more opens one for a moment, tracery and coloured light, behind where it stood --------------
  // Two instances each: the window itself, upright, and its light lying on the ink toward you. The glass stays thin so that whatever lives shows through.
  const NC = 8, ng = quadGeo(), nb = inst(ng, ['n0', 'n1'], NC); let nAt = 0, nLast = -99; for (let i = 0; i < NC; i++) nb.array[i * 8 + 4] = -99;
  const nv = varying(vec4(0), 'vWindow'), nk = varying(vec4(0), 'vWindowK');
  const winMat = new THREE.NodeMaterial(); winMat.name = 'window of light'; winMat.transparent = true; winMat.depthWrite = false; winMat.blending = THREE.AdditiveBlending; winMat.side = THREE.DoubleSide;
  const archHalf = n => n.mul(.0375).add(.1025);      // half the width of the great arch, its height being 1
  winMat.vertexNode = Fn(() => {
    const a = attribute('n0', 'vec4'), b = attribute('n1', 'vec4'), age = T.sub(b.x), k = age.div(b.y), w = vec4(2, 2, 2, 1).toVar();
    If(k.lessThan(1).and(k.greaterThanEqual(0)), () => {
      const d = normalize(cameraPosition.xz.sub(a.xz)), right = vec2(d.y, d.x.negate()), q = positionGeometry.xy, H = a.w, W = archHalf(b.z).add(.02);
      const up = q.y.mul(.5).add(.5), across = q.x.mul(W).mul(H), rise = up.mul(H);
      nv.assign(vec4(q.x.mul(W), up, age, k)); nk.assign(b);
      // Upright it leans back a little, so that it is seen whole from above; lying down it is only the light it throws.
      const foot = a.xz.sub(d.mul(2.5)).add(right.mul(across));
      const stands = vec3(foot.x.sub(d.x.mul(rise).mul(.62)), rise.mul(.79).add(.2), foot.y.sub(d.y.mul(rise).mul(.62)));
      const lies = vec3(foot.x.add(d.x.mul(rise)), .3, foot.y.add(d.y.mul(rise)));
      w.assign(cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(mix(stands, lies, b.w), 1))));
    }); return w; })();
  winMat.fragmentNode = Fn(() => {
    const x = nv.x, y = nv.y, age = nv.z, k = nv.w, n = nk.z.min(5).toVar(), flat = nk.w, px = y.fwidth().mul(1.2).add(.0008).toVar();
    const line = (d, w) => smoothstep(px.add(w), float(w), d.abs()), inside = d => smoothstep(px, px.negate(), d);
    // A pointed arch is two circles leaning on each other: below the spring it is only a wall.
    const pointed = (lx, h, spring) => select(y.greaterThan(spring), length(vec2(lx.add(h), y.sub(spring))).sub(h.mul(2)), lx.sub(h));
    const hw = archHalf(n).toVar(), spring = float(.975).sub(hw.mul(1.732)).toVar(), arch = max(pointed(x.abs(), hw, spring), float(.012).sub(y)).toVar(), big = smoothstep(4.4, 4.6, n);
    // One light for each ring that met here. With five, the great rose sits above them and the middle ones stoop to make room.
    const wide = hw.mul(1.84).div(n), bay = floor(x.div(wide).add(n.mul(.5))).clamp(0, n.sub(1)), cx = bay.add(.5).sub(n.mul(.5)).mul(wide), mid = cx.abs().div(hw), h = wide.mul(.43);
    const light = max(pointed(x.sub(cx).abs(), h, mix(mix(float(.76), float(.54), mid), mix(float(.3), float(.46), mid.mul(mid)), big)), float(.04).sub(y)).toVar(), lit = inside(light);
    const rc = vec2(x, y.sub(.585)), rr = length(rc).toVar(), turn = atan(rc.y, rc.x).div(TAU).mul(12), leaf = fract(turn).sub(.5).abs().mul(2), rose = rr.sub(.165), petal = rr.sub(mix(float(.15), float(.09), leaf.mul(leaf))), roseIn = inside(rose).mul(big);
    const spoke = smoothstep(px.add(.002), float(.0015), fract(turn.add(.5)).sub(.5).abs().mul(rr).mul(TAU / 12)).mul(smoothstep(.04, .045, rr));
    const lead = max(max(line(arch, .007), line(light, .003)), max(line(rose, .005).mul(big), max(line(rr.sub(.042), .003), max(line(petal, .0025), spoke)).mul(roseIn)));
    // Quarries: small leaded panes, each with its own colour.
    const qx = x.add(y.mul(.62)).mul(30), qy = x.sub(y.mul(.62)).mul(30), hue = fract(sin(floor(qx).add(floor(qy).mul(57)).add(bay.mul(13)).mul(12.9898)).mul(43758.5453));
    const pane = select(hue.lessThan(.34), vec3(1, .5, .08), select(hue.lessThan(.62), vec3(.95, .12, .06), select(hue.lessThan(.8), vec3(.04, .5, .34), vec3(.06, .14, .85))));
    const petals = select(fract(floor(turn.add(.5)).mul(.5)).lessThan(.25), vec3(1, .55, .18), vec3(.9, .16, .14)), roseGlass = mix(petals, vec3(1, .86, .5), smoothstep(.05, .035, rr));
    const flare = exp(age.mul(-6)), glass = mix(pane.mul(lit), roseGlass, roseIn), leads = max(gridLine(qx, 1), gridLine(qy, 1)).mul(.14).mul(lit).mul(roseIn.oneMinus());
    const stands = glass.mul(flare.mul(.6).add(.72)).add(vec3(.06, .035, .03).mul(inside(arch))).add(color('#ffd98a').mul(leads)).add(color('#ffcf7a').mul(lead).mul(flare.mul(.8).add(1)));
    const drawn = smoothstep(0, .12, age.mul(4.2).sub(y)), fade = pow(k.oneMinus(), 1.4);
    return vec4(mix(stands, glass.mul(.34).mul(smoothstep(1, .3, y)), flat).mul(drawn).mul(fade), 1); })();
  const windows = mesh(ng, winMat, 7.6, 'windows');

  const R = () => Math.random(), S2 = Math.PI * 2; let sLast = -99, cLast = -99;
  function burst(x, y, z, n, speed, { up = .5, life = 1.3, size = .26, hue = 0, fall = -3, spread = .6, drag = 1.6, flat = false } = {}) { n = Math.ceil(n * Q.k); for (let i = 0; i < n; i++) { const a = R() * S2, e = flat ? (R() - .5) * .3 : Math.asin(R() * 2 - 1), c = Math.cos(e), v = speed * (.35 + R() * .75), q = R() * spread; spark(x + Math.cos(a) * c * q, y + Math.sin(e) * q, z + Math.sin(a) * c * q, Math.cos(a) * c * v, Math.sin(e) * v + up * speed * R(), Math.sin(a) * c * v, life * (.45 + R() * .8), size * (.5 + R()), { hue, fall, drag }); } }
  const fx = {
    object3d: group, spark, scrap, seal, burst, get clock() { return clock; },
    /** Every live ring this frame, as the sim holds them; tick may be fractional. */
    setWaves(waves, tick, gain = 1) {
      wn = mn = 0; const a = wb.array, m = mb.array;
      for (let i = 0; i < waves.length; i++) { const w = waves[i], r = w.speed * (tick - w.tick0) / 60; if (r < .3 || r > w.maxR) continue; const env = Math.min(1, r / 4) * (1 - Math.max(0, (r / w.maxR - .6) / .4)) * (w.power >= 3 ? 1.15 : w.power >= 2 ? .9 : .55), mute = w.team === 'mute', b = mute ? m : a, n = mute ? mn : wn; if (n >= (mute ? 24 : WC)) continue; const o = n * 8; b[o] = w.x; b[o + 1] = w.z; b[o + 2] = r; b[o + 3] = w.maxR; b[o + 4] = gain * (mute ? Math.min(1, r / 5) * (1 - Math.max(0, (r / w.maxR - .8) / .2)) : env); b[o + 5] = 0; b[o + 6] = (w.id * .37) % 1; b[o + 7] = w.power; mute ? mn++ : wn++; }
      curtains.visible = wn > 0; torn.visible = mn > 0; if (wn) { wg.instanceCount = wn; wb.needsUpdate = true; } if (mn) { mg.instanceCount = mn; mb.needsUpdate = true; }
    },
    /** A lance: [[x, z], ...]. Each leg starts when the last has arrived. */
    string(points, { y = 3, w = .3, life = 1.5, amp = 1.1 } = {}) { let run = 0; for (let i = 1; i < points.length; i++) { const [a, b] = points[i - 1], [c, d] = points[i], L = Math.hypot(c - a, d - b); if (L < .5) continue; const o = sAt * 12, s = sb.array; sAt = (sAt + 1) % SC; s[o] = a; s[o + 1] = b; s[o + 2] = c; s[o + 3] = d; s[o + 4] = clock; s[o + 5] = life; s[o + 6] = w; s[o + 7] = amp; s[o + 8] = y; s[o + 9] = run / 900; s[o + 10] = R(); s[o + 11] = 0; run += L; const n = Math.ceil(L * .9 * Q.k); for (let j = 0; j < n; j++) { const u = R(), q = (R() - .5) * 7; spark(a + (c - a) * u, y, b + (d - b) * u, -(d - b) / L * q, (R() - .2) * 4, (c - a) / L * q, .4 + R() * .9, .2 + R() * .16, { fall: -5 }); } } sb.needsUpdate = true; sLast = clock + life + .3; },
    /** A needle's line. */
    cut(x0, z0, x1, z1, { y = 2.4, w = 3, life = 1.25 } = {}) { const o = cAt * 12, s = cb.array; cAt = (cAt + 1) % 16; s[o] = x0; s[o + 1] = z0; s[o + 2] = x1; s[o + 3] = z1; s[o + 4] = clock; s[o + 5] = life; s[o + 6] = w; s[o + 7] = 0; s[o + 8] = y; s[o + 9] = 0; s[o + 10] = R() * 9; s[o + 11] = 0; cb.needsUpdate = true; cLast = clock + life; const L = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i < 16 * Q.k + 4; i++) { const u = R(); scrap(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u, (R() - .5) * 8, R() * 7, (R() - .5) * 8, 1 + R(), .28 + R() * .3); } return L; },
    /** The end of one of them: gold out of every fold. k: how loud, about 1. */
    unfold(x, y, z, r, k = 1) { burst(x, y, z, 150 * k * Math.min(2.2, r / 3), 11 + r, { life: 1.9, size: .3, spread: r }); burst(x, y, z, 60 * k, 24 + r * 2, { life: 1.1, size: .22, flat: true, up: .1, drag: 2.4 }); const n = Math.round((8 + r * 2.4) * (Q.k * .6 + .4)); for (let i = 0; i < n; i++) { const a = R() * S2, v = 5 + R() * 13; scrap(x + Math.cos(a) * r * .5, y + (R() - .3) * r, z + Math.sin(a) * r * .5, Math.cos(a) * v, 2 + R() * 9, Math.sin(a) * v, 1.2 + R() * 1.3, .3 + R() * .5 * Math.min(1.6, r / 3)); } },
    /** A kill nobody helped with: it lets go. A few scraps settle, a breath of gold goes up. */
    sigh(x, y, z, r) {
      const n = Math.ceil((14 + r * 4) * Q.k) + 4;
      for (let i = 0; i < n; i++) {
        const a = R() * S2, q = R() * r;
        spark(x + Math.cos(a) * q, y + (R() - .5) * r, z + Math.sin(a) * q, Math.cos(a) * 2.4, 2 + R() * 4, Math.sin(a) * 2.4, 1 + R() * 1.3, .16 + R() * .18, SIGH);
      }
      for (let i = 0; i < 5 + r; i++) {
        const a = R() * S2;
        scrap(x + Math.cos(a) * r * .5, y + R() * r * .5, z + Math.sin(a) * r * .5, Math.cos(a) * (2 + R() * 3), 1.5 + R() * 3, Math.sin(a) * (2 + R() * 3), 1.3 + R(), .28 + R() * .24);
      }
    },
    /** Three rings and more: n lights of a window, brief. `size` is its height in the world. */
    window(x, z, n, size, life) {
      const a = nb.array;
      for (const flat of [0, 1]) {
        const o = nAt * 8; nAt = (nAt + 1) % NC; a[o] = x; a[o + 1] = 0; a[o + 2] = z;
        a[o + 3] = size; a[o + 4] = clock; a[o + 5] = life; a[o + 6] = n; a[o + 7] = flat;
      }
      nLast = Math.max(nLast, clock + life); nb.needsUpdate = true;
    },
    /** Kindling pinched out: it goes up from the star into the cone at (x, z). */
    pinch(x, y, z, n, r) {
      const l = Math.hypot(x, z) || 1, sx = x / l * r * .5, sz = z / l * r * .5;
      for (let i = 0; i < 40 * Q.k * Math.min(2, n / 3) + 8; i++) {
        const a = R() * S2, q = R() * r * .6;
        spark(sx + Math.cos(a) * q, r * .75 + R() * 2, sz + Math.sin(a) * q, Math.cos(a) * 4, 3 + R() * 7, Math.sin(a) * 4, .5 + R() * .6, .24 + R() * .16, { to: [x * .82, y, z * .82], fall: 0 });
      }
      burst(x * .8, y, z * .8, 26, 5, { hue: 3, life: 1.5, fall: 3 });
    },
    /** Gold drawn into the star. */
    feed(x, z, n = 26, r = 9) { const l = Math.hypot(x, z) || 1; for (let i = 0; i < n * Q.k + 3; i++) { const a = R() * S2, d = 3 + R() * 6, px = x / l * (r + 2) + Math.cos(a) * d, pz = z / l * (r + 2) + Math.sin(a) * d; spark(px, .5 + R() * 3, pz, Math.cos(a) * 5, 4 + R() * 7, Math.sin(a) * 5, .55 + R() * .55, .26 + R() * .16, { to: [(R() - .5) * 5, 2 + R() * 4, (R() - .5) * 5], fall: 0 }); } },
    update(dt) {
      clock += dt; T.value = clock; if (pDirty) { pb.needsUpdate = true; pDirty = false; } leaves.visible = clock < pLast; scraps.visible = clock < rLast; seals.visible = clock < fLast; strings.visible = clock < sLast; cuts.visible = clock < cLast; windows.visible = clock < nLast;
    },
    clear() { for (const [b, s, o, n] of [[pb, 16, 3, PC], [rb, 12, 3, RC], [fb, 8, 4, FC], [sb, 12, 4, SC], [cb, 12, 4, 16], [nb, 8, 4, NC]]) { for (let i = 0; i < n; i++) b.array[i * s + o] = -99; b.needsUpdate = true; } pLast = rLast = fLast = sLast = cLast = nLast = -99; },
    /** Pools keep their size; how much is thrown into them changes. */
    setQuality(q) { const n = FX_QUALITY[q]; if (n) Q.k = Math.min(n.k, PC / 7000 * 1.4); },
    dispose() { for (const g of [wg, mg, sg, cg, pg, rg, fg, ng]) g.dispose(); for (const m of [bellMat, muteMat, strMat, cutMat, leafMat, scrapMat, sealMat, winMat]) m.dispose(); },
  };
  pg.instanceCount = PC; rg.instanceCount = RC; fg.instanceCount = FC; sg.instanceCount = SC; cg.instanceCount = 16; ng.instanceCount = NC; wg.instanceCount = mg.instanceCount = 1;
  return fx;
}
