// Tools of the Weeping Garden's landmarks: a small modeller for petals, stems and bark, the one living surface they all share, and a few habits
// (looking for a free place to stand, clearing the tide's wild plants out of the way).
import * as THREE from '../../../vendor/three.module.min.js';
import { outside } from '../zones.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ramp = (list, t) => { t = clamp(t) * (list.length - 1); const i = Math.min(list.length - 2, Math.floor(t)); return mix(list[i], list[i + 1], t - i); };
// What a vertex carries besides its place: colour, uv (u across or around, v along) and f = [sway in metres, light 0..1, veins across, matter]
// matter: 0 petal or leaf, 1 bark (v in metres), 2 lit flesh, 3 lace (uv in cells, veins = cells around), 4 amber and dew, 5 a fern's leaflet
export class Geo {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.f = []; this.i = []; this.m = null; }
  // a sheet of nu x nv faces. F(u, v) gives a Vector3; wrap: u runs round and meets itself; flip turns its face
  sheet(nu, nv, F, { col = () => [1, 1, 1], f = [0, 0, 0, 0], uv, wrap = false, flip = false, skip } = {}) { // skip(x, y, z): leave the faces round this place out
    const P = [], N0 = this.p.length / 3, w = nu + 1, A = V(), B = V(), C = V(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = F(i / nu, j / nv); P.push(q.x, q.y, q.z); }
    const at = (i, j, o) => { if (wrap) i = (i + nu) % nu; else i = clamp(i, 0, nu); j = clamp(j, 0, nv); const k = (i + j * w) * 3; return o.set(P[k], P[k + 1], P[k + 2]); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, J = j === 0 ? 1 : j === nv ? nv - 1 : j; at(i + 1, j, A).sub(at(i - 1, j, C)); if (A.lengthSq() < 1e-10) at(i + 1, J, A).sub(at(i - 1, J, C)); at(i, j + 1, B).sub(at(i, j - 1, C)); A.cross(B); if (A.lengthSq() < 1e-16) A.set(0, 1, 0); A.normalize(); if (flip) A.negate(); at(i, j, B); if (this.m) { B.applyMatrix4(this.m); A.transformDirection(this.m); }
      this.p.push(B.x, B.y, B.z); this.n.push(A.x, A.y, A.z); const q = uv ? uv(u, v) : [u, v], c = col(u, v), g = typeof f === 'function' ? f(u, v) : f; this.t.push(q[0], q[1]); this.c.push(c[0], c[1], c[2]); this.f.push(g[0], g[1], g[2], g[3]);
    }
    const out = skip && P.reduce((o, _, k) => { if (k % 3 === 0) o.push(skip(P[k], P[k + 1], P[k + 2])); return o; }, []); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = N0 + i + j * w, b = a + 1, c = b + w, d = a + w; if (out && (out[a - N0] || out[b - N0] || out[c - N0] || out[d - N0])) continue; flip ? this.i.push(a, c, b, a, d, c) : this.i.push(a, b, c, a, c, d); } return this;
  }
  // a limb along points. r(v, angle) metres; bark by default, with v in metres so that its grain never stretches
  tube(pts, r, nu = 8, nv = 24, o = {}) {
    const C = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = C.getLength(), T = [], N = [], S = [], q = new THREE.Quaternion(), R = typeof r === 'function' ? r : () => r; for (let j = 0; j <= nv; j++) { S.push(C.getPointAt(j / nv)); T.push(C.getTangentAt(j / nv)); }
    let n = Math.abs(T[0].y) < .9 ? V(0, 1, 0) : V(1, 0, 0); n.addScaledVector(T[0], -n.dot(T[0])).normalize(); N.push(n.clone()); for (let j = 1; j <= nv; j++) { q.setFromUnitVectors(T[j - 1], T[j]); n.applyQuaternion(q); n.addScaledVector(T[j], -n.dot(T[j])).normalize(); N.push(n.clone()); }
    const B = V(); this.sheet(nu, nv, (u, v) => { const j = Math.round(v * nv), a = u * TAU, k = R(v, a), cs = Math.cos(a) * k, sn = -Math.sin(a) * k; B.crossVectors(T[j], N[j]); return S[j].clone().addScaledVector(N[j], cs).addScaledVector(B, sn); }, { uv: (u, v) => [u, v * L], f: [0, 0, 0, 1], wrap: true, ...o }); return this;
  }
  // a turned form: [[radius, y], ...] from the bottom to the top
  lathe(prof, nu, o = {}) { const n = prof.length - 1; return this.sheet(nu, n, (u, v) => { const [r, y] = prof[Math.round(v * n)], a = -u * TAU, k = o.wob ? o.wob(a, y) : 1; return V(Math.cos(a) * r * k, y, Math.sin(a) * r * k); }, { wrap: true, ...o }); }
  at(m) { this.m = m; return this; }
  done() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.t, 2], ['color', this.c, 3], ['aF', this.f, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.i); return g; }
}
export const place = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s));
// a petal in its own plane: it grows from the origin along +y, faces +z. wide(v) half width as a share of its length; cup and curl bend it; ruffle its margin
export const petal = (L, wide, { cup = .15, curl = .2, ruffle = 0, waves = 5, keel = 0, tip = 0 } = {}) => (u, v) => { const s = u * 2 - 1, w = wide(v) * L, a = curl * v, y = Math.abs(curl) < .01 ? v * L : Math.sin(a) / curl * L, z = Math.abs(curl) < .01 ? 0 : (1 - Math.cos(a)) / curl * L; return V(s * w * (1 - Math.abs(cup) * .25 * s * s), y + tip * L * (1 - s * s) * smooth(.8, 1, v), z + cup * w * s * s - keel * w * (1 - Math.abs(s)) + ruffle * L * Math.sin(s * waves + v * 5) * s * s * v); };

