// Shared by the chart, the title and the cinema: gold threads, falling paper, engraved lettering, camera shots,
// and the one ship they all borrow.
import * as THREE from '../vendor/three-bellwether.min.js';
import { createShip } from './shipmodel.js';
import { noise4, seeded } from './noise.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, uniform, attribute, texture, mix, smoothstep, clamp, max, min, pow, exp, dot, length, normalize, sin, cos, abs, fract, cross,
  positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying } = TSL;

export const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const inOut = t => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const outCubic = t => 1 - (1 - clamp01(t)) ** 3;
export const inCubic = t => clamp01(t) ** 3;
export const approach = (dt, k) => 1 - Math.exp(-dt * k);

/** Colour that covers and colour that glows in one pass: rgb is added, alpha hides what lies behind. */
export function overlay(m, { depthTest = true } = {}) {
  m.transparent = true; m.depthWrite = false; m.depthTest = depthTest; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  return m;
}
export const quadGeometry = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export const inst = (g, name, n, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };

/** World vector -> clip-space offset in CSS pixels. */
export const view = uniform(new THREE.Vector2(1600, 900));

// ---- threads of gold ----------------------------------------------------------------------------------------------
// Many polylines in one draw. Each has a state (gold, open, faint, grow): how solid it is, how strongly it beckons,
// how much of a mere engraved line it is, and how far along it has been drawn.
export function createThreads(shared, { lines = 64, points = 48, width = 1.0, depthTest = true, order = 12 } = {}) {
  const n = lines * points * 2, pos = new Float32Array(n * 3), tan = new Float32Array(n * 3), rb = new Float32Array(n * 4), st = new Float32Array(n * 4), ix = [];
  for (let l = 0; l < lines; l++) for (let p = 0; p < points - 1; p++) { const k = (l * points + p) * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
  const g = new THREE.BufferGeometry(), A = (name, a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); return b; };
  const aP = A('position', pos, 3), aT = A('tan', tan, 3), aR = A('rb', rb, 4), aS = A('st', st, 4); g.setIndex(ix);
  const U = { gain: uniform(1), body: uniform(new THREE.Color('#d9a441')), hot: uniform(new THREE.Color('#ffd98a')), wide: uniform(width) };
  const m = overlay(new THREE.NodeMaterial(), { depthTest }); m.name = 'threads'; m.side = THREE.DoubleSide;
  const vR = varying(vec4(0), 'vThread'), vS = varying(vec4(0), 'vThreadS');
  m.vertexNode = Fn(() => {
    const r = attribute('rb', 'vec4'), s = attribute('st', 'vec4'); vS.assign(s);
    const c0 = cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(positionGeometry, 1)))).toVar();
    const c1 = cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(positionGeometry.add(attribute('tan', 'vec3').mul(.05)), 1))));
    const d = c1.xy.div(max(c1.w, .01)).sub(c0.xy.div(max(c0.w, .01))).mul(view).toVar(), side = vec2(d.y.negate(), d.x).div(max(length(d), 1e-5));
    // Room for the glow around the line: gold needs more than an engraved hair.
    const world = cameraProjectionMatrix.element(1).element(1).mul(view.y).mul(.5).mul(U.wide).div(max(c0.w, 1));
    const px = max(world.mul(1.8), 3).mul(mix(1, 3.2, max(s.x, s.y.mul(.9)))).min(60);
    vR.assign(vec4(r.x, r.y, r.z, px)); c0.xy.addAssign(side.mul(r.y).mul(px).mul(2).div(view).mul(c0.w)); return c0;
  })();
  m.fragmentNode = Fn(() => {
    const u = vR.x, d = abs(vR.y).mul(vR.w).toVar(), len = vR.z.toVar(), t = shared.time, s = vS;
    const head = smoothstep(0, .012, s.w.mul(1.02).sub(u)).toVar(), tip = exp(abs(u.sub(s.w)).mul(-26)).mul(smoothstep(.999, .97, s.w)).mul(smoothstep(0, .02, s.w));
    const line = w => smoothstep(float(w).add(.8), float(w).sub(.4), d);
    const twist = sin(len.mul(2.6).add(vR.y.mul(2.2))).mul(.22).add(.85);                                                     // the lay of the strands
    const bead = f => { const x = fract(len.div(26).add(t.mul(f))).toVar(); return smoothstep(.86, .985, x).mul(smoothstep(1, .992, x)); };
    const goldA = line(1.25).mul(s.x).toVar(), pulseA = bead(.2).mul(s.x).toVar();
    const c = mix(U.body, U.hot, .35).mul(1.05).mul(twist).mul(goldA).toVar();
    c.addAssign(U.hot.mul(pulseA).mul(line(2.2)).mul(2.6)); c.addAssign(U.body.mul(exp(d.mul(-.42))).mul(s.x).mul(pulseA.mul(1.2).add(.2)));
    const dash = fract(len.div(3.2).sub(t.mul(.75))).toVar(), open = smoothstep(.0, .08, dash).mul(smoothstep(.62, .54, dash)).toVar();
    const openA = line(1.35).mul(open).mul(s.y).toVar(); c.addAssign(U.hot.mul(openA).mul(1.25)); c.addAssign(U.body.mul(exp(d.mul(-.5))).mul(s.y).mul(.22));
    const dot0 = fract(len.div(1.5)), faint = line(.45).mul(smoothstep(.0, .12, dot0)).mul(smoothstep(.72, .6, dot0)).mul(s.z).toVar(); c.addAssign(U.body.mul(faint).mul(.62));
    c.addAssign(U.hot.mul(tip).mul(exp(d.mul(-.3))).mul(4).mul(max(s.x, s.y)));
    const a = max(max(goldA, openA), faint.mul(.6)).mul(head);
    return vec4(c.mul(max(head, tip)).mul(U.gain), a.mul(U.gain.min(1)));
  })();
  const mesh = new THREE.Mesh(g, m); mesh.name = 'threads'; mesh.frustumCulled = false; mesh.renderOrder = order;
  const lens = new Float32Array(lines), a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    mesh, uniforms: U, lens, points,
    /** f(t, out) gives the point at 0..1 along line l. */
    shape(l, f) {
      let len = 0; f(0, b);
      for (let p = 0; p < points; p++) {
        const t = p / (points - 1); a.copy(b); f(t, b); if (p) len += a.distanceTo(b);
        const e = 1e-3; f(Math.max(0, t - e), a); const tx = -a.x, ty = -a.y, tz = -a.z; f(Math.min(1, t + e), a); const L = Math.hypot(a.x + tx, a.y + ty, a.z + tz) || 1; const X = (a.x + tx) / L, Y = (a.y + ty) / L, Z = (a.z + tz) / L;
        for (let s = 0; s < 2; s++) { const k = (l * points + p) * 2 + s; pos.set([b.x, b.y, b.z], k * 3); tan.set([X, Y, Z], k * 3); rb.set([t, s * 2 - 1, len, 0], k * 4); }
        a.copy(b);
      }
      lens[l] = len; aP.needsUpdate = aT.needsUpdate = aR.needsUpdate = true;
    },
    state(l, gold, open, faint, grow = 1) {
      const k0 = l * points * 2 * 4; if (st[k0] === gold && st[k0 + 1] === open && st[k0 + 2] === faint && st[k0 + 3] === grow) return;
      for (let k = k0, e = k0 + points * 8; k < e; k += 4) { st[k] = gold; st[k + 1] = open; st[k + 2] = faint; st[k + 3] = grow; } aS.needsUpdate = true;
    },
    clear() { st.fill(0); aS.needsUpdate = true; },
    dispose() { g.dispose(); m.dispose(); },
  };
}

