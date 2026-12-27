// Two pooled, GPU-driven particle systems. The CPU writes a particle once, when it is born; the vertex shader works
// out where it is from its age (drag, gravity, bounces on the ground, homing). Nothing is allocated per frame.
import { THREE, U, quality } from '../kit.mjs';
import { attribute, float, vec2, vec3, vec4, mix, smoothstep, step, clamp, max, min, abs, dot, cross, length, normalize, fract, floor, exp, cos, sin, atan, uv, varying, cameraWorldMatrix, cameraPosition, positionGeometry, normalGeometry, mx_noise_float, If, Loop, int, Fn, sign, select, pow, normalLocal, color, transformNormalToView, normalView, uniform } from 'three/tsl';

export const KIND = { dot: 0, streak: 1, glint: 2, puff: 3, paper: 4, ring: 5, bubble: 6, shock: 7 };
export const SHAPE = { rect: 0, disc: 1, petal: 2, star: 3, bar: 4, gear: 5, feather: 6 };
const FLOATS = 24;
class Pool {
  constructor(geometry, capacity, material) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geometry.index; for (const k of ['position', 'normal', 'uv']) if (geometry.attributes[k]) g.setAttribute(k, geometry.attributes[k]);
    this.data = new Float32Array(capacity * FLOATS); this.buf = new THREE.InstancedInterleavedBuffer(this.data, FLOATS); this.buf.setUsage(THREE.DynamicDrawUsage); ['aP', 'aV', 'aC', 'aS', 'aG', 'aN'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4)));
    for (let i = 0; i < capacity; i++) this.data[i * FLOATS + 3] = -1e6; g.instanceCount = capacity; this.capacity = capacity; this.head = 0; this.lo = 1e9; this.hi = -1; this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.until = -1; this.g = g;
  }
  /** Reserve a slot and return its offset; fill with put(). */
  slot() { const k = this.head; this.head = (k + 1) % this.capacity; if (k < this.lo) this.lo = k; if (k > this.hi) this.hi = k; return k * FLOATS; }
  flush() { const t = U.time.value; if (this.hi >= 0) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(this.lo * FLOATS, (this.hi - this.lo + 1) * FLOATS); this.buf.needsUpdate = true; this.lo = 1e9; this.hi = -1; } this.mesh.visible = t < this.until || !this.warm; if (this.frames === undefined) this.frames = 0; if (++this.frames > 3) this.warm = true; }
  clear() { for (let i = 0; i < this.capacity; i++) this.data[i * FLOATS + 3] = -1e6; this.lo = 0; this.hi = this.capacity - 1; }
  dispose() { this.g.dispose(); this.mesh.material.dispose(); }
}
const aP = attribute('aP', 'vec4'), aV = attribute('aV', 'vec4'), aC = attribute('aC', 'vec4'), aS = attribute('aS', 'vec4'), aG = attribute('aG', 'vec4'), aN = attribute('aN', 'vec4');
const age = () => U.time.sub(aP.w), rot2 = (v, a) => { const c = cos(a), s = sin(a); return vec2(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c))); };
const spinAround = (v, axis, a) => { const c = cos(a), s = sin(a); return v.mul(c).add(cross(axis, v).mul(s)).add(axis.mul(dot(axis, v)).mul(float(1).sub(c))); };

