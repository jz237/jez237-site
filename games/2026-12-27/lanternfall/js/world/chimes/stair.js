// The Mirror Stair: a tuning fork of silver, a tall looking-glass, and beyond it the fork's reflection, which has no silver to it at all, only an edge of light. Strike one and the other answers first.
// The gate is a folding screen of mirrors that shuts itself up leaf on leaf; the wells are dark lanterns with every shutter thrown open round a candle.
import { make, V, TAU, at, along, around, skirt, rng, lerp } from './kit.js'; import { metal, plain } from './matter.js';
const SILVER = [0, .45, 0], EDGE = [0, 1, 0], GILT = [1, .9, 0], LIGHT = [0, 1, 1], GLASS = [2, 0, 0], GHOST = [3, 0, 0], IRON = [4, .3, 0];
// old looking-glass, and it is true: the look goes on from it along the mirrored line until it meets rock, and brings back what light lies there, with the seams of the passages in it. Spotted where the silver has gone; the charge climbs the bevel
const mirror = `
float nv=sat(dot(n,V)),fr=pow(1.-nv,4.),far=smoothstep(8.,30.,vDepth); vec3 N=normalize(n+(vec3(vnoise(P*.8),vnoise(P*.8+4.),vnoise(P*.8+9.))-.5)*.05),R=reflect(-V,N); float sp=smoothstep(.58,.74,vfbm(P*1.3)+.12*vnoise(P*9.)); float mt=.8; for(int i=0;i<16;i++){float d=sdf(vPos+R*mt); if(d<.18||mt>90.)break; mt+=max(d*.92,.3);} vec3 hp=vPos+R*mt,hn=sdfN(hp); if(dot(hn,R)>0.)hn=-hn; vec3 fc=floor(hp/6.5+vnoise(hp*.09)*1.4); float hk=h13(fc),sq=pow(1.-sat(dot(-R,hn)),2.); vec3 bk=giAt(hp+hn*1.6)*(.45+.75*hk)*(.75+.5*vnoise(hp*1.3))+giAt(hp-R*5.)*sq*.45; vec3 cl=fract(hp/6.5+vnoise(hp*.09)*1.4); float sm=min(min(min(cl.x,1.-cl.x),min(cl.y,1.-cl.y)),min(cl.z,1.-cl.z)); bk+=uGlow2*smoothstep(.030,.0,sm)*.55*exp(-mt*.03)*(.7+.6*uBeat); s.albedo=mix(vec3(.02,.018,.03),vec3(.10,.085,.075),sp); s.rough=mix(.06,.6,sp); s.normal=N; s.metal=0.; // one line cut into it all round, a finger from the edge
float me=pow(nv,300.)*2.5+pow(nv,40.)*.12; s.emissive+=(bk*vec3(.94,.96,1.)*(1.15-sp*.8)+vec3(1.,.72,.40)*me*smoothstep(2.,7.,vDepth)*exp(-vDepth*.03))+hue*(e*.8+.03+.10*fr)*min(lit+wake*.12,3.);`;
// what is only a reflection: nothing in the middle, everything at the edge
const ghost = `
float nv=sat(dot(n,V)),fr=pow(1.-nv,2.2),dr=vnoise(P*1.2+vec3(0.,-uTime*.5,0.)),ln=smoothstep(.62,.80,vnoise(P*vec3(3.,.5,3.)+vec3(0.,uTime*.3,0.))); vec3 rd=refract(-V,n,.75); s.albedo=vec3(.012,.010,.020); s.rough=.05; s.sss=.6; s.metal=0.; s.emissive+=giAt(vPos+rd*4.)*(.06+.5*fr)+mix(hue,vec3(.80,.80,1.),.35)*(fr*(.45+.5*dr)+ln*.25*nv+.02)*(.34+.9*wake+.75*min(lit,3.));`;
const matters = [metal({ base: [.84, .85, .93], pat: [.16, .15, .22], age: .12, dust: .35, shine: .09 }), metal({ base: [1, .70, .30], pat: [.12, .07, .05], age: .4, dust: .7 }), mirror, ghost, plain({ a: [.012, .012, .016], b: [.050, .048, .060], sss: 0 })];
// a tuning fork at x; f = 1 is the thing itself, -1 the thing in the glass, turned the other way about
function fork(s, x, f) {
  const real = f > 0, A = real ? SILVER : GHOST, B = real ? EDGE : GHOST, C = real ? GILT : GHOST, w = .56, y0 = -1.5, y1 = 6.7, N = 22;
  for (const e of [1, -1]) s.grid(12, N, (u, v) => { // each prong runs out of the bend and up; it is thicker at the end, as forks are
    const a = -u * TAU, t = v, bend = Math.min(1, t / .16), g = bend * Math.PI / 2, cx = e * w * Math.sin(g), cy = t < .16 ? y0 + w * (1 - Math.cos(g)) : lerp(y0 + w, y1, (t - .16) / .84), k = .20 + .05 * t, c = Math.cos(a), z = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(z)) ** .72, nx = t < .16 ? Math.cos(Math.PI / 2 - g) : 1, ny = t < .16 ? -Math.sin(Math.PI / 2 - g) * e : 0, p = V(x + cx + c * k * q * nx, cy + c * k * q * ny, z * k * 1.25 * q); p.m = [t * t, e, real ? 0 : 1, 1]; return { p, c: real && Math.abs(Math.abs(c) - Math.abs(z)) < .3 ? B : real && t > .40 && t < .62 && c * e < -.6 ? LIGHT : A }; }, { flip: false });
  for (const e of [1, -1]) s.put(at(x + e * w, y1 - .02, 0), o => { o.box(.50, .16, .60, at(0, .05, 0), B, .8); }, [1, e, real ? 0 : 1, 1]);
  s.put(at(x, 0, 0), o => o.turn([[0, -5.6], [.20, -5.5], [.24, -5.2], [.15, -4.9], [.17, -3.2], [.30, -2.95], [.34, -2.75], [.26, -2.55], [.20, -2.3], [.22, -1.8], [.34, -1.5], [.30, -1.2], [0, -1.1]], 14, v => v > .42 && v < .62 ? C : B));
}
const wing = (x, R = 1.045) => Math.sqrt(Math.max(.0004, R * R - x * x)), LEAF = 1.12 / 3;
export default {
  matters, deep: 1.15,
  // the prongs shiver in and out together; the reflection starts a little early and stops a little late
  bodyMove: 'if(aM.w>.5){float w=k*.22+min(blaze,1.6)+aM.z*(k*.25+.10*min(blaze,1.)); pos.x+=sin(t*37.+aM.z*1.3)*.13*w*aM.x*aM.y; pos.x+=aM.z*sin(t*.9+pos.y*.7)*.03; }',
  body: () => make(s => {
    fork(s, 1.36, 1); fork(s, -1.36, -1);
    // the glass between them: a long oval on edge, bevelled, in a silver frame with a crest
    const oy = 1.35, H = 5.0, W = 1.02, P = (a, q, x) => V(x, oy + Math.sin(a) * H * q, Math.cos(a) * W * q); for (const f of [1, -1]) { s.grid(40, 4, (u, v) => ({ p: P(-u * TAU, Math.max(.001, v * .90), f * .10), c: GLASS }), { flip: f < 0 }); s.grid(40, 1, (u, v) => ({ p: P(-u * TAU, lerp(.90, .985, v), f * lerp(.10, .03, v)), c: [2, 1, 0] }), { flip: f < 0 }); }
    const rim = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU; rim.push(P(a, 1.02, 0)); } s.bar(rim, .13, 8, (v, u) => [0, .35 + .65 * Math.abs(Math.cos(u * TAU)), 0], { seg: 66, squash: 1.35, up: V(1, 0, 0) }); for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU; s.put(along(P(a, 1.045, 0), V(0, Math.sin(a) * W, Math.cos(a) * H).normalize()), o => o.turn([[0, 0], [.10, .02], [.13, .12], [.06, .24], [0, .30]], 6, i % 2 ? EDGE : GILT)); }
    s.put(at(0, oy + H, 0), o => { o.turn([[.30, 0], [.34, .10], [.18, .22], [.12, .40], [.20, .52], [.11, .66], [0, .95]], 10, v => v > .5 ? GILT : EDGE); for (const e of [1, -1]) o.bar([V(0, .05, e * .15), V(0, .30, e * .55), V(0, .05, e * .95), V(0, -.35, e * .85), V(0, -.32, e * .60), V(0, -.10, e * .62)], v => .075 * (1 - v * .6), 6, EDGE, { seg: 14 }); });
    // one bracket carries all three
    for (const e of [1, -1]) s.bar([V(0, -5.7, 0), V(e * .7, -6.1, 0), V(e * 1.30, -5.95, 0), V(e * 1.36, -5.45, 0)], v => .20 - .05 * v, 9, e > 0 ? EDGE : GHOST, { seg: 14 }); s.turn([[0, -7.7], [.05, -7.35], [.16, -7.0], [.13, -6.8], [.34, -6.5], [.46, -6.2], [.40, -5.85], [.22, -5.5], [.26, -5.0], [.36, -4.6], [.20, -4.2], [.24, -3.75], [0, -3.6]], 16, v => v > .30 && v < .38 ? LIGHT : v > .5 && v < .6 ? GILT : EDGE);
  }),
  // two hoops, one of silver, one of nothing much, a hand apart, held by little keys
  ring: () => make(s => { s.rim([[.995, .035], [1.015, .030], [1.022, .048], [1.012, .066], [.995, .062], [.985, .048]], 64, i => i === 5 ? LIGHT : EDGE); s.rim([[.995, -.062], [1.012, -.066], [1.022, -.048], [1.015, -.030], [.995, -.035], [.985, -.048]], 64, GHOST); around(12, (i, a) => { const p = V(Math.cos(a), 0, Math.sin(a)); s.put(at(p.x, 0, p.z, 0, -a), o => { o.bar([V(.005, -.05, 0), V(.030, 0, 0), V(.005, .05, 0)], .007, 5, EDGE, { seg: 5 }); if (i % 3 === 0) for (const e of [1, -1]) o.prism(V(.012, e * .06, 0), V(.2, e, 0), e > 0 ? .20 : .24, .030, .022, { tip: .5, sides: 4, flat: .4 }); }); }); }),
  // a cut stone that is silver to its waist and glass below
  heart: () => make(s => { const g = (y, q, c0, c1) => s.grid(8, 1, (u, v) => { const a = -(u + (v ? q[2] : q[1])) * TAU, R = v ? q[0][1] : q[0][0]; return { p: V(Math.cos(a) * R, v ? y[1] : y[0], Math.sin(a) * R), c: v ? c1 : c0 }; }, { flat: true }); g([.10, .55], [[.92, .66], 0, .0625], GLASS, GLASS); g([.55, 1.25], [[.66, .02], .0625, .0625], GLASS, [2, 1, 0]); g([.55 - 1.10, -.10], [[.66, .92], .0625, 0], GHOST, GHOST); g([-1.25, -.55], [[.02, .66], .0625, .0625], GHOST, GHOST); s.rim([[.90, -.10], [1.02, -.09], [1.06, 0], [1.02, .09], [.90, .10], [.86, 0]], 32, i => i === 2 || i === 1 ? LIGHT : EDGE); }),
  mote: () => make(s => { for (const [x, c] of [[.12, EDGE], [-.12, GHOST]]) { for (const e of [1, -1]) s.bar([V(x, -.10, 0), V(x + e * .05, -.06, 0), V(x + e * .06, .12, 0), V(x + e * .06, .36, 0)], .020, 5, c, { seg: 8 }); s.bar([V(x, -.40, 0), V(x, -.25, 0), V(x, -.10, 0)], .020, 5, c, { seg: 3 }); } }),
  poses: { heart: (o, t, k, E) => E.set(.10 * Math.sin(t * .8), o.yaw + o.spin * .8, 0) },
  wake(G, o) { G.fx.shards?.(o.pos, 14, [.80, .80, 1], 8); }, sing(G, o) { G.fx.shards?.(o.pos, 26, [.86, .84, 1], 13); },
  basin: () => make(s => {
    s.rim([[1.24, -.55], [1.24, -.06], [1.30, .0], [1.30, .06], [1.20, .10], [1.02, .10], [.96, .02], [.92, -.4]], 8, i => i === 3 || i === 2 ? [1, .7, 0] : i === 4 ? LIGHT : IRON, { flat: true, a0: TAU / 16, a1: TAU + TAU / 16 });
    around(8, (i, a, M) => { s.put(M, o => { // a shutter thrown open, pierced with a star; and a post with a knob between each two
      const lean = 1.05, P = (y, q, z) => V(1.24 + Math.sin(lean) * q + y * Math.cos(lean), .08 + Math.cos(lean) * q - y * Math.sin(lean), z); for (const f of [0, 1]) o.grid(6, 5, (u, v) => { const z = (u - .5) * .74 * (1 - .22 * v); return { p: P(f ? .018 : -.018, v * .46, z), c: f ? IRON : [4, .8, 0] }; }, { flip: !f }); o.bar([P(0, 0, -.37), P(0, .46, -.29), P(0, .52, 0), P(0, .46, .29), P(0, 0, .37)], .016, 5, [1, .8, 0], { seg: 14 }); for (let k = 0; k < 5; k++) { const g = k / 5 * TAU; o.prism(P(-.022, .24, 0), P(0, .24 + Math.cos(g) * .13, Math.sin(g) * .13).sub(P(0, .24, 0)), .13, .018, .012, { tip: .6, sides: 4 }); } }); });
    around(8, (i, a, M) => s.put(M, o => o.put(at(1.27, .02, 0), q => q.turn([[.06, -.4], [.055, .10], [.075, .13], [.045, .17], [.075, .23], [.05, .29], [0, .32]], 8, v => v > .5 ? [1, 1, 0] : IRON))), TAU / 16);
  }),
  gate: {
    // six leaves, three a side, hinged to one another: they shut up like a fan of cards into the frame
    move: 'float o=ez(open,.15); float th=o*1.50,sg=aM.x<0.?-1.:1.; vec3 q=vec3(aM.x,0.,0.); float c=1.12-(aM.y+.5)*.37333*cos(th); RIG(rotA(vec3(0.,0.,1.),sg*aM.z*th),q,vec3(sg*c-aM.x,0.,0.))',
    shape: () => make(s => {
      skirt(s, [4, .2, 0], { lump: .05 }); s.rim([[.955, -.10], [.99, -.16], [1.05, -.15], [1.08, -.19], [1.13, -.12], [1.13, .12], [1.08, .19], [1.05, .15], [.99, .16], [.955, .10], [.93, .03], [.93, -.03]], 80, i => i === 10 ? LIGHT : i % 3 === 1 ? EDGE : i % 3 ? SILVER : [1, .8, 0]); around(24, (i, a) => { for (const e of [1, -1]) s.put(at(Math.cos(a) * 1.045, e * .165, Math.sin(a) * 1.045, 0, -a), o => o.ball(V(), i % 6 ? .026 : .050, i % 6 ? EDGE : [1, 1, 0], 8, 6)); });
      for (const sg of [1, -1]) for (let j = 0; j < 3; j++) {
        const x1 = 1.12 - j * LEAF, x0 = x1 - LEAF, cx = (x0 + x1) / 2, m = [sg * cx, j, j % 2 ? 1 : -1, 1], Z = x => Math.min(1.05, wing(Math.min(1.03, x))), L = (u, v, y, i = 0) => { const x = lerp(x0 + i, Math.min(x1 - i, 1.04 - i), u), z = (Z(x) - i) * (v * 2 - 1), p = V(sg * x, y, z); p.m = m; return p; };
        for (const f of [1, -1]) { s.grid(6, 14, (u, v) => ({ p: L(u, v, f * .018, .030), c: GLASS }), { flip: (f > 0) !== (sg > 0) }); for (const v0 of [0, 1]) s.grid(6, 1, (u, v) => { const a = L(u, v0, f * .018, .030), b = L(u, v0, f * .030, .006), p = v ? b : a; p.m = m; return { p, c: [2, 1, 0] }; }); for (const u0 of [0, 1]) s.grid(1, 14, (u, v) => { const a = L(u0, v, f * .018, .030), b = L(u0, v, f * .030, .006), p = u ? b : a; p.m = m; return { p, c: [2, 1, 0] }; }); }
        // the leaf's own frame, and a slip of light down the edge that opens first
        s.aM = m; const E = u => { const q = []; for (let i = 0; i <= 14; i++) q.push(L(u, i / 14, 0, .010)); return q; }; for (const u of [0, 1]) s.bar(E(u), .020, 6, u ? EDGE : j === 2 ? LIGHT : [1, .8, 0], { seg: 18 }); for (const v of [0, 1]) { const q = []; for (let i = 0; i <= 6; i++) q.push(L(i / 6, v, 0, .010)); s.bar(q, .022, 6, EDGE, { seg: 8 }); } if (j < 2) for (const z of [-.45, .45]) s.put(at(sg * x0, 0, z * Z(x0), Math.PI / 2), o => o.turn([[0, -.07], [.030, -.06], [.034, 0], [.030, .06], [0, .07]], 8, [1, 1, 0])); s.aM = [0, 0, 0, 0];
      }
    }),
    // behind them only a stillness, silver where it is about to be let go
    look: 'float g=smoothstep(open*1.4-.15,open*1.4+.1,abs(p.x)+(wob-.5)*.2)*step(r,1.03),ln=pow(.5+.5*sin(p.y*30.+wob*9.-uTime*1.2),14.); vec3 bg=refr((vec2(wob,ln)-.5)*.22); col=(bg*vec3(.70,.72,.92)*.75+hue*(.05+.25*ln)+giAt(vPos+N)*.15)*g; al=.85*g;'
  }
};
