// The medium: the arena is a sea of black ink with gold dust adrift on it, and sound moves both.
//
//   waves (CPU pool) -> field map (one texture per frame: real summed wave heights, energy, crossings, silence)
//                    -> ink surface (engraved contour lines, wave fronts, dials, reflections)
//                    -> dust (up to 1.5M grains, GPU compute; transform feedback on WebGL2, same code)
//
// Two packets of the same pitch interfere in a pattern that stands still while the fronts travel, so the energy
// channel holds true standing fringes and the grains migrate into them: the figures you see are the physics.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, hashU, gridLine, hash21 } from './noise.js';
const { TSL } = THREE;
const { Fn, If, Loop, vec2, vec3, vec4, float, int, uniform, uniformArray, instancedArray, instanceIndex, uv, texture, sin, cos, exp, sqrt,
  dot, length, normalize, mix, smoothstep, clamp, max, min, atan, positionLocal, positionGeometry, positionWorld, cameraPosition, cameraProjectionMatrix, cameraViewMatrix,
  color, reflect, varying, screenSize, log } = TSL;

export const HALF = 112;                 // the field map covers -HALF..HALF on x and z
export const WAVE_SLOTS = 40, MAX_PLANETS = 8, MAX_VOIDS = 24;
const LAMBDA = 4.4, K = Math.PI * 2 / LAMBDA;
const TAU = Math.PI * 2;

const GOLD = () => color('#d9a441'), HOT = () => color('#ffd98a'), BONE = () => color('#f1e7d0'), VERMILION = () => color('#d6452b'), VERDIGRIS = () => color('#4f9c8a');

export const MEDIUM_QUALITY = {
  ultra: { grains: 1500000, map: 2048, grid: 640, size: .095, gain: 1.5 },
  high: { grains: 500000, map: 1024, grid: 400, size: .15, gain: 1.7 },
  medium: { grains: 150000, map: 768, grid: 240, size: .25, gain: 2 },
  low: { grains: 40000, map: 512, grid: 130, size: .42, gain: 2.4 },
};

