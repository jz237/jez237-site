// What the far rooms of the Almanac share: the toy box of the near rooms of The First Bell, one way of asking what time of year it is at any point of a room, snow, moss and fallen leaves for whatever lies on its back,
// and a painted sky for each of the four seasons. A room is never built anew when the year turns: everything here reads two sets of weights and a front that runs out from the middle.
import { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, lump, place, frame, spline, toy, live, strike, freeAt, mix, PAINT, WOOD, PLUSH, GOLD, PANE, TILE, STONE, WOOL, GLAZE, LAMP, TURF, CRAG, GEM, PAPER, GRIT } from './firstbell-near-kit.js';
import { shell, veil, clearBehind } from './firstbell-shell.js'; import { sky, DAY_GLSL, SKY_GLSL, yearInto } from './almanac-near-kit.js';
export { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, lump, place, frame, spline, toy, live, strike, freeAt, mix, PAINT, WOOD, PLUSH, GOLD, PANE, TILE, STONE, WOOL, GLAZE, LAMP, TURF, CRAG, GEM, PAPER, GRIT, shell, veil, clearBehind, sky, yearInto };
export const DAY = DAY_GLSL.replace('uniform vec4 uYear;', ''), OPEN = SKY_GLSL; // it gives almDay, almL, almSun, almSky, almCloud and almSkyCol, all explained in almanac-near-kit.js
export const glsl3 = c => `vec3(${c.map(v => v.toFixed(4)).join()})`, calm = K => !!K.G.save?.settings?.reducedFlash, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// ---- the year. w: how much of each season there is in the room as a whole; step() reads the room's season, once a frame. Hand `uniforms` to every material of the room
export function year(K) {
  const q = K.season(), one = (v, k) => v.set(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0, k === 3 ? 1 : 0), R = K.zone.rad;
  const Y = { w: [0, 0, 0, 0], k: -1, from: -1, t: 1, uniforms: { uYrA: { value: new THREE.Vector4() }, uYrB: { value: new THREE.Vector4() }, uYrT: { value: 1 }, uYrM: { value: new THREE.Vector4(K.at.x, K.at.y, K.at.z, Math.max(...R)) } },
    step() { if (Y.k !== q.k || Y.from !== q.from) { Y.k = q.k; Y.from = q.from; one(Y.uniforms.uYrA.value, q.from); one(Y.uniforms.uYrB.value, q.k); } Y.t = q.t; Y.uniforms.uYrT.value = q.t; for (let i = 0; i < 4; i++) Y.w[i] = 0; Y.w[q.from] += 1 - q.t; Y.w[q.k] += q.t; return Y; } }; return Y.step();
}
export const YEARS = 'uniform vec4 uYrA,uYrB,uYrM; uniform float uYrT; ';
// yearAt(place in the world) -> the weights of winter, spring, summer and autumn there. The change runs out from the middle, with a ragged edge
export const YEAR = /* glsl */`
vec4 yearAt(vec3 w){ if(uYrT>=1.)return uYrB; float d=distance(w,uYrM.xyz)/uYrM.w+(vnoise(w*.35)-.5)*.16; return mix(uYrA,uYrB,smoothstep(0.,.28,uYrT*1.5-d-.02)); }
float yearEdge(vec3 w){ if(uYrT>=1.)return 0.; float x=(uYrT*1.5-distance(w,uYrM.xyz)/uYrM.w-.10)/.10; return exp(-x*x); }
`;
// What the season leaves on whatever lies on its back: snow, a breath of green, leaves. In scope as in the toy's `extra`: s, P, q1..q3. up: how flat a thing has to lie
export const lying = ({ up = .35, snow = 1, moss = .5, leaf = .8 } = {}) => /* glsl */`
{ vec4 Y=yearAt(vPos); float fl=s.normal.y+(q2-.5)*.30;
 if(Y.x>.01){ float w=smoothstep(${up.toFixed(2)},${(up + .22).toFixed(2)},fl)*smoothstep(.12,.40,Y.x)*${snow.toFixed(2)}; s.albedo=mix(s.albedo,vec3(.80,.86,.94)*(.86+.18*q3),w); s.metal*=1.-w; s.rough=mix(s.rough,.85,w); s.sss=max(s.sss,.5*w); s.emissive*=1.-w; s.normal=normalize(s.normal+vec3(0.,.5*w,0.)); }
 if(Y.y>.01){ float w=smoothstep(.62,.80,vfbm(P*.8+3.)+.30*fl)*Y.y*${moss.toFixed(2)}; s.albedo=mix(s.albedo,vec3(.17,.34,.07)*(.7+.6*q3),w); s.metal*=1.-w; s.rough=mix(s.rough,.95,w); }
 if(Y.w>.01){ vec3 c=vPos*1.5; vec2 i=floor(c.xz),f=fract(c.xz)-.5; float h=h12(i),a=h*6.28; f+=(vec2(h12(i+3.),h12(i+7.))-.5)*.5; f=mat2(cos(a),sin(a),-sin(a),cos(a))*f; float lf=smoothstep(.02,-.02,length(f*vec2(1.,2.1))-.30-.05*sin(f.x*30.))*step(.42,h)*smoothstep(.55,.75,s.normal.y)*Y.w*${leaf.toFixed(2)}; s.albedo=mix(s.albedo,mix(vec3(.52,.13,.03),vec3(.78,.44,.07),h12(i+9.)),lf); s.metal*=1.-lf; s.rough=mix(s.rough,.7,lf); }
 float e=yearEdge(vPos); s.emissive+=mix(vec3(.6,.8,1.),vec3(1.,.8,.4),uYrB.z+uYrB.w)*e*.5; }`;