/** Sprites: aP pos+birth | aV velocity+life | aC colour+cover (0 = pure light, 1 = solid) | aS size, kind, drag, gravity | aG groundY, spin, stretch, home (0 none, 1|2 marble) | aN axis or ground normal + shape/seed */
export class Sprites extends Pool {
  constructor(capacity) {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, fog: false });
    const kind = aS.y, life = max(aV.w, 0.001), t = age(), u = clamp(t.div(life), 0, 1), alive = step(0, t).mul(step(t, life)), is = (k) => abs(kind.sub(k)).lessThan(0.5);
    const kd = aS.z.add(0.001), ek = exp(kd.mul(t).negate()), fall = vec3(0, aS.w.negate(), 0), ball = aP.xyz.add(aV.xyz.mul(float(1).sub(ek).div(kd))).add(fall.mul(t.div(kd).sub(float(1).sub(ek).div(kd.mul(kd))))), vel = aV.xyz.mul(ek).add(fall.mul(float(1).sub(ek).div(kd)));
    m.positionNode = Fn(() => {
      const p = ball.toVar(), flat = is(KIND.ring).or(is(KIND.shock)), seed = aN.w; p.y.assign(select(flat, aP.y, max(aG.x, p.y).add(max(aG.x.sub(p.y), 0).mul(0.3)))); If(flat, () => { p.assign(aP.xyz); });
      p.addAssign(vec3(sin(t.mul(2.1).add(seed.mul(17))), sin(t.mul(1.7).add(seed.mul(29))).mul(0.5), cos(t.mul(1.9).add(seed.mul(11)))).mul(aG.z.min(0).negate()).mul(u)); // negative stretch = wander
      const goal = select(aG.w.greaterThan(1.5), U.marble2, U.marble), pull = smoothstep(0.22, 1, u); p.assign(mix(p, goal, pull.mul(pull).mul(step(0.5, aG.w))));
      const right = cameraWorldMatrix.element(0).xyz, up = cameraWorldMatrix.element(1).xyz, q = positionGeometry.xy.toVar(), size = aS.x.mul(alive).toVar(), out = vec3(0).toVar();
      If(is(KIND.streak), () => { const eye = normalize(cameraPosition.sub(p)), sp = length(vel), ax = vel.div(sp.add(0.0001)), sd = normalize(cross(ax, eye).add(vec3(0.0001, 0, 0))), len = sp.mul(max(aG.z, 0)).mul(smoothstep(1, 0.4, u).mul(0.8).add(0.2)).add(size); out.assign(p.add(sd.mul(q.x.mul(size))).add(ax.mul(q.y.mul(len)).mul(alive))); })
        .ElseIf(is(KIND.paper), () => { const w = normalize(aN.xyz), a = t.mul(aG.y).mul(exp(t.mul(-0.25))).add(seed.mul(40)), e1 = normalize(cross(w, vec3(0.31, 0.77, 0.55))), e2 = cross(w, e1), grow = smoothstep(0, 0.06, u).mul(smoothstep(1, 0.82, u)); out.assign(p.add(spinAround(e1.mul(q.x).add(w.mul(q.y)), e2.add(e1.mul(0.4)).normalize(), a).mul(size.mul(grow)))); })
        .ElseIf(flat, () => { const n = normalize(aN.xyz), e1 = normalize(cross(n, vec3(0.02, 0.05, 1))), e2 = cross(n, e1), open = float(1).sub(float(1).sub(u).pow(3)); out.assign(p.add(e1.mul(q.x).add(e2.mul(q.y)).mul(size.mul(open.mul(0.9).add(0.1)).mul(2)))); })
        .Else(() => { const a = seed.mul(6.28).add(t.mul(aG.y)), r = rot2(q, a), grow = select(is(KIND.puff), smoothstep(0, 1, u.pow(0.45)).mul(1.5).add(0.35), select(is(KIND.bubble), smoothstep(0, 0.2, u), smoothstep(0, 0.08, u).mul(smoothstep(1, 0.35, u)))); out.assign(p.add(right.mul(r.x).add(up.mul(r.y)).mul(size.mul(grow)))); });
      return out;
    })();
    const vk = varying(kind).setInterpolation('flat'), vu = varying(u), vc = varying(aC), vs = varying(aN.w), vsh = varying(aG.z), q = uv().sub(0.5).mul(2), isf = (k) => abs(vk.sub(k)).lessThan(0.5), vspin = varying(t.mul(aG.y).add(aN.w.mul(40)));
    m.colorNode = Fn(() => {
      const r = length(q), a = float(0).toVar(), c = vc.rgb.toVar(), cover = vc.w.toVar(), fade = smoothstep(1, 0.55, vu);
      If(isf(KIND.dot), () => { const e = smoothstep(1, 0, r); a.assign(e.mul(e).mul(0.55).add(smoothstep(0.42, 0.2, r)).mul(fade)); c.assign(mix(c, vec3(dot(c, vec3(0.33))).mul(1.6), smoothstep(0.35, 0, r).mul(0.6))); })
        .ElseIf(isf(KIND.streak), () => { const body = smoothstep(1, 0.1, abs(q.x)).mul(smoothstep(1, 0.55, abs(q.y))).mul(q.y.mul(0.45).add(0.55)); a.assign(body.mul(fade)); c.assign(mix(c, vec3(1).mul(dot(c, vec3(0.45))), smoothstep(0.35, 0, abs(q.x)).mul(0.5).mul(float(1).sub(vu)))); })
        .ElseIf(isf(KIND.glint), () => { const arm = max(exp(abs(q.x).mul(-15)).mul(smoothstep(1, 0, abs(q.y)).pow(2)), exp(abs(q.y).mul(-15)).mul(smoothstep(1, 0, abs(q.x)).pow(2))).add(exp(r.mul(r).mul(-26))); a.assign(arm.mul(sin(vu.mul(3.14159)))); })
        .ElseIf(isf(KIND.puff), () => { const n = mx_noise_float(vec3(q.mul(1.6), vs.mul(31).add(vu.mul(1.4)))).mul(0.5).add(mx_noise_float(vec3(q.mul(3.6), vs.mul(13).add(vu))).mul(0.28)), d = smoothstep(1, 0.15, r.add(n.mul(0.55)).add(vu.mul(0.25))); a.assign(d.mul(smoothstep(0, 0.05, vu)).mul(smoothstep(1, 0.1, vu))); c.mulAssign(q.y.mul(0.3).add(n.mul(0.55)).add(0.78)); })
        .ElseIf(isf(KIND.paper), () => {
          const sh = vsh, th = atan(q.y, q.x), star = float(0.62).add(cos(th.mul(5)).mul(0.26)), d = select(sh.lessThan(0.5), max(abs(q.x), abs(q.y).mul(1.6)).sub(0.9), select(sh.lessThan(1.5), r.sub(0.8), select(sh.lessThan(2.5), length(vec2(q.x.mul(1.7).mul(q.y.mul(0.5).add(1)), q.y)).sub(0.85), select(sh.lessThan(3.5), r.sub(star), select(sh.lessThan(4.5), max(abs(q.x).sub(0.2), 0).add(length(vec2(q.x, max(abs(q.y).sub(0.7), 0)))).sub(0.24), select(sh.lessThan(5.5), max(r.sub(cos(th.mul(9)).mul(6).clamp(-1, 1).mul(0.09).add(0.78)), float(0.26).sub(r)), min(length(vec2(q.x.mul(3).mul(q.y.mul(0.3).add(1)), q.y.sub(0.1))).sub(0.84).add(smoothstep(0.55, 1, fract(q.y.mul(2.6).sub(abs(q.x).mul(3)))).mul(0.13)), max(abs(q.x).sub(0.035), abs(q.y.add(0.6)).sub(0.38)))))))));
          const glint = pow(abs(sin(vspin)), 12); a.assign(smoothstep(0.04, -0.04, d)); c.assign(c.mul(abs(cos(vspin)).mul(0.45).add(0.62)).add(glint.mul(0.55).mul(c.add(0.3))).mul(step(5.5, sh).mul(smoothstep(0.09, 0.02, abs(q.x))).mul(-0.35).add(1))); /* the shaft of a feather */ })
        .ElseIf(isf(KIND.ring), () => { const w = mix(float(0.15), 0.03, vu), d = abs(r.sub(0.86)).div(w); a.assign(smoothstep(1, 0, d).pow(1.6).add(smoothstep(0.9, 0.2, r).mul(0.1)).mul(float(1).sub(vu).pow(1.3))); })
        .ElseIf(isf(KIND.bubble), () => { const rim = smoothstep(0.62, 0.9, r).mul(smoothstep(1, 0.93, r)), hi = smoothstep(0.24, 0.05, length(q.sub(vec2(-0.36, 0.4)))); a.assign(rim.mul(0.75).add(hi).add(smoothstep(1, 0.6, r).mul(0.16)).mul(smoothstep(1, 0.93, vu))); })
        .Else(() => { const n = mx_noise_float(vec3(q.mul(3.2), vs.mul(9))).mul(0.5).add(0.5), d = smoothstep(0.5, 0.9, r.add(n.mul(0.12))).mul(smoothstep(1, 0.88, r.add(n.mul(0.1)))); a.assign(d.mul(n.mul(0.9).add(0.45)).mul(float(1).sub(vu).pow(1.2))); c.mulAssign(n.mul(0.5).add(0.55)); });
      a.assign(clamp(a, 0, 1.6)); return vec4(c.mul(a), clamp(a, 0, 1).mul(cover));
    })();
    super(new THREE.PlaneGeometry(1, 1), capacity, m); this.mesh.renderOrder = 60; this.o = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, r: 1, g: 1, b: 1, cover: 0, size: 0.1, kind: 0, drag: 0, grav: 0, ground: -1e4, spin: 0, stretch: 0, home: 0, nx: 0, ny: 1, nz: 0, seed: 0, delay: 0 };
  }
  /** Set the fields of `this.o` you need, then call add(). Colour is linear light and may exceed 1. */
  add() { const o = this.o, d = this.data, k = this.slot(), t = U.time.value + o.delay; d[k] = o.x; d[k + 1] = o.y; d[k + 2] = o.z; d[k + 3] = t; d[k + 4] = o.vx; d[k + 5] = o.vy; d[k + 6] = o.vz; d[k + 7] = o.life; d[k + 8] = o.r; d[k + 9] = o.g; d[k + 10] = o.b; d[k + 11] = o.cover; d[k + 12] = o.size; d[k + 13] = o.kind; d[k + 14] = o.drag; d[k + 15] = o.grav; d[k + 16] = o.ground; d[k + 17] = o.spin; d[k + 18] = o.stretch; d[k + 19] = o.home; d[k + 20] = o.nx; d[k + 21] = o.ny; d[k + 22] = o.nz; d[k + 23] = o.seed; if (t + o.life > this.until) this.until = t + o.life; }
}

