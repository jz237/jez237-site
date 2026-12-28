// Tools for the far rooms of The First Bell: a modeller that can place whole parts, one way of writing a surface made of several matters, and the matters themselves.
import { THREE, Mold, TAU, V3, mix, clamp, smooth, col, quiet, corner, place, spline } from './shatter-kit.js';
export { THREE, TAU, V3, mix, clamp, smooth, col, quiet, corner, place, spline };
export const h1 = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
// Every vertex carries [which matter, how worn or raised, how much light it holds]
export class Form extends Mold {
  // whatever f draws is moved by the matrix m
  put(m, f) { const a = this.p.length, i0 = this.i.length; f(this); const Q = new THREE.Matrix3().getNormalMatrix(m), v = V3(); for (let i = a; i < this.p.length; i += 3) { v.set(this.p[i], this.p[i + 1], this.p[i + 2]).applyMatrix4(m); this.p[i] = v.x; this.p[i + 1] = v.y; this.p[i + 2] = v.z; v.set(this.n[i], this.n[i + 1], this.n[i + 2]).applyMatrix3(Q).normalize(); this.n[i] = v.x; this.n[i + 1] = v.y; this.n[i + 2] = v.z; } if (m.determinant() < 0) for (let i = i0; i < this.i.length; i += 3) { const t = this.i[i]; this.i[i] = this.i[i + 1]; this.i[i + 1] = t; } return this; }
  // a turned form: prof [[radius, y], ...] from top to bottom; c a colour or c(step, u). wob(a, y) scales the radius
  turn(prof, n, c = [0, 0, 0], wob) { const m = prof.length - 1; return this.grid(n, m, (u, v, o) => { const [r, y] = prof[Math.round(v * m)], a = u * TAU, k = wob ? wob(a, y) : 1; o.set(Math.cos(a) * r * k, y, Math.sin(a) * r * k); }, typeof c === 'function' ? (u, v) => c(Math.round(v * m), u) : () => c, { wrap: true }); }
  // a block with soft corners, w h d metres; q small = sharper
  block(w, h, d, c = [0, 0, 0], q = .28, nu = 16, nv = 10) { const e = (t, k) => Math.sign(t) * Math.abs(t) ** k; return this.grid(nu, nv, (u, v, o) => { const a = (u + .5 / nu) * TAU, b = (v - .5) * Math.PI; o.set(e(Math.cos(b), q) * e(Math.cos(a), q) * w / 2, e(Math.sin(b), q) * h / 2, e(Math.cos(b), q) * e(Math.sin(a), q) * d / 2); }, typeof c === 'function' ? c : () => c, { wrap: true, flip: true }); }
  // a hoop round the y axis
  hoop(R, r, c = [0, 1, 0], n = 40, k = 7, y = 0) { return this.grid(n, k, (u, v, o) => { const a = u * TAU, b = v * TAU, q = R + Math.cos(b) * r; o.set(Math.cos(a) * q, y + Math.sin(b) * r, Math.sin(a) * q); }, () => c, { wrap: true }); }
  // a flat shape cut from a plate: pts [[x, y], ...] in the xy plane, t thick, bev the soft edge
  plate(pts, t, c = [0, 0, 0], bev = .08, holes = []) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, t - bev * 2), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -t / 2 + bev); const n = g.attributes.normal, f = Array.isArray(c) ? null : c; if (!f) return this.add(g, null, c); const o = this.p.length / 3, k = n.count, z = Array.from({ length: k }, (_, i) => Math.abs(n.getZ(i))); this.add(g, null, [0, 0, 0]); for (let i = 0; i < k; i++) { const q = f(z[i]); this.c[(o + i) * 3] = q[0]; this.c[(o + i) * 3 + 1] = q[1]; this.c[(o + i) * 3 + 2] = q[2]; } return this; }
}
export const make = f => { const m = new Form(); f(m); return m.build(); };
export const star = (n, R, r, a0 = Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i / n * Math.PI, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const moon = (R, k = .55, n = 18) => { const P = []; for (let i = 0; i <= n; i++) { const a = .55 + i / n * (TAU - 1.1); P.push([Math.cos(a) * R, Math.sin(a) * R]); } const e = P[0], f = P[n], d = R * k, rr = Math.hypot(e[0] - d, e[1]), a1 = Math.atan2(f[1], f[0] - d), a0 = Math.atan2(e[1], e[0] - d); for (let i = 1; i < n; i++) { const t = i / n, a = (a1 + TAU) + ((a0) - (a1 + TAU)) * t; P.push([d + Math.cos(a) * rr, Math.sin(a) * rr]); } return P; };

// ---- surfaces. In scope for each matter: P metres on the thing itself, n its normal, e how worn (vCol.g), l light let in (vCol.b), nv how squarely it faces the eye, uOn the landmark's own strength of light
const f = v => { const s = String(+(+v).toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; }, v3 = c => `vec3(${c.map(f).join(',')})`;
export const gold = ({ base = [1, .70, .30], pat = [.16, .085, .03], age = .4, rough = .2, env = .55 } = {}) => `
float g=vfbm(P*.7),k=vnoise(P*4.7),d=smoothstep(.40,.72,g+.30*(k-.5)-.30*e+${f(age * .4 - .1)}); s.albedo=mix(${v3(base)}*(.62+.45*k+.3*e),${v3(pat)}*(.6+.9*g),d*.9); s.metal=1.-d*.8; s.rough=mix(${f(rough)}+.14*k,.75,d); s.normal=normalize(n+(vec3(k,vnoise(P*4.7+5.),vnoise(P*4.7+11.))-.5)*.12); s.emissive=s.albedo*env(vPos,s.normal,V)*${f(env)}*(1.-d*.8);`;
export const lacquer = ({ a = [.010, .022, .075], b = [.030, .060, .17], fleck = [1, .72, .34], stars = 1, wear = [.42, .28, .13] } = {}) => `
float g=vfbm(P*.45),k=vnoise(P*6.); vec3 q=P*.62,i=floor(q),r=fract(q)-.5-(h33(i)-.5)*.6; float st=${f(stars)}*max(smoothstep(.09,.05,length(r))*step(.55,h13(i+4.)),pow(max(0.,1.-max(abs(r.x),abs(r.z))*7.),2.)*smoothstep(.36,.0,abs(r.y))*step(.78,h13(i+4.))); float w=smoothstep(.45,.75,e+(k-.5)*.5); s.albedo=mix(mix(${v3(a)},${v3(b)},g),${v3(fleck)},st); s.albedo=mix(s.albedo,${v3(wear)}*(.6+.6*k),w*.85); s.metal=st*.9; s.rough=mix(.12+.10*g,.62,w); s.emissive=${v3(fleck)}*st*(.20+.35*uOn.x)+env(vPos,n,V)*(.03+.35*pow(1.-nv,4.))*(1.-w);`;
export const bone = ({ a = [.52, .44, .32], b = [.90, .84, .70] } = {}) => `
float g=vfbm(P*.5),k=vnoise(P*vec3(7.,1.3,7.)); s.albedo=mix(${v3(a)},${v3(b)},sat(g*1.1+.25*k+.35*e-.2)); s.albedo*=1.-.45*smoothstep(.09,.0,abs(vnoise(P*vec3(1.6,.5,1.6)+3.)-.5))*(1.-e); s.rough=.38+.25*k; s.sss=.35; s.normal=normalize(n+(vec3(k,vnoise(P*5.),vnoise(P*5.+7.))-.5)*.16);`;
export const wood = ({ a = [.10, .050, .022], b = [.42, .25, .12], along = 'vec3(9.,.7,9.)' } = {}) => `
float g=vnoise(P*${along}),k=vnoise(P*3.1),r=vfbm(P*.6); s.albedo=mix(${v3(a)},${v3(b)},sat(g*.75+r*.5-.12+e*.25)); s.albedo*=1.-.6*smoothstep(.78,.9,vnoise(P*${along}*.5+9.)); s.rough=.62+.2*g; s.normal=normalize(n+(vec3(g,k,vnoise(P*3.1+7.))-.5)*.4);`;
// plain light with a skin.
export const lit = (c, power = 2) => `s.albedo=${v3(c)}*.25; s.rough=.25; s.sss=.6; s.emissive=mix(${v3(c)},vec3(1.),.35*nv*nv)*${f(power)}*(.35+.75*nv)*uOn.x*(.4+l);`;
const HEAD = /* glsl */`
vec3 env(vec3 p,vec3 n,vec3 V){vec3 r=reflect(-V,n);return giAt(p+r*6.)*.7+giAt(p+r*17.)*.6;}
`;
// A surface made of several matters; the red of a vertex says which. on: [strength of its light, struck 0..1] drives uOn. burn: the skin breaks where the rock behind it has been blasted away
export function stuff(K, key, matters, { uniforms = {}, uniformsGLSL = '', vertex = '', world = '', varyings = '', head = '', scale = 1, first = '', last = '', ...more } = {}) {
  return K.mat(key, () => K.gfx.gMaterial({ name: 'fb-' + key, side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, varyings, vertex, world, uniforms: { uOn: new THREE.Vector2(1, 0), ...uniforms }, uniformsGLSL: 'uniform vec2 uOn;' + uniformsGLSL, head: HEAD + head, ...more,
    surface: `vec3 P=vObj*${f(scale)}+vSeed*17.,n=s.normal; float e=vCol.g,l=vCol.b,nv=sat(dot(n,V)); int mt=int(vCol.r+.5); ${first}\n${matters.map((m, i) => `${i ? 'else ' : ''}if(mt==${i}){${m}}`).join('\n')}\n${last}` }));
}
// The way from the ship's bow, for things that answer whatever is fired through them: fills o and d in the places of the frame F (a corner), false when nothing is being fired

export function shot(K, inv, o, d) { const W = K.G.weapons, p = K.G.player; if (!W?.firing || !p?.alive) return false; o.copy(p.pos).applyMatrix4(inv); d.copy(p.fwd).transformDirection(inv); return true; }
export const calm = K => !!K.G.save?.settings?.reducedFlash;
export { v3 as glsl3, f as glslf };
