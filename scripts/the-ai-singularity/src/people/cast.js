// People with bones. A figure stands somewhere in a scene, leans, looks, breathes, and puts its hands where the work is.
// Everything is a function of film time: the same second always gives the same pose.
import * as THREE from 'three';
import { Rig, FINGERS } from './rig.js';
const u = value => ({ value }), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wob = (t, k) => .5 * Math.sin(t * .73 + k * 2.1) + .3 * Math.sin(t * 1.31 + k * 4.7) + .2 * Math.sin(t * 2.17 + k * 1.3);
const SKIN = /* glsl */`uniform highp sampler2D uBn;attribute vec4 skinIndex,skinWeight;
vec4 bn(int b,int r){return texelFetch(uBn,ivec2(r,b),0);}
void skin(vec3 p,vec3 n,out vec3 q,out vec3 m){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<4;i++){float w=skinWeight[i];if(w<.002)continue;int k=int(skinIndex[i]+.5);a+=w*bn(k,0);b+=w*bn(k,1);c+=w*bn(k,2);}q=vec3(dot(a,vec4(p,1.)),dot(b,vec4(p,1.)),dot(c,vec4(p,1.)));m=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));}`;
export class Person {
  /** make(o): the scene's own way of building a material, so a person stands in the same light as everything else. */
  constructor(gltf, make, seed = 0, o = {}) {
    let sm; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(q => { if (q.isSkinnedMesh) sm = q; }); this.seed = seed; const rig = this.rig = new Rig(THREE, sm.skeleton); const n = rig.n; this.dat = new Float32Array(n * 12); const t = this.tex = new THREE.DataTexture(this.dat, 3, n, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
    const M = sm.material; for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap']) if (M[k]) { M[k].colorSpace = THREE.NoColorSpace; M[k].anisotropy = 8; M[k].needsUpdate = true; }
    const m = make({ attr: SKIN, uniforms: { uBn: u(t), tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap || M.aoMap) }, uni: 'uniform sampler2D tA,tN,tR;', vert: 'vec3 q_,n_;skin(position,normal,q_,n_);P=(modelMatrix*vec4(q_,1.)).xyz;N=mat3(modelMatrix)*n_;',
      surf: `vec3 a=texture2D(tA,vUv).rgb,r=texture2D(tR,vUv).xyz;s.al=a*a*(.72+.28*a);s.n=tn(tN,vUv,s.n,frameT(s.n),${(o.bump ?? 1).toFixed(2)});float wm=a.r-a.b,skin=smoothstep(.07,.19,wm)*smoothstep(.16,.34,a.r)*smoothstep(.95,.70,(a.r-a.g)*2.6+.2);s.ao=r.x;s.r=mix(clamp(r.y,.55,1.),.47,skin);s.m=0.;s.tr=.55*skin;s.al=mix(s.al,s.al*vec3(1.04,.96,.92),skin);${o.surf || ''}` });
    const g = new THREE.BufferGeometry(); g.index = sm.geometry.index; for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) g.setAttribute(k, sm.geometry.attributes[k]);
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.userData = { inMirror: false, inRefl: false }; this.g = new THREE.Group(); this.g.add(this.mesh); this.T = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Quaternion(), V(), V()];
    // how this body's hands lie at rest: where the fingers point and which way the palm faces
    this.hand = {}; const at = k => { const i = rig.ix[k] * 3; return V(rig.r[i], rig.r[i + 1], rig.r[i + 2]); };
    for (const s of ['Left', 'Right']) { if (rig.ix[s + 'HandMiddle1'] === undefined) { const h = at(s + 'Hand'), f = h.clone().sub(at(s + 'ForeArm')).normalize(), p = V(s === 'Left' ? -1 : 1, 0, 0); p.addScaledVector(f, -p.dot(f)).normalize(); this.hand[s] = { f: f.toArray(), p: p.toArray(), len: .085 }; continue; } const h = at(s + 'Hand'), f = at(s + 'HandMiddle1').sub(h).normalize(), k = at(s + 'HandIndex1').sub(at(s + 'HandPinky1')).normalize(), p = V().crossVectors(f, k).normalize(); if (p.x * (s === 'Left' ? 1 : -1) > 0) p.negate(); this.hand[s] = { f: f.toArray(), p: p.toArray(), len: at(s + 'HandMiddle1').distanceTo(h) }; }
    this.foot = {}; for (const s of ['Left', 'Right']) this.foot[s] = at(s + 'Foot'); this.hd = V(); { const a = sm.geometry.attributes.position, top = (() => { let m = 0; for (let i = 0; i < a.count; i++) m = Math.max(m, a.getY(i)); return m; })(); this.my = top - .178; this.mz = 0; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < .02 && Math.abs(a.getY(i) - this.my) < .012) this.mz = Math.max(this.mz, a.getZ(i)); }
  }
  /** Where a point of the resting body is now, in the scene: bone name, and offsets for the mouth. */
  world(o) { const c = Math.cos(this.g.rotation.y), n = Math.sin(this.g.rotation.y), g = this.g.position; return [g.x + o[0] * c + o[2] * n, g.y + o[1], g.z - o[0] * n + o[2] * c]; }
  mouth() { return this.world(this.rig.point('Head', 0, this.my, this.mz, [0, 0, 0])); }
  bone(n) { return this.world(this.rig.at(n, [0, 0, 0])); }
  /**
   * p: { x, z, yaw, y }           where, in the scene's coordinates; yaw 0 faces +z
   *    hips [x, y, z], bend, twist, side     how the trunk is carried, radians and metres
   *    look [x, y, z], lookW                 what the eyes are on (scene coordinates)
   *    L, R { at, f, p, w, curl, thumb, pole }  hand: a point to hold, finger direction, palm direction (scene coordinates)
   *    step { L:[x,y,z], R:[...] }           foot offsets in the figure's own frame
   */
  pose(p, t) {
    const r = this.rig, s = this.seed, k = p.still ?? 1; this.g.position.set(p.x, p.y || 0, p.z); this.g.rotation.y = p.yaw; const c = Math.cos(p.yaw), n = Math.sin(p.yaw), W = v => [(v[0] - p.x) * c - (v[2] - p.z) * n, v[1] - (p.y || 0), (v[0] - p.x) * n + (v[2] - p.z) * c], D = v => [v[0] * c - v[2] * n, v[1], v[0] * n + v[2] * c];
    const br = Math.sin(t * 1.45 + s * 2.3); r.begin(); const h = p.sit ? [0, .80 - (r.r[r.ix.Hips * 3 + 1]) + (p.hips?.[1] || 0), 0] : p.hips || [0, 0, 0]; r.root[0] = h[0] + .006 * wob(t * .8, s) * k; r.root[1] = h[1] + .0016 * br; r.root[2] = h[2] + .005 * wob(t * .7, s + 3) * k; const b = p.bend || 0, tw = p.twist || 0, sd = p.side || 0;
    r.rot('Hips', b * .22, tw * .15, sd * .2); r.rot('Spine', b * .28 + .006 * wob(t, s + 1) * k, tw * .25, sd * .3 + .008 * wob(t * .9, s + 2) * k); r.rot('Spine1', b * .28 - .012 * br, tw * .3, sd * .3); r.rot('Spine2', b * .22 - .014 * br, tw * .3, sd * .2); for (const q of ['Left', 'Right']) r.rot(q + 'Shoulder', 0, 0, (q === 'Left' ? 1 : -1) * (.012 * br + (p.shrug || 0)));
    // arms that are not busy hang
    for (const q of ['Left', 'Right']) { const g = q === 'Left' ? 1 : -1; const sw = p.swing?.[q[0]] || 0; r.rot(q + 'Arm', .10 + .02 * wob(t * .8, s + g) - sw, 0, -g * .50); r.rot(q + 'ForeArm', -.22 - (p.elbow || 0) - Math.max(sw, 0) * .5 + .03 * wob(t * .7, s + 5 + g), 0, -g * .05); }
    r.fk(); let ly = 0, lp = 0; if (p.look) { const a = this.hd; r.at('Head', T3); const e = W(p.look), dx = e[0] - T3[0], dy = e[1] - T3[1] - .07, dz = e[2] - T3[2]; ly = Math.atan2(dx, dz); lp = -Math.atan2(dy, Math.hypot(dx, dz)); const w = p.lookW ?? 1; ly = Math.max(-1.25, Math.min(1.25, ly - tw)) * w; lp = Math.max(-.6, Math.min(.85, lp - b)) * w; }
    ly += .022 * wob(t * .9, s + 8) * k; lp += .016 * wob(t * 1.1, s + 9) * k; r.rot('Neck', lp * .42, ly * .42, 0); r.rot('Head', lp * .58, ly * .58, (p.tilt || 0) + .012 * wob(t * .6, s + 11)); r.fk();
    for (const q of ['Left', 'Right']) { const f = this.foot[q], o = p.step?.[q[0]] || Z3; if (p.sit) { const S = p.seat || SEAT; r.ik(q + 'UpLeg', q + 'Leg', q + 'Foot', f.x * S.w, S.y, S.z, (q === 'Left' ? 1 : -1) * S.o, 1, .25); continue; } r.ik(q + 'UpLeg', q + 'Leg', q + 'Foot', f.x + o[0], f.y + o[1], f.z + o[2], (q === 'Left' ? .12 : -.12), 0, 1); }
    r.fk(); for (const q of ['Left', 'Right']) r.fix(q + 'Foot', p.sit ? (p.seat || SEAT).r : p.step?.[q[0] + 'r'] || 0, 0, 0);
    for (const q of ['Left', 'Right']) { const H = p[q[0]]; if (!H || !(H.w > 0)) { r.curl(q, .34 + .04 * wob(t * .5, s), .22); continue; } const a = W(H.at), L = this.hand[q].len, po = H.pole ? D(H.pole) : [(q === 'Left' ? .55 : -.55), -1, -.25]; let f = nz(D(H.f)), pl = D(H.p); const st = H.stiff ?? .72; // a hand follows its forearm; only the last part of the turn is made at the wrist
      for (let n = 0; n < 3; n++) { const d = f[0] * pl[0] + f[1] * pl[1] + f[2] * pl[2]; const pp = nz([pl[0] - f[0] * d, pl[1] - f[1] * d, pl[2] - f[2] * d]); const wx = a[0] - f[0] * L * (H.reach ?? 1.35) - pp[0] * .026, wy = a[1] - f[1] * L * (H.reach ?? 1.35) - pp[1] * .026, wz = a[2] - f[2] * L * (H.reach ?? 1.35) - pp[2] * .026; r.ik(q + 'Arm', q + 'ForeArm', q + 'Hand', wx, wy, wz, po[0], po[1], po[2], H.w); r.fk(); if (n === 2) { r.orient(q + 'Hand', this.hand[q].f, this.hand[q].p, f, pp, H.w); break; } const e = r.at(q + 'ForeArm', T4), h = r.at(q + 'Hand', T5), fa = nz([h[0] - e[0], h[1] - e[1], h[2] - e[2]]), g = nz(D(H.f)); f = nz([fa[0] * st + g[0] * (1 - st), fa[1] * st + g[1] * (1 - st), fa[2] * st + g[2] * (1 - st)]); }
      const cu = .34 + ((H.curl ?? .9) - .34) * H.w; r.curl(q, cu, .22 + ((H.thumb ?? .6) - .22) * H.w); }
    r.fk(); const T = this.T; for (let i = 0; i < r.n; i++) r.mat(THREE, i, this.dat, i * 12, T[0], T[1], T[2], T[3], T[4]); this.tex.needsUpdate = true;
  }
}
const SEAT = { w: .9, y: .74, z: .86, o: 0, r: -1.1 };
/** One step after another: where each foot is, how the heel lands and the toe leaves, how the arms answer. ph in cycles, amp 0..1 */
export function gait(ph, len, lift, amp = 1, duty = .60) { const o = { step: {}, swing: {}, bob: 0 }; for (const [k, f] of [['L', 0], ['R', .5]]) { const c = ((ph + f) % 1 + 1) % 1; let z, y = 0, r; if (c < duty) { const t = c / duty; z = len * (.5 - t); r = t < .18 ? -.30 * (1 - t / .18) : t > .72 ? .75 * Math.pow((t - .72) / .28, 1.5) : 0; y = t > .72 ? .075 * Math.pow((t - .72) / .28, 1.5) : 0; } else { const t = (c - duty) / (1 - duty), s = t * t * (3 - 2 * t); z = len * (-.5 + s); y = lift * Math.sin(Math.PI * Math.pow(t, .8)) + .075 * (1 - s); r = .75 * (1 - s) * (1 - s) - .30 * s; } o.step[k] = [0, y * amp, z * amp]; o.step[k + 'r'] = r * amp; o.swing[k === 'L' ? 'R' : 'L'] = z / Math.max(len, .01) * .75 * amp * Math.min(1.6, len / .55); } o.bob = -.018 * amp * Math.cos(ph * Math.PI * 4) * (len / .6) - .012 * amp; return o; }
const T3 = [0, 0, 0], T4 = [0, 0, 0], T5 = [0, 0, 0], Z3 = [0, 0, 0], nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
