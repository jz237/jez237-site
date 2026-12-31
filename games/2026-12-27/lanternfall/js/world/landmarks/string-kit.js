// What everything built on the great cello is made with. Places are metres of the world itself, as in land/string-map.js, not of a room: put(K, geometry, material) sees to that.
//   wood(K)          the one material: old varnish, bare wood, ebony, paper, stone ... the same paint as the ground wears (MATTER in deep/string.js), so a mesh that lies on the plate cannot be told from it
//   new Cut()        a heap of triangles for it. quad(a, b, c, d, k, g?) and strip(rows, k); every point is [x, y, z]; k, the kind of matter:
export const DUST = 0, SPRUCE = 1, BARE = 2, FLAME = 3, MAPLE = 4, EBONY = 5, PAPER = 6, ROSIN = 7, BOW = 8, STONE = 9, FRESH = 10, PEARL = 11;
//   ringsOf(f, box, step)   the outlines of a shape given as f(u, v), above 0 inside: closed rows of points, evenly spaced, with the way out
//   edge(cut, ring, top, o) the edge of a board along such a ring: see string-edge.js
//   counted(name, aim, fn)     a build function that counts what it has made and says so in test mode
import * as THREE from '../../../vendor/three.module.min.js'; import { MATTER, ENDS } from '../deep/string.js'; import * as M from '../land/string-map.js';
export { THREE, M }; export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = M.clamp, lerp = M.lerp, smooth = M.smooth;
export const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const top = (x, z) => M.wood(x, z); // the upper face of the plate
// the paint of the plate's upper face at a place, as the ground there wears it (the k = 1 branch in deep/string.js)
export const plate = (x, z, worn = 0) => { const b = M.body(x, z), s = Math.sign(x) || 1, e = (q, a, c, u, v) => smooth(a, c, Math.hypot(q[0] * u, q[1] * v)); return [SPRUCE, Math.min(1, smooth(3.4, .2, b) * .55 + e([x - s * 96, z + 96], 26, 8, 1, .7) * .35 + e([x - s * 24, z - 70], 30, 6, .8, 1) * .30 + worn), smooth(34, 2, b) * .55, -1.51 + .80 * Math.exp(-((b - 9) ** 2) / 30) + .5 * Math.exp(-((x * .04) ** 2) - ((z - 34) * .03) ** 2)]; };
const A = V(), B = V(), C = V();
export class Cut {
  constructor() { this.p = []; this.n = []; this.g = []; this.k = []; this.i = []; }
  // one point. g: metres across the grain, along it, through it, and how far from the edge (over 90: no black line here). k: [kind, worn 0..1, varnish gathered 0..1, dust: -1.5 a film here and there, -1 much, NONE none]
  v(p, n, g, k) { this.p.push(p[0], p[1], p[2]); this.n.push(n.x, n.y, n.z); this.g.push(g[0], g[1], g[2], g[3] ?? 99); this.k.push(...k); return this.p.length / 3 - 1; }
  // the grain of the plate runs from the tail to the neck
  static grain(p, n) { return [p[0] - Math.sign(p[0]) * p[1], p[2], p[1]]; }
  tri(a, b, c, k, g = Cut.grain) { const n = C.crossVectors(A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])); if (n.lengthSq() < 1e-10) return this; n.normalize(); const i = [a, b, c].map(p => this.v(p, p.soft || n, p.g || g(p, n), kind(p.k || k))); this.i.push(...i); return this; }
  quad(a, b, c, d, k, g) { return this.tri(a, b, c, k, g).tri(a, c, d, k, g); }
  // rows of points, one like the other, joined into a smooth skin. loop: the end of each row meets its beginning. A point may carry its own g, k and n (the way it faces)
  strip(rows, k, { loop = false, flip = false, g = Cut.grain } = {}) {
    const h = rows.length, w = rows[0].length, at = this.p.length / 3, W = w + (loop ? 1 : 0), P = (i, j) => rows[clamp(j, 0, h - 1)][loop ? (i + w) % w : clamp(i, 0, w - 1)];
    for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) { const p = P(i, j), a = P(i + 1, j), b = P(i - 1, j), c = P(i, j + 1), d = P(i, j - 1), n = new THREE.Vector3().crossVectors(A.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]), B.set(c[0] - d[0], c[1] - d[1], c[2] - d[2])); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); n.normalize(); if (flip) n.negate(); if (p.n) n.copy(p.n); this.v(p, n, p.g || g(p, n), kind(p.k || k)); }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < W - 1; i++) { const a = at + j * W + i, b = a + 1, c = a + W, d = c + 1; if (flip) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c); } return this;
  }
  // a turned thing round the line from a to b: prof [[radius, metres along], ...]
  turn(a, b, prof, sides, k) { const d = V(...b).sub(V(...a)).normalize(), s = V().crossVectors(d, Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), t = V().crossVectors(d, s); return this.strip(prof.map(([r, l]) => Array.from({ length: sides }, (_, i) => { const w = i / sides * TAU, c = Math.cos(w) * r, e = Math.sin(w) * r, p = [a[0] + d.x * l + s.x * c + t.x * e, a[1] + d.y * l + s.y * c + t.y * e, a[2] + d.z * l + s.z * c + t.z * e]; p.g = [w * Math.max(r, 1.5), l, 0, 99]; return p; })), k, { loop: true }); }
  // a board: the outline (rows of [u, v] as from ringsOf, holes too) drawn into a solid. at(u, v, s) gives the place on its face, s: 1 before, -1 behind; g(u, v): its grain
  board(rings, at, k, g) {
    const S = rings.map(r => r.map(q => new THREE.Vector2(q[0], q[1]))), area = r => THREE.ShapeUtils.area(r), out = S.reduce((a, r) => Math.abs(area(r)) > Math.abs(area(a)) ? r : a); if (area(out) < 0) out.reverse(); const holes = S.filter(r => r !== out).map(r => area(r) > 0 ? r.reverse() : r), F = THREE.ShapeUtils.triangulateShape(out, holes), all = [out, ...holes].flat(), P = (q, s) => { const p = at(q.x, q.y, s); p.g = [...g(q.x, q.y, s), 99]; return p; };
    for (const s of [1, -1]) { const N = V(), a = at(0, 0, s), b = at(1, 0, s), c = at(0, 1, s); N.crossVectors(A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(s); const m = all.map(q => { const p = P(q, s); return this.v(p, N, p.g, kind(k)); }); for (const [x, y, z] of F) s > 0 ? this.i.push(m[x], m[y], m[z]) : this.i.push(m[x], m[z], m[y]); }
    for (const r of [out, ...holes]) this.strip([1, -1].map(s => r.map(q => P(q, s))), k, { loop: true, flip: true }); return this;
  }
  build() { const G = new THREE.BufferGeometry(), f = (n, a, s) => G.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', new Array(this.p.length / 3 * 2).fill(0), 2); f('aG', this.g, 4); f('aK', this.k, 4); G.setIndex(new THREE.BufferAttribute(new (this.p.length > 196600 ? Uint32Array : Uint16Array)(this.i), 1)); G.computeBoundingSphere(); return G; }
}
export const NONE = -9; // no dust lies here
const kind = k => typeof k === 'number' ? [k, 0, .2, NONE] : [k[0], k[1] ?? 0, k[2] ?? .2, k[3] ?? NONE];
const TRI = /* glsl */`uniform mediump sampler2DArray tMatA,tMatB;`, HEAD = /* glsl */`void tri(vec3 p,vec3 w,float k,float sc,out vec4 A,out vec3 N,out float R){p*=sc;vec4 ax=texture(tMatA,vec3(p.zy,k)),ay=texture(tMatA,vec3(p.xz,k)),az=texture(tMatA,vec3(p.xy,k)),bx=texture(tMatB,vec3(p.zy,k)),by=texture(tMatB,vec3(p.xz,k)),bz=texture(tMatB,vec3(p.xy,k));vec3 q=w*(vec3(ax.r,ay.r,az.r)+.25);q=pow(q,vec3(2.));q/=q.x+q.y+q.z+1e-5;A=ax*q.x+ay*q.y+az*q.z;vec2 tx=bx.xy*2.-1.,ty=by.xy*2.-1.,tz=bz.xy*2.-1.;N=vec3(0.,tx.y,tx.x)*q.x+vec3(ty.x,0.,ty.y)*q.y+vec3(tz.x,tz.y,0.)*q.z;R=dot(vec3(bx.z,by.z,bz.z),q);}`;
// more: { key, vertex, surface, uniforms, uniformsGLSL }: something of its own on top, as in render/materials.js
export const wood = (K, more = {}) => K.mat('wood' + (more.key || ''), () => { const U = K.gfx.terrainMaterial.uniforms, m = K.gfx.gMaterial({ name: 'string-wood' + (more.key || ''), side: more.side ?? THREE.FrontSide, attributes: 'in vec4 aG,aK;' + (more.attributes || ''), varyings: 'vec4 vG; vec4 vK' + (more.varyings ? ';' + more.varyings : ''), uniformsGLSL: TRI + (more.uniformsGLSL || ''), uniforms: more.uniforms, vertex: 'vG=aG;vK=aK;' + (more.vertex || ''), head: HEAD + (more.head || ''), surface: /* glsl */`
vec3 n=s.normal,p=vPos,w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;int k=int(vK.x+.5);vec3 g=vG.xyz,dX=dFdx(p),dY=dFdy(p);vec2 gx=dFdx(vG.xy),gy=dFdy(vG.xy);vec2 ac=vec2(0.);const float ef=-1.;if(k==4){float E4=dot(dX,dX),F4=dot(dX,dY),G4=dot(dY,dY),zx=dFdx(vG.z),zy=dFdy(vG.z),m4=smoothstep(.30,.70,(G4*zx*zx-2.*F4*zx*zy+E4*zy*zy)/max(E4*G4-F4*F4,1e-14)); /* on the narrow faces of a thick board, the arches of the bridge, the years are seen edge on: they run along the board and not in steps across it */ ac=g.xz;g.x=mix(g.x,(g.x-.6*g.z)*.10+g.z*1.35+9.,m4);gx.x=mix(gx.x,(gx.x-.6*zx)*.10+zx*1.35,m4);gy.x=mix(gy.x,(gy.x-.6*zy)*.10+zy*1.35,m4);}float worn=vK.y,deep=vK.z,lie=vK.w<-5.?-1.:n.y+vK.w,open=1.,cut=0.,glit=0.,far=smoothstep(60.,10.,vDepth),big=vfbm(p*.045),mid=vnoise(p*.21);
vec4 A,M;vec3 N,MN;float R,MR;tri(p,w,5.,.021,M,MN,MR);tri(p,w,5.,.085,A,N,R);
float ew=max(.05,(length(dX)+length(dY))*.6),ink=vG.w>90.?0.:smoothstep(.27,.27-min(ew*2.,.25),abs(abs(vG.w-6.2)-.80));
${more.before || ''}{${MATTER}
s.albedo=c1;s.rough=clamp(r1,.05,1.);s.normal=nn;}
${more.surface || ''}
{vec3 c1=s.albedo,nn=s.normal;float r1=s.rough;${ENDS}
s.albedo=c1;s.rough=clamp(r1,.05,1.);s.normal=nn;}` }); m.uniforms.tMatA = U.tMatA; m.uniforms.tMatB = U.tMatB; return m; });
// Adds a mesh whose points are places of the world
export const put = (K, geo, mat, opt) => { const m = new THREE.Mesh(geo, mat); m.position.copy(K.at).negate(); return K.add(m, opt); };
// It throws a shadow of its own (what stands in the volume does so already). capsules [[ax, ay, az, bx, by, bz, ra, rb], ...] in metres of the world: then the rule knows it too (G.open.sunAt)
export const casts = (K, mesh, capsules) => { K.G.open?.casts?.(mesh, capsules); return mesh; };
export const local = (K, x, y, z) => [x - K.at.x, y - K.at.y, z - K.at.z];
// The handles others take hold of: G.strings, and G.places.<use> for what a landmark has to offer
export const offer = (K, use, api) => { const L = K.G.places ||= {}; L[use] = api; return () => { if (L[use] === api) delete L[use]; }; };
// aim [draws, triangles]
export const counted = (name, aim, fn) => (K, o) => { const L = [], add = K.add; K.add = (m, q) => { L.push(m); return add(m, q); }; const api = fn(K, o) || {}; K.add = add;
  if (K.G.test) { const t = L.reduce((s, m) => s + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1), 0), row = { draws: L.length, triangles: Math.round(t) }; (K.G.budget ||= {})[name] = row; console.info(`budget ${name}: ${row.draws} draws of ${aim[0]}, ${row.triangles} triangles of ${aim[1]}` + (row.draws > aim[0] || row.triangles > aim[1] ? ' TOO MUCH' : '')); } return api; };