export function createMedium(renderer, shared) {
  const isGL = !renderer.backend.isWebGPUBackend;
  const { time } = shared;
  const group = new THREE.Group(); group.name = 'medium';

  // ---- uniforms ---------------------------------------------------------------------------------------------------
  const v4s = n => Array.from({ length: n }, () => new THREE.Vector4());
  const waveA = v4s(WAVE_SLOTS), waveB = v4s(WAVE_SLOTS), planetV = v4s(MAX_PLANETS), voidV = v4s(MAX_VOIDS);
  const U = {
    waveA: uniformArray(waveA, 'vec4'),      // x, z, radius, amplitude
    waveB: uniformArray(waveB, 'vec4'),      // team (0 bell, 1 mute), trail scale, seed, speed
    waveCount: uniform(0, 'int'),
    planets: uniformArray(planetV, 'vec4'),  // x, z, radius, depth of its well
    planetCount: uniform(0, 'int'),
    voids: uniformArray(voidV, 'vec4'),      // x, z, radius, strength
    voidCount: uniform(0, 'int'),
    star: uniform(new THREE.Vector4(9, 0, 0, 8)),         // radius, lit 0..1, kindle, need
    starTint: uniform(new THREE.Color('#ffd98a')),
    slateA: uniform(new THREE.Color('#1b3376')), slateB: uniform(new THREE.Color('#6f8fd6')), dustSeed: uniform(new THREE.Vector2()),
    ship: uniform(new THREE.Vector4(0, 60, 0, 0)),        // x, z, speed, presence
    window: uniform(.45), density: uniform(1), dt: uniform(0), presence: uniform(1), dustGain: uniform(1), lineGain: uniform(1),
    resting: uniform(0), grainSize: uniform(.12), grainMax: uniform(2.6), pixel: uniform(new THREE.Vector2(1600, 900)), relief: uniform(1), calm: uniform(1),
  };

  // ---- shared shader pieces ---------------------------------------------------------------------------------------
  /** 1 where a wave born at o reaches p, 0 in the sound-shadow of a planet, with a soft diffracted edge. */
  const reach = (o, dir, d) => {
    const lit = float(1).toVar();
    Loop({ start: int(0), end: U.planetCount, type: 'int', condition: '<', name: 'pi' }, ({ pi }) => {
      const b = U.planets.element(pi), c = b.xy.sub(o), t = dot(c, dir);
      If(t.greaterThan(0).and(t.lessThan(d)), () => {
        const q = c.x.mul(dir.y).sub(c.y.mul(dir.x)).abs();
        lit.mulAssign(smoothstep(b.z.mul(.93), b.z.mul(1.03).add(d.sub(t).mul(.025)), q));
      });
    });
    return lit;
  };
  /** The same for a wave in the pool; q.x of .25 marks a bell that planets do not stop. */
  const heard = (w, q, dv, d) => { const l = float(1).toVar(); If(q.x.sub(.25).abs().greaterThan(.1), () => { l.assign(reach(w.xy, dv.div(d), d)); }); return l; };
  /** Dimple of the ink round the star and the planets. */
  const wellY = Fn(([p]) => {
    const r = length(p), y = float(0).toVar();
    y.subAssign(U.star.x.mul(.62).div(r.div(U.star.x.mul(1.5)).pow(2).add(1)));
    Loop({ start: int(0), end: U.planetCount, type: 'int', condition: '<', name: 'pj' }, ({ pj }) => {
      const b = U.planets.element(pj), d = length(p.sub(b.xy)).div(b.z.mul(1.35));
      y.subAssign(b.z.mul(.5).div(d.mul(d).add(1)));
    });
    return y;
  });
  const toUV = p => p.div(HALF * 2).add(.5);

  // ---- field map --------------------------------------------------------------------------------------------------
  const target = new THREE.RenderTarget(16, 16, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false });
  target.texture.name = 'wave field'; target.texture.minFilter = target.texture.magFilter = THREE.LinearFilter;
  target.texture.wrapS = target.texture.wrapT = THREE.ClampToEdgeWrapping;
  const fieldTex = texture(target.texture);
  const field = p => fieldTex.sample(toUV(p)).level(0);

  const fieldMaterial = new THREE.NodeMaterial(); fieldMaterial.name = 'wave field';
  fieldMaterial.fragmentNode = Fn(() => {
    const p = uv().sub(.5).mul(HALF * 2).toVar();
    const h = float(0).toVar(), zc = float(0).toVar(), zs = float(0).toVar(), F = float(0).toVar(), T = float(0).toVar(), FT = float(0).toVar(), M = float(0).toVar();
    Loop({ start: int(0), end: U.waveCount, type: 'int', condition: '<' }, ({ i }) => {
      const w = U.waveA.element(i), q = U.waveB.element(i);
      const dv = p.sub(w.xy).toVar(), d = max(length(dv), .001).toVar(), s = w.z.sub(d).toVar();   // s > 0: the front has passed
      If(s.greaterThan(-2.2).and(s.lessThan(80)), () => {
        const a = w.w.mul(heard(w, q, dv, d)).toVar();
        const rise = smoothstep(-1.6, .5, s), back = max(s, 0);
        If(q.x.lessThan(.5), () => {
          const trail = q.y, ph = s.mul(K);
          const near = rise.mul(exp(back.div(trail.mul(-11)))).mul(a), far = rise.mul(exp(back.div(trail.mul(-19)))).mul(a);
          h.addAssign(cos(ph).mul(near));
          zc.addAssign(cos(ph).mul(far)); zs.addAssign(sin(ph).mul(far));
          // Resonance window: the rule of the game is arrivals within 0.45 s, i.e. this many units behind the front.
          const front = exp(s.sub(.2).div(1.25).pow(2).negate()).mul(a), window = rise.mul(smoothstep(q.w.mul(U.window).mul(1.04), q.w.mul(U.window).mul(.8), s)).mul(a);
          F.addAssign(front); T.addAssign(window); FT.addAssign(front.mul(window));
        }).Else(() => {
          M.addAssign(smoothstep(-.4, .6, s).mul(exp(back.div(-16))).mul(a));
          h.subAssign(exp(s.sub(.6).div(1.5).pow(2).negate()).mul(a).mul(1.25));
        });
      });
    });
    Loop({ start: int(0), end: U.voidCount, type: 'int', condition: '<', name: 'vi' }, ({ vi }) => {
      const b = U.voids.element(vi), d = length(p.sub(b.xy)).div(b.z);
      M.addAssign(smoothstep(1, .35, d).mul(b.w)); h.subAssign(exp(d.mul(d).mul(-5)).mul(b.w).mul(.5));
    });
    const sound = clamp(M.oneMinus(), .06, 1);
    const inside = smoothstep(HALF - 2, 100, length(p));
    return vec4(h.mul(sound), zc.mul(zc).add(zs.mul(zs)).mul(sound), max(F.mul(T).sub(FT), 0).mul(sound).mul(sound), min(M, 1.5)).mul(inside);
  })();
  const quad = new THREE.QuadMesh(fieldMaterial);

  // ---- ink surface ------------------------------------------------------------------------------------------------
  const HEIGHT = 1.55;
  const inkMaterial = new THREE.NodeMaterial(); inkMaterial.name = 'ink';
  inkMaterial.transparent = true; inkMaterial.depthWrite = false; inkMaterial.side = THREE.DoubleSide;
  const vP = varying(vec2(0), 'vInkP');
  inkMaterial.positionNode = Fn(() => {
    const p = positionLocal.xz.toVar(); vP.assign(p);
    const f = field(p);
    return vec3(p.x, wellY(p).add(f.x.mul(HEIGHT).mul(U.relief)).sub(.25), p.y);
  })();
  inkMaterial.fragmentNode = Fn(() => {
    const p = vP.toVar(), r = length(p).toVar(), f = field(p).toVar(), e = .5;
    const hx = field(p.add(vec2(e, 0))).x.sub(field(p.sub(vec2(e, 0))).x), hz = field(p.add(vec2(0, e))).x.sub(field(p.sub(vec2(0, e))).x);
    const well = wellY(p).toVar();
    const wx = wellY(p.add(vec2(1.5, 0))).sub(well).div(1.5), wz = wellY(p.add(vec2(0, 1.5))).sub(well).div(1.5);
    const drift = noise4(vec3(p.mul(.16), time.mul(.12))).toVar();
    const n = normalize(vec3(hx.mul(-1.35).sub(wx).add(drift.r.mul(.035)), 1, hz.mul(-1.35).sub(wz).add(drift.g.mul(.035)))).toVar();
    const V = normalize(cameraPosition.sub(positionWorld)).toVar();
    const quiet = clamp(f.w, 0, 1).toVar();
    const pix = max(length(p.fwidth()), 1e-4).toVar();                     // world units per pixel
    const line = (d, w) => smoothstep(pix.mul(.75).add(w), w, d.abs()).mul(clamp(float(w).mul(2.4).div(pix), .25, 1));

    // Black ink: the sky and the star lie in it.
    const R = reflect(V.negate(), n).toVar();
    const fres = float(.05).add(max(dot(n, V), 0).oneMinus().pow(4).mul(.75));
    const col = vec3(color('#0b1026').mul(.34)).toVar();
    col.addAssign(shared.skySample(vec3(R.x, R.y.abs(), R.z)).mul(fres).mul(quiet.oneMinus()).mul(.8));
    const toStar = vec3(p.x.negate(), U.star.x.mul(1.1), p.y.negate());
    const Ls = normalize(toStar), Hs = normalize(Ls.add(V)), starFall = U.star.x.div(max(length(toStar), 1)).toVar();
    col.addAssign(U.starTint.mul(max(dot(n, Hs), 0).pow(160).mul(.7).add(starFall.pow(3).mul(.2))).mul(U.star.y).mul(starFall.add(.06)));
    const key = normalize(vec3(-.45, .62, -.64));
    col.addAssign(GOLD().mul(max(dot(R, key), 0).pow(70)).mul(.34).mul(f.y.min(1).add(.12)).mul(quiet.oneMinus()));

    // Engraving. Everything drawn in gold line work, anti-aliased against the size of a pixel.
    const gold = float(0).toVar(), hot = float(0).toVar();
    const wells = gridLine(well.negate().add(.12).log().mul(2.6), 1.1).mul(smoothstep(.16, .5, well.negate()));
    gold.addAssign(wells.mul(.2));
    const amp = f.x.abs();
    const ringGold = float(0).toVar(), ringHot = float(0).toVar();                    // what the rings add, kept apart so that it can rest
    ringGold.addAssign(gridLine(f.x.mul(3.2), 1.25).mul(smoothstep(.06, .34, amp)).mul(f.y.sqrt().min(1.1)).mul(.85));
    // Range circles, dotted like a pricked chart.
    const ang = atan(p.y, p.x).toVar(), deg = ang.div(TAU).mul(360).toVar();
    const dots = smoothstep(.1, .3, sin(deg.mul(Math.PI / 1.5)));
    for (const rr of [25, 50, 75]) gold.addAssign(line(r.sub(rr), .05).mul(dots).mul(.24));
    // The limb: a graduated scale round the edge of the arena.
    const tick = (step, a, b, w) => { const x = deg.div(step).sub(.5).fract().sub(.5).abs().mul(step * Math.PI / 180).mul(r); return line(x, w).mul(smoothstep(pix.negate(), pix, r.sub(a))).mul(smoothstep(pix.negate(), pix, float(b).sub(r))); };
    gold.addAssign(line(r.sub(100), .16).mul(.95)); gold.addAssign(line(r.sub(101.1), .05).mul(.6)); gold.addAssign(line(r.sub(103.6), .05).mul(.6)); gold.addAssign(line(r.sub(104.5), .2).mul(.7));
    gold.addAssign(tick(1, 101.1, 102, .05).mul(.5)); gold.addAssign(tick(5, 101.1, 102.8, .09).mul(.7)); gold.addAssign(tick(30, 101.1, 103.6, .2)); gold.addAssign(tick(30, 95.5, 100, .05).mul(.7));
    const bead = deg.div(10).sub(.5).fract().sub(.5).abs().mul(10 * Math.PI / 180).mul(r);
    gold.addAssign(line(length(vec2(bead, r.sub(103.05))), .2).mul(.6));
    // Kindle dial: one tooth of the ring round the star for every ring it still needs.
    const need = max(U.star.w, 1), dialR = U.star.x.mul(1.62), da = ang.div(TAU).add(1.25).fract().mul(need), idx = da.floor(), da2 = da.fract();
    const tooth = smoothstep(.06, .1, da2).mul(smoothstep(.94, .9, da2)).mul(smoothstep(pix.negate(), pix, float(.95).sub(r.sub(dialR).abs())));
    const filled = smoothstep(.0, .35, U.star.z.sub(idx)), dialOn = U.star.y.oneMinus();
    gold.addAssign(tooth.mul(dialOn).mul(mix(.05, .55, filled))); hot.addAssign(tooth.mul(filled).mul(dialOn).mul(.9));
    gold.addAssign(line(r.sub(dialR).abs().sub(1.35), .05).mul(.45).mul(dialOn));

    // Wave fronts: a hard hairline with a finer companion, so a ring can always be read exactly.
    const bone = float(0).toVar(), harm = float(0).toVar();
    Loop({ start: int(0), end: U.waveCount, type: 'int', condition: '<' }, ({ i }) => {
      const w = U.waveA.element(i), q = U.waveB.element(i);
      const dv = p.sub(w.xy).toVar(), d = max(length(dv), .001).toVar(), s = w.z.sub(d).toVar();
      If(s.abs().lessThan(4), () => {
        const a = w.w.mul(heard(w, q, dv, d)).toVar();
        If(q.x.lessThan(.5), () => {
          ringHot.addAssign(line(s, .1).mul(a)); ringGold.addAssign(line(s.sub(1.15), .04).mul(a).mul(.7));
        }).Else(() => {
          // The Mute's rings are cut paper: a toothed, faceted edge.
          const teeth = max(w.z.mul(.42).floor(), 6), za = atan(dv.y, dv.x).div(TAU).add(q.z).mul(teeth).fract().sub(.5).abs();
          const zs2 = s.sub(za.mul(2.1)).toVar();
          bone.addAssign(line(zs2, .17).mul(a)); harm.addAssign(line(zs2.sub(1.0), .07).mul(a)); quiet.assign(max(quiet, smoothstep(0, .5, zs2).mul(smoothstep(4, 1, zs2)).mul(a)));
        });
      });
    });
    const hush = quiet.mul(.94).oneMinus();
    col.mulAssign(hush); gold.mulAssign(hush); hot.mulAssign(hush);
    ringGold.mulAssign(hush); ringHot.mulAssign(hush); gold.addAssign(ringGold.mul(U.resting.mul(.68).oneMinus())); hot.addAssign(ringHot.mul(U.resting.oneMinus())); col.addAssign(color('#8a6a3c').mul(ringHot).mul(U.resting).mul(.42));
    col.addAssign(GOLD().mul(gold).mul(.62).mul(U.lineGain));
    col.addAssign(HOT().mul(hot).mul(1.5).mul(U.lineGain));
    col.addAssign(vec3(1, .8, .45).mul(smoothstep(.5, 1.6, f.z).pow(2)).mul(.55).mul(U.resting.mul(.85).oneMinus()));                  // where rings resonate
    col.addAssign(BONE().mul(bone).mul(1.15)); col.addAssign(VERMILION().mul(harm).mul(1.5));
    const disc = smoothstep(105.2, 104.6, r);
    return vec4(col, disc.mul(.93).mul(U.presence));
  })();
  const ink = new THREE.Mesh(new THREE.BufferGeometry(), inkMaterial); ink.name = 'ink'; ink.frustumCulled = false; ink.renderOrder = -20;
  group.add(ink);

  function gridGeometry(n) {
    // A square grid clipped to the disc, so no vertex is wasted outside it.
    const size = 105.5, pos = new Float32Array((n + 1) * (n + 1) * 3), index = [];
    for (let j = 0, o = 0; j <= n; j++) for (let i = 0; i <= n; i++) { pos[o++] = (i / n * 2 - 1) * size; pos[o++] = 0; pos[o++] = (j / n * 2 - 1) * size; }
    const cell = size * 2 / n * 1.5;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (Math.hypot(((i + .5) / n * 2 - 1) * size, ((j + .5) / n * 2 - 1) * size) > size + cell) continue;
      const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if ((i + j) & 1) index.push(a, c, b, b, c, d); else index.push(a, c, d, a, d, b);      // alternate diagonals: no staircase on slanting fronts
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(index), 1));
    return g;
  }

  // ---- dust -------------------------------------------------------------------------------------------------------
  let dust = null, compute = null, computeInit = null, grains = 0, buffers = [];
  function buildDust(n, q) {
    if (dust) { group.remove(dust); buffers.forEach(b => b.value.dispose()); dust.geometry.dispose(); dust.material.dispose(); compute.dispose?.(); }
    grains = n;
    const off = instancedArray(n, 'vec4'), vel = instancedArray(n, 'vec4'), pos = instancedArray(n, 'vec4'), tint = instancedArray(n, 'vec4');
    buffers = [off, vel, pos, tint];
    compute = Fn(() => {
      const id = instanceIndex, h1 = hashU(id, 1).toVar(), h2 = hashU(id, 2).toVar(), h3 = hashU(id, 3).toVar(), h4 = hashU(id, 4).toVar();
      const o = off.element(id).toVar(), v = vel.element(id).toVar(), dt = U.dt;
      // Home: a slow Kepler drift round the star, wound into an eddy near each planet.
      const inner = U.star.x.mul(1.04), r = sqrt(mix(inner.mul(inner), 104 * 104, h1)).toVar();
      const omega = float(.3).div(r.div(20).pow(1.5).add(1)), th = h2.mul(TAU).add(time.mul(omega)).toVar();
      const p = vec2(cos(th), sin(th)).mul(r).toVar();
      const eddy = float(0).toVar();
      Loop({ start: int(0), end: U.planetCount, type: 'int', condition: '<' }, ({ i }) => {
        const b = U.planets.element(i), dv = p.sub(b.xy).toVar(), d = length(dv).toVar(), rho = d.div(b.z.mul(3.4));
        If(rho.lessThan(1), () => {
          const k = rho.oneMinus(), a = time.mul(.75).mul(k).mul(k).add(k.mul(k).mul(3)), c = cos(a), s = sin(a);
          const pull = mix(float(1), b.z.mul(1.32).div(max(d, .5)), k.mul(k).mul(.75));
          p.assign(b.xy.add(vec2(dv.x.mul(c).sub(dv.y.mul(s)), dv.x.mul(s).add(dv.y.mul(c))).mul(pull)));
          eddy.assign(max(eddy, k));
        });
      });
      const f = field(p).toVar(), e = .55;
      const fr = field(p.add(vec2(e, 0))), fl = field(p.sub(vec2(e, 0))), fu = field(p.add(vec2(0, e))), fd = field(p.sub(vec2(0, e)));
      const gh = vec2(fr.x.sub(fl.x), fu.x.sub(fd.x)).div(e * 2).toVar(), ge = vec2(fr.y.sub(fl.y), fu.y.sub(fd.y)).div(e * 2).toVar();

      // Forces. Energy gathers grains into the standing fringes; crests throw the light ones into the air.
      const loft = h3.mul(h3).mul(h3), crest = max(f.x, 0), jitter = noise4(vec3(p.mul(.21), time.mul(.35).add(h4.mul(.6)))).rg;
      const soot = max(v.w.mul(exp(dt.mul(-.4))), clamp(f.w, 0, 1)).toVar();
      const acc = vec3(ge.mul(8).add(jitter.mul(f.y.min(1.5).mul(3).add(1.1))).sub(o.xz.mul(4.2)), 0).xzy.toVar();
      // Not in front of the star or a planet: bodies must stay readable.
      const airy = smoothstep(1.3, 2.6, r.div(U.star.x)).mul(eddy.mul(1.4).oneMinus().max(.1));
      acc.y.assign(crest.mul(crest).mul(loft).mul(330).add(f.z.min(2).mul(h3).mul(h3).mul(130)).mul(airy).sub(20));
      const vv = v.xyz.add(acc.mul(dt)).mul(exp(dt.mul(-2.1))).mul(mix(float(1), exp(dt.mul(-9)), soot)).toVar();
      const oo = o.xyz.add(vv.mul(dt)).toVar();
      If(oo.y.lessThan(0), () => { oo.y.assign(0); vv.y.assign(vv.y.mul(-.22)); });
      // Energy, compressed: a lone ring is gold, a standing fringe hotter, a node stays dark.
      const squash = g => g.div(g.add(.8)).mul(1.15);
      const flare = smoothstep(.3, 1.5, f.z).toVar(), hit = squash(f.y).add(flare.mul(1.35));
      const heat = max(o.w.mul(exp(dt.mul(mix(float(-1.7), float(-4.2), smoothstep(.8, 1.4, o.w))))), hit).toVar();
      off.element(id).assign(vec4(clamp(oo, vec3(-7, 0, -7), vec3(7, 22, 7)), min(heat, 2.6)));
      vel.element(id).assign(vec4(clamp(vv, vec3(-30), vec3(30)), soot));

      // Where it is drawn: the wave itself displaces it at once, inertia adds the rest.
      const live = smoothstep(.8, .02, soot).toVar(), thick = h4.sub(.5).mul(mix(.5, 1.5, h3)).mul(live.mul(.85).add(.15));
      const w = p.add(oo.xz).add(gh.mul(.36)).toVar();
      const fw = field(w).toVar(), glow = squash(fw.y).toVar(), up = max(fw.x, 0);             // light it by where it is now
      const y = wellY(w).add(fw.x.mul(HEIGHT).mul(U.relief)).add(oo.y).add(thick.add(.12));
      // Colour. At rest the dust is starlit slate with a few flecks of leaf, combed into long streams by the drift.
      const wr = max(length(w), 1).toVar(), wa = atan(w.y, w.x), lr = log(wr).toVar();
      const h5 = hashU(id, 5).toVar(), h6 = hashU(id, 6).toVar();
      const coil = wa.sub(lr.mul(2.6)).add(time.mul(.03)).toVar(), cd = vec2(cos(coil), sin(coil)).toVar();        // constant along a spiral arm
      const n1 = noise4(vec3(w.mul(.03).add(U.dustSeed), time.mul(.012))).toVar();
      const comb = noise4(vec3(cd.mul(1.9).add(U.dustSeed), lr.mul(1.1).add(n1.r.mul(.35)))).toVar(), fine = noise4(vec3(cd.mul(5.5).add(3).add(U.dustSeed.yx), lr.mul(3.1).add(n1.g.mul(.4)))).toVar();
      const stream = smoothstep(-.12, .75, comb.r.add(fine.r.mul(.55)).add(n1.g.mul(.3))).toVar();
      const lane = clamp(stream.mul(stream).mul(1.25).mul(U.density).add(eddy.pow(3).mul(1.5)).add(.035), .03, 1.7).toVar();
      const leaf = smoothstep(0, .01, lane.mul(.22).add(.015).sub(h5));
      const spin = h4.mul(5).add(.7), flash = sin(time.mul(spin).mul(U.calm).add(h6.mul(TAU * 7))).abs().pow(24).toVar(), body = h6.mul(h6).mul(h6).mul(1.5).add(.22).toVar();
      const slate = mix(U.slateA, U.slateB, h5.mul(h5)).mul(lane).mul(.62);
      const rest = mix(slate, GOLD().mul(lane.mul(1.1).add(.25)), leaf).mul(flash.mul(2.6).add(.5)).toVar();
      rest.addAssign(U.starTint.mul(U.star.y).mul(exp(wr.div(-26))).mul(lane.add(.15)).mul(.3)); rest.mulAssign(body);
      const shade = clamp(dot(gh, vec2(.62, .78)).mul(.8).add(1), .15, 1.9).mul(up.min(1.8).mul(1.35).add(.1)).toVar();
      const inst = max(glow, heat.min(1).mul(.3)).toVar();
      const gold = mix(GOLD().mul(vec3(.95, .8, .6)), HOT(), smoothstep(.45, 1.05, inst)).mul(inst).mul(shade).mul(body.mul(.8).add(.35)).mul(flash.mul(1.8).add(.7)).mul(1.5).toVar();
      const white = vec3(1, .86, .58).mul(smoothstep(1.0, 2.1, heat)).mul(1.55).mul(shade.mul(.6).add(.25)).mul(body.add(.4)).toVar();
      const old = mix(U.slateB, color('#8a6a3c'), .72).mul(inst).mul(shade).mul(body.add(.2)).mul(.34);              // resting: tarnished, and no brighter than the dust round it
      gold.assign(mix(gold, old, U.resting)); white.mulAssign(U.resting.mul(.9).oneMinus());
      const c = mix(rest, gold.add(rest.mul(U.resting.mul(.35).add(.25))), smoothstep(.03, .3, max(inst, squash(f.y)))).add(white).add(HOT().mul(oo.y.mul(.05).min(.4)).mul(heat.min(1)).mul(body).mul(U.resting.mul(.8).oneMinus())).toVar();
      c.mulAssign(live.mul(live).mul(.985).add(.015));
      c.mulAssign(smoothstep(104.5, 99, length(w).sub(h4.mul(2))));
      // Leaves a clear pool round the ship so its silhouette always reads.
      const clear = smoothstep(4, 10, length(w.sub(U.ship.xy))); c.mulAssign(mix(float(1), clear.mul(.75).add(.25), U.ship.w));
      pos.element(id).assign(vec4(w.x, y, w.y, h1.mul(1000).fract()));
      tint.element(id).assign(vec4(c, h3.mul(h3).mul(h3).mul(1.5).add(.72).add(min(heat, 2).mul(.22))));
    })().compute(n).setName('dust');

    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    const m = new THREE.NodeMaterial(); m.name = 'dust';
    m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending;
    const aPos = pos.toAttribute(), aTint = tint.toAttribute();
    const vCol = varying(vec3(0), 'vDustC'), vQ = varying(vec2(0), 'vDustQ');
    m.vertexNode = Fn(() => {
      const mv = cameraViewMatrix.mul(vec4(aPos.xyz, 1)), clip = cameraProjectionMatrix.mul(mv).toVar();
      const pxPerUnit = cameraProjectionMatrix.element(1).y.mul(U.pixel.y).mul(.5).div(max(mv.z.negate(), 1));
      const want = U.grainSize.mul(aTint.w).mul(pxPerUnit).toVar(), px = clamp(want, .85, U.grainMax);
      vCol.assign(aTint.rgb.mul(min(want.mul(want).div(px.mul(px)), 1)).mul(U.dustGain).mul(U.presence)); vQ.assign(positionGeometry.xy);
      clip.xy.addAssign(positionGeometry.xy.mul(px).mul(2).div(U.pixel).mul(clip.w));
      return clip;
    })();
    m.fragmentNode = Fn(() => { const d = dot(vQ, vQ); const a = smoothstep(1, .1, d); return vec4(vCol.mul(a), a); })();
    dust = new THREE.Mesh(g, m); dust.name = 'dust'; dust.frustumCulled = false; dust.renderOrder = 6;
    group.add(dust);
  }

  function setQuality(name) {
    const q = MEDIUM_QUALITY[name], n = isGL ? Math.min(q.grains, 600000) : q.grains;
    target.setSize(q.map, q.map);
    ink.geometry.dispose(); ink.geometry = gridGeometry(q.grid);
    U.grainMax.value = name === 'low' ? 3.4 : name === 'medium' ? 3 : 2.6; U.grainSize.value = q.size * (isGL && q.grains > 600000 ? 1.45 : 1); U.dustGain.value = q.gain;
    if (grains !== n) buildDust(n, q);
  }

  // ---- wave pool --------------------------------------------------------------------------------------------------
  const slots = Array.from({ length: WAVE_SLOTS }, () => ({ used: false, live: false, seen: false, own: false, id: null, x: 0, z: 0, R: 0, maxR: 75, amp: 0, power: 2, team: 0, speed: 38, trail: 1, seed: 0 }));
  let lastTick = -1, throughPlanets = false;
  const envelope = s => Math.min(1, s.R / 3) * (1 - .45 * THREE.MathUtils.smoothstep(s.R / s.maxR, .55, 1));
  const strength = p => p >= 3 ? 1.2 : p >= 2 ? 1 : p > 0 ? .68 : .5;
  const free = () => { let best = null; for (const s of slots) { if (!s.used) return s; if (!s.live && (!best || s.amp < best.amp)) best = s; } return best; };

  /** waves: the sim's list; tick may be fractional. Rings that leave the list die away instead of popping. */
  function setWaves(waves, tick) {
    const jumped = tick < lastTick - 1 || tick > lastTick + 45; lastTick = tick;
    for (const s of slots) { s.seen = false; if (jumped && s.used && !s.own) s.used = s.live = false; }
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i], R = w.speed * (tick - w.tick0) / 60;
      if (R < 0 || R > w.maxR + .5) continue;
      let s = null; for (const c of slots) if (c.used && c.live && !c.own && c.id === w.id) { s = c; break; }
      if (!s) { s = free(); if (!s) continue; s.used = s.live = true; s.own = false; s.id = w.id; s.seed = ((i * .37 + w.x * .013 + w.z * .029) % 1 + 1) % 1; }
      s.seen = true; s.x = w.x; s.z = w.z; s.R = R; s.maxR = w.maxR; s.speed = w.speed; s.team = w.team === 'mute' ? 1 : 0; s.power = strength(w.power);
      s.trail = 1; s.amp = s.power * envelope(s);
    }
    for (const s of slots) if (s.used && s.live && !s.own && !s.seen) s.live = false;
  }
  /** A ring that belongs to the view, not the sim: bursts, the nova, title and chart flourishes. */
  function shock(x, z, { power = 1, speed = 46, maxR = 40, team = 'bell', trail = .8 } = {}) {
    const s = free(); if (!s) return;
    Object.assign(s, { used: true, live: true, own: true, seen: true, id: null, x, z, R: 0, maxR, speed, team: team === 'mute' ? 1 : 0, power, trail, amp: 0, seed: (x * .017 + z * .031) % 1 });
  }
  function updateWaves(dt) {
    let n = 0;
    for (const s of slots) {
      if (!s.used) continue;
      if (s.live && s.own) { s.R += s.speed * dt; s.amp = s.power * envelope(s); if (s.R > s.maxR) s.live = false; }
      else if (!s.live) { s.R += s.speed * dt; s.amp *= Math.exp(-dt * 3.4); if (s.amp < .008) { s.used = false; continue; } }
      waveA[n].set(s.x, s.z, s.R, s.amp); waveB[n].set(s.team === 0 && throughPlanets ? .25 : s.team, s.trail, s.seed, s.speed); n++;
    }
    U.waveCount.value = n;
  }

  let warm = 0, restTo = 0;
  function update(dt) {
    updateWaves(dt); U.resting.value += (restTo - U.resting.value) * (1 - Math.exp(-dt * (restTo ? 6 : 14)));
    U.dt.value = Math.min(dt, 1 / 24);
    group.visible = U.presence.value > .003;
    if (!group.visible && warm > 2) return;
    warm++;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(target); quad.render(renderer); renderer.setRenderTarget(prev);
    renderer.compute(compute);
  }

  return {
    group, uniforms: U, setQuality, setWaves, shock, update, field, fieldTexture: target.texture, wellY,
    /** While a bar is being written the last bar's rings tarnish, so that the pen can be read over them. */
    setResting(on) { restTo = on ? 1 : 0; },
    clear() { restTo = U.resting.value = 0; for (const s of slots) s.used = s.live = false; lastTick = -1; },
    setPlanets(list) {
      const n = Math.min(list.length, MAX_PLANETS);
      for (let i = 0; i < n; i++) planetV[i].set(list[i].x, list[i].z, list[i].r, list[i].gm || 0);
      U.planetCount.value = n;
    },
    /** list of {x,z,r,k?}: places where dust and light are eaten. */
    setVoids(list) {
      const n = Math.min(list.length, MAX_VOIDS);
      for (let i = 0; i < n; i++) voidV[i].set(list[i].x, list[i].z, list[i].r, list[i].k ?? .85);
      U.voidCount.value = n;
    },
    /** Rules that change how rings behave: {window: seconds, throughPlanets}. */
    setRules({ window = .45, throughPlanets: t = false } = {}) { U.window.value = window; throughPlanets = !!t; },
    /** Depth of the ink at a point: add to y if something should sit in a well. */
    heightAt(x, z) {
      const s = U.star.value.x, r2 = (x * x + z * z) / (s * s * 2.25); let y = -s * .62 / (r2 + 1);
      for (let i = 0; i < U.planetCount.value; i++) { const b = planetV[i], d2 = ((x - b.x) ** 2 + (z - b.y) ** 2) / (b.z * b.z * 1.8225); y -= b.z * .5 / (d2 + 1); }
      return y;
    },
    get grains() { return grains; }, get waves() { return U.waveCount.value; },
    dispose() { dust?.geometry.dispose(); dust?.material.dispose(); ink.geometry.dispose(); inkMaterial.dispose(); fieldMaterial.dispose(); target.dispose(); },
  };
}
