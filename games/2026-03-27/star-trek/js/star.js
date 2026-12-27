// The star (cooled iron with embers in its seams, or a blazing engraved sun) and the four kinds of planet.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, gridLine, seeded, turn } from './noise.js';
const { TSL } = THREE;
const { Fn, If, vec2, vec3, vec4, float, uniform, attribute, uv, mix, smoothstep, clamp, max, min, pow, exp, dot, length, normalize, sin, cos, atan, abs, fract, cross,
  positionLocal, positionWorld, positionGeometry, normalLocal, normalWorld, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying, reflect } = TSL;

// [deep, body, hot]: how a star of each class burns.
export const STAR_CLASSES = {
  gold: ['#c8420f', '#f2a63a', '#ffe9b4'],
  ember: ['#8e1c10', '#e2562a', '#ffc27a'],
  pearl: ['#b8722e', '#f0cf94', '#fff3dc'],
  verdigris: ['#3a7a62', '#e2c98e', '#fff1cf'],
  sapphire: ['#4a62a0', '#c6cfe2', '#fff7e6'],
  amber: ['#b8480c', '#eea83c', '#ffe2a0'],
  rose: ['#9c3428', '#e8a084', '#ffe6d2'],
  copper: ['#87320f', '#d5803e', '#ffd2a0'],
  white: ['#a87848', '#f3e3c4', '#fffaf0'],
};
// Other names the content may use for the same fires.
const ALIAS = { red: 'ember', vermilion: 'ember', orange: 'ember', yellow: 'gold', blue: 'sapphire', green: 'verdigris', bone: 'pearl', pale: 'pearl', silver: 'pearl' };
export const starClass = c => STAR_CLASSES[c] ? c : ALIAS[c] || 'gold';
export const STAR_CLASS_NAMES = Object.keys(STAR_CLASSES);
/** The class of a companion: always from the other side of the fire, so the two can be told apart at a glance. */
// And always a cool one, because iron glows orange while it wakes, whatever the star will be.
const COMPANION = { gold: 'sapphire', ember: 'verdigris', pearl: 'sapphire', verdigris: 'sapphire', sapphire: 'verdigris', amber: 'sapphire', rose: 'verdigris', copper: 'sapphire', white: 'sapphire' };
export const companionClass = c => COMPANION[starClass(c)];

