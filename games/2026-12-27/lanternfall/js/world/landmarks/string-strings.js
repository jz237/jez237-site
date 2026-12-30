// The four strings, from the bridge to the nut. STAND-IN that swings, sounds and shines; package B1 makes them hear the ship and the shots.
// G.strings: sound(i, k) sets string i (0 lowest .. 3) swinging, k 0..1, and is heard · light(i, k) lets it glow · pos(i, t, out) a place on it, t 0 at the bridge .. 1 at the nut · amp, lit: what they are at now
// Bounds: x -15..15, y 21..89, z -222..70
import { THREE, M, put, casts, stub, V, TAU, clamp } from './string-kit.js';
const R = [.80, .60, .45, .35], NAMES = ['cello-c', 'cello-g', 'cello-d', 'cello-a'];
export const strings = stub('string-strings', [1, 4000], K => {
  const { G, gfx } = K, amp = new THREE.Vector4(), lit = new THREE.Vector4(), get = (v, i) => v.getComponent(i), p = [], n = [], u = [], c = [], ix = [], SEG = 60, SIDE = 6;
  for (let i = 0; i < 4; i++) { const a = V(...M.string(i, 0)), b = V(...M.string(i, 1)), d = b.clone().sub(a).normalize(), s = V().crossVectors(d, V(0, 1, 0)).normalize(), t = V().crossVectors(s, d), base = p.length / 3; for (let j = 0; j <= SEG; j++) for (let q = 0; q <= SIDE; q++) { const w = q / SIDE * TAU, m = a.clone().lerp(b, j / SEG), e = s.clone().multiplyScalar(Math.cos(w)).addScaledVector(t, Math.sin(w)); p.push(m.x, m.y, m.z); n.push(e.x, e.y, e.z); u.push(j / SEG, i); c.push(R[i], 0, 0); } for (let j = 0; j < SEG; j++) for (let q = 0; q < SIDE; q++) { const o = base + j * (SIDE + 1) + q; ix.push(o, o + SIDE + 1, o + 1, o + 1, o + SIDE + 1, o + SIDE + 2); } }
  const geo = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); geo.setIndex(ix);
  // never thinner than a pixel, or it would crawl; the swing is widest in the middle
  const mat = K.mat('gut', () => gfx.gMaterial({ name: 'string-gut', defines: { HAS_COLOR: 1 }, uniforms: { uAmp: amp, uLit: lit }, uniformsGLSL: 'uniform vec4 uAmp,uLit;', varyings: 'vec2 vQ', vertex: `int i=int(uv.y+.5);float a=uAmp[i],q=sin(uv.x*3.14159),r=color.r,ds=distance((modelMatrix*vec4(pos,1.)).xyz,uEye);r=max(r,ds*.00115);pos+=nrm*r+vec3(sin(uTime*(38.+9.*uv.y)),.35*cos(uTime*(38.+9.*uv.y)),0.)*q*a*1.6;vQ=vec2(uLit[i],r);`,
    surface: `float w=.5+.5*sin(vUv.x*292.*9.),fine=1.-smoothstep(40.,90.,vDepth);vec3 c=vUv.y<1.5?vec3(.78,.62,.44):vec3(.86,.80,.70);s.albedo=c*mix(.8,.62+.38*w,fine);s.metal=vUv.y<1.5?.85:.35;s.rough=.30;s.normal=normalize(s.normal+vec3(0.,0.,(w-.5)*.6*fine));s.emissive+=vec3(1.,.62,.24)*vQ.x*2.2;` }));
  const mesh = casts(K, put(K, geo, mat, { keep: true })); mesh.frustumCulled = false;
  const api = { amp, lit, pos: (i, t, out = V()) => out.set(...M.string(i, clamp(t))), sound(i, k = 1) { amp.setComponent(i, Math.max(get(amp, i), k)); G.audio?.play?.(NAMES[i], { pos: api.pos(i, .3, V()), gain: .4 + .6 * k }); G.events?.emit?.('string', { i, k }); }, light(i, k) { lit.setComponent(i, k); } };
  G.strings = api; return { update(dt) { for (let i = 0; i < 4; i++) amp.setComponent(i, get(amp, i) * Math.exp(-.9 * dt)); }, dispose() { if (G.strings === api) G.strings = null; } };
});