// Outlines of f(u, v) > 0 in box [u0, v0, u1, v1], found on a grid of `step` and laid out again every `even` metres. Each point: [u, v, nu, nv], n the way out. Counter-clockwise round what is solid
export function ringsOf(f, [u0, v0, u1, v1], step = 1, even = 1.5) {
  const W = Math.ceil((u1 - u0) / step), H = Math.ceil((v1 - v0) / step), F = new Float32Array((W + 1) * (H + 1)), at = new Map(), rings = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) F[i + (W + 1) * j] = i === 0 || j === 0 || i === W || j === H ? Math.min(-1e-3, f(u0 + i * step, v0 + j * step)) : f(u0 + i * step, v0 + j * step);
  // every crossing lies on one side of a cell: e 0 below, 1 right, 2 above, 3 left. One piece of line leads from the crossing where wood begins to the one where it ends
  const key = (i, j, up) => (i + (W + 2) * j) * 2 + up, cross = (i, j, e) => { const [a, b, c, d, n] = e === 0 ? [i, j, i + 1, j, key(i, j, 0)] : e === 1 ? [i + 1, j, i + 1, j + 1, key(i + 1, j, 1)] : e === 2 ? [i, j + 1, i + 1, j + 1, key(i, j + 1, 0)] : [i, j, i, j + 1, key(i, j, 1)], p = F[a + (W + 1) * b], q = F[c + (W + 1) * d], t = p / (p - q); return [n, [u0 + (a + (c - a) * t) * step, v0 + (b + (d - b) * t) * step]]; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = [F[i + (W + 1) * j], F[i + 1 + (W + 1) * j], F[i + 1 + (W + 1) * (j + 1)], F[i + (W + 1) * (j + 1)]].map(v => v > 0), I = [], O = []; for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if (a && !b) O.push(e); if (!a && b) I.push(e); } O.forEach((e, q) => { const [n, p] = cross(i, j, e), [m] = cross(i, j, I.length > 1 ? (e + 1) % 4 : I[q]); at.set(n, { p, to: m }); }); }
  while (at.size) { const [k0] = at.keys(); let k = k0; const L = []; while (at.has(k)) { const q = at.get(k); at.delete(k); L.push(q.p); k = q.to; } if (L.length < 6) continue; const n = L.length, len = [0]; for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(L[(i + 1) % n][0] - L[i][0], L[(i + 1) % n][1] - L[i][1])); const N = Math.max(8, Math.round(len[n] / even)), R = []; for (let q = 0, i = 0; q < N; q++) { const s = q / N * len[n]; while (len[i + 1] < s) i++; const t = (s - len[i]) / (len[i + 1] - len[i] || 1), a = L[i], b = L[(i + 1) % n]; R.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    rings.push(R.map((p, i) => { const a = R[(i + N - 1) % N], b = R[(i + 1) % N], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [p[0], p[1], x / l, y / l]; })); }
  const flip = r => { const p = r[0], e = step * .5; return f(p[0] + p[2] * e, p[1] + p[3] * e) > f(p[0] - p[2] * e, p[1] - p[3] * e); }; return rings.map(r => flip(r) ? r.map(p => [p[0], p[1], -p[2], -p[3]]) : r);
}
