// The moments between the playing: arriving at a star, bringing one back, losing, and the end of the voyage.
// Every scene resolves when it is over, can be skipped at any time, and always leaves the stage in the same state.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, seeded } from './noise.js';
import { STAR_CLASSES, starClass } from './star.js';
import { overlay, quadGeometry, inst, view, createThreads, createFlakes, createShell, aim, takeStage, leaveStage, borrowShip, clamp01, lerp, smooth, inOut, outCubic, inCubic, approach } from './atlas3d.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, uniform, attribute, uv, mix, smoothstep, clamp, max, exp, dot, length, normalize, sin, cos, atan, abs, fract, cross,
  positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying } = TSL;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), INK = '#04060f', BONE = '#e6dcc6';

// The great Bell the stars make at the end of the voyage. x across, y up; the first point is its crown.
const BELL_STARS = [[0, 100], [-9, 88], [9, 88], [-26, 72], [26, 72], [-33, 44], [33, 44], [-37, 14], [37, 14], [-45, -16], [45, -16], [-60, -42], [60, -42], [-76, -58], [76, -58], [-40, -66], [40, -66], [0, -69], [0, -96], [-34, 28], [34, 28], [0, 22]];
const BELL_LINES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 19], [6, 20], [19, 7], [20, 8], [7, 9], [8, 10], [9, 11], [10, 12], [11, 13], [12, 14], [13, 15], [14, 16], [15, 17], [16, 17], [17, 18], [19, 21], [21, 20]];

