// Shared workshop for the wardens: model building, the choir metal/glass material, beams, resonance shells, spines, timelines and the Boss base class.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth, rng } from '../core/noise.js';
import { say, FIRE, TASK, SHUT, ROUND, NONE, SPARE, PLAIN } from './signs-say.js';
export { THREE, clamp, damp, lerp, smooth, rng, say, FIRE, TASK, SHUT, ROUND, NONE, SPARE, PLAIN };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C3 = a => new THREE.Color().setRGB(...a), TAU = Math.PI * 2;
export const UP = V3(0, 1, 0), ZP = V3(0, 0, 1); const A = V3(), B = V3(), C = V3(), D = V3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = V3();
export const TMP = { A: V3(), B: V3(), C: V3(), D: V3(), E: V3(), F: V3(), Q: new THREE.Quaternion(), Q2: new THREE.Quaternion(), M: new THREE.Matrix4(), M2: new THREE.Matrix4(), S: V3(1, 1, 1), col: new THREE.Color() };
// Surface kinds for the choir material
export const BRASS = 0, IRON = 1, GLASS = 2, FIL = 3, HOT = 4;
const DPS = 62; // damage a steady player lands in a second; all warden health is written in seconds of fire
// ---------- model building ----------
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));
// A matrix that stands a part on its base along `dir`, with `side` to its right
export const stand = (pos, dir, side) => { const y = dir.clone().normalize(), z = V3().crossVectors(side, y).normalize(), x = V3().crossVectors(y, z); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(...pos); };
export class Mesher {
  constructor() { this.list = []; }
  // k surface kind, q its parameter (engraving for brass, brightness for filament, heat for hot metal)
  add(g, k = 0, q = 0, m = null, flat = false) { if (flat) { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); } if (m) g.applyMatrix4(m); this.list.push({ g, k, q }); return this; }
  build() {
    let nv = 0, ni = 0; for (const { g } of this.list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), K = new Float32Array(nv * 2), I = new Uint32Array(ni); let v = 0, i = 0;
    for (const { g, k, q } of this.list) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv?.array, c = p.length / 3, ix = g.index?.array, m = ix ? ix.length : c; P.set(p, v * 3); N.set(n, v * 3); if (u) U.set(u, v * 2); for (let j = 0; j < c; j++) { K[(v + j) * 2] = k; K[(v + j) * 2 + 1] = q; }
      for (let j = 0; j < m; j += 3) { // wind every triangle so it faces the way its normals point
        const a = ix ? ix[j] : j, b = ix ? ix[j + 1] : j + 1, d = ix ? ix[j + 2] : j + 2; A.fromArray(p, a * 3); B.fromArray(p, b * 3).sub(A); C.fromArray(p, d * 3).sub(A); B.cross(C); const f = B.x * (n[a * 3] + n[b * 3] + n[d * 3]) + B.y * (n[a * 3 + 1] + n[b * 3 + 1] + n[d * 3 + 1]) + B.z * (n[a * 3 + 2] + n[b * 3 + 2] + n[d * 3 + 2]) >= 0;
        I[i++] = v + a; I[i++] = v + (f ? b : d); I[i++] = v + (f ? d : b);
      } v += c;
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); o.setAttribute('aK', new THREE.BufferAttribute(K, 2)); o.setIndex(new THREE.BufferAttribute(I, 1)); o.computeBoundingSphere(); this.list.length = 0; return o;
  }
}
export const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), seg);
// A lathe whose skin is broken into crystal facets
export function facets(pts, seg, amp, seed) { const r = rng(seed), g = lathe(pts, seg), p = g.attributes.position, n = pts.length, J = Array.from({ length: seg * n }, () => 1 + (r() - .5) * amp), T = Array.from({ length: seg * n }, () => (r() - .5) * amp * 1.6); for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) { const q = i * n + j, a = (i % seg) * n + j, k = J[a], y = p.getY(q), x = p.getX(q) * k, z = p.getZ(q) * k; const c = Math.cos(T[a] * .6), s = Math.sin(T[a] * .6); p.setXYZ(q, x * c - z * s, y, x * s + z * c); } return g; }
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), torus = (R, r, a = 10, b = 64, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc);
export function rod(a, b, r0, r1 = r0, seg = 8) { const g = new THREE.CylinderGeometry(r1, r0, 1, seg, 1); A.set(...a); B.set(...b); C.subVectors(B, A); const L = C.length(); Q.setFromUnitVectors(UP, C.normalize()); return g.applyMatrix4(M.compose(A.add(B).multiplyScalar(.5), Q, S.set(1, L, 1))); }
export const tube = (pts, r, n = 24, seg = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), n, r, seg, closed);
// Six-sided crystal: base at the origin, pointing up
export const gem = (r, h, sides = 6) => { const g = lathe([[r * .72, 0], [r, h * .28], [r * .86, h * .72], [0, h]], sides).toNonIndexed(); g.computeVertexNormals(); return g; };
// Any f(u,v) → [x,y,z] sheet
export function sheet(f, nu, nv, flip = 1) {
  const p = [], n = [], uv = [], ix = [], e = .004; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, c = f(u, v), w = Math.min(v, .98); p.push(...c); A.set(...f(u + e, w)).sub(D.set(...f(u - e, w))); B.set(...f(u, Math.min(1, v + e))).sub(D.set(...f(u, Math.max(0, v - e)))); A.cross(B).normalize().multiplyScalar(flip); n.push(A.x, A.y, A.z); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
// ---------- the choir material ---------- instance colour carries state: r charge, g hurt flash, b damage 0..1 then dissolve 1..2
export function choir(gfx, o) {
  return gfx.gMaterial({
    name: 'warden', side: o.side ?? THREE.FrontSide, attributes: 'in vec2 aK;', varyings: 'vec2 vK; float vI;', uniformsGLSL: 'uniform vec3 uGlowA,uGlowB,uMetal,uGlass,uTarn,uState; uniform float uFrost,uHeat,uGone,uDetail,uCell;',
    uniforms: { uGlowA: C3(o.glow), uGlowB: C3(o.glow2), uMetal: C3(o.metal), uGlass: C3(o.glass), uTarn: C3(o.tarnish || [.045, .075, .065]), uState: V3(1, 0, 0), uFrost: o.frost ?? 0, uCell: o.cell ?? .8, uHeat: 0, uGone: 0, uDetail: o.detail ?? 1, ...(o.uniforms || {}) },
    vertex: `vK=aK; vI=0.;
#ifdef USE_INSTANCING
vI=float(gl_InstanceID);
#endif
${o.vertex || ''}`, head: 'vec4 cells(vec3 p){vec3 i=floor(p-.5),b=vec3(0.);float d1=9.,d2=9.;for(int k=0;k<8;k++){vec3 c=i+vec3(k&1,(k>>1)&1,k>>2),h=h33(c+3.7),q=c+.15+.7*h-p;float d=dot(q,q);if(d<d1){d2=d1;d1=d;b=h;}else if(d<d2)d2=d;}return vec4(b,sqrt(d2)-sqrt(d1));} vec3 bmp(vec3 p){return vec3(vnoise(p),vnoise(p+17.3),vnoise(p+41.7))-.5;}',
    surface: /* glsl */`
#ifdef USE_INSTANCING
vec3 st=vCol;
#else
vec3 st=uState;
#endif
float chg=st.r,dm=min(st.b,1.),gone=max(st.b-1.,uGone); vec3 p=vObj*uDetail+h11(vI+.5)*19.; float k=vK.x,q=vK.y; vec3 N=s.normal; float nz=vfbm(p*.8),nv=sat(dot(N,V));
if(gone>.001){float t=vnoise(p*1.1)*.7+vnoise(p*3.7)*.3;if(t<gone*1.12-.06)discard;s.emissive+=(uGlowA+.15)*smoothstep(.10,0.,t-gone*1.12+.06)*16.;}
if(k<.5){ // brass, tarnished in the hollows; q picks the engraving
 float tar=smoothstep(.46,.72,nz+.22*vnoise(p*6.)-.08); float line=0.;
 if(q>.5){vec2 g=vec2(vUv.x*q,vUv.y*4.),f=fract(g)-.5;float a=length(f);line=smoothstep(.05,.015,abs(a-.36))+smoothstep(.05,.015,abs(a-.16))+smoothstep(.04,.01,abs(abs(f.y)-.47));line=sat(line)*smoothstep(75.,22.,vDepth);}
 s.albedo=mix(uMetal,uTarn,tar*.85); s.metal=mix(1.,.25,tar); s.rough=mix(.20,.72,tar)+.12*vnoise(p*11.)-.05; s.normal=normalize(N+bmp(p*3.1)*.22+bmp(p*13.)*.10);
 if(line>0.){s.albedo*=1.-.72*line;s.rough=mix(s.rough,.6,line);s.emissive+=uGlowA*line*max(chg-.35,0.)*.9*(.6+.8*uBeat);}
}else if(k<1.5){ // blackened iron
 float e=smoothstep(.55,.75,nz+.2*vnoise(p*9.)); s.albedo=mix(vec3(.035,.034,.038),uMetal*.32,e); s.metal=.9; s.rough=mix(.55,.32,e); s.normal=normalize(N+bmp(p*5.)*.30);
}else if(k<2.5){ // lit crystal: cut into cells, light sits inside and is brightest where you look straight in
 vec3 r=p*.62-V*.9; vec4 cl=cells(p*uCell+nz*.35); float ed=smoothstep(.10,.0,cl.w),id=h11(cl.x*7.1+cl.y*3.3+cl.z); float in1=vfbm(r+vec3(0.,-uTime*.12,0.)),v1=smoothstep(.05,.0,abs(vnoise(r*1.9)-.5));
 vec3 T=normalize(cl.xyz-.5+1e-4); vec3 FN=normalize(N+(T-N*dot(T,N))*.42*(1.-uFrost*.5)); float nf=sat(dot(FN,V)),fr=pow(1.-nv,3.); s.albedo=uGlass*mix(.25+.75*id,.55+.5*vfbm(vec3(p.x*1.6,p.y*.35,p.z*1.6)),uFrost); s.rough=mix(.04+.12*id,.10+.5*vnoise(p*2.3),uFrost); s.sss=.6; s.normal=normalize(FN+bmp(p*2.2)*(.05+.2*uFrost));
 float body=(.02+.98*id*id*id)*(.15+1.9*in1*in1*in1)*(.08+.92*nf*nf*nf); float core=smoothstep(1.3,1.5,q)*pow(nv,5.)*(.7+.6*in1); s.emissive+=uGlowA*chg*(body*1.15+v1*.30*nf+ed*.16+core*2.2)*q+mix(uGlowA,uGlowB,.65)*(fr*(.04+.16*chg)+ed*fr*.5*chg)*q;
}else if(k<3.5){ s.albedo=vec3(.1); s.emissive+=mix(uGlowA,uGlowA+.55*dot(uGlowA,vec3(.4)),.5)*q*chg*(.72+.55*uBeat)*(.8+.35*vnoise(p*3.+uTime*2.)); s.rough=.3; 
}else{ // forge metal: q is how close to the cutting edge
 float h=uHeat*(.35+q)+.0; float e=smoothstep(.5,.7,nz); s.albedo=mix(vec3(.05,.045,.045),uMetal*.5,e*.6); s.metal=.95; s.rough=.28+.35*nz; s.normal=normalize(N+bmp(p*4.)*.28); s.emissive+=blackbody(min(h,1.)*.80*(.45+.75*vnoise(p*2.2-uTime*.3)))*4.*sat(h);}
if(dm>0.){float ck=smoothstep(.045+.05*dm,0.,abs(vnoise(p*1.5+5.)-.5))*smoothstep(0.,.35,dm);s.emissive+=mix(uGlowB,uGlowA,.4)*ck*(1.5+5.*dm)*(.6+.4*sin(uTime*9.+p.y*3.));s.albedo*=1.-.45*dm;}
s.emissive+=(vec3(.55)+uGlowB*.5)*st.g*(1.2+2.*pow(1.-nv,2.));
${o.surface || ''}` });
}
// ---------- beams ---------- instanced, two stages: a thin warning thread, then the strike
const MAXB = 56;
class Beams {
  constructor(K) {
    this.K = K; const g = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5); this.iA = new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 4), 4); this.iC = new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 4), 4); g.setAttribute('iA', this.iA); g.setAttribute('iC', this.iC);
    this.mat = K.G.gfx.fxMaterial({ name: 'warden-beam', ink: .6, side: THREE.FrontSide, attributes: 'in vec4 iA; in vec4 iC;', varyings: 'vec4 vA; vec4 vB; float vL;', vertex: 'vA=iA; vB=iC; vL=position.z;',
      fragment: /* glsl */`float e=abs(dot(normalize(vNrm),V)),L=vL*vA.z; e=pow(e,1.4); float run=vnoise(vec3(L*.55-uTime*34.,vObj.xy*2.)),fine=vnoise(vec3(L*2.2-uTime*70.,vObj.xy*5.)); vec3 col=vB.rgb; float so=soft(1.6);
 if(vA.x<.5){float d=smoothstep(.35,.65,fract(L*.16-uTime*2.6)); c=vec4(col*(1.1+2.4*vA.y*vA.y)*e*e*(.30+.9*d)*so,0.);}
 else if(vB.a<.5){float core=smoothstep(.55,.95,e); c.rgb=(col*(e*e*(1.2+2.6*run)+.4*e)+(col*.5+.6)*core*(4.+3.*fine))*vA.y*so*1.6; c.a=core*.25*vA.y;}
 else{float w=sat(e*1.25-(1.-vA.y)-.22*run); float body=smoothstep(.18,.42,w); float rm=1.-body; c.rgb=col*(smoothstep(.02,.20,w)*rm*rm*(9.+14.*fine)+pow(fine,6.)*.8*body)*so; c.a=body*.97*so;}` });
    this.mesh = new THREE.InstancedMesh(g, this.mat, MAXB); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.renderOrder = 6; K.G.gfx.fScene.add(this.mesh); this.live = []; this.pool = Array.from({ length: MAXB }, () => ({ a: V3(), b: V3(), color: new THREE.Color(), n: V3() }));
  }
  // a → b, r radius, tell seconds of warning, fire seconds of strike; `track(beam,dt)` may move it; grid: stop at rock
  add({ a, b, r = 1.2, tell = .8, fire = .5, dmg = 12, color, dark = false, track = null, light = 1, onFire = null, reach = 0, kind = 'beam' }) { const o = this.pool.pop(); if (!o) return null; o.a.copy(a); o.b.copy(b); o.color.copy(color); Object.assign(o, { r, tell, fire, dmg, dark, track, light, onFire, reach, kind, t: 0, hitT: 0, dead: false, fired: false, w: 0 }); if (reach) this.clip(o); this.live.push(o); return o; }
  aim(o, dir) { o.n.copy(dir).normalize(); o.b.copy(o.a).addScaledVector(o.n, o.reach || 60); this.clip(o); }
  clip(o) { o.n.subVectors(o.b, o.a); const L = o.n.length() || 1; o.n.multiplyScalar(1 / L); const h = this.K.G.world.raycast(o.a, o.n, o.reach || L, 0); if (h > 2) o.b.copy(o.a).addScaledVector(o.n, h); }
  update(dt) {
    const G = this.K.G, P = G.player; let n = 0; for (let i = this.live.length - 1; i >= 0; i--) {
      const o = this.live[i]; if (!o) continue; /* a blow of one may have ended them all */ o.t += dt; o.track?.(o, dt); const f = o.t - o.tell, on = f >= 0; if (f > o.fire + .22 || o.dead) { this.pool.push(o); this.live.splice(i, 1); continue; }
      const k = on ? Math.min(1, f / .07) * clamp(1 - (f - o.fire) / .22) : clamp(o.t / o.tell); if (on && !o.fired) { o.fired = true; o.onFire?.(o); G.fx.impact?.(o.b, A.subVectors(o.a, o.b).normalize(), 'glass', .8); }
      const L = A.subVectors(o.b, o.a).length(); if (L < .1) continue; Q.setFromUnitVectors(ZP, A.multiplyScalar(1 / L)); const w = on ? o.r * (.5 + .5 * k) * 1.25 : .10 + .16 * k + o.r * .06; this.mesh.setMatrixAt(n, M.compose(o.a, Q, S.set(w, w, L))); this.iA.setXYZW(n, on ? 1 : 0, k, L, 0); this.iC.setXYZW(n, o.color.r, o.color.g, o.color.b, o.dark ? 1 : 0); n++;
      if (on && f < o.fire) { o.hitT -= dt; const u = clamp(B.subVectors(P.pos, o.a).dot(A) / L); C.copy(o.a).lerp(o.b, u); const d = C.distanceTo(P.pos); if (d < o.r + 1.1 && o.hitT <= 0 && P.alive) { o.hitT = .4; P.hurt(o.dmg, o.a, o.kind); G.fx.sparks?.(P.pos, UP, 10, { color: o.color, speed: 18 }); } }
      if (o.light && o.dark === false) { const I = on ? 90 * k * o.light : 5 * k; G.gfx.addLight(o.b, o.color, I * 1.3, on ? 24 : 8); if (on) for (let j = 1; j < 4; j++) G.gfx.addLight(C.copy(o.a).lerp(o.b, j / 4), o.color, I * .55, 22); }
    } this.mesh.count = n; if (n) this.mesh.instanceMatrix.needsUpdate = this.iA.needsUpdate = this.iC.needsUpdate = true;
  }
  clear() { while (this.live.length) this.pool.push(this.live.pop()); this.mesh.count = 0; }
}
// ---------- resonance shells ---------- a growing sphere of sound with holes in it (or only a belt of it)
const MAXS = 7;
class Shells {
  constructor(K) {
    this.K = K; const g = new THREE.SphereGeometry(1, 72, 44); this.live = []; this.pool = [];
    for (let i = 0; i < MAXS; i++) { const mat = K.G.gfx.fxMaterial({ name: 'warden-shell', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec4 uGap[4]; uniform vec3 uCol,uSafe; uniform float uR,uK,uBelt,uForm;', uniforms: { uGap: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 1, 0, 2)) }, uCol: new THREE.Color(), uSafe: new THREE.Color(), uR: 1, uK: 1, uBelt: 0, uForm: 0 },
      fragment: /* glsl */`vec3 d=normalize(vObj); float edge; if(uBelt>0.){edge=(uBelt-abs(dot(d,uGap[0].xyz))*uR);}else{edge=1e3;for(int i=0;i<4;i++){if(uGap[i].w>1.5)continue;float a=acos(clamp(dot(d,uGap[i].xyz),-1.,1.))-acos(uGap[i].w);edge=min(edge,a*uR);}}
 float m=smoothstep(0.,.35,edge),rim=exp(-abs(edge-.35)*1.15); float nv=abs(dot(normalize(vNrm),V)),fr=pow(1.-nv,2.2);
 float w=vnoise(d*9.+vec3(0.,uTime*.8,0.)); float ln=pow(.5+.5*sin(edge*2.6-uTime*13.+w*3.),7.); float cell=smoothstep(.09,.0,abs(vnoise(d*15.+uTime*.3)-.5)); float hit=1.-soft(3.2);
 float body=(.12+.32*ln+.55*cell*cell+1.35*fr)*m; float near=smoothstep(.6,5.,vDepth); c.rgb=(uCol*(body*.70+hit*hit*4.*m)+uSafe*rim*1.9*smoothstep(-1.6,0.,edge))*uK*near; c.a=(.05+.14*fr)*m*uK*near; if(uForm>0.){c.rgb*=.55+.45*sin(uTime*26.);c.a=0.;}` });
      const mesh = new THREE.Mesh(g, mat); mesh.visible = false; mesh.renderOrder = 4; K.G.gfx.fScene.add(mesh); this.pool.push({ mesh, U: mat.uniforms, pos: V3(), gaps: [0, 1, 2, 3].map(() => ({ d: V3(), c: 2 })) }); }
  }
  // gaps: [{d: direction, a: half angle}], belt: half height in metres of a flat ring wave instead (gaps[0].d is its axis)
  add({ pos, gaps, belt = 0, tell = 1, speed = 18, max = 62, dmg = 15, color, safe, from = 9, onGo = null }) {
    const o = this.pool.pop(); if (!o) return null; o.pos.copy(pos); Object.assign(o, { belt, tell, speed, max, dmg, from, onGo, t: 0, R: from, hit: false, went: false }); const U = o.U; for (let i = 0; i < 4; i++) { const g = gaps[i], q = o.gaps[i]; if (g) { q.d.copy(g.d).normalize(); q.c = belt ? 0 : Math.cos(g.a); } else q.c = 2; U.uGap.value[i].set(q.d.x, q.d.y, q.d.z, q.c); }
    U.uCol.value.copy(color); U.uSafe.value.copy(safe); U.uBelt.value = belt; o.mesh.position.copy(pos); o.mesh.visible = true; this.live.push(o); return o;
  }
  solidAt(o, dir, R) { if (o.belt) return Math.abs(dir.dot(o.gaps[0].d)) * R < o.belt + 1; for (const g of o.gaps) if (g.c < 1.5 && Math.acos(clamp(dir.dot(g.d), -1, 1)) < Math.acos(g.c) - .02) return false; return true; }
  update(dt) {
    const G = this.K.G, P = G.player; for (let i = this.live.length - 1; i >= 0; i--) {
      const o = this.live[i]; if (!o) continue; o.t += dt; const U = o.U; if (o.t < o.tell) { const k = o.t / o.tell; o.R = o.from * smooth(0, .8, k) + .01; U.uForm.value = 1; U.uK.value = .25 + .55 * k; }
      else { if (!o.went) { o.went = true; o.onGo?.(o); } const was = o.R; o.R = o.from + (o.t - o.tell) * o.speed; U.uForm.value = 0; U.uK.value = clamp((o.max - o.R) / 14) * 1.0;
        A.subVectors(P.pos, o.pos); const d = A.length(); if (!o.hit && P.alive && d > was - 1.2 && d < o.R + 1.2 && U.uK.value > .15) { A.multiplyScalar(1 / Math.max(d, .1)); if (this.solidAt(o, A, d)) { if (d <= o.R + .4) { o.hit = true; if (G.world.clear(o.pos, P.pos, -.5) || d < 20) { P.hurt(o.dmg, o.pos, 'wave'); P.vel.addScaledVector(A, 20); G.fx.burst?.(P.pos, o.U.uCol.value, 20, 16); } } } }
        if (o.R > o.max) { o.mesh.visible = false; this.pool.push(o); this.live.splice(i, 1); continue; } }
      U.uR.value = o.R; o.mesh.scale.setScalar(o.R);
    }
  }
  clear() { while (this.live.length) { const o = this.live.pop(); o.mesh.visible = false; this.pool.push(o); } }
}
// ---------- a body that follows its head ----------
export class Spine {
  constructor(len, step = .7) { this.step = step; this.n = Math.ceil(len / step) + 8; this.p = new Float32Array(this.n * 3); this.head = V3(); this.up = V3(0, 1, 0); this.i = 0; this.rest = 0; }
  reset(pos, dir) { for (let k = 0; k < this.n; k++) { A.copy(pos).addScaledVector(dir, -k * this.step); this.set(k, A); } this.head.copy(pos); this.rest = 0; this.up.set(0, 1, 0); if (Math.abs(dir.y) > .9) this.up.set(1, 0, 0); }
  set(k, v) { const q = ((this.i + k) % this.n) * 3; this.p[q] = v.x; this.p[q + 1] = v.y; this.p[q + 2] = v.z; }
  get(k, o) { const q = ((this.i + k) % this.n) * 3; return o.set(this.p[q], this.p[q + 1], this.p[q + 2]); }
  move(pos) { this.head.copy(pos); for (let g = 0; g < 40; g++) { this.get(0, A); B.subVectors(pos, A); const L = B.length(); if (L < this.step) { this.rest = L; break; } this.i = (this.i + this.n - 1) % this.n; this.set(0, A.addScaledVector(B, this.step / L)); } }
  at(d, o) { if (d <= this.rest) { this.get(0, A); return o.copy(this.head).lerp(A, this.rest > 1e-3 ? d / this.rest : 0); } const x = Math.min(this.n - 2.001, (d - this.rest) / this.step), k = Math.floor(x); this.get(k, o); this.get(k + 1, A); return o.lerp(A, x - k); }
}
// Orientation with -Z... here +Z along `dir`, keeping `up` as steady as possible (up is updated in place)
export function frame(dir, up, q) { A.copy(up).addScaledVector(dir, -up.dot(dir)); if (A.lengthSq() < 1e-5) A.set(dir.y, dir.z, dir.x).addScaledVector(dir, -(dir.y * dir.x + dir.z * dir.y + dir.x * dir.z)); A.normalize(); up.copy(A); B.crossVectors(A, dir); M.makeBasis(B, A, dir); return q.setFromRotationMatrix(M); }
export class Seq { constructor() { this.l = []; this.t = 0; } at(t, f) { this.l.push({ t: this.t + t, f }); return this; } update(dt) { this.t += dt; for (let i = 0; i < this.l.length; i++) if (this.l[i].t <= this.t) { const f = this.l[i].f; this.l.splice(i--, 1); f(); } } clear() { this.l.length = 0; this.t = 0; } }
// ---------- what the sights say ----------
export const NOT_YET = say('shut', 'Not yet'), NOT_HERE = say('none', 'Not here');
// A plain bolt ends where it lands, so it may be told that it was turned away. What goes through things (spear, ring, beam) is told so only where it was stopped before
export const bolt = kind => !kind || kind === 'pulse' || kind === 'shot';
const live = p => p.armed && p.alive;
// ---------- base class ----------
export class Boss {
  constructor(K) { this.K = K; this.G = K.G; this.g = new THREE.Group(); this.f = new THREE.Group(); K.G.gfx.gScene.add(this.g); K.G.gfx.fScene.add(this.f); this.parts = []; this.seq = new Seq(); this.C = V3(); this.rad = V3(); this.pos = V3(); this.state = 'gone'; this.show(false); this.build(); }
  show(on) { this.g.visible = this.f.visible = on; }
  load(level) { const w = level.warden; this.level = level; this.leash = level.spec?.leash || 0; /* metres it may go from its place where there is no chamber to keep it; 0: the chamber keeps it */ this.C.set(...w.pos); this.rad.set(...w.rad); this.pos.copy(this.C); this.state = 'sleep'; this.t = 0; this.T = 0; this.phase = 0; this.held = this.firm = 0; this.parts.length = 0; this.seq.clear(); this.supplyT = 9; this.hurtSnd = 0; this.r = rng(level.seed + 7); const d = this.G.save.settings.difficulty ?? 1, f = level.spec?.fathom || 0; this.hpK = DPS * [.75, 1, 1.15][d] * Math.min(this.deepest?.[d] ?? 1.7, 1 + .045 * f) * (level.spec?.wardenHull ?? 1) /* another night: .75 */; this.pace = [.84, 1, 1.08][d] * Math.min(1.15, 1 + .01 * f); this.dmgK = Math.min(1.35, 1 + .02 * f) * (d === 2 ? .85 : 1); /* the player already takes half as much again on hard */ this.gate = V3(...level.gate.pos); this.show(true); this.place(level); this.K.G.gfx.renderer.setRenderTarget?.(this.G.gfx.g); try { this.G.gfx.renderer.compile(this.G.gfx.gScene, this.G.gfx.camera); } catch { /* first draw compiles instead */ } }
  reset() { for (const p of this.parts) this.disarm(p); this.parts.length = 0; this.seq.clear(); this.state = 'gone'; this.show(false); this.loops?.forEach(l => l?.stop?.(.1)); this.loops = null; this.clean?.(); }
  // seconds: how long steady fire takes to break it
  part(seconds, radius, o = {}) { const self = this, p = { pos: V3(), vel: V3(), was: V3(), radius, alive: false, boss: true, kind: 'warden', hp: seconds * this.hpK, max: seconds * this.hpK, flash: 0, armed: false, done: false, weak: true, ...o, hit(n, pt, dir, kind) { return self.hit(p, n, pt, dir, kind); }, says(q) { return self.sign(p, q); }, falter(s) { return self.falter(s); } }; this.parts.push(p); return p; }
  // The sign of a part for the sights. Pure: asked many times a second. `p.wait` is its word while it turns shots away
  sign(p, q) { return p.done ? PLAIN : this.state !== 'fight' || !p.armed ? NOT_YET : p.scale && p.scale(q.kind) < .5 ? p.wait || SHUT : p.alive ? FIRE : NOT_YET; }
  // A part that is there to be seen, but is no target yet
  sleeps(p) { return !p.done && !(p.armed && p.alive) && !p.extra && !p.quiet; }
  // What its solid body says where a shot has met it: a part that sleeps in there has its time yet
  hull(at) { for (const p of this.parts) if (this.sleeps(p) && at.distanceToSquared(p.pos) < (p.radius + 1.4) ** 2) return NOT_YET; return NOT_HERE; }
  // The line at the top left, { text, pos }, or null for "Quiet the ..."
  get ask() { const g = this.goal; return g?.text ? g : null; }
  asks(text, pos = null) { const o = this.asked ||= { text: '', pos: null }; o.text = text; o.pos = pos; return o; }
  tally(text, n) { const c = this.counted ||= {}; if (c.text !== text || c.n !== n) { c.text = text; c.n = n; c.line = `${text}, ${n} left`; } return c.line; }
  // The part the mark points at: the nearest that is armed, and the same one until it is gone
  nearest(list) { const m = this.marked; if (m && live(m) && list.includes(m)) return m.pos; let b = 1e9, best = null; for (const p of list) { const d = live(p) ? p.pos.distanceToSquared(this.G.player.pos) : 1e9; if (d < b) { b = d; best = p; } } this.marked = best; return best?.pos || null; }
  arm(p) { if (p.done || p.armed) return; p.armed = p.alive = true; this.G.targets.push(p); }
  disarm(p) { p.alive = false; if (!p.armed) return; p.armed = false; const i = this.G.targets.indexOf(p); if (i >= 0) this.G.targets.splice(i, 1); }
  hit(p, n, pt, dir, kind) {
    if (!p.alive || this.state !== 'fight') return 'absorb'; const k = p.scale ? p.scale(kind) : 1, met = k >= .5; p.hp -= n * k; if (met) p.flash = Math.min(1, p.flash + .35 + n * .01); /* turned away: no flash and no groan */ if (met && this.hurtSnd <= 0) { this.hurtSnd = .95; this.G.audio.play?.('warden-hurt', { pos: p.pos, gain: .45 }); }
    if (p.hp <= 0) { p.hp = 0; p.alive = false; p.done = true; p.broke = true; return 'dead'; } return met ? 'hurt' : 'armor';
  }
  get health() { let a = 0, b = 0; for (const p of this.parts) { a += Math.max(0, p.hp); b += p.max; } return this.state === 'dying' || this.state === 'dead' ? 0 : b ? a / b : 1; }
  begin() { if (this.state !== 'sleep') return; this.state = 'enter'; this.t = 0; this.phase = 1; this.G.audio.play?.('warden-roar', { pos: this.pos }); this.loops = [this.G.audio.loop?.('warden-hum', { pos: this.pos, gain: .8 })]; this.enter(); }
  setPhase(n) { if (n <= this.phase) return; this.phase = n; this.phaseT = 0; this.G.events.emit('warden-phase', { phase: n }); this.G.audio.play?.('warden-roar', { pos: this.pos }); this.G.player.shake(.7); this.G.gfx.shock(this.pos, 70, .07, 1.1); this.G.weapons.clearShots?.(); this.supply(true); }
  // It loses its place: for so many seconds everything it does creeps, the blow it was winding up included. Then it is on its guard for a while. Not used outside the fight itself, where others keep the time
  falter(s = 1) { if (this.state !== 'fight' || this.firm > 0) return false; this.held = Math.min(1.5, s); this.firm = this.held + 5; return true; }
  update(dt) {
    const real = dt; if (this.firm > 0) this.firm -= dt; if (this.held > 0) { this.held -= dt; if (this.state === 'fight') dt *= .12; }
    if (this.state === 'gone' || this.state === 'dead') return; this.t += dt; this.T += dt; this.phaseT = (this.phaseT || 0) + dt; this.hurtSnd -= dt; this.seq.update(dt); if (this.state === 'gone' || this.state === 'dead') return;
    for (const p of this.parts) { p.flash = Math.max(0, p.flash - dt * 5); if (p.broke) { p.broke = false; this.disarm(p); this.partDead(p); this.supply(false, p.pos); } }
    this.tick(dt); for (const p of this.parts) { if (p.moved) A.subVectors(p.pos, p.was).multiplyScalar(1 / real), p.vel.lerp(A, Math.min(1, real * 9)); p.was.copy(p.pos); p.moved = true; } this.loops?.forEach(l => l?.set?.({ pos: this.pos })); if (this.state === 'fight') { this.supplyT -= dt; if (this.supplyT <= 0) this.supply(false); }
  }
  // Nobody is starved: light and hull arrive near the player when they run low, and always at a phase change
  supply(rich, from) {
    const G = this.G, P = G.player; if (!G.pickups.drop) return; if (from) { this.dropN = (this.dropN || 0) + 1; G.pickups.drop(this.dropN % 3 === 0 ? 'hull' : 'light', A.copy(from), B.copy(this.C).sub(from).normalize().multiplyScalar(9)); return; }
    this.supplyT = 9; const need = P.hull < 40 ? 'hull' : P.light < 45 ? 'light' : P.hull < 65 ? 'hull' : null; if (!need && !rich) return; const spot = i => { A.set(this.r() - .5, (this.r() - .5) * .6, this.r() - .5).normalize().multiplyScalar(13 + i * 3).add(P.pos); if (G.world.sd(A.x, A.y, A.z) < 3) A.copy(P.pos).lerp(this.C, .4); return A.clone(); };
    if (rich) { G.pickups.drop('light', spot(0), V3()); G.pickups.drop('hull', spot(1), V3()); G.pickups.drop('light', spot(2), V3()); } else G.pickups.drop(need, spot(0), V3());
  }
  die() { if (this.state !== 'fight') return; this.state = 'dying'; this.t = 0; this.phaseT = 0; for (const p of this.parts) { this.disarm(p); p.hp = 0; } this.K.clear(); this.G.weapons.clearShots?.(); this.G.audio.play?.('warden-die', { pos: this.pos }); this.G.slowmo = 1.1; this.loops?.forEach(l => l?.stop?.(1.5)); this.loops = null; this.death(); }
  finish(pos = this.pos) { this.state = 'dead'; this.show(false); this.seq.clear(); this.K.clear(); this.clean?.(); this.G.events.emit('warden-dead', { pos: pos.clone() }); }
  // A point the player can reach, inside the chamber; k = share of the chamber radius
  inside(k, o) { const a = this.r() * TAU, y = this.r() * 1.4 - .7, s = Math.sqrt(1 - y * y); return o.set(Math.cos(a) * s * this.rad.x * k, y * this.rad.y * k, Math.sin(a) * s * this.rad.z * k).add(this.C); }
  boom(p, size, color, o = {}) { this.G.fx.explode?.(p, { size, color, heat: .8, smoke: 1, debris: 1, light: 1, shock: 1, ...o }); this.G.audio.play?.(size > 9 ? 'explode-l' : size > 4 ? 'explode-m' : 'explode-s', { pos: p }); }
}
export class Kit {
  constructor(G) { this.G = G; this.beams = new Beams(this); this.shells = new Shells(this); }
  clear() { this.beams.clear(); this.shells.clear(); }
  update(dt) { this.beams.update(dt); this.shells.update(dt); }
  // Distance from the player to the segment a-b
  segDist(p, a, b) { A.subVectors(b, a); const L = A.lengthSq() || 1, u = clamp(B.subVectors(p, a).dot(A) / L); return C.copy(a).addScaledVector(A, u).distanceTo(p); }
  inst(geo, mat, n, scene) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.setColorAt(0, new THREE.Color(1, 0, 0)); for (let i = 0; i < n; i++) m.setColorAt(i, TMP.col.setRGB(1, 0, 0)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }
  // Pushes a sphere out of a sphere; true on contact
  push(pos, r, vel, c, R) { A.subVectors(pos, c); const d2 = A.lengthSq(), q = R + r; if (d2 > q * q || d2 < 1e-6) return false; const d = Math.sqrt(d2); A.multiplyScalar(1 / d); pos.addScaledVector(A, q - d); const v = vel.dot(A); if (v < 0) vel.addScaledVector(A, -v * 1.2); return true; }
}
export const hide = (m, i) => m.setMatrixAt(i, M.makeScale(0, 0, 0));