// ---- falling paper: what the Mute leave behind ---------------------------------------------------------------------
// Little folded scraps, tumbling. box is the half size of the region they fill, centred on `centre`.
export function createFlakes(shared, { count = 400, size = .7, seed = 5 } = {}) {
  const g = new THREE.InstancedBufferGeometry();
  // Two triangles hinged on a fold.
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -1, 0, 0, 1, 1, .5, -.2, 0, 0, -1, -1, .5, .35, 0, 0, 1]), 3)); g.setIndex([0, 1, 2, 3, 4, 5]);
  const A = inst(g, 'fa', count, 4), rnd = seeded(seed); for (let i = 0; i < count * 4; i++) A.array[i] = rnd(); g.instanceCount = count;
  const U = { centre: uniform(new THREE.Vector3()), box: uniform(new THREE.Vector3(60, 30, 60)), drift: uniform(new THREE.Vector3(.5, -1, 0)), size: uniform(size), amount: uniform(1), light: uniform(1), ink: uniform(0), burst: uniform(0) };
  const m = new THREE.NodeMaterial(); m.name = 'paper scraps'; m.side = THREE.DoubleSide;
  const vN = varying(vec3(0), 'vFlakeN'), vD = varying(float(0), 'vFlakeD');
  m.vertexNode = Fn(() => {
    const s = attribute('fa', 'vec4'), t = shared.time, on = smoothstep(s.w, s.w.add(.02), U.amount);
    const p0 = fract(s.xyz.add(U.drift.mul(t.mul(s.w.mul(.7).add(.6))).div(U.box.mul(2)))).toVar(), rel = p0.sub(.5).mul(2).toVar();
    const edge = smoothstep(1, .8, max(abs(rel.x), max(abs(rel.y), abs(rel.z))));
    const a = t.mul(s.w.mul(1.3).add(.5)).add(s.x.mul(40)), b = t.mul(s.y.sub(.5).mul(1.7)).add(s.z.mul(30)), flap = sin(t.mul(2).add(s.y.mul(9))).mul(.35).add(.75);
    const q0 = vec3(positionGeometry.x, positionGeometry.y.mul(flap), positionGeometry.z).toVar();
    const rot = q => { const q1 = vec3(q.x, q.y.mul(cos(a)).sub(q.z.mul(sin(a))), q.y.mul(sin(a)).add(q.z.mul(cos(a)))); return vec3(q1.x.mul(cos(b)).add(q1.z.mul(sin(b))), q1.y, q1.z.mul(cos(b)).sub(q1.x.mul(sin(b)))); };
    const sway = vec3(sin(t.mul(.7).add(s.x.mul(20))), 0, cos(t.mul(.6).add(s.y.mul(20)))).mul(1.4);
    vN.assign(rot(normalize(vec3(positionGeometry.x.sign().mul(-.5), 1, .2)))); vD.assign(s.x.mul(.25).add(.8));
    const wp = modelWorldMatrix.mul(vec4(U.centre.add(rel.mul(U.box)).add(sway).add(rot(q0).mul(U.size).mul(s.z.mul(.9).add(.45)).mul(edge).mul(on)), 1));
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(wp));
  })();
  m.fragmentNode = Fn(() => { const l = dot(normalize(vN), normalize(vec3(-.5, .8, .35))); return vec4(color('#f1e7d0').mul(abs(l).mul(.62).add(.16)).mul(vD).mul(U.light), 1); })();
  const mesh = new THREE.Mesh(g, m); mesh.name = 'paper scraps'; mesh.frustumCulled = false; mesh.renderOrder = 5;
  return { mesh, uniforms: U, dispose() { g.dispose(); m.dispose(); } };
}

