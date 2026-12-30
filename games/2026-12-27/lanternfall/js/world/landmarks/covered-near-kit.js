// What the rooms of the Covered House are furnished with: the dust sheet that hangs over everything (its shapes are in covered-near-cloths.js), the dado and the skirting round the walls, and what all of it does when a sound comes by.
// Whatever lies under a sheet is built whole: on the way home (game/twists/hearing-home.js) the sheets come off.
import { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, place, toy, live, strike, PAINT, WOOD, GOLD } from './firstbell-near-kit.js';
import { CLOTHS } from './covered-near-cloths.js';
export { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, place, toy, live, strike };
export const INKY = [.040, .022, .013], MAHOG = [.085, .030, .016], BRASS = [.86, .62, .25], IVORY = [.72, .67, .55], LINEN = [.66, .62, .54];

// ---- the sheets ----
const read = new Map();
// a cloth as it lies: { n, m, w, h, p }
export function drape(name) {
  if (read.has(name)) return read.get(name); const [n, m, w, h, x, y, z, text] = CLOTHS[name], raw = atob(text), q = w / (n - 1) / 36, p = new Float32Array(n * m * 3), at = (i, j, a) => p[(j * n + i) * 3 + a], from = [x, y, z];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const o = (j * n + i) * 3 + a, d = (raw.charCodeAt(o) << 24 >> 24) * q; p[o] = d + (i > 1 ? 2 * at(i - 1, j, a) - at(i - 2, j, a) : i > 0 ? j > 0 ? at(i - 1, j, a) + at(i, j - 1, a) - at(i - 1, j - 1, a) : at(i - 1, j, a) : j > 1 ? 2 * at(i, j - 1, a) - at(i, j - 2, a) : j > 0 ? at(i, j - 1, a) : from[a]); }
  const c = { n, m, w, h, p }; read.set(name, c); return c;
}
const cub = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
// The mesh of it. fine: how many faces for one of the cloth's own (1 as it is, 2 four times as many, .5 every other thread). aS: which way and how far it gives when it is drawn tight; aF: width, length, how freely it hangs there, how deep in a fold (-1 on a ridge)
export function clothGeo(name, fine = 1, M = null, out = null) {
  const c = typeof name === 'string' ? drape(name) : name, { n, m, w, h, p } = c, N = Math.round((n - 1) * fine) + 1, R = Math.round((m - 1) * fine) + 1, g = out || { p: [], n: [], u: [], s: [], f: [], i: [] }, base = g.p.length / 3, id = (i, j) => clamp(j, 0, m - 1) * n + clamp(i, 0, n - 1);
  // drawn tight: each place goes to the middle of its neighbours, over and over
  c.tight ||= (() => { let a = Float32Array.from(p); for (let k = 0; k < 14; k++) { const b = a.slice(); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) b[(j * n + i) * 3 + q] = (a[id(i - 1, j) * 3 + q] + a[id(i + 1, j) * 3 + q] + a[id(i, j - 1) * 3 + q] + a[id(i, j + 1) * 3 + q]) / 4; a = b; } return a; })();
  const F = (A, u, v, q) => { const x = u * (n - 1), y = v * (m - 1), i = Math.min(n - 2, Math.floor(x)), j = Math.min(m - 2, Math.floor(y)), s = x - i, t = y - j, row = k => cub(A[id(i - 1, k) * 3 + q], A[id(i, k) * 3 + q], A[id(i + 1, k) * 3 + q], A[id(i + 2, k) * 3 + q], s); return cub(row(j - 1), row(j), row(j + 1), row(j + 2), t); };
  let top = -1e9, low = 1e9; for (let i = 1; i < p.length; i += 3) { top = Math.max(top, p[i]); low = Math.min(low, p[i]); } const e = .5 / Math.max(n, m), A = V(), B = V(), C = V(), D = V(), S = V(), K = M && new THREE.Matrix3().getNormalMatrix(M), cell = w / (n - 1);
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) {
    const u = i / (N - 1), v = j / (R - 1), u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e); C.set(F(p, u, v, 0), F(p, u, v, 1), F(p, u, v, 2)); A.set(F(p, u1, v, 0) - F(p, u0, v, 0), F(p, u1, v, 1) - F(p, u0, v, 1), F(p, u1, v, 2) - F(p, u0, v, 2)); B.set(F(p, u, v1, 0) - F(p, u, v0, 0), F(p, u, v1, 1) - F(p, u, v0, 1), F(p, u, v1, 2) - F(p, u, v0, 2)); D.crossVectors(B, A).normalize();
    S.set(F(c.tight, u, v, 0), F(c.tight, u, v, 1), F(c.tight, u, v, 2)).sub(C); const deep = clamp(S.dot(D) / cell * .55, -1, 1), hang = clamp((top - C.y) / (top - low + .01)) * (1 - smooth(.55, .95, D.y)); S.multiplyScalar(smooth(.02, .30, hang)); if (S.length() > cell * 2.4) S.setLength(cell * 2.4);
    if (M) { C.applyMatrix4(M); D.applyMatrix3(K).normalize(); const l = S.length(); S.transformDirection(M).multiplyScalar(l * M.getMaxScaleOnAxis()); } g.p.push(C.x, C.y, C.z); g.n.push(D.x, D.y, D.z); g.u.push(u * w, v * h); g.s.push(S.x, S.y, S.z); g.f.push(w, h, hang, deep);
  }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < N - 1; i++) { const a = base + j * N + i; g.i.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
  return out ? g : cloth(g);
}
export function cloth(g) { const q = new THREE.BufferGeometry(), f = (k, a, n) => q.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', g.p, 3); f('normal', g.n, 3); f('uv', g.u, 2); f('aS', g.s, 3); f('aF', g.f, 4); q.setIndex(g.i); q.computeBoundingSphere(); return q; }
export const ship = { value: new THREE.Vector4(0, -999, 0, 0) }, still = new THREE.Vector4();
const DYES = [[.10, .24, .62], [.62, .10, .08], [.08, .36, .20]];
// Linen that has hung for years. scale: how large its threads and hems are. bright: what it is dyed. lit: a piece of GLSL that adds the light of what burns behind it (adds to `through`). uDo: drawn tight 0..1, taken off 0..1, glows 0..1, the floor
export function linen(K, key, { bright = LINEN, scale = 1, lit = '', uniforms = {}, uniformsGLSL = '', dye = 0, light = 1, gone = '' } = {}) {
  const u = { uDo: { value: new THREE.Vector4(0, 0, 0, 0) }, uShip: ship, uAway: { value: new THREE.Vector3(1, 0, 0) } };
  const m = K.mat('linen-' + key, () => K.gfx.gMaterial({ name: 'covered-linen', side: THREE.DoubleSide, attributes: 'in vec3 aS;in vec4 aF;', varyings: 'vec4 vF;float vOff;', uniformsGLSL: 'uniform vec4 uDo,uShip;uniform vec3 uBase,uDye,uAway;uniform vec2 uK;' + uniformsGLSL, uniforms: { ...u, uBase: new THREE.Color(...bright), uDye: new THREE.Color(...DYES[dye]), uK: new THREE.Vector2(scale, light), ...uniforms },
    // taken off, it slides down from the far end first and lies in a heap beside the thing
    vertex: /* glsl */`vF=aF; pos+=aS*uDo.x; vOff=0.; if(uDo.y>0.){ float d=uDo.y*1.7-.7*(1.-aF.z)-.12*vnoise(vec3(uv*.3/uK.x,2.)); float k=smoothstep(0.,1.,d),q=k*k; vec2 c=(uv/aF.xy-.5)*aF.xy*.42; vec3 heap=vec3(c.x,uDo.w+uK.x*(.10+.75*vnoise(vec3(uv*.55/uK.x,7.))*exp(-dot(c,c)/(aF.x*aF.x)*18.)),c.y)+uAway; vec3 p1=mix(pos,vec3(mix(pos.x,heap.x,.35),pos.y,mix(pos.z,heap.z,.35)),k); p1.y-=0.; pos=mix(p1,heap,q); nrm=normalize(mix(nrm,vec3(vnoise(vec3(uv*.55/uK.x,3.))-.5,.8,vnoise(vec3(uv*.55/uK.x,9.))-.5),q)); vOff=q; ${gone} }`,
    world: /* glsl */`{ float hg=aF.z*aF.z*(1.-vOff),ph=dot(w.xyz,vec3(.11,.05,.13))/uK.x; w.xyz+=vec3(sin(uTime*.62+ph),0.,cos(uTime*.51+ph*1.3))*hg*.13*uK.x*(.6+.4*sin(uTime*.23)); vec3 d=w.xyz-uShip.xyz; float dd=length(d); w.xyz+=d/max(dd,.2)*vec3(1.,.4,1.)*smoothstep(11.,2.,dd)*(.35+min(uShip.w*.05,1.7))*(aF.z*.9+.05)*2.2; w.xyz+=vec3(sin(uv.x*1.9/uK.x+uTime*7.),.3,cos(uv.x*1.7/uK.x+uTime*6.3))*smoothstep(15.,4.,dd)*min(uShip.w*.02,.7)*hg*.5; }`,
    surface: /* glsl */`
 vec2 u=vUv/uK.x,S=vF.xy/uK.x; vec3 n=s.normal; if(uDo.x>.01||vOff>.01){ vec3 fn=normalize(cross(dFdx(vPos),dFdy(vPos))); if(dot(fn,V)<0.)fn=-fn; n=normalize(mix(n,fn,max(uDo.x*.6,vOff))); }
 float back=gl_FrontFacing?0.:1.,near=smoothstep(60.,16.,vDepth/uK.x),close=smoothstep(26.,7.,vDepth/uK.x); float e=min(min(u.x,S.x-u.x),min(u.y,S.y-u.y));
 float th=close>.01?(sin(u.x*52.)*sin(u.y*52.))*.5:0.,slub=vnoise(vec3(u*vec2(1.2,14.),vSeed*31.))*.5+vnoise(vec3(u*vec2(14.,1.2),vSeed*17.))*.5,big=vfbm(vec3(u*.32,vSeed*23.));
 vec3 A=uBase*(.93+.12*big+.10*(slub-.5)*near+.05*th*close);
 // years of dust on what lies flat, and the deep of the folds
 float flat0=smoothstep(.55,.95,n.y); A=mix(A,A*vec3(.86,.85,.83),flat0*(.5+.5*slub)); A*=1.-.40*smoothstep(.02,.62,vF.w)*(1.-uDo.x*.7); A*=1.+.05*smoothstep(-.02,-.5,vF.w);
 // two creases each way, from the shelf it was folded on; the hem, sewn with a double thread; the dyed stripe of the house
 vec2 g=min(abs(u-S*.333),abs(u-S*.667)); float cr=max(smoothstep(.10,.0,g.x),smoothstep(.10,.0,g.y))*near; A*=1.-.10*cr; float st=smoothstep(.0,.03,.15-abs(e-1.12))+smoothstep(.0,.02,.05-abs(e-1.44)); A=mix(A,uDye*(.9+.3*slub),sat(st)*.92); float hem=smoothstep(.40,.34,e); A*=1.-.16*hem; A*=1.-.55*smoothstep(.05,.02,abs(e-.37))*step(.35,fract((u.x+u.y)*2.4))*near; A*=1.-.5*smoothstep(.07,.0,e);
 A*=mix(1.,.62,back); s.albedo=A; s.rough=.93; s.sss=.55; vec3 bump=vec3(slub-.5,vnoise(vec3(u*3.1,5.+vSeed*9.))-.5,vnoise(vec3(u*3.1,15.+vSeed*9.))-.5); s.normal=normalize(n+bump*.16*near+vec3(cr*.18));
 // what light there is on the other side comes through a little; drawn tight it glows by itself
 vec3 through=giAt(vPos-s.normal*2.5*uK.x)*.30*uK.y; float nv=sat(dot(s.normal,V)); vec3 burn=vec3(0.); ${lit}
 s.emissive=A*(through+burn)+uDo.z*vec3(1.,.80,.50)*A*(.20+.9*pow(1.-nv,1.6));` }));
  m.uniforms.uDo ||= u.uDo; return { m, do: u.uDo.value, away: u.uAway.value };
}
// ---- what sound and the way home do to the sheets of a room ---- give it the materials of linen(); at and rad: where the great thing is and how large
export function stirred(K, sheets, at = K.at, rad = 5) {
  const { G } = K, o = { t: 9, n: 0, off: 0, tight: 0, rung: null, door: 0 };
  o.update = dt => {
    ship.value.set(G.player.pos.x, G.player.pos.y, G.player.pos.z, G.player.speed || 0); const r = G.hear?.reach(at, rad); o.rung = r; if (r && r.tag !== 'home') { if (o.t > 1.5) { o.strong = o.n++ ? .45 : 1; o.t = 0; } } o.t += dt;
    const calm = G.save.settings.reducedFlash ? .45 : 1, k = o.t < 1.5 ? Math.min(1, o.t / .14) * (1 - smooth(.95, 1.5, o.t)) * o.strong : 0; o.tight = k; const H = G.twists?.current?.home; let off = 0; if (H?.on || H?.rooms.length && G.director.phase === 'done' /* out of the door: it stays as it is */) { for (const q of H.rooms) if (q.zone === K.zone) off = q.k; o.door = H.door || 0; } o.off = off > 0 ? Math.max(o.off, off) : 0; const w = o.off; if (w > .02 && G.player.pos.distanceToSquared(at) < 6400) G.hear?.show(o.wide ? K.at : at, ((o.wide || rad) + 24) * w); /* uncovered, it has its own colours again, and round it the room */ for (const s of sheets) s.do.set(k * .85, clamp(w * 1.25 - (s.late || 0)), k * calm, s.do.w); return o;
  }; void still; return o;
}
// ---- joinery ---- the foot of the walls: a skirting board, painted panels and a rail along the top, wherever there is a wall for it to stand against. floor and tall: how high it begins and how high the rail is (0: only a skirting board), in the measure of the landmark that asks
export function joinery(K, { floor, tall = 4.6, skirt = 1.5, wood = [.030, .017, .010], panel = null, rail = null, pitch = 3.4, reach = 90, key = 'wood', step = .8 }) {
  const { G } = K, W = V(), O = V(), D = V(), n = 720, P = [], o0 = K.world(0, 0, 0), zp = V(...K.zone.pos).sub(o0), mx = K.world(1, 0, 0).sub(o0).dot(zp), mz = K.world(0, 0, 1).sub(o0).dot(zp), at = (x, y, z, out) => K.world(x + mx, y, z + mz, out), sd = (x, y, z) => { at(x, y, z, W); return G.world.sd(W.x, W.y, W.z); }; // rays from the middle of the room
  for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); let d = -1; { at(0, floor + 2.2, 0, O); at(c, floor + 2.2, s, D).sub(O).normalize(); d = G.world.raycast(O, D, reach); } if (d < 0) { P.push(null); continue; } const x = c * d, z = s * d; // the wall must go straight up and down here, and the floor be under it
    const inn = d - .9, up = tall || skirt; const ok = Math.abs(sd(x, floor + up + .8, z)) < 1.5 && Math.abs(sd(x, floor + .7, z)) < 2.2 && sd(c * inn, floor - 1.6, s * inn) < .9 && sd(c * inn, floor + up, s * inn) > .15; P.push(ok ? V(x, 0, z) : null); }
  // straight runs: thin out the corners of the rays, then walk along the wall in even steps
  const runs = []; let run = null; const first = P.findIndex((p, i) => !p && P[(i + 1) % n]); for (let q = 0; q <= n; q++) { const p = P[(q + Math.max(0, first)) % n]; if (p && (!run || run[run.length - 1].distanceTo(p) < 2.6)) { (run ||= []).push(p); } else { if (run) runs.push(run); run = p ? [p] : null; } } if (run) { if (first < 0 && runs.length) runs[0] = run.concat(runs[0]); else runs.push(run); }
  const t = new Toy(), prof = [[.02, 0], [.62, 0], [.62, skirt * .70], [.48, skirt * .80], [.50, skirt * .90], [.30, skirt], [.18, skirt]]; if (tall) prof.push([.18, tall - .45], [.34, tall - .38], [.42, tall - .20], [.60, tall - .12], [.62, tall], [.50, tall + .10], [.02, tall + .10]); else prof.push([.02, skirt]);
  let count = 0; for (const r of runs) { const L = [0]; for (let i = 1; i < r.length; i++) L.push(L[i - 1] + r[i].distanceTo(r[i - 1])); const len = L[L.length - 1]; if (len < 3) continue; const smooth3 = r.map((p, i) => { const q = V(); let k = 0; for (let j = -3; j <= 3; j++) if (r[i + j]) { q.add(r[i + j]); k++; } return q.divideScalar(k); }), m = Math.max(2, Math.round(len / step)), Q = []; let j = 0; for (let i = 0; i <= m; i++) { const s = i / m * len; while (j < L.length - 2 && L[j + 1] < s) j++; const f = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)); Q.push(V().lerpVectors(smooth3[j], smooth3[j + 1], f)); }
    // tell where it bends, so that a straight wall costs nothing
    const keep = Q.map((p, i) => { if (!i || i === m || i % 9 === 0) return true; const a = V().subVectors(p, Q[i - 1]).normalize(), b = V().subVectors(Q[i + 1], p).normalize(); return a.dot(b) < .9994; }), X = Q.filter((_, i) => keep[i]), U = Q.map((_, i) => i / m * len).filter((_, i) => keep[i]), N = X.map((p, i) => { const a = X[Math.max(0, i - 1)], b = X[Math.min(X.length - 1, i + 1)], q = V(b.z - a.z, 0, a.x - b.x).normalize(); if (q.dot(p) > 0) q.negate(); return q; });
    for (let k = 0; k < prof.length - 1; k++) { const isP = tall && k === 6; const [d0, y0] = prof[k], [d1, y1] = prof[k + 1]; t.ink(isP ? panel || wood : k > 6 && rail ? rail : wood, isP ? 1 : 0, 0, 0, 0); const nx = y1 - y0, ny = d0 - d1, l = Math.hypot(nx, ny) || 1; let o = t.size; for (let i = 0; i < X.length; i++) for (const e of [0, 1]) { const d = e ? d1 : d0, y = e ? y1 : y0; t.put(X[i].x + N[i].x * d, floor + y - .06, X[i].z + N[i].z * d, N[i].x * nx / l, ny / l, N[i].z * nx / l, U[i], y); } for (let i = 0; i < X.length - 1; i++) { const a = o + i * 2; t.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } count++; } }
  if (!count) return null;
  const mat = K.mat('joinery-' + key, () => K.gfx.gMaterial({ name: 'covered-joinery', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aF;', varyings: 'vec4 vF;', vertex: 'vF=aF;', uniformsGLSL: 'uniform vec3 uQ;', uniforms: { uQ: new THREE.Vector3(pitch, skirt, tall) }, surface: /* glsl */`
 if(sdf(vPos)>1.9)discard; // the wall behind it is gone
 vec3 A=vCol; vec2 u=vUv; vec3 n=s.normal; float g=vnoise(vec3(u.x*.6,u.y*9.,3.)); s.rough=.34+.2*g; if(vF.x>.5){ float w=uQ.x,x=abs(mod(u.x,w)-w*.5),y0=uQ.y+.45,y1=uQ.z-.75,y=min(u.y-y0,y1-u.y),d=min(w*.5-.42-x,y); float px=vDepth*.0014; float ln=smoothstep(.07+px,.07-px*.5,abs(d))+.8*smoothstep(.04+px,.04-px*.5,abs(d-.28)); A*=1.-.93*sat(ln); vec3 T=normalize(cross(n,vec3(0.,1.,0.))); float bev=smoothstep(.0,.05,d)*smoothstep(.34,.24,d); n=normalize(n+(w*.5-.42-x<y?T*sign(mod(u.x,w)-w*.5):vec3(0.,sign(u.y-(y0+y1)*.5),0.))*bev*.5); s.rough=.5; } else A*=.8+.4*g; s.albedo=A; s.normal=n;` }));
  const g = t.build(); g.translate(mx, 0, mz); return K.mesh(g, mat, { keep: true });
}
