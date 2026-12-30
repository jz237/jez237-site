// Struck wood answers. A shot leaves a pale dent as broad as an arm is long, a ring runs out from it, splinters fly, and the whole body sounds; where the side has been mended there is only air behind it, and it answers hollow
import { THREE, M, V, clamp, hash } from './string-kit.js';
const PATCH = { x: -83.8, y: -32, z: 259, r: 9.5 }, A = V(), N = V(), P = V(), Q = new THREE.Quaternion(), Z = V(0, 0, 1), S = V(), X = new THREE.Matrix4(), PALE = [.85, .62, .36];
// what stands there: 0 dust, stone, nothing of ours · 1 plate or ribs · 2 something a mesh covers, whose skin lies further out than the volume · 3 the patch
export function woodAt(p) {
  if (Math.hypot(p.x - PATCH.x, p.y - PATCH.y, p.z - PATCH.z) < PATCH.r) return 3; const ax = Math.abs(p.x);
  if (ax < 46 && p.y > 3 && Math.abs(p.z - 70) < 8 || ax < 30 && p.y > 5 && p.z > 149 && p.z < 266 || ax < 62 && p.z < -8 && p.z > -326 && p.y > -30 && (p.y > 12 || p.z < -140 && (ax < 18 || p.z < -238 && Math.abs(p.y - 8) < 11))) return 2;
  if (p.x > 168 && p.x < 240 && Math.abs(p.z + 27) < 230) { const t = clamp((p.z + 235) / 415), x = 232 - 56 * t; if (Math.hypot(p.x - x, p.y + 6 - 2 * t) < 6.5) return 2; }
  const b = M.body(p.x, p.z); return b > -1.5 && p.y > -61 && (b < 6.5 || Math.abs(p.y - M.wood(p.x, p.z)) < 1.2 || Math.abs(p.y - M.wood(p.x, p.z) + 8) < 1.4) ? 1 : 0;
}
export function answers(K, n) {
  const { G, gfx } = K, geo = new THREE.CircleGeometry(1, 14), age = new Float32Array(n).fill(-99), at = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); at.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aT', at);
  const mat = K.mat('dent', () => gfx.gMaterial({ name: 'string-dent', attributes: 'in vec2 aT;', varyings: 'vec3 vD', vertex: 'vD=vec3(uv-.5,aT.x);', surface: 'float r=length(vD.xy)*2.,a=atan(vD.y,vD.x),e=r+.22*(vnoise(vec3(vD.xy*7.,vD.z*17.))-.5)+.16*pow(abs(sin(a*2.+vD.z*9.)),6.);if(e>.86||vD.z<0.)discard;float g=vnoise(vec3(vD.x*34.+vD.z*7.,vD.y*3.5,vD.z*5.)),pit=smoothstep(.62,.0,e);s.albedo=mix(vec3(.78,.56,.31),vec3(.36,.20,.09),clamp(g*.75+pit*.35-.1,0.,1.));s.rough=.9;vec3 t=normalize(dFdx(vPos)*dFdy(vD.y)-dFdy(vPos)*dFdx(vD.y)+1e-5),b=cross(s.normal,t);s.normal=normalize(s.normal-(t*vD.x+b*vD.y)*1.5*smoothstep(.9,.4,e)*(.6+g*.8));' }));
  const mesh = K.add(new THREE.InstancedMesh(geo, mat, n), { keep: true, moves: true }); mesh.count = 0; mesh.frustumCulled = false; mesh.position.copy(K.at).negate();
  let cur = G.noise ? G.noise.n : 0, next = 0, last = -9, rang = -9, knock = -9; const calm = () => G.save?.settings?.reducedFlash;
  const hit = e => {
    if (e.kind !== 'hit' && e.kind !== 'blast' || G.time - last < .07) return; P.copy(e.pos); const w = woodAt(P); if (!w) return; last = G.time; G.world.normal(P, N); if (N.lengthSq() < .5) return; const big = e.kind === 'blast', r = big ? 1.9 : .75 + .45 * hash(next, 3);
    // a stream of shots on one spot makes one dent larger and not a heap of them
    let i = -1; for (let q = 0; q < mesh.count; q++) { X.fromArray(mesh.instanceMatrix.array, q * 16); if (A.setFromMatrixPosition(X).distanceToSquared(P) < 1.4) { i = q; break; } } const fresh = i < 0; if (fresh) { i = next++ % n; mesh.count = Math.min(n, next); }
    A.copy(P).addScaledVector(N, w === 2 ? .80 : .22); Q.setFromUnitVectors(Z, N); if (fresh) { X.compose(A, Q, S.setScalar(r)); X.toArray(mesh.instanceMatrix.array, i * 16); mesh.instanceMatrix.needsUpdate = true; at.array[i * 2] = hash(next, 5); at.needsUpdate = true; age[i] = G.time; }
    if (!calm() || fresh) G.fx.ring?.(A, N, [.30, .17, .07], big ? 9 : 3.4, .5); G.fx.debris?.(A, big ? 7 : 2, big ? 11 : 6, PALE, N);
    if (w === 3) { if (G.time - knock > .22) { knock = G.time; G.audio?.play?.('wood-hollow', { pos: A, gain: .8, rate: .94 + .12 * hash(next, 6) }); } } else if (G.time - rang > .32) { rang = G.time; G.audio?.play?.('wood-ring', { pos: A, gain: big ? .9 : .42, rate: (w === 2 ? 1.12 : .94) + .10 * hash(next, 7) }); }
  };
  return { update() { if (G.noise && G.noise.n !== cur) cur = G.noise.read(cur, hit); } };
}