// ---- lettering ----------------------------------------------------------------------------------------------------
export const DISPLAY = '"IM Fell DW Pica", "IM Fell English", Georgia, serif', CAPS = '"IM Fell DW Pica SC", "IM Fell English SC", Georgia, serif', READ = '"Spectral", Georgia, serif';
let fontsAsked = null;
/** Resolves when the lettering faces have loaded, or failed: callers then draw again. Never rejects. */
export const fontsReady = () => (fontsAsked ||= Promise.race([Promise.all(['40px "IM Fell DW Pica"', '40px "IM Fell DW Pica SC"', 'italic 20px "Spectral"', '20px "Spectral"', 'italic 40px "IM Fell DW Pica"'].map(f => document.fonts?.load(f).catch(() => 0))), new Promise(r => setTimeout(r, 6000))]).catch(() => 0));

/** The marks for each kind of place, drawn in a -10..10 box with the current stroke and fill. UI may use them for legends. */
export function drawKind(x, kind) {
  const L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, C = (cx, cy, r, a = 0, b = 6.2832) => { x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); };
  x.lineCap = x.lineJoin = 'round';
  if (kind === 'mute') { C(0, 0, 4.2); L(-1.8, -2.4, .2, -.4, -1, 1, .8, 3.2); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; L(Math.cos(a) * 6.2, Math.sin(a) * 6.2, Math.cos(a) * 8.6, Math.sin(a) * 8.6); } }
  else if (kind === 'elite') { x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832 - 1.5708, r = i % 2 ? 3.7 : 9.2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
  else if (kind === 'choir') { x.beginPath(); x.moveTo(-6, 4.5); x.bezierCurveTo(-3.6, 1.5, -4.6, -6.6, 0, -6.8); x.bezierCurveTo(4.6, -6.6, 3.6, 1.5, 6, 4.5); x.closePath(); x.fill(); C(0, 5.4, 1.5); C(0, -1, 9, -2.7, -.44); L(-1.4, -8.4, 1.4, -8.4); }
  else if (kind === 'foundry') { x.beginPath(); x.moveTo(-8.5, -3); x.lineTo(5.6, -3); x.lineTo(8.6, -4.6); x.lineTo(7.6, -.4); x.quadraticCurveTo(3, .2, 2.4, 3.4); x.lineTo(5.4, 6.4); x.lineTo(-5.4, 6.4); x.lineTo(-2.6, 3.4); x.quadraticCurveTo(-3, .4, -8.5, -3); x.fill(); L(-3, -7.8, -1.6, -5.6); L(.6, -8.8, .6, -6); L(4.2, -7.8, 2.8, -5.6); }
  else if (kind === 'drift') { x.beginPath(); x.moveTo(-3.4, -4.2); x.lineTo(3.4, -4.2); x.lineTo(4.6, 5); x.lineTo(-4.6, 5); x.closePath(); x.stroke(); C(0, -6, 1.8, 3.14, 6.28); L(-5.6, 7, 5.6, 7); x.beginPath(); x.moveTo(0, -2.2); x.quadraticCurveTo(2.8, 1.2, 0, 3.4); x.quadraticCurveTo(-2.8, 1.2, 0, -2.2); x.fill(); }
  else if (kind === 'caesura') { x.lineWidth *= 2.2; L(-4.6, 8, -.6, -8); L(1.4, 8, 5.4, -8); x.lineWidth /= 2.2; }
  else if (kind === 'unsung') { x.beginPath(); x.moveTo(0, -9); x.bezierCurveTo(7.4, -8.6, 6.6, 1.6, 0, 9); x.bezierCurveTo(-6.6, 1.6, -7.4, -8.6, 0, -9); x.fill(); }
  else { C(0, 0, 4.4); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; L(Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 9, Math.sin(a) * 9); } }
}

