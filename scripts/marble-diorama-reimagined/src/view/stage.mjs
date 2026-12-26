// Renderer, lights, post-processing and the scene for one course.
import * as THREE from 'three/webgpu';
import { Fn, pass, mrt, output, normalView, velocity, velocityViewZ, vec2, vec3, vec4, float, packNormalToRGB, unpackRGBToNormal, sample, screenUV, rtt, builtinIndirectDiffuseContext, builtinAOContext, renderOutput, uniform, mix, smoothstep, length, luminance, saturation, hash, screenCoordinate, clamp, max, color } from 'three/tsl';
import { ssgi } from 'three/addons/tsl/display/SSGINode.js'; import { ao } from 'three/addons/tsl/display/GTAONode.js'; import { traa } from 'three/addons/tsl/display/TRAANode.js'; import { reprojectedBeauty } from 'three/addons/tsl/display/ReprojectedBeautyNode.js'; import { bloom } from 'three/addons/tsl/display/BloomNode.js'; import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import { Kit, U, quality } from './kit.mjs'; import { CameraRig } from './camera.mjs'; import { Pieces } from './pieces.mjs'; import { makeMarble } from './marble.mjs'; import { Fx } from './fx.mjs'; import { Sight } from './sight.mjs'; import { getTheme } from '../themes/index.mjs'; import { STRIDE, MODE } from '../sim/sim.mjs'; import { clamp as cl } from '../sim/math.mjs';

