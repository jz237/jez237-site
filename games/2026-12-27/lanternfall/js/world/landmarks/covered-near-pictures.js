// The pictures in the room of the Forty Chairs: great dark frames in a row down both long walls, each under a cloth of its own. Some cloths have slipped from a corner, and then one sees a painted chair, and somebody under a sheet who sits in it.
import { Toy, V, clamp, lerp, hash, toy, cloth, linen, BRASS } from './covered-near-kit.js';
// A cloth over the upper edge of a frame W wide and H high, its middle at 0: it hangs in slack bows between the corners, its hem is uneven, and slip (0..1) is how far it has come down on the right. nu, nv: how fine
function veilOver(W, H, nu, nv, slip) {
  const g = { p: [], n: [], u: [], s: [], f: [], i: [] }, P = [], T = [], w = W + 1.5, top = H / 2 + .28;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, e = Math.abs(u * 2 - 1), drop = slip * H * .62 * Math.pow(u, 1.5), x = (u - .5) * w * (1 - slip * .16 * u * (1 - v * .4)), len = H * .78 * (1 + .12 * e * e * e - .10 * slip * u) + .45 * Math.sin(u * 7 + slip * 3), over = Math.min(1, v * nv / 1.6); // the first threads lie over the edge
    const bow = Math.sin(clamp((v - .02) * 1.05) * Math.PI) * (1 - e * e), pl = Math.sin(u * 31 + 2.1 * Math.sin(u * 5 + slip * 2) + v * 2.2 * (u - .5) * 4) * .5 + .5 * Math.sin(u * 17 + 1.3 + slip * 5), swag = Math.sin(v * 15 - e * e * 5.5 + slip * 4) * Math.exp(-v * 2.6) * (1 - e * e), deep = .10 + .42 * v;
    const y = top - drop - v * len - bow * .5, z = lerp(-.35, 1.02, over) + (pl * deep * .72 + swag * .42 + bow * .20) * over; P.push(V(x, y + (1 - over) * -.1, z)); T.push(V(x, y, lerp(-.35, 1.10, over)));
  }
  const at = (i, j) => P[clamp(i, 0, nu) + clamp(j, 0, nv) * (nu + 1)], A = V(), B = V(), C = V(), S = V();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = i + j * (nu + 1), p = P[k]; A.subVectors(at(i + 1, j), at(i - 1, j)); B.subVectors(at(i, j + 1), at(i, j - 1)); C.crossVectors(B, A).normalize(); if (C.z < 0) C.negate(); S.subVectors(T[k], p); g.p.push(p.x, p.y, p.z); g.n.push(C.x, C.y, C.z); g.u.push(i / nu * w, j / nv * H * .9); g.s.push(S.x, S.y, S.z); g.f.push(w, H * .9, j / nv * .8, clamp(S.z * 1.5, -1, 1)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; g.i.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); } return cloth(g);
}
// Where they hang: along the walls that look across the room (z), wherever the wall is flat behind the whole of one and no way comes in. sizes in metres; base: how high above the floor their lower edge is
function places(K, { W, H, base, pitch, most }) {
  const { G } = K, o0 = K.world(0, 0, 0), zp = V(...K.zone.pos).sub(o0), mx = K.world(1, 0, 0).sub(o0).dot(zp), mz = K.world(0, 0, 1).sub(o0).dot(zp), O = V(), D = V(), out = [], half = Math.floor(K.zone.rad[0] * .86 / pitch);
  for (const s of [-1, 1]) for (let i = -half; i <= half; i++) { const x = mx + i * pitch, y = base + H / 2, L = []; let ok = true; for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]]) { const X = x + a * (W / 2 + .8), Y = y + b * (H / 2 + .8); K.world(X, Y, mz, O); K.world(X, Y, mz + s, D).sub(O).normalize(); const d = G.world.raycast(O, D, 60); if (d < 0) { ok = false; break; } L.push(d); } if (!ok) continue; L.sort((a, b) => a - b); const z = mz + s * (L[0] - .15); if (L[6] - L[0] > 2.4 || K.lane(x, y, z) < W * .5 + 7.5) continue; out.push([x, y, z, s > 0 ? Math.PI : 0]); }
  return out.slice(0, most);
}
export function pictures(K, { W = 14, H = 19.5, base = 9, pitch = 18.5, most = 12 } = {}) {
  const low = K.gfx.quality === 'low', S = places(K, { W, H, base, pitch, most }), hung = (i, o) => { o.position.set(S[i][0], S[i][1], S[i][2]); o.rotation.y = S[i][3]; }; if (!S.length) return null;
  const hard = toy(K, 'pictures', { worn: .1, extra: /* glsl */`
if(k==40){ // what was painted: a dark room, a high chair, and somebody under a sheet
 vec2 u=vUv; float who=floor(vSeed*7.),br=vnoise(vec3(u.x*2.3,u.y*.7,who))*.6+vnoise(vec3(u*5.,who+3.))*.4,g=smoothstep(8.,1.,length(u-vec2(.5,1.))); vec3 c=mix(vec3(.075,.050,.032),vec3(.26,.155,.075),g*(.4+.7*br));
 float w=.62+.12*sin(who*2.); vec2 b=abs(u-vec2(0.,1.6))-vec2(2.35,4.6); float ch=max(b.x,b.y); vec2 h=u-vec2(0.,3.6+.3*sin(who)); float head=length(h*vec2(1.,.86))-1.15,body=max(abs(u.x)-(1.2+w*(2.6-u.y)*.42),max(u.y-3.0,-6.6-u.y)); float gh=min(head,body)-.35*vnoise(vec3(u*1.1,who+9.)); c=mix(c,vec3(.12,.050,.024)*(.7+.8*br),smoothstep(.06,-.06,ch)); float fold=.5+.5*sin(u.x*4.2+sin(u.y*.8+who)*1.6); c=mix(c,mix(vec3(.30,.26,.19),vec3(.60,.55,.43),fold*(.5+.5*br))*(.55+.5*smoothstep(-6.,3.,u.y)),smoothstep(.12,-.10,gh)); c=mix(c,vec3(.05,.03,.02),smoothstep(.05,-.05,ch-.05)*smoothstep(-.35,-.15,ch)*.8*step(0.,gh)); s.albedo=c*(.85+.3*br); s.rough=.34+.2*br; s.normal=normalize(n+grit*.05); }` }), t = new Toy(), w = W / 2, h = H / 2;
  t.ink([1, 1, 1], 40).sheet(1, 1, (u, v, o) => o.set((u - .5) * (W - 1.6), (v - .5) * (H - 1.6), .32), { uv: (u, v) => [(u - .5) * (W - 1.6), (v - .5) * (H - 1.6)] });
  for (const s of [-1, 1]) { t.ink([.115, .062, .034], 0, 0, 0, .2).box(s * (w - .55), 0, .45, 1.1, H, .9, .12).box(0, s * (h - .55), .45, W, 1.1, .9, .12); t.ink(BRASS, 3, 0, 0, .1).box(s * (w - 1.22), 0, .52, .30, H - 2.2, .55, .06).box(0, s * (h - 1.22), .52, W - 2.2, .30, .55, .06); }
  const N = S.length, slips = [.52, .08, .92, .26]; K.many(t.build(), hard, N, hung); const A = linen(K, 'pictures', { dye: 1, bright: [.62, .59, .52] }); A.away.set(0, 0, 3.2); A.do.w = -H / 2 - base + .2; A.late = .15;
  for (let q = 0; q < slips.length; q++) { const I = S.map((_, i) => i).filter(i => Math.floor(hash(i, 21) * 4) === q); if (I.length) K.many(veilOver(W, H, low ? 26 : 56, low ? 14 : 30, slips[q]), A.m, I.length, (i, o) => hung(I[i], o), { low: veilOver(W, H, 18, 9, slips[q]), moves: true, thin: true }); }
  for (const [x, y, z, a] of S) { const d = Math.cos(a) * .4; K.post([x - w + 2, y, z + d], [x + w - 2, y, z + d], 1.4); } return { hard, A };
}