export function createCinema(stage) {
  const shared = { time: stage.env.timeUniform }, time = shared.time, env = stage.env, post = stage.post, root = new THREE.Group(); root.name = 'cinema'; root.visible = false;
  const shell = createShell(shared); root.add(shell.group);
  const flakes = createFlakes(shared, { count: stage.quality === 'low' ? 260 : 1100, size: .8, seed: 44 }); root.add(flakes.mesh); flakes.mesh.visible = false;

  // ---- light through the cracks -----------------------------------------------------------------------------------
  const BEAMS = 90, beamGeo = quadGeometry(), bA = inst(beamGeo, 'beam', BEAMS, 4), bB = inst(beamGeo, 'beamB', BEAMS, 4); beamGeo.instanceCount = BEAMS;
  { const r = seeded(12); for (let i = 0; i < BEAMS; i++) { const y = 1 - (i + .5) / BEAMS * 2, s = Math.sqrt(1 - y * y), a = i * 2.39996 + r() * .4; bA.array.set([Math.cos(a) * s, y, Math.sin(a) * s, r()], i * 4); bB.array.set([r(), r(), r(), 0], i * 4); } }
  const B = { power: uniform(0), r: uniform(9), reach: uniform(5), hot: uniform(new THREE.Color('#ffd98a')), body: uniform(new THREE.Color('#f2a63a')) };
  const beamMat = new THREE.NodeMaterial(); beamMat.name = 'light through the cracks'; beamMat.transparent = true; beamMat.depthWrite = false; beamMat.blending = THREE.AdditiveBlending; beamMat.side = THREE.DoubleSide; const vB = varying(vec4(0), 'vBeam');
  beamMat.vertexNode = Fn(() => {
    const a = attribute('beam', 'vec4'), b = attribute('beamB', 'vec4'), u = positionGeometry.x.mul(.5).add(.5), on = smoothstep(a.w, a.w.add(.18), B.power.mul(1.18)).toVar(), sway = vec3(sin(time.mul(.7).add(b.x.mul(40))), sin(time.mul(.6).add(b.y.mul(40))), cos(time.mul(.8).add(b.z.mul(40)))).mul(.05), d = normalize(a.xyz.add(sway)).toVar();
    const L = B.reach.mul(b.x.mul(.9).add(.45)).mul(on), root0 = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, p = root0.add(d.mul(B.r).mul(float(.97).add(u.mul(L)))), side = normalize(cross(d, normalize(cameraPosition.sub(p)))), w = B.r.mul(mix(.012, b.y.mul(.2).add(.09), u)).mul(on);
    vB.assign(vec4(u, positionGeometry.y, on.mul(sin(time.mul(b.z.mul(9).add(5)).add(b.y.mul(60))).mul(.18).add(.82)), b.z)); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(p.add(side.mul(positionGeometry.y).mul(w)), 1)));
  })();
  beamMat.fragmentNode = Fn(() => { const e = smoothstep(1, 0, abs(vB.y)).toVar(), f = exp(vB.x.mul(-3.1)).mul(smoothstep(1, .7, vB.x)); return vec4(mix(B.body, B.hot, f).mul(e.mul(e)).mul(f).mul(vB.z).mul(1.5).mul(smoothstep(0, .1, B.power)), 1); })();
  const beams = new THREE.Mesh(beamGeo, beamMat); beams.frustumCulled = false; beams.renderOrder = 7; beams.name = 'beams'; root.add(beams);

  // ---- sparks thrown by the breaking iron -------------------------------------------------------------------------
  const SPARKS = { ultra: 5200, high: 3000, medium: 1400, low: 500 }[stage.quality] || 2000, spGeo = quadGeometry(), sA = inst(spGeo, 'sp', SPARKS, 4); { const r = seeded(6); for (let i = 0; i < sA.array.length; i++) sA.array[i] = r(); spGeo.instanceCount = SPARKS; }
  const SU = { age: uniform(-1), r: uniform(9), hot: B.hot, body: B.body }, spMat = new THREE.NodeMaterial(); spMat.name = 'sparks'; spMat.transparent = true; spMat.depthWrite = false; spMat.blending = THREE.AdditiveBlending; const vP = varying(vec4(0), 'vSpk');
  spMat.vertexNode = Fn(() => {
    const s = attribute('sp', 'vec4'), z = s.x.mul(2).sub(1), a = s.y.mul(6.28318), c = max(z.mul(z).oneMinus(), 0).sqrt(), d = vec3(cos(a).mul(c), z, sin(a).mul(c)), t = max(SU.age, 0), speed = s.z.mul(s.z).mul(9).add(1.2), life = s.w.mul(2.6).add(.9);
    const at = tt => { const k = exp(tt.mul(-.9)).oneMinus().div(.9); return d.mul(SU.r).mul(speed.mul(k).add(1)).add(vec3(noise4(d.mul(3).add(tt.mul(.3))).rg, noise4(d.mul(3).sub(tt.mul(.3))).r).mul(tt).mul(SU.r).mul(.35)); };
    const root0 = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, p1 = cameraViewMatrix.mul(vec4(root0.add(at(t)), 1)).toVar(), p0 = cameraViewMatrix.mul(vec4(root0.add(at(max(t.sub(.035), 0))), 1)).toVar(), dir = p1.xy.sub(p0.xy).add(vec2(1e-4, 0)).toVar(), n = normalize(dir), side = vec2(n.y.negate(), n.x), size = SU.r.mul(s.w.mul(.012).add(.006));
    const q = positionGeometry.xy, o = p1.xy.add(n.mul(q.x).mul(length(dir).mul(.5).add(size))).add(side.mul(q.y).mul(size)); vP.assign(vec4(q, smoothstep(life, life.mul(.4), t).mul(smoothstep(0, .02, SU.age)), s.z)); return cameraProjectionMatrix.mul(vec4(o, p1.z, 1));
  })();
  spMat.fragmentNode = Fn(() => vec4(mix(SU.body, SU.hot, vP.z).mul(smoothstep(1, .1, length(vP.xy))).mul(vP.z).mul(3), 1))();
  const sparks = new THREE.Mesh(spGeo, spMat); sparks.frustumCulled = false; sparks.renderOrder = 7; sparks.name = 'sparks'; root.add(sparks);

  // ---- stars in the far sky, and the threads that join them ---------------------------------------------------------
  const FAR = 40, farGeo = quadGeometry(), fP = inst(farGeo, 'fp', FAR, 4), fS = inst(farGeo, 'fs', FAR, 4); farGeo.instanceCount = FAR; const farMat = new THREE.NodeMaterial(); farMat.name = 'far stars'; farMat.transparent = true; farMat.depthWrite = false; farMat.depthTest = false; farMat.blending = THREE.AdditiveBlending; const vF = varying(vec4(0), 'vFar');
  farMat.vertexNode = Fn(() => { const p = attribute('fp', 'vec4'), s = attribute('fs', 'vec4'), v = cameraViewMatrix.mul(vec4(p.xyz, 1)); vF.assign(vec4(positionGeometry.xy, s.x, s.y)); return cameraProjectionMatrix.mul(vec4(v.xy.add(positionGeometry.xy.mul(p.w).mul(s.y.mul(1.6).add(1))), v.z, 1)); })();
  farMat.fragmentNode = Fn(() => {
    // Lit stars wear the engraver's rays; the others are only pricked in.
    const q = vF.xy, r = length(q).toVar(), a = atan(q.y, q.x).add(time.mul(.06)), k = fract(a.div(6.28318).mul(8)).sub(.5).abs(), long = fract(a.div(6.28318).mul(4)).sub(.5).abs(), ray = smoothstep(.15, 0, k.mul(r.mul(5).add(.4))).mul(smoothstep(.62, .06, r)).add(smoothstep(.09, 0, long.mul(r.mul(7).add(.2))).mul(smoothstep(1, .05, r))), core = smoothstep(.13, .05, r).mul(1.7), halo = exp(r.mul(-7)).mul(.6).mul(smoothstep(1, .6, r));
    return vec4(mix(color('#d9a441'), color('#fff0cf'), smoothstep(.3, 0, r)).mul(ray.add(core).add(halo)).mul(vF.z).mul(vF.w.mul(1.5).add(1)), 1);
  })();
  const far = new THREE.Mesh(farGeo, farMat); far.frustumCulled = false; far.renderOrder = -60; far.name = 'far stars'; root.add(far);
  const threads = createThreads(shared, { lines: 26, points: 40, width: .8, depthTest: true, order: 11 }); root.add(threads.mesh); const sky = createThreads(shared, { lines: 26, points: 24, width: 2.6, depthTest: false, order: -61 }); root.add(sky.mesh);
  const farStar = (i, p, size, glow, flash = 0) => { fP.array.set([p.x, p.y, p.z, size], i * 4); fS.array.set([glow, flash, 0, 0], i * 4); fP.needsUpdate = fS.needsUpdate = true; };
  const noFar = () => { fS.array.fill(0); fP.array.fill(0); fP.needsUpdate = fS.needsUpdate = true; };
  // One vast ring of sound across the sky.
  const RU = { r: uniform(0), a: uniform(0) }, ringMat = new THREE.NodeMaterial(); ringMat.name = 'sky ring'; ringMat.transparent = true; ringMat.depthWrite = false; ringMat.depthTest = false; ringMat.blending = THREE.AdditiveBlending; ringMat.side = THREE.DoubleSide;
  ringMat.fragmentNode = Fn(() => { const q = uv().sub(.5).mul(2), r = length(q), f = r.sub(RU.r), a = atan(q.y, q.x), n = noise4(vec3(q.mul(5), time.mul(.1))).r.mul(.3).add(.9), tick = smoothstep(.45, .3, fract(a.div(6.28318).mul(180)).sub(.5).abs()); const line = smoothstep(.0035, .0005, abs(f)).mul(1.5).add(smoothstep(-.16, 0, f).mul(smoothstep(.002, 0, f)).mul(.07)).add(smoothstep(.0022, .0004, abs(f.add(.026))).mul(.7)).add(smoothstep(.006, .003, abs(f.add(.012))).mul(tick).mul(.35)); return vec4(color('#ffd98a').mul(line).mul(n).mul(RU.a).mul(smoothstep(1, .8, r)), 1); })();
  const skyRing = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat); skyRing.frustumCulled = false; skyRing.renderOrder = -62; skyRing.name = 'sky ring'; root.add(skyRing);

  // ---- running a scene ----------------------------------------------------------------------------------------------
  let ship = null, scene = null, tableau = null, clock = 0, shake = 0; const ready = borrowShip(stage).then(s => { ship = s; });
  const cinema = { ready, object3d: root, /** (name, data) at each turn of a scene, for sound and captions; see notesForOthers. */ onCue: null, get playing() { return !!scene; } };
  const cue = (n, d = {}) => { try { cinema.onCue?.(n, d); } catch (e) { console.warn(e); } };
  const tint = cls => { const c = STAR_CLASSES[starClass(cls)]; for (const u of [shell.uniforms, B]) { u.body.value.set(c[1]); u.hot.value.set(c[2]); } };
  const pos = V(), look = V(), p1 = V(), p2 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  /** frame(t, dt, once): draw second t of the scene. once(key, at) is true a single time, when t passes `at`. */
  function play(name, length, frame, finish) {
    takeStage(cinema, clear); if (scene) end(true); tableau = null; root.visible = true; stage.rig.manual = true; shake = 0; post.fadeColor?.value.set(INK);
    return new Promise(done => { const seen = new Set(); scene = { name, length, t: 0, frame, finish, done, once: (k, at) => { if (seen.has(k) || scene.t < at) return false; seen.add(k); return true; } }; });
  }
  function end(skipped) { const s = scene; if (!s) return; scene = null; s.finish(skipped); cue('end', { scene: s.name, skipped }); s.done(skipped); }
  function quiet() { shell.group.visible = beams.visible = sparks.visible = flakes.mesh.visible = false; B.power.value = 0; SU.age.value = -1; shell.uniforms.burst.value = -1; shell.uniforms.lift.value = 0; RU.a.value = 0; noFar(); threads.clear(); sky.clear(); }
  /** Leave the stage exactly as the battle, the chart or the title expects to find it. */
  function clear() { if (scene) end(true); tableau = null; quiet(); root.visible = false; if (ship && ship.object3d.parent === root) ship.release(); post.fade.value = 0; post.fadeColor?.value.set(INK); post.paper.value = 0; post.exposure.value = 1; if (env.sky?.uniforms) env.sky.uniforms.gloom.value = 0; env.show({ arena: 1, star: 1, planets: 1, sky: 1, rings: 1, figures: 1, gloom: 0 }); if (stage.camera.fov !== 36) { stage.camera.fov = 36; stage.camera.updateProjectionMatrix(); } stage.rig.manual = false; leaveStage(cinema); }
  function handBack() { quiet(); root.visible = false; if (ship && ship.object3d.parent === root) ship.release(); post.fade.value = 0; post.exposure.value = 1; stage.camera.fov = 36; stage.camera.updateProjectionMatrix(); stage.rig.manual = false; leaveStage(cinema); }
  function board(scale = 1) { if (!ship) return null; ship.release(); root.add(ship.object3d); ship.object3d.visible = true; ship.scale(scale); return ship; }
  // Slide from the shot into wherever the rig wants the camera, so play resumes without a cut.
  function blendToRig(k) { const c = stage.camera; p1.copy(c.position); q1.copy(c.quaternion); const f = c.fov; stage.rig.apply(); p2.copy(c.position); q2.copy(c.quaternion); if (c.view?.enabled && k < 1) c.clearViewOffset(); c.position.lerpVectors(p1, p2, k); c.quaternion.slerpQuaternions(q1, q2, k); c.fov = lerp(f, 36, k); c.updateProjectionMatrix(); c.updateMatrixWorld(); if (k >= 1) stage.rig.apply(); }
  const shot = (p, l, o = {}) => aim(stage, p, l, { t: clock, breathe: .5, shake, ...o });
  const tall = () => stage.width / Math.max(1, stage.height) < .85;
  function waveOf(id, x, z, t0, speed, maxR, power = 2) { return { id, team: 'bell', x, z, tick0: t0 * 60, speed, maxR, power, gen: 0, src: 'toll' }; }

  // The iron gives way: shared by every rekindling. T is the moment it breaks.
  const CRACKS = [.0, .3, .52, .68, .8, .89, .955];
  function strain(t, T, dt, once, dir) {
    const k = clamp01(t / T), U = shell.uniforms; let steps = 0; CRACKS.forEach((c, i) => { if (once('crack' + i, .25 + c * (T - .45))) { cue('crack', { n: i + 1, of: CRACKS.length }); shake = Math.min(1.5, .35 + i * .17); stage.pulse({ bloom: .12 + i * .05, chroma: .025 * i }); } if (t > .25 + c * (T - .45)) steps = i + 1; });
    const want = steps / CRACKS.length; U.heat.value += (.3 + want * .75 - U.heat.value) * approach(dt, 7); U.lift.value += (want ** 1.5 - U.lift.value) * approach(dt, 11); B.power.value += (want ** 1.7 * .95 - B.power.value) * approach(dt, 6); B.reach.value = 2 + want * 4.5; shell.group.rotation.y += dt * .05; void dir; return k;
  }
  function breakOpen(r) { shell.uniforms.burst.value = 0; SU.age.value = 0; SU.r.value = r; B.power.value = 1; B.reach.value = 11; env.ignite(); env.shock(0, 0, { power: 1.5, speed: 78, maxR: 112, trail: 1 }); stage.pulse({ chroma: .5 }); shake = 1.6; }
  function after(t, dt) { if (shell.uniforms.burst.value >= 0) { shell.uniforms.burst.value = t; SU.age.value = t; B.power.value = Math.max(0, 1 - t / 1.5); shell.uniforms.lift.value *= Math.exp(-dt * 3); } }
  const whiteOut = t => Math.max(0, 1 - Math.abs(t) / (t < 0 ? .1 : .55)) ** 1.5;
  const gloomNow = (g, sat = 0) => { env.show({ gloom: g }); if (env.sky?.uniforms) env.sky.uniforms.gloom.value = g; if (sat > post.desat.value) stage.pulse({ desat: sat - post.desat.value }); };

  // Stand where no planet comes between us and the star, as near as we can to the ship's own side.
  function openSide(state, x, z) {
    let best = 0, cost = 1e9; const bodies = [...(state?.planets || []), ...(state?.mutes || []).filter(m => m.hp > 0).map(m => ({ x: m.x, z: m.z, r: (m.r || 4) + 1 }))]; if (state?.ship) bodies.push({ x: state.ship.x, z: state.ship.z, r: 7 }); for (let i = 0; i < 48; i++) { const da = (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 24 * Math.PI, dx = x * Math.cos(da) - z * Math.sin(da), dz = x * Math.sin(da) + z * Math.cos(da); let c = Math.abs(da) * .35; for (const p of bodies) { const f = p.x * dx + p.z * dz, s = p.x * dz - p.z * dx; if (f > -4) { const o = Math.abs(s - f * .19) - p.r - 7 - f * .1; if (o < 0) c += 1 - o * .15; } } if (c < cost) { cost = c; best = da; } }
    return V(x * Math.cos(best) - z * Math.sin(best), 0, x * Math.sin(best) + z * Math.cos(best));
  }
  /** Where this voyage's rekindled stars hang in the far sky: home first, the present star last. */
  function road(run, dir) {
    const ids = (run?.path || []).map(id => run.nodes.find(n => n.id === id)).filter(n => n && (n.lit || n.id === run.at)), list = ids.length > 1 ? ids : [{ y: 0, lit: true }, { y: 0 }], n = list.length, az = Math.atan2(-dir.x, -dir.z), out = [];
    for (let i = 0; i < n - 1; i++) { const u = i / Math.max(1, n - 1), a = az + lerp(tall() ? .17 : .42, tall() ? -.1 : -.2, u) , e = lerp(.15, tall() ? .42 : .34, u) + (list[i].y || 0) * .045 + (i % 2 ? .012 : -.012); out.push(V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(1050)); }
    return out;
  }

  /**
   * The two great Mutes are met face to face. Low behind the ship: something folded shut hangs over the star. Your ring goes
   * out, touches it, and it opens a piece at a time on four beats while the sky goes dark; then up and back to the plan.
   */
  async function meet(spec, foe, { set, ownShip }) {
    const calm = stage.reducedMotion, last = foe.type === 'unsung', T = calm ? 2.6 : 8.9, ring = calm ? .3 : 1.9, far = Math.hypot(foe.x, foe.z - 62), hit = calm ? .7 : ring + (far - 9) / 58, B4 = calm ? .22 : .62, whole = hit + B4 * 3 + .75, leave = calm ? 1.2 : 7, n = foe.parts.length, Y = last ? 20 : 13, up = tall(); let baked = !set, k0 = 0; stage.setWaves([], 0);
    const eye0 = V(up ? 13 : 24, 5.5, up ? 118 : 103), look0 = V(up ? -3 : -9, up ? 15 : 13, foe.z), eye1 = V(up ? 27 : 33, 6, foe.z + (up ? 86 : 62)), look1 = V(foe.x + (up ? 0 : -3), Y * .82, foe.z), eye2 = V(up ? 24 : 27, 4.5, foe.z + (up ? 82 : 54)), look2 = V(foe.x + (up ? 0 : -2), Y * .95, foe.z);
    { // Take the side, and the width of the swing, that keeps furthest from every world on the way.
      let best = -1e9, bs = 1, bw = 1; const room = s => { let m = 1e9; for (let i = 0; i <= 12; i++) { const a = i / 6; if (a <= 1) p1.lerpVectors(eye0, eye1, a); else p1.lerpVectors(eye1, eye2, a - 1); p1.x *= s; for (const q of spec.planets || []) m = Math.min(m, Math.hypot(p1.x - q.x, p1.z - q.z) - (q.r || 6) * 1.9 - 3); } return m; };
      for (const s of [1, -1]) for (const w of [1, 1.25, .8, 1.5]) { const c = Math.min(6, room(s * w)) - Math.abs(w - 1) * 4; if (c > best + .01) { best = c; bs = s; bw = w; } } for (const e of [eye0, eye1, eye2]) e.x *= bs * bw; for (const l of [look0, look1, look2]) l.x *= bs;
    }
    // The body opens on the first beat and its parts share out the rest, the last of them on the fourth.
    const at = i => hit + B4 * (i === 0 ? 0 : n <= 3 ? i : (i - 1) * 3 / (n - 1)), fold = t => i => { const u = clamp01((t - at(i)) / (calm ? .3 : .85)), c = 1.4; return u <= 0 ? (i ? 0 : .3) : Math.min(1, lerp(i ? 0 : .3, 1, 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2)); };
    const p = play('meet', T, (t, dt, once) => {
      if (!baked) { scene.t = 0; t = 0; } if (once('start', 0) && baked) cue('arrive', { name: spec.name, boss: true });
      const dark = smooth(ring, whole, t) * (1 - smooth(leave, T - .1, t)); env.show({ arena: smooth(.1, .9, t), planets: smooth(.2, 1, t), star: smooth(0, .6, t) }, true); gloomNow(dark * (last ? .88 : .72), dark * .22); post.fade.value = 1 - smooth(0, .8, t);
      const a = inOut(clamp01((t - ring * .75) / (hit - ring * .75 + .5))), b = smooth(hit, leave, t); pos.lerpVectors(eye0, eye1, a).lerp(p2.copy(eye2), b * a); look.lerpVectors(look0, look1, a).lerp(p1.copy(look2), b * a);
      if (calm) blendToRig(1); else { shot(pos, look, { fov: lerp(up ? 50 : 34, up ? 46 : 42, a), roll: .035 * (1 - a) - .03 * b }); blendToRig(inOut(clamp01((t - leave) / (T - leave - .1)))); }
      for (let i = 0; i <= n; i++) if (once('open' + i, at(i))) { k0 = 1; const q = i ? foe.parts[i - 1] : foe; stage.boss.scraps(q.x, i ? 6 : Y, q.z, i ? 10 : 20, i ? 11 : 17); if (!calm) shake = Math.min(1.1, .45 + i * .14); stage.pulse({ bloom: .1, chroma: .05 }); cue('unfold', { n: i, of: n, id: foe.id }); }
      if (once('whole', whole)) { env.shock(foe.x, foe.z, { power: 1.5, speed: 50, maxR: 82, team: 'mute' }); if (!calm) shake = 1.3; cue('whole', { name: foe.name || spec.name }); }
      k0 *= Math.exp(-dt * 5); if (baked) stage.boss.show(foe, fold(t), { dt, flash: k0 * .55, act: smooth(whole - .2, whole + .25, t) * (1 - smooth(whole + .5, whole + 1.5, t)) * .85, rise: (1 - smooth(hit, whole, t)) * 2.5, open: smooth(whole - .15, whole + .3, t) * (1 - smooth(leave - .3, leave + .7, t)) });
      const s = ownShip && ship; if (s) { const u = outCubic(clamp01((t + .5) / (ring + .5))), z = lerp(132, 62, u); s.object3d.visible = true; s.motion(0, -34 * (1 - u), 0); s.place(0, lerp(5, 0, u), z, -Math.PI / 2); s.windup(smooth(ring - .5, ring, t) * (t < ring ? 1 : 0)); s.update(dt); env.setShip(0, z, u); if (once('toll', ring)) { s.strike(1.3); env.shock(0, 62, { power: 1.05, speed: 58, maxR: 112, trail: .8 }); cue('toll', {}); stage.pulse({ bloom: .12 }); } }
    }, () => { gloomNow(0); env.show({ arena: 1, planets: 1, star: 1 }, true); stage.boss.show(foe, () => 1); stage.boss.hide(); handBack(); stage.rig.snap(); });
    quiet(); if (ownShip && board(1)) ship.place(0, 5, 132, -Math.PI / 2); post.fade.value = 1; stage.rig.reset(); stage.rig.snap(); stage.rig.manual = true;
    if (set) { env.show({ arena: 0, planets: 0 }, true); Promise.race([env.setSystem(spec), new Promise(r => setTimeout(r, 4000))]).then(() => { baked = true; if (scene?.name === 'meet') scene.t = 0; }); }
    return p;
  }

  Object.assign(cinema, {
    /** Fly in to a new star. Sets the system itself (unless set:false), brings the ship to (0, 62), tolls once, and leaves the camera in the rig's hands. */
    async arrive(spec, { set = true, ownShip = true, run = null } = {}) {
      await ready; void run; const foe = stage.boss?.of(spec); if (foe) return meet(spec, foe, { set, ownShip }); const T = stage.reducedMotion ? 1.6 : 4.2, ring = 2.55; let baked = !set; stage.setWaves([], 0);
      const p = play('arrive', T, (t, dt, once) => {
        if (!baked) { scene.t = 0; t = 0; } if (once('start', 0) && baked) cue('arrive', { name: spec?.name });
        const k = inOut(clamp01(t / (T - .5))), a = lerp(tall() ? -.35 : -1.5, 0, k), R = lerp(255, 150, k); env.show({ arena: smooth(.05, .5, t / T), planets: smooth(.2, .75, t / T), star: smooth(.0, .3, t / T) }, true); post.fade.value = 1 - smooth(0, .7, t);
        pos.set(Math.sin(a) * R, lerp(34, 120, k * k), Math.cos(a) * R); look.set(0, lerp(26, 0, k), 0); shot(pos, look, { fov: lerp(52, 38, k), roll: (1 - k) * -.1 }); blendToRig(inOut(clamp01((t / T - .52) / .48)));
        const s = ownShip && ship; if (s) { const u = outCubic(clamp01((t - .15) / (ring + .3))), z = lerp(240, 62, u), x = lerp(tall() ? -14 : -46, 0, u), head = Math.atan2(-178, lerp(150, 0, u)); s.object3d.visible = true; s.motion(0, -40 * (1 - u), 0); s.place(x, lerp(26, 0, u), z, lerp(head, -Math.PI / 2, u)); s.windup(smooth(ring - .5, ring, t) * (t < ring ? 1 : 0)); s.update(dt); env.setShip(x, z, u); if (once('toll', ring)) { s.strike(1); env.shock(0, 62, { power: 1.5, speed: 46, maxR: 108, trail: 1 }); cue('toll', {}); stage.pulse({ bloom: .25 }); } }
      }, () => { env.show({ arena: 1, planets: 1, star: 1 }, true); handBack(); stage.rig.snap(); });
      quiet(); if (ownShip && board(1)) { ship.place(-46, 26, 240, -1); } post.fade.value = 1; stage.rig.reset(); stage.rig.snap(); stage.rig.manual = true;
      if (set && spec) { env.show({ arena: 0, planets: 0 }, true); Promise.race([env.setSystem(spec), new Promise(r => setTimeout(r, 4000))]).then(() => { baked = true; if (scene?.name === 'arrive') { scene.t = 0; } }); } else baked = true;
      return p;
    },

    /**
     * A star comes back. Call it when the battle is won by kindling (or by clearing: the star lights either way).
     * opts.run draws the thread through every star this voyage has lit, all the way home.
     */
    async ignite(state, { run = null, ownShip = false } = {}) {
      await ready; const star = state?.star || {}, r = star.r || env.star.uniforms.r.value || 9, sx = state?.ship?.x ?? 0, sz = state?.ship?.z ?? 62, sl = Math.hypot(sx, sz) || 1, calm = stage.reducedMotion, T = calm ? 1.2 : 2.6, END = calm ? 3.6 : 8.2, L = openSide(state, sx / sl, sz / sl), side = V(L.z, 0, -L.x);
      tint(state?.meta?.look?.starClass || star.cls || env.sys?.cls || 'gold'); let burst = false, stars = [], N = 0, home = 0; const g0 = Math.max(.75, state?.meta?.look?.silence ?? 0); if (state?.meta?.look?.starClass || star.cls) env.setStar({ cls: state?.meta?.look?.starClass || star.cls });
      const go = play('ignite', END, (t, dt, once) => {
        if (once('start', 0)) cue('hush', {});
        if (t < T) {
          const k = strain(t, T, dt, once, L), d = r * lerp(4.3, 3.35, inOut(k)); post.fade.value = Math.max(0, 1 - t / .22); gloomNow(g0, .5 * (1 - k * k)); post.exposure.value = lerp(.82, 1, k) * (t > T - .16 ? .28 : 1); if (t > T - .16) B.power.value = .0; if (once('hold', T - .16)) cue('hold', {});
          stage.setWaves(calm ? [] : [waveIn(901, T - .1, 40, t), waveIn(902, T + .35, 40, t)].filter(Boolean), t * 60);
          pos.copy(L).multiplyScalar(d).addScaledVector(side, r * (.95 - k * .35)); pos.y = r * lerp(1.0, .75, k); look.copy(side).multiplyScalar(-r * .1); look.y = r * .1; shot(pos, look, { fov: tall() ? 60 : 40, roll: -.03 });
        } else {
          const u = t - T; if (!burst) { burst = true; stage.setWaves([], 0); breakOpen(r); post.exposure.value = 1; cue('burst', { r }); } after(u, dt); const w = calm ? 0 : whiteOut(u); post.fadeColor.value.set('#fff0cf'); post.fade.value = w * .92; post.exposure.value = (1 - .3 * smooth(.1, .5, u) * (1 - smooth(1, 2, u))) + .7 * Math.exp(-u * 6); gloomNow(g0 * (1 - smooth(0, 1.5, u)));
          if (once('s2', T + .42)) env.shock(0, 0, { power: 1.1, speed: 62, maxR: 112, trail: 1 }); if (once('s3', T + .95)) env.shock(0, 0, { power: .8, speed: 50, maxR: 112, trail: .9 });
          // Pull back low over the dust while it is blown past us, then lift to follow the thread home.
          const e = outCubic(clamp01(u / 2.6)), f = inOut(clamp01((u - 1.35) / 1.9)), far0 = tall() ? 1.25 : 1; pos.copy(L).multiplyScalar(lerp(36, 104, e) * far0).addScaledVector(side, lerp(8, 20, e)); pos.y = lerp(8, 24, e) - f * 9; look.set(0, lerp(1, 6, e), 0).addScaledVector(L, -40 * f); look.y += f * (tall() ? 30 : 25); shot(pos, look, { fov: lerp(58, tall() ? 58 : 44, e), roll: .02 * (1 - e) });
          // The thread: star to star to home, one after another, and home answers.
          if (!stars.length) { stars = road(run, L); N = stars.length; const chain = [V(0, r * .6, 0), ...stars.slice().reverse()]; for (let i = 0; i < N && i < 26; i++) { const a = chain[i], b = chain[i + 1], up = 16; (i === 0 ? threads : sky).shape(i, (x, o) => { if (i) { o.lerpVectors(a, b, x); o.y += Math.sin(x * Math.PI) * up; return; } const h = x ** 1.7, q = 1 - h; o.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(b, h * h); o.x += 2 * q * h * (b.x * .2 + side.x * 60); o.y += 2 * q * h * b.y * .3; o.z += 2 * q * h * (b.z * .2 + side.z * 60); }); } }
          const t0 = 1.5, each = Math.min(.55, 1.7 / N); for (let i = 0; i < N && i < 26; i++) { const g = clamp01((u - t0 - i * each * (i ? 1 : 0) - (i ? .35 : 0)) / (i ? each * 1.2 : .9)); (i === 0 ? threads : sky).state(i, g > 0 ? 1 : 0, 0, 0, inOut(g)); const sIdx = N - 1 - i, lit = smooth(.9, 1, g), last = sIdx === 0; if (g >= .98 && once('st' + sIdx, 0)) { cue(last ? 'home' : 'thread', { n: i + 1, of: N }); if (last) home = u; } const since = last && home ? u - home : 9; farStar(sIdx, stars[sIdx], last ? 78 : 46, .16 + lit * (last ? 1.15 : .85), last && home ? Math.exp(-since * 1.6) : lit * Math.exp(-Math.max(0, u - t0 - i * each - .35 - each) * 3) * .5); }
          sky.uniforms.gain.value = threads.uniforms.gain.value = 1 - smooth(END - .7, END - .1, t); if (t > END - .95) { const k = smooth(END - .95, END, t); for (let i = 0; i < N; i++) fS.array[i * 4] *= 1 - k; blendToRig(inOut(clamp01((t - END + .95) / .95))); }
          if (once('settle', T + .8)) cue('light', {});
        }
        if (ownShip && ship) { ship.place(sx, 0, sz, Math.atan2(-sz, -sx)); ship.update(dt); }
      }, () => { if (!burst) env.ignite(); post.fadeColor.value.set(INK); gloomNow(0); env.show({ gloom: 0 }); stage.setWaves([], 0); sky.uniforms.gain.value = threads.uniforms.gain.value = 1; handBack(); stage.rig.snap(); });
      quiet(); env.star.set({ r, lit: false, sealed: false, kindle: 0, need: 8, instant: true }); shell.setRadius(r * 1.03); B.r.value = r; shell.group.visible = beams.visible = sparks.visible = true; shell.group.rotation.set(.2, 1, .1); shell.uniforms.heat.value = .3; shell.uniforms.wrap.value = 0; env.show({ arena: 1, star: 1, planets: 1, sky: 1, rings: 1, figures: 1 }, true); if (ownShip) board(1); post.fade.value = 1;
      return go;
    },

    /** The ship is lost: colour, light and sound drain out of the page. The last picture stays on stage until clear() or another scene. */
    async defeat(state, { how = state?.how || 'hull' } = {}) {
      await ready; const END = stage.reducedMotion ? 2.4 : 6, x = state?.ship?.x ?? 0, z = state?.ship?.z ?? 40, h0 = state?.ship?.heading ?? -1.2, out = Math.hypot(x, z) || 1, L = V(x / out * .5 + .5, 0, z / out * .5 + .8).normalize(), S = board(1); quiet(); flakes.mesh.visible = true; flakes.uniforms.box.value.set(46, 26, 46); flakes.uniforms.centre.value.set(x, 14, z); flakes.uniforms.drift.value.set(.8, -2.2, .4); flakes.uniforms.amount.value = 0; flakes.uniforms.size.value = .42;
      stage.setWaves([], 0); const list = [];
      const draw = (t, dt, once) => {
        const k = clamp01(t / END), drain = smooth(.5, 3.2, t), white = Math.max(0, 1 - Math.abs(t - 3.75) / .62); gloomNow(drain * .95); post.paper.value = drain; post.exposure.value = lerp(1, .74, smooth(3.8, END, t)); post.fadeColor.value.set(BONE); post.fade.value = smooth(0, 1, white) * .97; flakes.uniforms.amount.value = smooth(.6, 3, t) * .7; env.show({ arena: 1 - smooth(1.6, 3.6, t) * .82, star: 1 - smooth(2.2, 3.6, t), planets: 1 - smooth(2.4, 3.6, t), figures: 1 - drain, rings: 1 - drain * .7 }, true);
        if (once('fall', 0)) { cue('fall', { how }); shake = how === 'hull' ? 1.2 : .3; } if (how === 'hull' && once('crack', .55)) { cue('crack', { n: 1, of: 1 }); shake = 1; if (S) S.model.hurt?.(1.2); }
        for (let i = 0; i < 3; i++) if (once('m' + i, .7 + i * .55)) list.push(1) && env.shock(x + Math.cos(i * 2.1) * 34, z + Math.sin(i * 2.1) * 34, { power: 1.3, speed: 26, maxR: 60, team: 'mute' });
        if (once('lamps', 1.9)) cue('lamps', {}); if (once('blank', 3.7)) cue('blank', {});
        const sink = inOut(clamp01((t - .8) / 7)); if (S) { const lamp = Math.max(0, 1 - smooth(1.2, 2.9, t)) * (1 - .5 * (Math.sin(t * 31) > .3 ? smooth(.8, 1.6, t) : 0)); S.lamps(Math.max(lamp, .1 * smooth(4, 5.5, t))); S.hull(how === 'hull' ? .02 : .5); if (S.model.state) { S.model.state.wantBank = .5 * sink; S.model.state.wantPitch = -.28 * sink; } S.place(x, 1 - sink * 5, z, h0 + sink * .5); S.update(dt); }
        const d = lerp(30, 47, inOut(k)) * (tall() ? 1.35 : 1); pos.set(x, 0, z).addScaledVector(L, d); pos.y = lerp(9, 21, inOut(k)); look.set(x, lerp(4, 6, k), z); shot(pos, look, { fov: 40, roll: .05 * sink });
      };
      return play('defeat', END, draw, () => { post.fade.value = 0; tableau = { t: END, frame: draw }; });
    },

    /** The end of the voyage. The last star breaks open out of blank paper, and the stars you brought back draw a Bell across the sky. The picture stays until clear(). */
    async finale(state, { run = null } = {}) {
      await ready; const r = 12, calm = stage.reducedMotion, T = calm ? 1.4 : 3.5, END = calm ? 7 : 17.5, S = board(1.1); quiet(); tint('gold'); const lit = run ? run.nodes.filter(n => n.lit).length : 12, order = BELL_STARS.map((_, i) => i).sort((a, b) => BELL_STARS[a][1] - BELL_STARS[b][1] || a - b), when = [], D = 1500, wide = tall() ? 3.4 : 4.7, bigSky = BELL_STARS.map(([x, y]) => V(x * wide, 0, -D).setY(680 + y * wide * 1.02));
      if (tall()) bigSky.forEach(p => { p.y += 110; }); order.forEach((s, i) => { when[s] = 5.6 + i * .24; }); BELL_LINES.forEach(([a, b], i) => sky.shape(i, (u, o) => { o.lerpVectors(bigSky[a], bigSky[b], u); }));
      env.star.set({ r, cls: 'gold', lit: false, sealed: false, kindle: 0, need: 8, instant: true }); shell.setRadius(r * 1.03); shell.group.visible = beams.visible = sparks.visible = true; shell.group.rotation.set(.2, .4, .1); shell.uniforms.heat.value = .25; shell.uniforms.wrap.value = 1; B.r.value = r; flakes.mesh.visible = true; flakes.uniforms.box.value.set(70, 40, 70); flakes.uniforms.centre.value.set(0, 20, 10); flakes.uniforms.drift.value.set(.4, -1.2, .3); flakes.uniforms.size.value = .5; flakes.uniforms.amount.value = 1; env.show({ arena: 1, star: 1, planets: 0, sky: 1, rings: 1, figures: 1 }, true); post.fade.value = 1; post.fadeColor.value.set(BONE); let burst = false, tolls = [], id = 1; skyRing.position.set(0, 670 + (tall() ? 110 : 0), -D - 20); skyRing.scale.setScalar(5200); skyRing.lookAt(0, 20, 120);
      const toll = (t, p = 1) => { S?.strike(p); tolls.push(waveOf(700 + id++, 26, 58, t, 40, 98)); if (tolls.length > 6) tolls.shift(); cue('toll', { n: id - 1 }); };
      const draw = (t, dt, once) => {
        if (t < T) {
          if (once('start', 0)) cue('hush', { final: true }); const k = strain(t, T, dt, once); shell.uniforms.wrap.value = 1 - smooth(.35, .8, k); gloomNow(.97); post.paper.value = 1 - smooth(.55, 1, k) * .55; post.fadeColor.value.set(BONE); post.fade.value = 1 - smooth(.1, 1.5, t); post.exposure.value = (t > T - .22 ? .25 : 1); if (t > T - .22) B.power.value = 0; if (once('hold', T - .22)) cue('hold', {});
          pos.set(r * lerp(1.7, .9, k), r * lerp(1.25, .7, k), r * lerp(4.5, 3.4, inOut(k))); look.set(0, r * .08, 0); shot(pos, look, { fov: tall() ? 54 : 40, roll: -.04 * (1 - k) });
        } else {
          const u = t - T; if (!burst) { burst = true; stage.setWaves([], 0); breakOpen(r); cue('burst', { final: true, r }); } if (scene || u < 6) after(u, dt); const w = calm ? 0 : Math.max(0, 1 - u / 1.15) ** 1.3; post.paper.value = .45 * (1 - smooth(0, .5, u)); post.fadeColor.value.set('#fff0cf'); post.fade.value = w * .96; post.exposure.value = (1 - .35 * smooth(.1, .6, u) * (1 - smooth(1.4, 3, u))) + .8 * Math.exp(-u * 5); gloomNow(.97 * (1 - smooth(.1, 2.6, u))); flakes.uniforms.amount.value = 1 - smooth(.2, 2.2, u); flakes.uniforms.drift.value.set(.4, 5, .3);
          for (let i = 0; i < 5; i++) if (once('s' + i, T + .35 + i * .45)) env.shock(0, 0, { power: 1.3 - i * .15, speed: 66 - i * 5, maxR: 112, trail: 1 });
          if (once('t1', T + 2.3)) toll(t, 1.2); if (once('t2', T + 6.3)) toll(t, 1); if (once('t3', T + 9.6)) { toll(t, 1.5); RU.r.value = 0; cue('bell', { lit }); }
          stage.setWaves(tolls, t * 60); const e = outCubic(clamp01(u / 3.2)), f = inOut(clamp01((u - 1.7) / 4.4)); pos.set(lerp(12, 7, e), lerp(9, 19, e) - f * 9, lerp(44, 128, e) * (tall() ? 1.12 : 1)); look.set(0, lerp(2, 5, e) + f * (tall() ? 50 : 42), -20 * f); shot(pos, look, { fov: lerp(60, tall() ? 66 : 50, e) });
          for (let i = 0; i < bigSky.length; i++) { const s = t - when[i], on = smooth(0, .25, s); if (s > 0 && once('b' + i, 0)) { cue('star', { n: order.indexOf(i) + 1, of: bigSky.length }); env.star.beat(.5); } farStar(i, bigSky[i], (i === 0 || i === 18 ? 105 : 72) * (1 + .06 * Math.sin(t * 1.3 + i)), .13 * smooth(1.6, 3, u) + on * .85, Math.exp(-Math.max(0, s) * 1.9) * on); }
          BELL_LINES.forEach(([a, b], i) => { const g = clamp01((t - Math.max(when[a], when[b]) + .12) / .75); sky.state(i, g > 0 ? 1 : 0, 0, 0, inOut(g)); }); const ringT = t - (T + 9.75); RU.r.value = Math.max(0, ringT * .11); RU.a.value = ringT > 0 ? Math.exp(-ringT * .28) * smooth(0, .3, ringT) : 0; if (env.sky?.uniforms?.figGain) env.show({ figures: 1 + smooth(0, 2, ringT) * .6 });
        }
        if (S) { const u = Math.max(0, t - T), k = outCubic(clamp01((u - .8) / 3)); S.object3d.visible = u > .5; S.motion(0, 0, 0); S.place(tall() ? lerp(34, 14, k) : lerp(46, 26, k), (tall() ? 19 : 9) + Math.sin(t * .7) * .6, lerp(92, 58, k), -2.05 + k * -.35); S.update(dt); }
      };
      return play('finale', END, draw, () => { if (!burst) { burst = true; env.ignite(); } post.fade.value = 0; post.paper.value = 0; tableau = { t: END, frame: draw, loop: true }; });
    },
    /** Jump to the end of whatever is playing. Safe to call at any time. */
    skip() { if (scene) { const s = scene; s.t = s.length; end(true); } }, clear() { clear(); },
    dispose() { clear(); stage.remove(layer); shell.dispose(); flakes.dispose(); threads.dispose(); sky.dispose(); for (const o of [beamGeo, beamMat, spGeo, spMat, farGeo, farMat, ringMat]) o.dispose(); },
  });
  // A ring that closes on the star instead of leaving it.
  function waveIn(id, t1, speed, t) { const left = t1 - t; return left > 0 && left * speed < 95 ? { id, team: 'bell', x: 0, z: 0, tick0: t1 * 60, speed: -speed, maxR: 100, power: 2, gen: 0, src: 'toll' } : null; }

  let wallAt = performance.now(); const layer = stage.add({ object3d: root, update(dt) {
    const now = performance.now(), wall = (now - wallAt) / 1000; wallAt = now;
    if (!scene && !tableau) return; if (dt > .095) dt = Math.max(dt, Math.min(1, wall));                      // a slow machine sees fewer pictures of the film, not a longer film
    clock += dt; view.value.set(stage.width, stage.height); shake *= Math.exp(-dt * 3.2); shell.update();
    if (scene) { scene.t += dt; const s = scene; if (s.t >= s.length) { s.t = s.length; s.frame(s.t, dt, s.once); end(false); } else s.frame(s.t, dt, s.once); }
    else { tableau.t += dt; tableau.frame(tableau.t, dt, never); }
  } }); const never = () => false;
  cinema.layer = layer; return cinema;
}