// ---- camera shots -------------------------------------------------------------------------------------------------
/** Where to stand so that all of `pts` fit in the part of the screen the UI leaves free. Returns {pos, look}. */
export function fitView(stage, pts, { tilt = 50, yaw = 0, margin = .94, insets = null } = {}) {
  const cam = stage.camera, W = stage.width || 1, H = stage.height || 1, I = insets || stage.rig.insets, D = Math.PI / 180;
  const ty = Math.tan(cam.fov * D / 2), tx = ty * W / H, st = Math.sin(tilt * D), ct = Math.cos(tilt * D), sy = Math.sin(yaw), cy = Math.cos(yaw);
  const x0 = -1 + 2 * I.left / W, x1 = 1 - 2 * I.right / W, y0 = -1 + 2 * I.bottom / H, y1 = 1 - 2 * I.top / H, fx = Math.max(.3, x1 - x0) * margin, fy = Math.max(.3, y1 - y0) * margin, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const look = new THREE.Vector3(); for (const p of pts) look.addScaledVector(p, 1 / pts.length);
  const back = new THREE.Vector3(sy * ct, st, cy * ct), right = new THREE.Vector3(cy, 0, -sy), up = new THREE.Vector3(-sy * st, ct, -cy * st), v = new THREE.Vector3();
  let dist = 200;
  for (let k = 0; k < 40; k++) {
    let a0 = 9, a1 = -9, b0 = 9, b1 = -9;
    for (const p of pts) { v.copy(p).sub(look); const d = Math.max(1, dist - v.dot(back)), x = v.dot(right) / d / tx, y = v.dot(up) / d / ty; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
    look.addScaledVector(right, ((a0 + a1) / 2 - mx) * tx * dist * .8); look.addScaledVector(up, ((b0 + b1) / 2 - my) * ty * dist * .8);
    dist *= 1 + (Math.max((a1 - a0) / fx, (b1 - b0) / fy) - 1) * .7;
  }
  return { pos: look.clone().addScaledVector(back, dist), look, dist };
}
const shakeV = new THREE.Vector3();
/** Point the camera by hand (the rig must be in manual mode). Handheld: a slow drift that keeps a shot alive. */
export function aim(stage, pos, look, { roll = 0, fov = 36, shake = 0, t = 0, breathe = 0 } = {}) {
  const c = stage.camera; if (c.view?.enabled) c.clearViewOffset();
  if (Math.abs(c.fov - fov) > .001) { c.fov = fov; c.updateProjectionMatrix(); }
  c.position.copy(pos); c.up.set(0, 1, 0); c.lookAt(look); const calm = stage.reducedMotion ? 0 : 1, d = pos.distanceTo(look);
  if (breathe) { c.translateX(Math.sin(t * .31) * d * .006 * breathe * calm); c.translateY(Math.sin(t * .43 + 1) * d * .004 * breathe * calm); c.lookAt(look); }
  if (roll) c.rotateZ(roll);
  if (shake > .001 && calm) { shakeV.set(Math.sin(t * 61) * Math.cos(t * 23), Math.sin(t * 47 + 2) * Math.cos(t * 31), 0).multiplyScalar(shake * d * .006); c.translateX(shakeV.x); c.translateY(shakeV.y); c.rotateZ(Math.sin(t * 39) * shake * .006); }
  c.updateMatrixWorld();
}

// ---- the ship -----------------------------------------------------------------------------------------------------
// One ship is shared by the chart, the title and the cinema: only one of them is ever on stage.
let shipPromise = null, bell = 'bellwether', aboard = null;
/** Which of the three bells is sailing. The shared ship changes at once; asking for the one she already is costs nothing. */
export function sailAs(id) { bell = id || 'bellwether'; aboard?.setBell?.(bell); }
export const sailing = () => bell;
/** -> {object3d, model, place(x, y, z, heading), scale(k), motion(vx, vz, turn), strike(power), hull(0..1), lamps(0..1), windup(k), update(dt)}. World units; add object3d to something that is not turned or scaled. */
export function borrowShip(stage) {
  return (shipPromise ||= (async () => {
    const m = createShip(stage, { bell }); m.object3d.visible = false; aboard = m; m.setBell?.(bell);
    let k = 1; return {
      object3d: m.object3d, model: m, get size() { return k; }, place: (x, y, z, h = 0) => m.place(x, y, z, h), scale(v) { v = Math.max(.001, v); if (Math.abs(v - k) > 1e-4) { k = v; m.setScale(v); } }, motion: (vx, vz, t = 0) => m.motion(vx, vz, t),
      strike: (p = 1) => m.strike(p), windup: v => m.windup(v), hull: (f, scar = null) => m.setHull(f, scar), lamps(v) { m.uniforms.lamp.value = v; }, update: dt => m.update(dt, stage.env.timeUniform.value),
      /** Hand her on to the next scene as good as new. */
      release() { m.object3d.visible = false; m.object3d.removeFromParent(); m.uniforms.lamp.value = 1; m.windup(0); m.setHull(1, 0); m.motion(0, 0, 0); },
    };
  })());
}

// ---- one scene at a time --------------------------------------------------------------------------------------------
let holder = null;
/** The chart, the title and the cinema each take the stage; whoever had it is asked to leave first. */
export function takeStage(owner, leave) { if (holder && holder.owner !== owner) { const h = holder; holder = null; h.leave(); } holder = owner ? { owner, leave } : null; }
export function leaveStage(owner) { if (holder?.owner === owner) holder = null; }

// ---- the iron of a dead star ----------------------------------------------------------------------------------------
// A shell of forged plates with real gaps between them. Heat shows in the joints; at the end the plates fly apart.
let shellGeo = null;
function plates(N = 130) {
  if (shellGeo) return shellGeo; const rnd = seeded(1912), seeds = [], V3 = () => new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), P = [], C = [], K = [], ix = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, s = Math.sqrt(1 - y * y), a = i * 2.39996 + (rnd() - .5) * .5; seeds.push(new THREE.Vector3(Math.cos(a) * s, y + (rnd() - .5) * .1, Math.sin(a) * s).normalize()); }
  seeds.forEach((d, i) => {
    const e1 = V3().crossVectors(Math.abs(d.y) > .9 ? new THREE.Vector3(1, 0, 0) : up, d).normalize(), e2 = V3().crossVectors(d, e1); let poly = [[-.6, -.6], [.6, -.6], [.6, .6], [-.6, .6]];
    // Great circles are straight lines when seen from the middle of the sphere, so each plate is a clipped polygon.
    seeds.forEach((q, j) => { if (j === i || q.dot(d) < .6) return; const n = V3().subVectors(d, q), nx = n.dot(e1), ny = n.dot(e2), nz = n.dot(d), f = p => p[0] * nx + p[1] * ny + nz, out = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], fa = f(a), fb = f(b); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } poly = out; });
    let cx = 0, cy = 0; for (const p of poly) { cx += p[0] / poly.length; cy += p[1] / poly.length; } const rim = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], m = Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / .045)); for (let q = 0; q < m; q++) rim.push([a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m]); }
    const r1 = rnd(), r2 = rnd(), rings = [[0, 1], [.35, 1], [.66, 1], [.86, .998], [.955, .984], [.985, .955], [.97, .86], [.6, .84]], n = rim.length, base = P.length / 3, tall = .985 + r2 * .035;
    for (let r = 0; r < rings.length; r++) for (let k = 0; k < n; k++) { const s = rings[r][0], v = V3().copy(d).addScaledVector(e1, cx + (rim[k][0] - cx) * s).addScaledVector(e2, cy + (rim[k][1] - cy) * s).normalize().multiplyScalar(rings[r][1] * (r > 4 ? 1 : tall)); P.push(v.x, v.y, v.z); C.push(d.x, d.y, d.z, r1); K.push(s, r > 4 ? 1 : 0, r2); }
    for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < n; k++) { const a = base + r * n + k, b = base + r * n + (k + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('plate', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('edge', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(ix); g.computeVertexNormals(); return (shellGeo = g);
}
export function createShell(shared) {
  // heat 0..1; lift 0..1: plates strain apart; burst: seconds since it broke (below 0 = whole)
  const U = { heat: uniform(.1), lift: uniform(0), burst: uniform(-1), hot: uniform(new THREE.Color('#ffd98a')), body: uniform(new THREE.Color('#f2842a')), r: uniform(9), wrap: uniform(0), grey: uniform(0) }, t = shared.time;
  const m = new THREE.NodeMaterial(); m.name = 'iron plates'; m.side = THREE.DoubleSide; const vN = varying(vec3(0), 'vPlN'), vL = varying(vec3(0), 'vPlL'), vW = varying(vec3(0), 'vPlW'), vE = varying(vec4(0), 'vPlE');
  m.vertexNode = Fn(() => {
    const c = attribute('plate', 'vec4'), e = attribute('edge', 'vec3'), p = positionGeometry, d = c.xyz, b = max(U.burst, 0).toVar(), gone = smoothstep(0, .001, U.burst);
    const shiver = sin(t.mul(47).add(c.w.mul(60))).mul(.006).mul(U.lift), out = U.lift.mul(U.lift).mul(.07).mul(c.w.mul(1.2).add(.3)).add(shiver).toVar(), far = b.mul(e.z.mul(3.2).add(1.5)).mul(float(1.9).div(b.mul(.55).add(1))).mul(gone);
    const axis = normalize(vec3(e.z.sub(.5), c.w.sub(.5), fract(c.w.mul(7.7)).sub(.5))), an = b.mul(c.w.mul(5).add(1.5)).mul(gone).add(U.lift.mul(.1).mul(c.w.sub(.5))), ca = cos(an), sa = sin(an), spin = q => q.mul(ca).add(cross(axis, q).mul(sa)).add(axis.mul(dot(axis, q).mul(ca.oneMinus())));
    const gap = float(.985).sub(U.heat.mul(.02)), q = p.sub(d).mul(gap).mul(smoothstep(3.4, 2.1, b)), w = modelWorldMatrix.mul(vec4(d.mul(out.add(far).add(1.012)).add(spin(q)).add(vec3(0, b.mul(b).mul(-.12), 0)).mul(U.r), 1)).toVar();
    vN.assign(modelWorldMatrix.mul(vec4(spin(attribute('normal', 'vec3')), 0)).xyz); vL.assign(p); vW.assign(w.xyz); vE.assign(vec4(e.x, e.y, c.w, b)); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(w));
  })();
  m.fragmentNode = Fn(() => {
    const N = normalize(vN).toVar(), V = normalize(cameraPosition.sub(vW)).toVar(); N.assign(N.mul(dot(N, V).sign())); const p = vL, n1 = noise4(p.mul(3.1)).toVar(), n2 = noise4(p.mul(11)).toVar(), n3 = noise4(p.mul(37)).toVar(), n4 = noise4(p.mul(110)).toVar();
    // Hammered iron with scale and rust, lit like an engraving: the shadows are cut in rows of fine strokes.
    const n = normalize(N.add(vec3(n2.r, n2.g, n1.r).mul(.16)).add(vec3(n3.r, n3.g, n2.g).mul(.2)).add(vec3(n4.r, n4.g, n3.g).mul(.12))).toVar(), L = normalize(vec3(-.6, .66, .46)), diff = max(dot(n, L), 0).toVar(), H = normalize(L.add(V)), spec = pow(max(dot(n, H), 0), 34);
    const c = mix(color('#17171f'), color('#4b3d33'), smoothstep(-.4, .5, n1.r.add(n3.r.mul(.5)))).toVar(); c.assign(mix(c, color('#5a2c16'), smoothstep(.12, .5, n2.g.add(n4.r.mul(.3))).mul(.65)));
    c.mulAssign(diff.mul(1.9).add(.1)); c.addAssign(color('#f0cf94').mul(spec).mul(n3.b.mul(.7).add(.3)).mul(.75)); c.addAssign(color('#6a86d8').mul(pow(max(dot(n, V), 0).oneMinus(), 3)).mul(.32));
    const hl = p.y.mul(78).add(n1.r.mul(3)).add(vE.z.mul(40)), hw = hl.fwidth().max(1e-4), hatch = smoothstep(.34, .22, abs(fract(hl).sub(.5))).mul(smoothstep(.45, .1, hw)).mul(smoothstep(.5, .08, diff)); c.mulAssign(hatch.mul(.5).oneMinus()); const bev = smoothstep(.93, .965, vE.x).mul(vE.y.oneMinus()); c.addAssign(color('#c9a46a').mul(bev).mul(diff.add(.12)).mul(.6));
    // Heat: molten on the flanks, creeping over the rim, then through the plate itself.
    const cool = exp(vE.w.mul(-.75)), flick = sin(t.mul(3).add(vE.z.mul(40))).mul(.12).add(.9), zone = smoothstep(-.42, .42, noise4(p.mul(1.15).add(4)).g).mul(1.15).add(.3), h = U.heat.mul(cool).mul(mix(zone, float(1), smoothstep(.55, 1, U.heat))).toVar(), flank = vE.y.mul(h.mul(3.4).add(.1)).mul(n2.r.mul(.5).add(.9)), creep = smoothstep(mix(1.04, .62, h), 1.02, vE.x.add(n2.r.mul(.1)).add(n3.r.mul(.05))).mul(vE.y.oneMinus()).mul(h.mul(1.7));
    const vein = smoothstep(.055, 0, n1.a).mul(smoothstep(.45, 1, h)).mul(1.8), g = flank.add(creep).add(vein).mul(flick).toVar(); c.addAssign(mix(color('#b5290c'), mix(U.body, U.hot, smoothstep(.8, 3, g)), smoothstep(.05, .9, g)).mul(g));
    // Held by the Mute: papered over.
    const band = smoothstep(.5, .42, abs(fract(vE.z.mul(13.7)).sub(.5)).add(vE.x.sub(.9).max(0))), pp = color('#e6dcc6').mul(diff.mul(.8).add(.16)); c.assign(mix(c, pp, U.wrap.mul(step01(fract(vE.z.mul(9.1)), .62)).mul(vE.y.oneMinus()).mul(band.mul(0).add(1))));
    return vec4(c, 1);
  })();
  function step01(v, e) { return smoothstep(e - .01, e + .01, v); }
  // Under the plates: what is left of the fire.
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.NodeMaterial()); core.material.name = 'under the plates'; core.material.fragmentNode = Fn(() => { const p = positionGeometry.mul(6), n = noise4(p.add(vec3(0, t.mul(.3), 0))).toVar(), k = U.heat.mul(n.r.mul(.7).add(1)).toVar(); return vec4(mix(color('#5a0d04'), mix(U.body, U.hot, smoothstep(.5, 1.1, k)), smoothstep(0, .7, k)).mul(k.mul(2.6).add(.06)), 1); })();
  const mesh = new THREE.Mesh(plates(), m), group = new THREE.Group(); group.name = 'iron'; mesh.frustumCulled = core.frustumCulled = false; group.add(mesh, core);
  return { group, mesh, uniforms: U, setRadius(r) { U.r.value = r; core.scale.setScalar(r * .93); }, update() { core.visible = U.burst.value < 0; mesh.visible = U.burst.value < 3.4; }, dispose() { m.dispose(); core.geometry.dispose(); core.material.dispose(); } };
}