/** small: a companion star, with fewer triangles and fewer fires, for something a third of the size on the page. */
export function createStar(shared, { small = false } = {}) {
  const { time } = shared;
  const group = new THREE.Group(); group.name = 'star';
  const U = {
    r: uniform(9), kindle: uniform(0), lit: uniform(0), flash: uniform(0), beat: uniform(0), sealed: uniform(0),
    deep: uniform(new THREE.Color()), body: uniform(new THREE.Color()), hot: uniform(new THREE.Color()), seed: uniform(0), presence: uniform(1), quality: uniform(1),
    at: uniform(new THREE.Vector3()),
  };
  // The great star smoulders like any iron; a companion already shows its own colour in its seams.
  const EMBER = small ? U.deep.mul(1.15) : color('#a3200c'), FLAME = small ? mix(U.body, U.deep, .3).mul(1.2) : color('#ffb347');
  // How far the iron has given way at a point: the seams open first, then the plates themselves go.
  const melt = (seam, blotch) => smoothstep(0, .35, U.lit.mul(1.7).sub(seam.mul(.9)).sub(blotch.mul(.35)));

  const core = new THREE.Mesh(new THREE.SphereGeometry(1, small ? 72 : 160, small ? 48 : 96), new THREE.NodeMaterial()); core.name = 'star core';
  core.material.name = 'star core';
  core.material.positionNode = Fn(() => {
    const n = noise4(positionLocal.mul(1.7).add(U.seed)), sw = noise4(positionLocal.mul(2.4).add(vec3(0, time.mul(.25), 0))).r;
    return positionLocal.mul(float(1).add(smoothstep(.0, .22, n.a).sub(1).mul(.035).mul(U.lit.oneMinus())).add(n.r.mul(.02)).add(sw.mul(.03).mul(U.lit)).add(U.flash.mul(.06)));
  })();
  core.material.fragmentNode = Fn(() => {
    const d = normalize(positionLocal).toVar(), N = normalize(normalWorld).toVar(), V = normalize(cameraPosition.sub(positionWorld)).toVar();
    const mu = max(dot(N, V), 0).toVar();
    const p = d.mul(1.7).add(U.seed).toVar(), c1 = noise4(p).toVar(), c2 = noise4(turn(d).mul(4.6).add(U.seed)).toVar();
    // Iron: forged plates, scale, old tool marks, lit from the upper left like an engraving.
    const seam = c1.a.toVar(), fineSeam = c2.a.toVar();
    const rough = fbm(d.mul(6).add(U.seed), 5).toVar(), e = .035;
    const bump = vec3(noise4(p.add(vec3(e, 0, 0))).a.sub(seam), noise4(p.add(vec3(0, e, 0))).a.sub(seam), noise4(p.add(vec3(0, 0, e))).a.sub(seam)).mul(smoothstep(.25, .02, seam)).mul(5).add(vec3(noise4(d.mul(13)).r, noise4(d.mul(13)).g, noise4(d.mul(13).add(3)).r).mul(.32));
    const n = normalize(N.sub(bump.mul(.9))).toVar(), L = normalize(vec3(-.55, .72, .42));
    const diff = max(dot(n, L), 0), H = normalize(L.add(V)), spec = pow(max(dot(n, H), 0), 26).mul(.9);
    const iron = mix(color('#1b1c26'), color('#4a4038'), rough.mul(.5).add(.5)).mul(diff.mul(1.35).add(.13)).toVar();
    iron.addAssign(color('#f0cf94').mul(spec).mul(.5)); iron.addAssign(color('#5673c8').mul(pow(mu.oneMinus(), 3)).mul(.38));
    const lat = positionLocal.y.mul(24).add(rough.mul(.8)); iron.mulAssign(gridLine(lat, 1).mul(.35).mul(smoothstep(.55, .1, diff)).oneMinus());
    // Embers breathe in the seams and spread as the star is rung awake.
    const wake = U.kindle, breathe = sin(time.mul(1.3).add(c1.r.mul(7))).mul(.25).add(.75);
    const wide = mix(.035, .17, wake), hotSeam = smoothstep(wide, 0, seam).toVar(), web = smoothstep(wide.mul(.8), 0, fineSeam).mul(smoothstep(.1, .8, wake.add(c1.r.mul(.4)))).toVar();
    const embers = hotSeam.mul(smoothstep(-.35, .5, c1.g.add(wake.mul(1.1)).sub(.12))).add(web.mul(.7)).mul(breathe).mul(wake.mul(3.4).add(small ? 1.5 : .5)).add(smoothstep(.45, .0, seam).mul(wake).mul(.35)).toVar();
    iron.addAssign(mix(EMBER, FLAME, clamp(embers.mul(.4), 0, 1)).mul(embers).add(U.hot.mul(U.flash).mul(hotSeam.mul(6).add(.4))));
    // Held by a boss of the Mute: wound in strips of blank paper.
    const wind = (a, f) => { const x = dot(d, normalize(a)).mul(f).add(c1.r.mul(.12)); return smoothstep(.13, .11, fract(x).sub(.5).abs()).mul(smoothstep(.86, .7, dot(d, normalize(a)).abs())); };
    const wrap = max(wind(vec3(.5, 1, .2), 3.6), wind(vec3(-.8, .5, .5), 3.1)).mul(smoothstep(0, 1, U.sealed)).toVar(), fold = dot(d, vec3(7, 9, 5)).add(c1.g).fract();
    iron.assign(mix(iron, color('#f1e7d0').mul(diff.mul(.85).add(.16)).mul(fold.mul(.25).add(.8)), wrap));
    // Fire: slow convection cells under a fast, folded fleece.
    const t = time.mul(.085), w = vec3(fbm(d.mul(2.1).add(vec3(0, t, 0)), 3), fbm(d.mul(2.1).add(vec3(4, t.negate(), 1)), 3), fbm(d.mul(2.1).add(vec3(t, 2, 7)), 3)).toVar();
    const f1 = fbm(d.mul(3).add(w.mul(1.25)).add(vec3(t.mul(1.4), 0, 0)), 5, .56).toVar(), cells = noise4(d.mul(5.2).add(w.mul(.9)).add(vec3(0, 0, time.mul(.05)))).toVar();
    const heat = f1.mul(.62).add(.5).add(cells.a.mul(.42)).sub(.12).toVar();
    heat.subAssign(smoothstep(.7, .95, noise4(d.mul(1.3).add(U.seed.mul(1.7))).b).mul(.35));
    const fire = mix(U.deep.mul(.55), U.body, smoothstep(.12, .62, heat)).toVar(); fire.assign(mix(fire, U.hot.mul(1.3), smoothstep(.56, 1.1, heat)));
    const fila = smoothstep(.13, 0, abs(f1.sub(.08))).mul(.55); fire.addAssign(U.hot.mul(fila));
    fire.mulAssign(float(.62).add(mu.pow(.6).mul(1.0))); fire.addAssign(U.body.mul(pow(mu.oneMinus(), 2.2)).mul(.8));
    fire.mulAssign(U.flash.mul(1.4).add(1.05).add(U.beat.mul(.25)));
    return vec4(mix(iron, fire, melt(seam, c1.r)), 1);
  })();
  group.add(core);

  // Corona: the sun-in-splendour of old atlases, straight and flamed rays by turns, drawn in light.
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.NodeMaterial()); corona.name = 'corona'; corona.frustumCulled = false; corona.renderOrder = 2;
  const cm = corona.material; cm.name = 'corona'; cm.transparent = true; cm.depthWrite = false; cm.blending = THREE.AdditiveBlending;
  const EXT = 5.2, vC = varying(vec2(0), 'vCorona');
  cm.vertexNode = Fn(() => {
    const c = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, vp = cameraViewMatrix.mul(vec4(c, 1)); vC.assign(positionGeometry.xy.mul(EXT));
    return cameraProjectionMatrix.mul(vec4(vp.xy.add(positionGeometry.xy.mul(EXT).mul(U.r)), vp.z, 1));
  })();
  cm.fragmentNode = Fn(() => {
    const q = vC, r = length(q).toVar(), a = atan(q.y, q.x).toVar(), out = max(r.sub(.97), 0).toVar(), dir = q.div(max(r, .001));
    const turnA = a.add(time.mul(.02)), N = 16, u = turnA.div(Math.PI * 2).mul(N).toVar(), cell = u.floor(), odd = cell.mod(2).toVar();
    const n = noise4(vec3(dir.mul(1.9), r.mul(.7).sub(time.mul(.22)).add(U.seed))).toVar(), n2 = noise4(vec3(dir.mul(5.4), r.mul(1.5).sub(time.mul(.5)))).toVar();
    // Rays: each tapers to a point; the odd ones wave like flames.
    const sway = sin(r.mul(5.2).sub(time.mul(.9)).add(cell.mul(1.7))).mul(.13).mul(odd).mul(smoothstep(1, 1.7, r));
    const fu = fract(u).sub(.5).add(sway).abs().toVar(), len = mix(float(3.0), float(2.35), odd).add(n.r.mul(.3)).add(U.beat.mul(.25));
    const taper = clamp(len.sub(r).div(len.sub(1)), 0, 1).toVar(), halfW = taper.mul(mix(.17, .27, odd)).toVar(), aa = fu.fwidth().max(.002);
    const body = smoothstep(halfW.add(aa), halfW.sub(aa), fu).mul(taper.pow(.8)).toVar(), edge = smoothstep(aa.mul(1.6), 0, fu.sub(halfW).abs()).mul(smoothstep(0, .06, taper)).toVar();
    const hatchR = gridLine(fu.mul(26), 1).mul(body);
    const ray = body.mul(.2).add(edge.mul(.8)).add(hatchR.mul(.26)).toVar();
    // Under them a real corona: streamers and a tight chromosphere.
    const stream = exp(out.mul(-1.55)).mul(n.r.mul(.8).add(n2.r.mul(.45)).add(.72)).toVar(), rim = exp(out.mul(-9)).mul(1.5);
    const litC = U.body.mul(stream.mul(.3)).add(U.hot.mul(rim).mul(.7)).add(mix(U.body, U.hot, taper).mul(ray).mul(.85)).mul(U.flash.mul(1.4).add(1));
    // Dormant: only the breath of the embers.
    const cold = mix(EMBER, FLAME, .35).mul(exp(out.mul(-3.8))).mul(small ? U.kindle.mul(1.1).add(.55) : U.kindle.mul(.5).add(.05)).mul(n.r.mul(.5).add(.8)).add(U.hot.mul(U.flash).mul(exp(out.mul(-1.6))).mul(.9));
    const glow = mix(cold, litC, smoothstep(.15, .9, U.lit));
    return vec4(glow.mul(smoothstep(EXT, EXT * .55, r)).mul(smoothstep(.93, 1.0, r)).mul(U.presence), 1);
  })();
  group.add(corona);

  // Prominences: arches of fire that climb out of the limb and fall back.
  const ARCS = small ? 9 : 26, arcs = new THREE.Group(); arcs.name = 'prominences'; group.add(arcs);
  const am = new THREE.NodeMaterial(); am.name = 'prominence'; am.transparent = true; am.depthWrite = false; am.blending = THREE.AdditiveBlending; am.side = THREE.DoubleSide;
  const vA = varying(vec3(0), 'vArc');
  am.positionNode = Fn(() => {
    const a = uv().x, s = attribute('arc', 'vec4'), life = fract(time.mul(s.x.mul(.03).add(.035)).add(s.y)), grow = sin(life.mul(Math.PI)).toVar();
    const th = a.mul(Math.PI), wob = noise4(vec3(a.mul(3), time.mul(.4).add(s.y.mul(9)), s.x.mul(7)));
    const h = s.z.mul(grow), foot = s.w, thick = sin(th).mul(.013).add(.01).mul(grow.mul(.8).add(.2));
    const c = vec3(cos(th).mul(foot), sin(th).mul(h).add(.93), 0).add(vec3(wob.r, wob.g, wob.r.sub(wob.g)).mul(.09).mul(sin(th)));
    vA.assign(vec3(a, uv().y, grow));
    const side = vec3(cos(th).mul(foot), sin(th).mul(h.add(.1)), 0).normalize(), ang = uv().y.mul(Math.PI * 2);
    return c.add(side.mul(cos(ang)).add(vec3(0, 0, 1).mul(sin(ang))).mul(thick));
  })();
  am.fragmentNode = Fn(() => {
    const n = noise4(vec3(vA.x.mul(7).sub(time.mul(.5)), vA.y.mul(2), vA.z.mul(2))).r.mul(.8).add(.75), f = smoothstep(0, .08, vA.x).mul(smoothstep(1, .92, vA.x));
    return vec4(mix(U.deep.mul(1.3), U.body, n.mul(.7).min(1)).mul(n).mul(1.5).mul(f).mul(vA.z).mul(smoothstep(.55, 1, U.lit)).mul(U.presence), 1);
  })();
  {
    const rnd = seeded(41);
    for (let i = 0; i < ARCS; i++) {
      const g = new THREE.CylinderGeometry(1, 1, 1, 8, 48, true), n = g.attributes.position.count, u = g.attributes.uv, arr = new Float32Array(n * 4), spec = [rnd(), rnd(), .12 + rnd() * .5, .08 + rnd() * .24];
      for (let k = 0; k < n; k++) { const x = u.getX(k); u.setXY(k, u.getY(k), x); arr.set(spec, k * 4); }
      g.setAttribute('arc', new THREE.BufferAttribute(arr, 4));
      const m = new THREE.Mesh(g, am); m.frustumCulled = false; m.renderOrder = 3;
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(rnd() - .5, rnd() * 1.1 - .1, rnd() - .5).normalize()); m.rotateY(rnd() * 6.28); arcs.add(m);
    }
  }

  let fires = null;
  // Embers that rise off the iron while it wakes, and off the fire once it is lit.
  const SPARKS = small ? 130 : 420, sg = new THREE.InstancedBufferGeometry(), sm = new THREE.NodeMaterial(); sm.name = 'embers'; sm.transparent = true; sm.depthWrite = false; sm.blending = THREE.AdditiveBlending;
  {
    const rnd = seeded(9), a = new Float32Array(SPARKS * 4);
    for (let i = 0; i < SPARKS; i++) { const z = rnd() * 1.4 - .4, p = rnd() * 6.283; a.set([z, p, rnd(), rnd()], i * 4); }
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); sg.setAttribute('spark', new THREE.InstancedBufferAttribute(a, 4)); sg.instanceCount = SPARKS;
    const vK = varying(vec3(0), 'vSpark'), vG = varying(float(0), 'vSparkA');
    sm.vertexNode = Fn(() => {
      const s = attribute('spark', 'vec4'), life = fract(time.mul(s.z.mul(.16).add(.1)).add(s.w)), y = clamp(s.x, -1, 1), c = max(float(1).sub(y.mul(y)), 0).sqrt();
      const d = vec3(cos(s.y).mul(c), y, sin(s.y).mul(c)), n = noise4(vec3(s.y.mul(2), life.mul(2), s.z.mul(8)));
      const far = life.mul(life.mul(.9).add(.7)).mul(mix(.7, 1.9, U.lit)), wp = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz.add(d.mul(far.add(1)).add(vec3(n.r, life.mul(.8), n.g).mul(life).mul(.8)).mul(U.r));
      const on = smoothstep(s.z, s.z.add(.05), max(U.kindle.mul(1.05), U.lit)); vK.assign(vec3(positionGeometry.xy, s.z)); vG.assign(on.mul(smoothstep(0, .06, life)).mul(smoothstep(1, .3, life)));
      const mv = cameraViewMatrix.mul(vec4(wp, 1)); return cameraProjectionMatrix.mul(vec4(mv.xy.add(positionGeometry.xy.mul(s.w.mul(.14).add(.1))), mv.z, 1));
    })();
    sm.fragmentNode = Fn(() => vec4(mix(small ? FLAME : color('#ff6a26'), U.hot, vK.z).mul(smoothstep(1, 0, length(vK.xy))).mul(vG).mul(2.6).mul(U.presence), 1))();
    const m = new THREE.Mesh(sg, sm); m.name = 'embers'; m.frustumCulled = false; m.renderOrder = 4; group.add(m); fires = m;
  }

  const light = new THREE.PointLight('#ffb765', 0, 0, 1.1); light.name = 'starlight'; group.add(light);
  let sealedGoal = 0, litGoal = 0, kindleGoal = 0, flash = 0, beat = 0;
  const S = {
    group, uniforms: U, light,
    /** Move the star (only a companion moves). */
    place(x, z) { group.position.set(x, 0, z); U.at.value.set(x, 0, z); },
    /** A ring has reached it. */
    glint(k = .45) { flash = Math.min(1, flash + k); },
    /** Any of {r, cls, seed, kindle, need, lit, instant}. */
    set({ r, cls, seed, kindle, need, lit, sealed, instant }) {
      if (r) { U.r.value = r; core.scale.setScalar(r); arcs.scale.setScalar(r); }
      if (cls) { const c = STAR_CLASSES[starClass(cls)]; U.deep.value.set(c[0]); U.body.value.set(c[1]); U.hot.value.set(c[2]); light.color.set(c[2]).lerp(new THREE.Color('#ffb765'), .4); }
      if (seed !== undefined) U.seed.value = (seed % 97) * .37;
      if (kindle !== undefined) { const k = Math.min(1, kindle / Math.max(1, need ?? 1)); if (k > kindleGoal + 1e-4 && !small) flash = Math.min(1, flash + .45); kindleGoal = k; }
      if (lit !== undefined) { if (lit && !litGoal && !instant) flash = 2.6; litGoal = lit ? 1 : 0; }
      if (sealed !== undefined) sealedGoal = sealed ? 1 : 0;
      if (instant) { U.sealed.value = sealedGoal; U.kindle.value = kindleGoal; U.lit.value = litGoal; flash = 0; }
    },
    /** Seconds since the last beat are not needed: call on each beat and the star swells a little. */
    beat(k = 1) { beat = k; },
    update(dt) {
      U.kindle.value += (kindleGoal - U.kindle.value) * (1 - Math.exp(-dt * 4)); const go = litGoal - U.lit.value; U.lit.value += Math.sign(go) * Math.min(Math.abs(go), dt / 1.5);
      U.sealed.value += (sealedGoal - U.sealed.value) * (1 - Math.exp(-dt * 3)); flash *= Math.exp(-dt * 2.4); beat *= Math.exp(-dt * 3.5); U.flash.value = flash; U.beat.value = beat;
      light.intensity = (U.kindle.value * (1 - U.lit.value) * 26 + U.lit.value * 60 * (1 + beat * .1) + flash * 60) * U.presence.value; light.position.y = U.r.value * .5;
      core.visible = U.presence.value > .01; corona.visible = fires.visible = core.visible; arcs.visible = U.lit.value > .4 && core.visible;
      core.rotation.y += dt * .012;
      group.scale.setScalar(Math.max(.001, U.presence.value)); if (small) light.intensity *= .45;
    },
    dispose() { group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); },
  };
  S.set({ r: 9, cls: 'gold' });
  return S;
}