/** Bouncing ballistic path in the vertex shader: height at age t above a ground plane, with up to four bounces. */
export const bounceHeight = Fn(([y0, v0, g, ground, t, rest]) => {
  const y = y0.toVar(), v = v0.toVar(), left = t.toVar(), done = float(0).toVar();
  Loop(4, () => { const h = max(y.sub(ground), 0), hit = v.add(v.mul(v).add(g.mul(h).mul(2)).max(0).sqrt()).div(g), now = min(left, hit); const fly = step(left, hit); If(done.lessThan(0.5), () => { y.assign(select(fly.greaterThan(0.5), y.add(v.mul(left)).sub(g.mul(left).mul(left).mul(0.5)), ground)); v.assign(v.sub(g.mul(now)).mul(select(fly.greaterThan(0.5), 1, rest.negate()))); left.subAssign(now); done.assign(fly); }); });
  return y;
});
/** Solid lumps of stuff: aP pos+birth | aV velocity+life | aC colour+roughness | aS size xyz, metal | aG groundY, spin, glow, gravity | aN axis + bounce */
export class Chunks extends Pool {
  constructor(capacity, wet = false) {
    let g; if (wet) g = new THREE.IcosahedronGeometry(0.55, 3); else { g = new THREE.IcosahedronGeometry(0.62, 0); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 0.66 + 0.5 * Math.abs(Math.sin(x * 9.1 + y * 5.3 + z * 7.7)); a.setXYZ(i, x * k, y * k * 0.7, z * k * 1.15); } }
    const m = new THREE.MeshStandardNodeMaterial({ flatShading: !wet }), t = age(), life = max(aV.w, 0.001), u = clamp(t.div(life), 0, 1), alive = step(0, t).mul(step(t, life)), half = min(min(aS.x, aS.y), aS.z).mul(0.45), y = bounceHeight(aP.y, aV.y, aG.w.max(0.1), aG.x.add(half), max(t, 0), aN.w), slide = float(1).sub(exp(t.mul(-1.5))).div(1.5), a = aG.y.mul(float(1).sub(exp(t.mul(-1.7))));
    const p = vec3(aP.x.add(aV.x.mul(slide)), y, aP.z.add(aV.z.mul(slide))), down = clamp(float(1).sub(y.sub(aG.x.add(half)).mul(8)), 0, 1), flat = vec3(down.mul(0.7).add(1), down.mul(-0.72).add(1), down.mul(0.7).add(1)); m.positionNode = p.add((wet ? positionGeometry.mul(aS.xyz).mul(flat) : spinAround(positionGeometry.mul(aS.xyz), normalize(aN.xyz), a)).mul(alive.mul(smoothstep(1, 0.8, u))));
    m.colorNode = varying(aC.rgb); m.roughnessNode = varying(aC.w); m.metalnessNode = varying(aS.w); m.emissiveNode = varying(aC.rgb.mul(aG.z)); super(g, capacity, m); this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.o = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 2, r: 1, g: 1, b: 1, rough: 0.6, sx: 0.1, sy: 0.1, sz: 0.1, metal: 0, ground: -1e4, spin: 8, glow: 0, grav: 22, nx: 0.5, ny: 0.5, nz: 0.7, bounce: 0.35, delay: 0 };
  }
  add() { const o = this.o, d = this.data, k = this.slot(), t = U.time.value + o.delay; d[k] = o.x; d[k + 1] = o.y; d[k + 2] = o.z; d[k + 3] = t; d[k + 4] = o.vx; d[k + 5] = o.vy; d[k + 6] = o.vz; d[k + 7] = o.life; d[k + 8] = o.r; d[k + 9] = o.g; d[k + 10] = o.b; d[k + 11] = o.rough; d[k + 12] = o.sx; d[k + 13] = o.sy; d[k + 14] = o.sz; d[k + 15] = o.metal; d[k + 16] = o.ground; d[k + 17] = o.spin; d[k + 18] = o.glow; d[k + 19] = o.grav; d[k + 20] = o.nx; d[k + 21] = o.ny; d[k + 22] = o.nz; d[k + 23] = o.bounce; if (t + o.life > this.until) this.until = t + o.life; }
}
