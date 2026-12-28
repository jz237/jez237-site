// Tools shared by the landmarks of The Unlit Heart: a small mesh builder, a way to find a free place on the wall, and the living matter (skin, gold filament, light) most of them are made of.
export const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// Collects surfaces into one geometry. Every vertex carries aX, four numbers for the shader; in the living matter x is the kind: 0 skin, 1 gold, 2 light
export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.x = []; this.i = []; }
  // f(u, v) -> [x, y, z, a, b, c, d]; wrap: u closes on itself. The front is on the side of du x dv
  grid(nu, nv, f, wrap = false) {
    const o = this.p.length / 3, W = nu + 1, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const A = [0, 0, 0], B = [0, 0, 0];
    const diff = (O, a, b) => { for (let k = 0; k < 3; k++) O[k] = a[k] - b[k]; return O[0] * O[0] + O[1] * O[1] + O[2] * O[2]; };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const q = P[j * W + i], i0 = i > 0 ? i - 1 : wrap ? nu - 1 : 0, i1 = i < nu ? i + 1 : wrap ? 1 : nu, j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1);
      if (diff(A, P[j * W + i1], P[j * W + i0]) < 1e-9) { const m = j < nv / 2 ? j + 1 : j - 1; diff(A, P[m * W + i1], P[m * W + i0]); } diff(B, P[j1 * W + i], P[j0 * W + i]);
      let x = A[1] * B[2] - A[2] * B[1], y = A[2] * B[0] - A[0] * B[2], z = A[0] * B[1] - A[1] * B[0]; const l = Math.hypot(x, y, z) || 1; this.p.push(q[0], q[1], q[2]); this.n.push(x / l, y / l, z / l); this.u.push(i / nu, j / nv); this.x.push(q[3] || 0, q[4] || 0, q[5] || 0, q[6] || 0);
      if (i < nu && j < nv) { const a = o + j * W + i; this.i.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); }
    } return this;
  }
  // a tube along points (Vector3). r(t) its radius, x(t, angle) the four numbers, flat squeezes it sideways
  tube(pts, r, sides, x, flat = 1) {
    const n = pts.length - 1, F = []; let sx = 0, sy = 0, sz = 0; const T = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
    { const t = T(0); if (Math.abs(t[1]) > .9) sx = 1; else sy = 1; } // carried along without twisting
    for (let i = 0; i <= n; i++) { const t = T(i), d = sx * t[0] + sy * t[1] + sz * t[2]; sx -= t[0] * d; sy -= t[1] * d; sz -= t[2] * d; const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; F.push([sx, sy, sz, t[1] * sz - t[2] * sy, t[2] * sx - t[0] * sz, t[0] * sy - t[1] * sx]); }
    return this.grid(sides, n, (u, v) => { const i = Math.round(v * n), a = u * TAU, f = F[i], q = pts[i], R = r(v, a), c = Math.cos(a) * R, s = Math.sin(a) * R * flat; return [q.x + f[0] * c + f[3] * s, q.y + f[1] * c + f[4] * s, q.z + f[2] * c + f[5] * s, ...(x ? x(v, a) : [0, 0, 0, 0])]; }, true);
  }
  // a profile [[radius, y, kind], ...] turned round the y axis
  lathe(prof, sides, x) { const n = prof.length - 1; return this.grid(sides, n, (u, v) => { const [R, y, k = 0] = prof[Math.round(v * n)], a = -u * TAU; return [Math.cos(a) * R, y, Math.sin(a) * R, ...(x ? x(v, a, k) : [k, 0, 0, 0])]; }, true); }
  ball(x, y, z, r, nu, nv, ex = [0, 0, 0, 0], bump) { return this.grid(nu, nv, (u, v) => { const a = -u * TAU, b = (v - .5) * Math.PI, c = Math.cos(b), d = [Math.cos(a) * c, Math.sin(b), Math.sin(a) * c], R = r * (bump ? bump(...d) : 1); return [x + d[0] * R, y + d[1] * R, z + d[2] * R, ...ex]; }, true); }
  // everything added since `from` (a value of mark()) is moved by a Matrix4
  mark() { return this.p.length; }
  move(M, from = 0, THREE) { const v = new THREE.Vector3(), N = new THREE.Matrix3().getNormalMatrix(M); for (let i = from; i < this.p.length; i += 3) { v.fromArray(this.p, i).applyMatrix4(M).toArray(this.p, i); v.fromArray(this.n, i).applyMatrix3(N).normalize().toArray(this.n, i); } return this; }
  build(THREE) { const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('aX', F(this.x, 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1)); return g; }
}
export const curve = (THREE, pts, n) => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p))).getPoints(n);
// The direction from the middle in which something big has most room beside the flight lines. at(wall) says how far out its middle will stand; span lists heights to ask about
export function berth(K, { y = 0, span = [0], at = w => w * .7, turn = 0, pull = .35, shun = null } = {}) {
  let best = null, bs = -1e9; for (let i = 0; i < 48; i++) { const a = turn + i / 48 * TAU, dx = Math.cos(a), dz = Math.sin(a); let wall = 1e9, lane = 1e9; for (const s of span) wall = Math.min(wall, K.wall(dx, dz, y + s)); const r = at(wall); for (const s of span) lane = Math.min(lane, K.lane(dx * r, y + s, dz * r)); const q = Math.min(lane, 26) + r * pull - (shun ? 24 * Math.max(0, dx * shun[0] + dz * shun[1] + .3) : 0); if (q > bs) { bs = q; best = { a, dx, dz, wall, r, lane, x: dx * r, y, z: dz * r }; } } return best;
}
// Solid things that step aside: on a random map a flight line may cross where a landmark stands, and then that piece can be flown through
export function solids(K) { const near = (a, r) => K.lane(a[0], a[1], a[2]) < r + 4.6; return { ball(x, y, z, r) { const s = K.ball(x, y, z, r); s.off = near([x, y, z], r); return s; }, post(a, b, r, r2 = r) { const s = K.post(a, b, r, r2); s.off = near(a, r) || near(b, r2) || near(a.map((v, i) => (v + b[i]) / 2), (r + r2) / 2); return s; } }; }
// How much of the middle belongs to a chime or a well
export const courtOf = K => K.zone.role === 'chime' || K.zone.role === 'well' ? 13.5 : 0;
// A group that stands at a berth with its +z looking at the middle of the room; spot(x, y, z) turns a place in it into a place of the kit
export function facing(K, b, tilt = 0) { const g = new K.THREE.Group(); g.position.set(b.x, b.y, b.z); g.rotation.set(tilt, Math.atan2(-b.dx, -b.dz), 0, 'YXZ'); g.updateMatrix(); const v = new K.THREE.Vector3(); g.spot = (x, y, z) => { v.set(x, y, z).applyMatrix4(g.matrix); return [v.x, v.y, v.z]; }; return g; }
// GLSL: threads that wander through the matter, and the colours of thin film
export const HEAD = /* glsl */`
float thread(vec3 p,float w){vec3 q=p+1.3*vec3(vnoise(p*.9+3.),vnoise(p*.9+7.),vnoise(p*.9+11.));float a=abs(vnoise(q)-.5),b=abs(vnoise(q*1.1+17.)-.5);return smoothstep(w,w*.25,a)*smoothstep(.02,.16,b)+.7*smoothstep(w*1.6,w*.3,abs(vnoise(q*2.6+5.)-.5))*smoothstep(.56,.68,vnoise(p*.8+23.));}
vec3 film(float x){return .5+.5*cos(6.2832*(vec3(.0,.33,.62)+x));}`;
// Skin, gold and light in one material. a, b its two tones, glow the light in its threads. uOn: x how bright, y a wave that runs along aX.y (metres), z its strength
export const living = (K, key, { a = K.look.rockA, b = K.look.rockB, glow = K.look.glow, scale = 1, rough = .5, sss = .35, vein = 1, gold = [1, .62, .22], wrinkle = 1, vertex = '', world = '', head = '', uniforms = {}, uniformsGLSL = '', more = '' } = {}) => K.mat(key, () => K.gfx.gMaterial({
  name: 'lm-living', side: K.THREE.DoubleSide, attributes: 'in vec4 aX;', varyings: 'vec4 vX;', vertexHead: head, vertex: 'vX=aX;' + vertex, world, uniformsGLSL: 'uniform vec3 uA,uB,uG,uM; uniform vec4 uK; uniform vec3 uOn; uniform float uW;' + uniformsGLSL, head: HEAD,
  uniforms: { uA: new K.THREE.Color(...a), uB: new K.THREE.Color(...b), uG: new K.THREE.Color(...glow), uM: new K.THREE.Color(...gold), uK: new K.THREE.Vector4(scale, rough, sss, vein), uOn: new K.THREE.Vector3(1, -99, 0), uW: wrinkle, ...uniforms }, surface: /* glsl */`
vec3 P=vObj*uK.x+vSeed*31.;float gd=smoothstep(.35,.65,vX.x)*(1.-smoothstep(1.35,1.65,vX.x)),li=smoothstep(1.35,1.65,vX.x),f=vnoise(P*2.7),b=vfbm(P*.6),fine=vnoise(P*9.);
s.albedo=mix(uA,uB,smoothstep(.30,.68,b+(f-.5)*.35))*(.7+.45*fine);s.rough=clamp(uK.y+.22*(f-.5),.05,1.);s.sss=uK.z;vec3 bump=(vec3(vnoise(P*2.7+9.),f,vnoise(P*2.7+4.))-.5)*.5+(vec3(vnoise(P*8.+9.),fine,vnoise(P*8.+4.))-.5)*.3;
float t=thread(P*.55,.030)*uK.w*(1.-gd)*(1.-li),run=exp(-pow((vX.y-uOn.y)*.22,2.))*uOn.z;s.albedo=mix(s.albedo,uM,t*.8);s.metal=t*.8;s.rough=mix(s.rough,.25,t);
s.emissive=uG*t*(.10+.35*uBeat*(.4+.6*vnoise(vPos*.12-uTime*.5))+2.5*run)*uOn.x;
s.albedo=mix(s.albedo,uM*(.55+.55*f),gd);s.metal=mix(s.metal,1.,gd);s.rough=mix(s.rough,.20+.25*fine*fine,gd);s.sss*=1.-gd;
s.normal=normalize(s.normal+bump*uW*(1.-.75*gd));float e=pow(sat(dot(s.normal,V)),1.3);s.albedo=mix(s.albedo,uG*.3,li);s.emissive+=mix(uG,vec3(1.),.22*e)*li*(.35+.9*e)*uOn.x*(1.+2.*run);
${more}` }));