// The toy box's one matter, with the year on it
// sun: it stands in the daylight of this hollow, so much of which comes through it from behind; open: GLSL, how much of the sky a place sees
export const kept = (K, key, Y, { lie = {}, extra = '', uniforms = {}, uniformsGLSL = '', head = '', sun = -1, open = '1.', ...o } = {}) => toy(K, key, { worn: .7, ...o, uniforms: { ...Y.uniforms, ...uniforms }, uniformsGLSL: YEARS + uniformsGLSL, head: YEAR + (sun >= 0 ? DAY : '') + head, extra: (lie ? lying(lie) : '') + extra + (sun >= 0 ? `{ vec4 w4=yearAt(vPos); s.emissive+=almDay(s.albedo*(1.-.6*s.metal),s.normal,vPos,w4,max(s.sss,.0)*${sun.toFixed(2)},${open}); }` : '') });
// ---- a lining of any shape ---- at(u, v, o) gives its points, wrap: its sides meet. Like shell(): it opens where a way begins and where the rock behind it is gone; the rock it hides is not drawn. behind(x, y, z): is that place hidden?
// surface: GLSL that fills `s` from: P (metres from the middle), q (u, v), o (outward), hole, lip, way, n, nv, Y (the year here). tear: GLSL added to the edge of a hole, so that planks break like planks
const O = V(), D = V();
export function lining(K, key, { nu, nv, at, wrap = false, out = null, deep = 9, probe = 1.4, rag = .5, open = 6.6, tear = '', surface, uniforms = {}, uniformsGLSL = '', head = '', behind = null, lane = 13, Y, skip = null, keep = false, vertex = '', edge = 'vec3(1.,.40,.10)' }) {
  const p = [], uv = [], I = [], w = nu + 1, o = V(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { at(i / nu, j / nv, o); p.push(o.x, o.y, o.z); uv.push(i / nu, j / nv); if (i && j && !(skip && skip((i - .5) / nu, (j - .5) / nv))) { const n = i + j * w; I.push(n - w - 1, n - w, n, n - w - 1, n, n - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, n = p.length / 3; if (wrap) for (let j = 0; j <= nv; j++) { const a = j * w, b = a + nu; o.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, o.x, o.y, o.z); N.setXYZ(b, o.x, o.y, o.z); }
  const A = new Float32Array(n * 4), W = new Float32Array(n), yaw = (K.p.yaw || 0) * Math.PI / 180, up = V(0, 1, 0), gap = []; for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; o.set(N.getX(i), N.getY(i), N.getZ(i)); if (out) out(x, y, z, o); else if (o.x * x + o.y * y + o.z * z < 0) o.negate(); N.setXYZ(i, -o.x, -o.y, -o.z); const t = K.G.world.raycast(K.world(x, y, z, O), D.copy(o).applyAxisAngle(up, yaw), deep + 1); gap.push(t < 0 ? deep + 1 : t); A.set([o.x, o.y, o.z, 0], i * 4); W[i] = K.lane(x, y, z); }
  const med = [...gap].sort((a, b) => a - b)[n >> 1]; for (let i = 0; i < n; i++) A[i * 4 + 3] = (gap[i] > deep ? med : gap[i]) + probe; g.setAttribute('aOut', new THREE.BufferAttribute(A, 4)); g.setAttribute('aWay', new THREE.BufferAttribute(W, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.lining = true;
  const T = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(yaw)), m = K.mat('lining-' + key, () => K.gfx.gMaterial({ name: 'alm-' + key, side: THREE.DoubleSide, attributes: 'in vec4 aOut; in float aWay;', varyings: 'vec3 vO; float vWay;', uniformsGLSL: 'uniform mat3 uTurn;' + YEARS + uniformsGLSL, uniforms: { uTurn: { value: T }, ...Y.uniforms, ...uniforms }, vertex: 'vO=uTurn*aOut.xyz*aOut.w;vWay=aWay;' + vertex, head: YEAR + DAY + head, surface: /* glsl */`
vec2 q=vUv; vec3 P=vObj,o=normalize(vO); float hole=max(sdf(vPos+vO),${open.toFixed(1)}-vWay)+(vnoise(vPos*1.1)-.5)*${(rag * 1.4).toFixed(2)}+(vnoise(vPos*3.7)-.5)*${(rag * .6).toFixed(2)}; ${tear} if(hole>.1)discard; float lip=smoothstep(-1.1,.1,hole),way=smoothstep(17.,14.,vWay); vec3 n=s.normal; float nv=sat(dot(n,V)); vec4 Y=yearAt(vPos); s.rough=.9;
${surface}
{ float hot=smoothstep(.45,1.,lip)*smoothstep(17.,24.,vWay); s.albedo*=1.-.8*hot; s.emissive=mix(s.emissive,${edge}*(.5+.6*vnoise(vPos*2.3+uTime*.4)),hot*hot*.8); float e=yearEdge(vPos); s.emissive+=mix(vec3(.6,.8,1.),vec3(1.,.8,.4),uYrB.z+uYrB.w)*e*.4; }` }));
  const mesh = K.mesh(g, m, { keep }); if (behind) clearBehind(K, mesh, behind, { lane }); return Object.assign(mesh, { mat: m });
}
// The ship's place in the metres of the landmark (o is filled)
export const shipIn = (K, o) => { const p = K.G.player.pos, a = (K.p.yaw || 0) * Math.PI / 180, x = p.x - K.at.x, z = p.z - K.at.z, c = Math.cos(a), s = Math.sin(a); return o.set(x * c - z * s, p.y - K.at.y, x * s + z * c); };
// A place of the world in the landmark's metres
export const inside = (K, q) => { const a = (K.p.yaw || 0) * Math.PI / 180, x = q[0] - K.at.x, z = q[2] - K.at.z, c = Math.cos(a), s = Math.sin(a); return V(x * c - z * s, q[1] - K.at.y, x * s + z * c); };
// The ways that lead into this room, as lines in the landmark's metres: [{ pts, r, kind }] with the points going outward from the middle
export const waysOf = K => { const id = K.zone.id; return K.level.edges.filter(e => e.a === id || e.b === id).map(e => ({ r: e.r, kind: e.kind, pts: (e.a === id ? e.pts : [...e.pts].reverse()).map(q => inside(K, q)) })); };
export const chimeOf = K => { const L = K.level.chimes, p = K.zone.pos; let i = -1; L.forEach((c, k) => { if (Math.hypot(c.pos[0] - p[0], c.pos[1] - p[1], c.pos[2] - p[2]) < 12) i = k; }); return () => i < 0 ? null : K.G.director?.chimes?.[i] || null; };
