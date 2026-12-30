// What the three troubles of the Covered House share: a place for a tall thing in any room of any hollow, and a body whose parts move, all in the matter of the toy box, in one draw.
// Nothing here asks for a level floor. A gramophone, a chair or a tap stands on something that is as long as it has to be: down to the floor, or up to the roof where no floor is.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp } from '../../core/noise.js'; import { inView } from '../../world/props-batch.js'; import { toy } from '../../world/landmarks/firstbell-near-kit.js'; import { segDist } from './kit2.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), D = v3(), DOWN = v3(0, -1, 0), UP = v3(0, 1, 0), S1 = v3(1, 1, 1), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), { sin, cos, min, max, abs, hypot, PI } = Math;
// Every flight line that comes within r metres of a place, as pairs of points
export const linesNear = (level, c, r) => { const L = []; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) { const a = v3(...e.pts[i - 1]), b = v3(...e.pts[i]); if (segDist(c, a, b) < r) L.push([a, b]); } return L; };
const toLines = (L, p) => { let m = 99; for (const [a, b] of L) m = min(m, segDist(p, a, b)); return m; };
// n places round c. r: how wide the thing is, near: [least, most] metres from c, ys: heights over c to try, tall: metres of free air it needs over its place, not: [{ pos, r }] to keep away from.
// Gives [{ pos, foot: v3 where its leg ends, len: metres of leg, up: it hangs from the roof, yaw: +Z looks at c, clear: metres from the nearest flight line to its body, leg: the same for its leg }]. There is always an answer: in the narrowest place the least bad one, whose `clear` says that it must not be solid
export function perch(G, level, c, n, { r = 3, near = [9, 14], ys = [-6, 0, 6], tall = r * 2, not = [], reach = 46, lane = 7, spread = 1, each = false } = {}) {
  const w = G.world, L = linesNear(level, c, near[1] + lane + r + 14), lq = level.liquid && c.y > level.liquid.y ? level.liquid.y : -1e9, all = [];
  for (let k = 0; k < 28; k++) for (let j = 0; j < 4; j++) for (const y of ys) {
    const a = k / 28 * 2 * PI + .1 * j, R = near[0] + (near[1] - near[0]) * j / 3, p = V.set(c.x + sin(a) * R, c.y + y, c.z + cos(a) * R); if (p.y < lq + 3) continue; const s0 = min(w.sd(p.x, p.y + tall * .3, p.z), w.sd(p.x, p.y + tall * .8, p.z)); if (s0 < 1.2) continue;
    const h = w.raycast(p, DOWN, reach, 0, false), u = h < 0 ? w.raycast(W.copy(p).setY(p.y + tall * .5), UP, reach, 0, false) : -1, up = h < 0 && u >= 0, len = h >= 0 ? h + .5 : up ? u + tall * .5 + .5 : 9;
    let clear = 99, leg = 99; for (const f of [.15, .55, .95]) clear = min(clear, toLines(L, W.copy(p).setY(p.y + tall * f)) - r); for (let f = 0; f <= 1; f += .2) leg = min(leg, toLines(L, W.copy(p).setY(up ? p.y + tall * .5 + len * f : p.y - len * f)));
    all.push({ pos: p.clone(), y, a, len, up, none: h < 0 && u < 0, foot: v3(p.x, up ? p.y + len : p.y - len, p.z), yaw: Math.atan2(c.x - p.x, c.z - p.z), clear, leg, s: min(clear, lane) * 2 + min(leg, lane) * .7 + min(s0, r + 1.5) * 1.6 - (up ? 2.5 : 0) - (h < 0 && u < 0 ? 6 : 0) - R * .10 - (w.clear(c, W.copy(p).setY(p.y + tall * .5), 1, false) ? 0 : 8) });
  }
  const got = []; for (let q = 0; q < n; q++) { let best = null, bs = -1e9; for (const o of all) { let s = o.s; if (each) s -= abs(o.y - ys[Math.round((q + .5) / n * ys.length - .5)]) * 1.2; for (const g of got) { const d = hypot(g.pos.x - o.pos.x, g.pos.z - o.pos.z); s -= max(0, r * 2 + 3 - d) * 5; let da = abs(g.a - o.a) % (2 * PI); if (da > PI) da = 2 * PI - da; s += min(da, 2) * 2 * spread; } for (const g of not) s -= max(0, g.r + r + 1 - hypot(g.pos.x - o.pos.x, g.pos.z - o.pos.z)) * 5; if (s > bs) { bs = s; best = o; } } got.push(best ? { ...best, pos: best.pos.clone(), foot: best.foot.clone() } : { pos: v3(c.x + sin(q * 2.1) * near[0], c.y, c.z + cos(q * 2.1) * near[0]), foot: v3(c.x, c.y - 9, c.z), len: 9, up: false, none: true, yaw: q * 2.1 + PI, clear: 0, leg: 0, a: q * 2.1 }); } return got;
}
// ---- a body of moving parts. The toy says for each corner which part it belongs to (mark), b[part] is where that part is, s[part] = [how much of it is there 0..1, glow, how much of its colour is gone, free]
const HEAD = `uniform vec3 uEdge;uniform float uFlip;`, pools = new Map();
const VERT = n => `int q9=int(aB+.5);mat4 b9=uB[q9];vS=uS[q9];mat3 m9=mat3(b9);vec3 k9=vec3(dot(m9[0],m9[0]),dot(m9[1],m9[1]),dot(m9[2],m9[2]));pos=(b9*vec4(pos,1.)).xyz;nrm=normalize(m9*(nrm/max(k9,vec3(1e-9))));`;
// A thing that is not all there is drawn in patches with a bright edge. A horn (own = .77) is enamelled inside
const EXTRA = `
if(vF.w>.765&&vF.w<.775){float pe=abs(cos(vUv.x*25.1327)),ve=smoothstep(.16,.05,pe)*smoothstep(.25,.6,vUv.y),mi=smoothstep(.985,.999,pe)*smoothstep(.45,.75,vUv.y)*smoothstep(.98,.9,vUv.y);
if(gl_FrontFacing!=(uFlip>.5)){vec3 gi=vec3(1.,.66,.26);s.albedo=gi*(.62+.35*q2)*(1.-.45*ve);s.metal=1.;s.rough=.24+.18*q1;s.emissive=vec3(0.);}
else{float thr=smoothstep(.0,.75,vUv.y);s.albedo=mix(vCol*.16,vCol*(.72+.2*q1),thr);s.albedo=mix(s.albedo,vec3(1.,.70,.30),max(mi,smoothstep(.93,.95,vUv.y)));s.metal=.8*max(mi,smoothstep(.93,.95,vUv.y));s.albedo*=1.-.5*ve;s.rough=.20+.2*q2;s.emissive=vCol*vS.y*.35*thr;}}
if(vF.w>.805&&vF.w<.815){ vec2 S=vec2(30.5,41.),u=vUv;float e=min(min(u.x,S.x-u.x),min(u.y,S.y-u.y)),nr=smoothstep(60.,15.,vDepth),sl=vnoise(vec3(u*vec2(1.2,12.),3.))*.5+vnoise(vec3(u*vec2(12.,1.2),9.))*.5; s.albedo=vCol*(.94+.10*(sl-.5)*2.*nr);vec3 dy=vec3(.60,.10,.13);s.albedo=mix(s.albedo,dy,sat(smoothstep(.0,.05,.22-abs(e-1.7))+smoothstep(.0,.04,.08-abs(e-2.25)))*.92);s.albedo*=1.-.5*smoothstep(.10,.0,abs(e-.55))*step(.35,fract((u.x+u.y)*1.6))*nr;vec2 g=min(abs(u-S*.333),abs(u-S*.667));s.albedo*=1.-.10*max(smoothstep(.12,0.,g.x),smoothstep(.12,0.,g.y));s.rough=.93;s.sss=.5;s.metal=0.;s.emissive=vec3(0.);s.normal=normalize(n+vec3(sl-.5)*.12*nr);}
if(vF.w>.785&&vF.w<.795){float r9=length(vUv);s.albedo=r9<.30?vCol:vec3(.022)*(1.+.5*sin(r9*160.));s.rough=.18;s.metal=0.;if(r9<.05)s.albedo=vec3(.6);}
{float g9=dot(s.albedo,vec3(.3,.59,.11));s.albedo=mix(s.albedo,vec3(g9),vS.z);}
s.emissive+=s.albedo*vS.y;
if(vS.x<.995){float d9=vnoise(P*1.7)*.55+vnoise(P*4.7)*.45,e9=vS.x*1.2-.1-d9;if(e9<0.)discard;s.emissive+=uEdge*smoothstep(.10,.0,e9)*.8;}`;
export class Body {
  constructor(G, key, make, n, edge) { const g = make(), v = value => ({ value }); this.G = G; this.key = key; this.n = n; this.b = Array.from({ length: n }, () => new THREE.Matrix4()); this.s = Array.from({ length: n }, () => new THREE.Vector4(1, 0, 0, 0)); this.edge = new THREE.Color(...edge);
    this.mat = toy({ gfx: G.gfx, mat: (k, f) => f() }, 'site-' + key, { attributes: 'in float aB;', varyings: 'vec4 vS;', uniformsGLSL: `uniform mat4 uB[${n}];uniform vec4 uS[${n}];` + HEAD, uniforms: { uB: v(this.b), uS: v(this.s), uEdge: v(this.edge), uFlip: v(0) }, vertex: VERT(n), extra: EXTRA, worn: .45, wind: 0 }); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; }
  static take(G, key, make, n, edge = [.3, .6, 1]) { const P = pools.get(key) || pools.set(key, []).get(key), b = P.pop() || new Body(G, key, make, n, edge); for (const s of b.s) s.set(1, 0, 0, 0); G.gfx.gScene.add(b.mesh); b.mesh.visible = true; b.free = false; return b; }
  give() { if (this.free) return; this.free = true; this.G.gfx.gScene.remove(this.mesh); pools.get(this.key).push(this); }
  show(at, r) { return this.mesh.visible = at.distanceTo(this.G.gfx.camera.position) < 130 && inView(at, r); }
  put(k, p, q, s = 1) { return this.b[k].compose(p, q, typeof s === 'number' ? S1.setScalar(s) : s); }
  hide(k) { this.b[k].makeScale(0, 0, 0); }
}
// Several toys make one geometry, each corner knowing its part: parts = [[part, toy => {...}], ...]
export function build(Toy, parts) { const t = new Toy(), own = []; for (const [k, f] of parts) { const a = t.size; t.at(null); f(t); for (let i = a; i < t.size; i++) own[i] = k; } t.at(null); const g = t.build(); g.setAttribute('aB', new THREE.Float32BufferAttribute(own, 1)); return g; }
export { v3, UP, Q as QS, M as MS };