// ---- planets ------------------------------------------------------------------------------------------------------
export const PLANET_KINDS = ['stone', 'gas', 'ice', 'mirror'];

export function createPlanets(shared, starU, twinU) {
  const { time } = shared, group = new THREE.Group(); group.name = 'planets';
  const presence = uniform(1);
  // Per-planet values come from userData, so each kind compiles once however many planets there are.
  const per = (key, type, init) => uniform(init, type).onObjectUpdate(({ object }) => object.userData[key]);
  const seed = per('seed', 'vec3', new THREE.Vector3()), tintA = per('tintA', 'color', new THREE.Color()), tintB = per('tintB', 'color', new THREE.Color()), radius = per('r', 'float', 1);

  const lighting = (n, V) => {
    const L = normalize(positionWorld.negate().add(vec3(0, 5, 0))), K = normalize(vec3(-.82, .5, .16));
    const starD = dot(n, L), power = starU.lit.mul(2.1).add(starU.kindle.mul(.35)).add(starU.flash.mul(.8)).toVar();
    // The companion lights them too, from wherever it is now, and more the nearer it comes.
    const toTwin = twinU.at.sub(positionWorld).toVar(), far = length(toTwin), twin = smoothstep(-.12, .85, dot(n, toTwin.div(max(far, .1)))).mul(twinU.lit.mul(1.9).add(twinU.kindle.mul(.45)).add(twinU.flash.mul(.7))).mul(twinU.presence).div(far.div(34).pow(2).add(1)).toVar();
    const day = smoothstep(-.12, .85, starD).mul(power).toVar(), key = smoothstep(-.05, 1, dot(n, K)).mul(1.05).toVar();
    return { L, K, power, day, key, total: day.mul(mix(vec3(1), starU.body, .5)).add(vec3(1, .95, .85).mul(key)).add(mix(twinU.body, twinU.hot, .35).mul(twin)).add(vec3(.045, .06, .12)).toVar(), lum: max(max(day, twin), key).toVar() };
  };
  // Copperplate shadow: rings of hatching where the light fails.
  const hatch = (d, lum) => { const l = gridLine(d.y.mul(20).add(noise4(d.mul(3)).r.mul(.7)), 1.15); return l.mul(smoothstep(.62, .16, lum)).mul(.5).oneMinus(); };
  const rimLight = (n, V, lit, c) => { const f = max(dot(n, V), 0).oneMinus().toVar(); return c.mul(f.pow(3.2).mul(1.25).add(smoothstep(.8, 1, f).mul(.35))).mul(max(lit.lum, .16)); };
  const bumped = (N, f, p, e, k) => { const h = f(p); return normalize(N.sub(vec3(f(p.add(vec3(e, 0, 0))).sub(h), f(p.add(vec3(0, e, 0))).sub(h), f(p.add(vec3(0, 0, e))).sub(h)).mul(k / e))); };

  const surface = {
    stone(d, N, V) {
      const p = d.mul(1.5).add(seed).toVar();
      // Craters at three sizes: a flat floor, a raised lip, and rubble between.
      const pit = (c, r) => smoothstep(r, r * .62, c).mul(-1).add(smoothstep(r * .34, 0, abs(c.sub(r * 1.06))).mul(.42));
      const height = q => pit(noise4(q.mul(1.25)).b, .3).mul(.5).add(pit(noise4(turn(q).mul(2.9)).b, .3).mul(.24)).add(pit(noise4(turn(q).mul(6.5).add(2)).b, .32).mul(.11)).add(noise4(q.mul(3)).r.mul(.22)).add(noise4(q.mul(11)).g.mul(.05));
      const h = height(p).toVar(), n = bumped(N, height, p, .022, .2).toVar(), l = lighting(n, V);
      const c = mix(tintA, tintB, fbm(p.mul(1.1), 4).mul(.7).add(.5).clamp(0, 1)).mul(h.mul(.5).add(1)).toVar();
      return c.mul(l.total).mul(hatch(d, l.lum)).add(rimLight(N, V, l, color('#e9c58a')));
    },
    gas(d, N, V) {
      const w = fbm(vec3(d.x.mul(1.6), d.y.mul(4.5), d.z.mul(1.6)).add(seed).add(vec3(time.mul(.02), 0, 0)), 4).toVar();
      const y = d.y.add(w.mul(.085)).toVar(), b = noise4(vec3(seed.x, y.mul(5.2), seed.z)).toVar(), fine = noise4(vec3(d.x.mul(2.2).add(w), y.mul(15), d.z.mul(2.2))).toVar();
      const storm = length(vec3(d.x.sub(.55), d.y.add(.25).mul(2), d.z.sub(.78))).toVar();
      const c = mix(tintA, tintB, smoothstep(-.35, .4, b.r.add(fine.r.mul(.22)))).toVar(); c.assign(mix(c, color('#f1e7d0'), smoothstep(.22, .6, b.g.add(fine.g.mul(.2))).mul(.6)));
      c.assign(mix(c, color('#d6452b').mul(.9), smoothstep(.34, .2, storm.add(w.mul(.12))).mul(.75))); c.mulAssign(gridLine(y.mul(13), 1).mul(.22).oneMinus());
      const l = lighting(N, V); return c.mul(l.total).mul(hatch(d, l.lum)).add(rimLight(N, V, l, tintB.add(.15)).mul(1.5));
    },
    ice(d, N, V) {
      const p = d.mul(1.9).add(seed).toVar(), height = q => noise4(q).a.min(.24).mul(2).add(noise4(turn(q).mul(2.3)).a.min(.16)).add(noise4(q.mul(4)).r.mul(.05));
      const n = bumped(N, height, p, .02, .1).toVar(), l = lighting(n, V), k = noise4(p).toVar(), k2 = noise4(turn(p).mul(2.3)).toVar();
      const crack = smoothstep(.07, 0, k.a).add(smoothstep(.045, 0, k2.a).mul(.6)).toVar(), deep = noise4(p.sub(V.mul(.22))).a.toVar();
      const c = mix(color('#dcebe4'), tintA, smoothstep(.0, .55, deep).oneMinus().mul(.8).add(k.r.mul(.25))).toVar(); c.assign(mix(c, tintB, crack.min(1).mul(.85)));
      const H = normalize(l.K.add(V)), H2 = normalize(l.L.add(V)), spec = pow(max(dot(n, H), 0), 60).mul(1.4).add(pow(max(dot(n, H2), 0), 40).mul(l.power));
      return c.mul(l.total).mul(hatch(d, l.lum)).add(vec3(1, .97, .88).mul(spec)).add(rimLight(N, V, l, color('#a9dccd')).mul(1.25)).add(tintA.mul(crack).mul(.12));
    },
    mirror(d, N, V) {
      // A polished moon: it shows you the sky, which is how you know a lance will come back.
      const seamY = d.y.mul(7).sub(.5).toVar(), ang = atan(d.z, d.x).div(Math.PI * 2).mul(14).toVar(), groove = max(gridLine(seamY, 1.6), gridLine(ang, 1.6).mul(smoothstep(.95, .8, d.y.abs()))).toVar();
      const n = normalize(N.add(noise4(d.mul(2.2).add(seed)).rgr.mul(.05))).toVar(), l = lighting(n, V), R = reflect(V.negate(), n).toVar();
      const env = shared.skySample(R).mul(3.4).add(vec3(.95, .86, .68).mul(pow(max(dot(R, l.K), 0), 22)).mul(3)).add(starU.body.mul(l.power).mul(pow(max(dot(R, l.L), 0), 9)).mul(1.8)).add(color('#8f9cc4').mul(smoothstep(-.4, .9, R.y)).mul(.42)).toVar();
      const f = max(dot(n, V), 0).oneMinus().pow(3), c = env.mul(vec3(1, .93, .8)).mul(f.mul(.8).add(.75)).add(vec3(.9, .85, .7).mul(f).mul(.55)).toVar();
      return c.mul(groove.mul(.75).oneMinus()).add(color('#d9a441').mul(groove).mul(.28).mul(l.lum.add(.3)));
    },
  };
  const mats = {};
  for (const kind of PLANET_KINDS) {
    const m = mats[kind] = new THREE.NodeMaterial(); m.name = 'planet ' + kind;
    m.fragmentNode = Fn(() => vec4(surface[kind](normalize(positionLocal).toVar(), normalize(normalWorld).toVar(), normalize(cameraPosition.sub(positionWorld)).toVar()), 1))();
  }
  // Air: a thin shell that catches light past the terminator.
  const air = new THREE.NodeMaterial(); air.name = 'air'; air.transparent = true; air.depthWrite = false; air.blending = THREE.AdditiveBlending; air.side = THREE.BackSide;
  air.fragmentNode = Fn(() => {
    // Seen from inside the far half of the shell: 0 at its outer edge, about .3 where it meets the ball.
    const c = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, N = normalize(positionWorld.sub(c)), V = normalize(cameraPosition.sub(positionWorld)), mu = max(dot(N, V).negate(), 0), l = lighting(N, V);
    return vec4(mix(tintB, vec3(1, .9, .7), .3).mul(smoothstep(0, .36, mu).pow(1.8)).mul(l.lum.mul(1.1).add(.1)).mul(presence), 1);
  })();
  const ringM = new THREE.NodeMaterial(); ringM.name = 'planet ring'; ringM.transparent = true; ringM.side = THREE.DoubleSide; ringM.depthWrite = false;
  ringM.fragmentNode = Fn(() => {
    const t = uv().y, n = noise4(vec3(t.mul(9), seed.x, 0)), band = smoothstep(-.3, .35, n.r.add(noise4(vec3(t.mul(31), seed.y, 0)).g.mul(.4))).mul(smoothstep(0, .06, t)).mul(smoothstep(1, .9, t));
    const c = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, rel = positionWorld.sub(c), K = normalize(vec3(-.82, .5, .16)), al = dot(rel, K), sh = smoothstep(radius.mul(.9), radius.mul(1.04), length(rel.sub(K.mul(al)))).max(smoothstep(0, .4, al));
    const L = normalize(c.negate()), al2 = dot(rel, L), sh2 = smoothstep(radius.mul(.9), radius.mul(1.04), length(rel.sub(L.mul(al2)))).max(smoothstep(0, .4, al2));
    const grooves = gridLine(t.mul(14), 1).mul(.35).oneMinus();
    return vec4(mix(tintB, color('#f1e7d0'), .45).mul(sh.mul(.7).add(sh2.mul(starU.lit).mul(1.2)).add(.05)).mul(grooves), band.mul(.82).mul(presence));
  })();

  const ball = new THREE.SphereGeometry(1, 96, 64);
  const ringGeo = (() => { const p = [], u = [], ix = [], n = 128; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; for (const [k, r] of [[0, 1.42], [1, 2.15]]) { p.push(Math.cos(a) * r, 0, Math.sin(a) * r); u.push(i / n, k); } if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); return g; })();
  const TINTS = { stone: [['#6e5a48', '#b59a78'], ['#4d5468', '#a39684'], ['#7a4634', '#c78f62']], gas: [['#b5702f', '#ecc886'], ['#335f86', '#c9c39a'], ['#7c3324', '#e0a45c'], ['#44625a', '#d8c79c']], ice: [['#6a9f98', '#1c4c58'], ['#7fa9d0', '#274a86']], mirror: [['#c9ccd8', '#ffe9c0']] };
  const pool = [];
  function slot(i) {
    if (pool[i]) return pool[i];
    const g = new THREE.Group(), body = new THREE.Mesh(ball, mats.stone), shell = new THREE.Mesh(ball, air), ring = new THREE.Mesh(ringGeo, ringM); body.renderOrder = 0; shell.renderOrder = 1; ring.renderOrder = 1;
    const data = { seed: new THREE.Vector3(), tintA: new THREE.Color(), tintB: new THREE.Color(), r: 1 }; for (const m of [body, shell, ring]) m.userData = data;
    g.add(body, shell, ring); group.add(g); return (pool[i] = { g, body, shell, ring, data, spin: .05, id: null });
  }
  return {
    group, presence, pool,
    set(list, sysSeed = 1) {
      list.forEach((p, i) => {
        const s = slot(i), rnd = seeded((p.seed || (sysSeed | 0) * 31) + i * 977 + 5), kind = PLANET_KINDS.includes(p.kind) ? p.kind : 'stone', tn = TINTS[kind][Math.floor(rnd() * TINTS[kind].length)];
        s.id = p.id; s.kind = kind; s.g.visible = true; s.g.position.set(p.x, 0, p.z); s.g.scale.setScalar(p.r); s.g.rotation.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .6);
        s.body.material = mats[kind]; s.data.seed.set(rnd() * 8, rnd() * 8, rnd() * 8); s.data.tintA.set(tn[0]); s.data.tintB.set(tn[1]); s.data.r = p.r;
        s.shell.scale.setScalar(kind === 'gas' ? 1.075 : 1.05); s.shell.visible = kind !== 'mirror' && kind !== 'stone'; s.ring.visible = kind === 'gas' && (p.ring ?? p.rings ?? rnd() < .62); s.ring.rotation.set(.32, 0, .22); s.spin = (rnd() - .5) * .12 + .05;
      });
      for (let i = list.length; i < pool.length; i++) pool[i].g.visible = false;
    },
    update(dt) { for (const s of pool) s.body.rotation.y += s.spin * dt; group.visible = presence.value > .01; const k = Math.max(.001, presence.value); group.scale.set(1, 1, 1); for (const s of pool) if (k < 1) s.g.scale.setScalar(s.data.r * k); else s.g.scale.setScalar(s.data.r); },
    dispose() { ball.dispose(); ringGeo.dispose(); Object.values(mats).forEach(m => m.dispose()); air.dispose(); ringM.dispose(); },
  };
}