// Where the ship is, so that soft things make way for it; one uniform for all of them
const ship = { value: new THREE.Vector4(0, -999, 0, 1) };
const VERT = /* glsl */`vF=aF;`, WORLD = /* glsl */`
if(vF.x>0.){ float ph=uWind<0.?0.:dot(M[3].xyz,vec3(.13,.27,.19)); vec3 r0=w.xyz; w.xyz+=vF.x*abs(uWind)*vec3(sin(uTime*.8+r0.y*.12+ph),.35*sin(uTime*1.1+r0.x*.15+ph),cos(uTime*.66+r0.z*.12+ph));
 vec3 aw=w.xyz-uShip.xyz; float dd=length(aw); w.xyz+=aw/max(dd,.1)*smoothstep(9.,2.,dd)*min(vF.x*2.5,1.)*4.5;
 float hd=distance(r0,uHit.xyz); w.y+=min(vF.x*2.,1.)*1.1*sin(hd*.45-uHit.w*13.)*exp(-uHit.w*1.7)*smoothstep(34.,4.,hd)*step(uHit.w,5.); }`;
const FALL = /* glsl */`{ float sd=fract(dot(M[3].xyz,vec3(.1731,.3719,.2917))),sp=uFall.y*(.7+.6*fract(sd*7.7)),y=mod(uTime*sp+sd*uFall.x*13.,uFall.x),a=uTime*(.5+sd)+sd*40.; w.xyz-=M[3].xyz; float c=cos(a),q=sin(a); w.yz=mat2(c,q,-q,c)*w.yz; w.xz=mat2(c,-q,q,c)*w.xz; w.xyz*=smoothstep(0.,3.,y)*smoothstep(uFall.x,uFall.x-2.,y); w.xyz+=M[3].xyz+vec3(sin(a*.7)*uFall.z,-y,cos(a*.55)*uFall.z); }`;
const SURF = /* glsl */`
vec3 n=s.normal,A=vCol; float u=vUv.x,v=vUv.y,kd=vF.w,lit=vF.y,nv=sat(dot(n,V)),hit=0.; if(uHit.w<5.){float hd=distance(vPos,uHit.xyz)-uHit.w*30.; hit=exp(-hd*hd*.035)*exp(-uHit.w*.8);} float on=uK.w*(1.+.35*uBeat)+hit*2.5;
if(kd<.5){ // petal: veins, a bloom of colour that is never even, and light that comes through from behind
 float q=abs(fract(u*vF.z)-.5)*2.,vn=vF.z>.5?smoothstep(.66,1.,q)*(1.-.45*v):0.,m=vfbm(vec3(u*4.,v*3.,vSeed*9.)+vObj*.10); s.albedo=A*(.70+.52*m)*(1.-.30*vn); s.rough=uK.x+.22*(m-.4); s.sss=uK.y; s.normal=normalize(n+vec3(q-.5,m-.5,.5-q)*.14*step(.5,vF.z)+(vec3(vnoise(vPos*2.1),vnoise(vPos*2.1+7.),vnoise(vPos*2.1+13.))-.5)*.10);
 vec3 bl=giAt(vPos-n*2.6); s.emissive=A*bl*uK.z*(.75+.5*m)*(1.-.45*vn)+A*giAt(vPos+n*2.)*pow(1.-nv,3.)*.6+mix(uE,uE2,m)*lit*on*(.45+.9*m)*(1.-.35*vn);
}else if(kd<1.5){ // bark: fibre along the limb, moss where the rain settles, sap in the cracks
 float a=u*6.28318; vec2 cs=vec2(cos(a),sin(a)); float f=vnoise(vec3(cs*3.6,v*.32)+vObj*.05),g=vnoise(vec3(cs*10.,v*1.1)),k=vnoise(vPos*.9+3.),mo=smoothstep(.42,.70,n.y*.45+k*.55)*uM.w; s.albedo=A*(.16+1.15*f*(.45+.75*g)); s.albedo*=1.-.75*smoothstep(.40,.20,f); s.albedo=mix(s.albedo,uM.rgb*(.45+1.1*g),mo); s.rough=mix(.55+.35*g,.96,mo); s.sss=.1+.4*mo; s.normal=normalize(n+vec3(f-.5,(g-.5)*.4,.5-f)*1.1+(k-.5)*.2);
 float cr=smoothstep(.36,.20,f)*(1.-mo),run=pow(.5+.5*sin(v*.42-uTime*1.4+A.r*40.),6.); s.emissive=uE*lit*cr*(on*(.16+.9*run)+hit*2.);
}else if(kd<2.5){ float br=.8+.2*sin(uTime*.9+vPos.y*.3+vSeed*20.); s.albedo=A*.6; s.rough=.32; s.sss=1.; s.emissive=A*lit*on*br*(.40+.75*nv); 
}else if(kd<3.5){ // lace: a net of round holes, finer and thicker by turns
 vec2 q=vec2(u,v),b=floor(q),f=fract(q); float d1=9.,d2=9.; for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ vec2 c=vec2(float(i),float(j)),id=b+c; id.x=mod(id.x,vF.z); vec2 o=vec2(h12(id+3.1),h12(id+17.7)); float d=length(c+.5+(o-.5)*.62-f); if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d; } float e=d2-d1,wd=.20+.10*sin(v*.9)+vDepth*.0011; if(e>wd)discard; float cord=1.-e/wd; s.albedo=A*(.6+.4*cord); s.rough=.55; s.sss=1.; s.normal=normalize(n+vec3(f-.5,0.).xzy*.5); s.emissive=A*giAt(vPos-n*2.)*1.3+mix(uE,uE2,smoothstep(0.,14.,v))*lit*on*(.25+.75*cord*cord);
}else if(kd>4.5){ // a leaflet of fern: uv.x across it (-1..1), v along; between its own small lobes there is nothing
 float x=abs(u),q=v*vF.z-x*.75,ce=abs(fract(q)-.5)*2.,cut=smoothstep(70.,26.,vDepth); if(ce>mix(1.2,1.02*sqrt(max(0.,1.-x*x*.96))+smoothstep(.22,.10,x)*.6,cut))discard; float rib=smoothstep(.16+vDepth*.004,.0,x),vn=smoothstep(.22,.0,ce)*(1.-x); s.albedo=A*(.78+.45*vnoise(vPos*2.3))*(1.-.25*vn)+A*rib*.6; s.rough=uK.x; s.sss=uK.y; s.normal=normalize(n+vec3(ce-.5,.2,.5-ce)*.25); s.emissive=A*giAt(vPos-n*2.)*uK.z*(.8+.4*vn)+A*giAt(vPos+n*2.)*pow(1.-nv,3.)*.6+uE*hit*.5;
}else{ // amber and dew: a skin of light over a deep inside
 float m=vfbm(vObj*vec3(2.6,1.5,2.6)+vSeed*7.),e=pow(1.-nv,2.),deep=pow(nv,1.5)*smoothstep(.34,.72,m+.16*nv); vec3 rf=refract(-V,n,.75),B=A*mix(A*vec3(.42,.34,.40),vec3(1.),deep); s.albedo=B*.24; s.rough=.05+.05*m; s.sss=.9; s.emissive=B*(giAt(vPos+rf*4.)*(.35+.6*deep)+lit*on*(.07+.75*deep))+(A+.25)*giAt(vPos+n*3.)*e*.8; }`;