export const QUALITY = ['Low', 'Medium', 'High', 'Ultra'];
const DEFAULT_GRADE = { saturation: 1.06, contrast: 1.16, lift: [0, 0, 0], gain: [1, 1, 1], vignette: 0.28, grain: 0.025, bloom: 0.22, bloomRadius: 0.4, bloomThreshold: 1.6, dof: 1, gi: 5, ao: 1 };
const BLOOM_CAP = 5; // a glint may glow, but never enough to veil the picture
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), RIGHT = new THREE.Vector3(), UP = new THREE.Vector3();
export class Stage {
  constructor(canvas) { this.canvas = canvas; this.level = 2; this.scale = 1; this.dofOn = true; this.rig = new CameraRig(1.6); this.ray = new THREE.Raycaster(); this.g = { sat: uniform(1), con: uniform(1), lift: uniform(new THREE.Vector3()), gain: uniform(new THREE.Vector3(1, 1, 1)), vig: uniform(0.3), grain: uniform(0.02), focus: uniform(40), focal: uniform(26), bokeh: uniform(2), flash: uniform(0), fade: uniform(0), fadeColor: uniform(new THREE.Color(0x0b0a0c)) }; }
  async init({ webgl = false } = {}) {
    this.renderer = new THREE.WebGPURenderer({ canvas: this.canvas, antialias: false, forceWebGL: webgl, powerPreference: 'high-performance' }); await this.renderer.init();
    this.gpu = !!this.renderer.backend.isWebGPUBackend; const r = this.renderer; this.jobs = 0; this.doomed = [];
    // On WebGL 2 three asks again and again whether a program is ready; one deleted meanwhile (its marble or world was exchanged) never is, and whoever waits for it waits in vain. So nothing is deleted while shaders are being made.
    if (!this.gpu) { const B = r.backend, end = B.destroyPipeline.bind(B); this.bury = () => { for (const p of this.doomed.splice(0)) end(p); }; B.destroyPipeline = (p) => { if (this.jobs) this.doomed.push(p); else end(p); }; }
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1; this.pipe = new THREE.RenderPipeline(r); this.pipe.outputColorTransform = false; this.resize(); return this;
  }
  setQuality(level) { this.level = level; quality.level = level; if (this.scene) this.compose(); this.resize(); }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, cap = [1, 1.25, 1.5, 2][this.level]; this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, cap) * this.scale); this.renderer.setSize(w, h, false); this.rig.cam.aspect = w / h; U.aspect.value = w / h; if (this.sun) { const s = [1024, 2048, 3072, 4096][this.level]; if (this.sun.shadow.mapSize.x !== s) { this.sun.shadow.mapSize.set(s, s); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } } }

  load(course, { marbles = ['glass'], tints = [0xd8432b, 0x2f6fd8] } = {}) {
    this.unload(); this.course = course; course.marbles = marbles.length; const theme = this.theme = getTheme(course.theme), kit = this.kit = new Kit(this.renderer), s = this.scene = new THREE.Scene(), L = this.look = { exposure: 1, envPower: 1, ...theme.setup(kit, course) };
    s.environment = L.env; s.environmentIntensity = L.envPower; if (L.background) s.backgroundNode = L.background; if (L.fogNode) s.fogNode = L.fogNode;
    const sun = this.sun = new THREE.DirectionalLight(L.sun.color, L.sun.power); this.sunDir = new THREE.Vector3(...L.sun.dir).normalize(); sun.castShadow = true; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = L.sun.soft ?? 3; const c = sun.shadow.camera; c.near = 1; c.far = 260; s.add(sun, sun.target);
    if (L.hemi) s.add(new THREE.HemisphereLight(L.hemi.sky, L.hemi.ground, L.hemi.power)); this.renderer.toneMappingExposure = L.exposure;
    this.mats = theme.materials(kit, course); this.statics = new THREE.Group(); s.add(this.statics);
    for (const d of course.statics) { const m = this.mats[d.mat] || this.mats.floor, o = kit.mesh(kit.geometry(d), m, { cast: !m.transparent }); o.frustumCulled = false; o.userData.slot = d.mat; this.statics.add(o); }
    this.pieces = new Pieces(kit, s, theme, course, this.mats); this.decor = theme.decor ? theme.decor(course, kit, this.mats) : null; if (this.decor?.object) s.add(this.decor.object);
    this.tints = tints; this.marbles = marbles.map((t, i) => { const m = this.ball(t, tints[i], i); s.add(m.object); return m; }); this.fx = new Fx(kit, s, theme, course, this); this.info = marbles.map(() => ({ pos: [...course.spawn], vel: [0, 0, 0], alive: true, mode: 1, grounded: true })); this.taken = course.crystals.map(() => 0); this.goalY = course.goal.box.y;
    const g = { ...DEFAULT_GRADE, ...L.grade }; this.grade = g; this.g.sat.value = g.saturation; this.g.con.value = g.contrast; this.g.lift.value.set(...g.lift); this.g.gain.value.set(...g.gain); this.g.vig.value = g.vignette; this.g.grain.value = g.grain; this.rig.setCourse(course); this.sight = new Sight(this, course); this.hidden = false; this.held = 0; U.xray.value = 0; this.rig.sees = (a, b) => this.sight.clear(a, b); this.compose(); this.resize();
  }
  /** A marble and the list of things to throw away with it. */
  ball(type, tint, index) { const kit = this.kit, from = kit.disposables.length, m = makeMarble(kit, type, { tint, index, theme: this.theme }); m.owned = kit.disposables.slice(from); return m; }
  /** Swap marble i for another kind, with its ghost, splinters, trail and light, in the scene that is already up. */
  setMarble(i, type, tint = this.tints?.[i]) {
    const old = this.marbles?.[i]; if (!old || (old.type === type && old.tint === tint)) return old; const m = this.ball(type, tint, i), O = m.object, o = old.object; O.position.copy(o.position); O.quaternion.copy(o.quaternion); O.visible = o.visible; this.scene.add(O); this.marbles[i] = m; this.fx.swap(i, m); o.removeFromParent();
    const gone = new Set(old.owned); this.kit.disposables = this.kit.disposables.filter((d) => !gone.has(d)); for (const d of gone) d.dispose?.(); return m;
  }
  /** Rehearsal: true shows every hidden piece, shard and effect for one dry frame so that its shader is ready before
   *  the race; false puts everything back. Call it after update(), which sets the same flags. */
  warm(on) {
    if (this.warmed) { for (const [o, visible, culled, count] of this.warmed) { o.visible = visible; o.frustumCulled = culled; if (count === 0) o.count = 0; } this.warmed = null; } if (!on || !this.scene) return; this.warmed = [];
    for (const root of [this.pieces.group, this.fx.group, this.decor?.object, ...this.marbles.map((m) => m.object)]) root?.traverse((o) => { if (o.isLight || (o.visible && o.count !== 0)) return; this.warmed.push([o, o.visible, o.frustumCulled, o.count]); o.visible = true; o.frustumCulled = false; if (o.count === 0) o.count = 1; });
  }
  compose() {
    const { scene: s, rig } = this, cam = rig.cam, G = this.grade, L = this.level; this.stop?.(); const dead = []; let hdr, viewZ, gi = null;
    if (L >= 2) {
      const pre = pass(s, cam, { type: THREE.UnsignedByteType }); pre.setMRT(mrt({ output: packNormalToRGB(normalView), velocity: vec3(velocity, velocityViewZ) })); pre.getTexture('velocity').type = THREE.HalfFloatType; dead.push(pre); pre.transparent = false;
      const depth = pre.getTextureNode('depth'), nrm = pre.getTextureNode(), vel = pre.getTextureNode('velocity'), normal = sample((uv) => unpackRGBToNormal(nrm.sample(uv))), beauty = pass(s, cam); dead.push(beauty); viewZ = pre.getViewZNode();
      if (L >= 3) { gi = ssgi(rtt(reprojectedBeauty(beauty, pre)), depth, normal, cam); gi.stepCount.value = 10; gi.sliceCount.value = 2; gi.giIntensity.value = G.gi; gi.radius.value = 9; gi.thickness.value = 1.2; gi.aoIntensity.value = G.ao; dead.push(gi); beauty.contextNode = builtinIndirectDiffuseContext(vec4(gi.getGINode().sample(screenUV).rgb.mul(Math.PI), gi.getAONode().sample(screenUV).r.oneMinus())); }
      else { const a = ao(depth, normal, cam); a.resolutionScale = 0.5; a.useTemporalFiltering = true; a.radius.value = 1.6; a.scale.value = G.ao * 1.1; dead.push(a); beauty.contextNode = builtinAOContext(a.getTextureNode().sample(screenUV).r); }
      const t = traa(beauty.getTextureNode('output'), depth, vel, cam); dead.push(t); hdr = t;
      if (this.dofOn && G.dof) { const d = dof(hdr, viewZ, this.g.focus, this.g.focal, this.g.bokeh); dead.push(d); hdr = d; }
    } else { const p = pass(s, cam, { samples: L ? 4 : 0 }); dead.push(p); hdr = p.getTextureNode('output'); viewZ = p.getViewZNode(); }
    if (L >= 1 && G.bloom) { const b = bloom(vec4(hdr.rgb.min(BLOOM_CAP), 1), G.bloom, G.bloomRadius, G.bloomThreshold); dead.push(b); hdr = hdr.add(b); }
    if (this.look.post) hdr = this.look.post(hdr, { viewZ, stage: this }) || hdr;
    const g = this.g; this.pipe.outputNode = Fn(() => {
      let c = renderOutput(hdr).rgb; c = c.mul(g.gain).add(g.lift); c = mix(vec3(luminance(c)), c, g.sat); c = c.sub(0.5).mul(g.con).add(0.5);
      const q = screenUV.sub(0.5).mul(vec2(U.aspect.min(1.8), 1)), v = smoothstep(0.35, 1.05, length(q)).mul(g.vig); c = c.mul(v.oneMinus()); c = c.add(hash(screenCoordinate.x.add(screenCoordinate.y.mul(1973)).add(U.time.mul(60).floor().mul(7))).sub(0.5).mul(g.grain)); c = mix(c, vec3(1), g.flash); c = mix(c, vec3(g.fadeColor), g.fade); return vec4(c, 1);
    })(); this.pipe.needsUpdate = true; this.stop = () => dead.forEach((d) => d.dispose?.()); this.gi = gi;
  }
  /** a, b: consecutive simulation frames; f: blend 0..1; build: assembly 0..1.2 */
  update(dt, a, b, f, { build = 1.2, taken = this.taken, paused = false } = {}) {
    if (!paused) U.time.value += dt; U.build.value = build; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
    this.marbles.forEach((m, i) => {
      const k = 1 + i * STRIDE, O = m.object, I = this.info[i], far = Math.hypot(a[k] - b[k], a[k + 1] - b[k + 1], a[k + 2] - b[k + 2]) > 3, g = far ? 1 : f; O.position.set(a[k] + (b[k] - a[k]) * g, a[k + 1] + (b[k + 1] - a[k + 1]) * g, a[k + 2] + (b[k + 2] - a[k + 2]) * g); O.quaternion.slerpQuaternions(q1.fromArray(a, k + 3), q2.fromArray(b, k + 3), g);
      const step = Math.max(1e-4, b[0] - a[0]), mode = b[k + 7]; I.mode = mode; I.home = mode === MODE.finished; const gone = I.home && O.position.y < this.goalY; /* it went down the throat of the goal: the camera stays */ I.alive = mode !== MODE.hidden && mode !== MODE.broken && !gone; I.grounded = b[k + 8] > 0.5; I.speed = b[k + 9]; if (gone) I.vel = [0, 0, 0]; else if (!far) I.vel = [0, 1, 2].map((j) => (b[k + j] - a[k + j]) / step); if (I.alive) I.pos = O.position.toArray(); O.visible = I.alive && build > 0.9; m.update(dt, I);
    });
    U.marble.value.set(...this.info[0].pos); U.marbleV.value.set(...this.info[0].vel); if (this.info[1]) U.marble2.value.set(...this.info[1].pos); else U.marble2.value.set(0, -9999, 0);
    this.pieces.update(dt, a, b, f, taken, build); this.decor?.update?.(dt, { time: U.time.value, info: this.info, stage: this }); this.fx.update(dt, this.info, this); this.rig.update(dt, this.info); this.aim(dt);
  }
  aim(dt) {
    const c = this.rig.cam, wide = this.rig.mode === 'title' || this.rig.from, half = wide ? this.rig.radius * 1.15 : cl(this.rig.dist * 0.55, 14, 60), t = wide ? this.rig.center : this.rig.t, S = this.sun, sc = S.shadow.camera, texel = (half * 2) / S.shadow.mapSize.x, right = new THREE.Vector3(0, 1, 0).cross(this.sunDir).normalize(), up = this.sunDir.clone().cross(right);
    if (sc.right !== half) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix(); } const snap = (v, ax) => Math.round(v.dot(ax) / texel) * texel, p = new THREE.Vector3().addScaledVector(right, snap(t, right)).addScaledVector(up, snap(t, up)).addScaledVector(this.sunDir, t.dot(this.sunDir)); S.target.position.copy(p); S.position.copy(p).addScaledVector(this.sunDir, 120); S.target.updateMatrixWorld();
    // open a window through anything hiding a marble: at once, and it lingers a moment so that a row of posts does not flicker
    if (this.covered()) { this.hidden = true; this.held = 0.12; } else if ((this.held -= dt) <= 0) this.hidden = false; this.rig.blocked = this.hidden; U.xray.value += ((this.hidden ? 1 : 0) - U.xray.value) * (1 - Math.exp((this.hidden ? -30 : -6) * dt)); const g = this.g, D = this.grade.dof; g.focus.value += (this.rig.focus - g.focus.value) * (1 - Math.exp(-6 * dt)); const near = this.rig.mode === 'title' ? 0.75 : this.rig.mode === 'replay' ? 0.32 : 0.62; g.focal.value = this.rig.focus * near / D; g.bokeh.value = this.rig.mode === 'replay' ? 3 : 2; g.flash.value *= Math.exp(-7 * dt);
  }
  /** Is a marble covered now, or about to be? The middle counts on its own, the rim when half of it is gone. */
  covered() {
    const R = this.rig, c = R.cam; if (R.mode === 'title' || !this.sight) return false; const S = this.sight, e = c.matrixWorld.elements; RIGHT.set(e[0], e[1], e[2]); UP.set(e[4], e[5], e[6]);
    for (const m of this.info) {
      if (!m.alive || m.home) continue; V1.set(m.pos[0], m.pos[1], m.pos[2]); if (!S.clear(c.position, V1)) return true; let n = 0; for (let k = 0; k < 4; k++) { V2.copy(V1).addScaledVector(k < 2 ? RIGHT : UP, k & 1 ? 0.34 : -0.34); if (!S.clear(c.position, V2)) n++; } if (n > 1) return true;
      V3.set(m.vel[0], m.vel[1], m.vel[2]).multiplyScalar(0.16); V2.copy(c.position).add(V3); V1.add(V3); if (!S.clear(V2, V1, 0.8)) return true;
    }
    return false;
  }
  render() { this.pipe.render(); }
  /** Runs draw() once without waiting for shaders: all are requested at once and made side by side. Resolves when they are ready. */
  async compile(draw = () => this.render()) { const P = this.renderer._pipelines, jobs = []; if (!P?.getForRender || !P.isReady) return 0; P.updateForRender = (o) => { P.getForRender(o, jobs); }; this.jobs++; try { try { draw(); } finally { delete P.updateForRender; } await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 45000))]); } finally { if (!--this.jobs) this.bury?.(); } return jobs.length; }
  unload() { this.stop?.(); this.stop = null; this.decor?.dispose?.(); this.fx?.dispose(); this.pieces?.dispose(); this.kit?.dispose(); this.scene?.clear(); this.scene = null; this.sight = null; this.warmed = null; }
}