// The living surface. e, e2: colours of its own light; k: [roughness, translucency, how much light comes through, brightness]; moss: [r, g, b, amount]; fall: [drop, metres a second, wander] for loose petals
export const flesh = (K, key, { e = [1, 1, 1], e2 = e, k = [.42, .9, .8, 1], moss = [.05, .1, .02, 0], wind = 1, fall = null } = {}) => { // wind below 0: many parts that must move as one
  const m = K.mat(key, () => K.gfx.gMaterial({ name: 'garden-lm' + (fall ? '-fall' : ''), side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aF;', varyings: 'vec4 vF;', uniformsGLSL: 'uniform vec3 uE,uE2; uniform vec4 uK,uM,uShip,uHit; uniform float uWind; uniform vec3 uFall;',
    uniforms: { uE: new THREE.Color(...e), uE2: new THREE.Color(...e2), uK: new THREE.Vector4(...k), uM: new THREE.Vector4(...moss), uShip: ship, uHit: new THREE.Vector4(0, -999, 0, 99), uWind: wind, uFall: new THREE.Vector3(...(fall || [1, 1, 1])) }, vertex: VERT, world: fall ? FALL : WORLD, surface: SURF }));
  m.uniforms.uHit.value.w = 99; m.uniforms.uK.value.w = k[3]; return m;
};
// Ripples of a shot, and the ship's place. Call it in update with every flesh the landmark is made of
export const live = (K, mats, dt) => { const p = K.G.player.pos; ship.value.set(p.x, p.y, p.z, 1); for (const m of mats) m.uniforms.uHit.value.w += dt; };
export const strike = (mats, p) => { for (const m of mats) m.uniforms.uHit.value.set(p.x, p.y, p.z, 0); };
// A place to stand on the floor (local x, z), as far from every flight line and as near to `dist` metres from the middle as it gets
export const stand = (K, dist, need = 9, from = 0) => { let best = null, bs = -1e9; for (let i = 0; i < 36; i++) for (const q of [.85, 1, 1.12]) { const a = i / 36 * TAU, x = Math.cos(a) * dist * q, z = Math.sin(a) * dist * q; K.world(x, from, z, T); if (K.G.world.sd(T.x, T.y, T.z) < 2.5) continue; const y = K.floor(x, z, from); let l = 1e9; for (let h = y + 2; h < y + 44; h += 7) l = Math.min(l, K.lane(x, h, z)); const s = Math.min(l, need + 5) * 2 - Math.abs(q - 1) * 6 + Math.min(4, K.G.world.sd(T.x, T.y, T.z) * .3); if (s > bs) { bs = s; best = { x, z, y, lane: l, a }; } } return best || { x: dist, z: 0, y: K.floor(dist, 0), lane: 0, a: 0 }; };
const T = V();
// Daylight where the roof should be: the inside of a cap, open sky with slow cloud in it and a ragged edge, and never across a passage. rf, rs: half sizes; low: height of its rim; top: its crown; full below 1: fuller in the shoulder
export const firmament = (K, key, { M = null, rf, rs, low, top, day, cloud, bend = 1.45, full = 1 }) => { const m = K.mat(key, () => K.gfx.gMaterial({ name: 'garden-sky', side: THREE.DoubleSide, uniformsGLSL: 'uniform vec3 uDay,uCloud;', uniforms: { uDay: new THREE.Color(...day.map((v, i) => v * (K.p.dusk?.[i] ?? 1))), uCloud: new THREE.Color(...cloud.map((v, i) => v * (K.p.dusk?.[i] ?? 1))) }, surface: /* glsl */`float a=vfbm(vPos*vec3(.045,.07,.045)+vec3(uTime*.012,0.,uTime*.008)),b=vnoise(vPos*.21),rim=vUv.y,ed=.12*(vnoise(vPos*.8)-.5); if(rim>.80+.14*b+ed||vUv.x<9.6+3.*b+9.*ed)discard; s.albedo=vec3(.1); s.rough=1.; s.emissive=mix(uDay,uCloud,smoothstep(.36,.70,a+.16*(vnoise(vPos*.33+uTime*.02)-.5)))*(1.-.40*rim*rim);` })), q = new Geo().at(M);
  const c0 = Math.cos(bend); const at = (u, v) => { const a = -u * TAU, r = Math.pow(Math.sin(v * bend), full); return V(Math.cos(a) * r * rf, lerp(low, top, (Math.cos(v * bend) - c0) / (1 - c0)), Math.sin(a) * r * rs); }; q.sheet(40, 11, at, { wrap: true, uv: (u, v) => { const l = at(u, v); if (M) l.applyMatrix4(M); return [K.lane(l.x, l.y, l.z), v]; } }); return K.mesh(q.done(), m); };
// The tide sows its great plants anywhere: those that do not suit this room, or stand where the landmark stands, are taken up again. leave: kinds that may stay
export const weed = (K, leave = [], inTheWay) => { let done = false; return () => { if (done) return; done = true; const L = K.G.twists?.current?.parts?.items; if (!L) return; for (const it of L) { if (it.hide || !it.E || it.E.k === 'geyser' || it.E.k === 'lotus' || outside(K.zone, it.x0, it.y0, it.z0) > 7) continue; if (leave.includes(it.E.k) && !inTheWay?.(it)) continue; if (it.E.k === 'bellflower' && !inTheWay?.(it)) continue; it.hide = true; if (it.t) it.t.alive = false; if (it.glow) { K.gfx.addGlow(it.lp, it.col, -it.glow); it.glow = 0; } } }; };
