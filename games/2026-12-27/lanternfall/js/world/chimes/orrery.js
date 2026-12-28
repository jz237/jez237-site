// The Orrery: an armillary sphere with a bell and a striker on its head. The gate is a train of meshing gears; the wells are sundials.
import { make, V, TAU, UP, at, along, around, skirt, rng, lerp } from './kit.js'; import { metal, enamel, bulb } from './matter.js';
const BRASS = [0, .35, 0], EDGE = [0, 1, 0], STEEL = [1, .4, 0], BLUED = [1, 1, 0], NIGHT = [2, 0, 0], SUN = [3, 0, 0], LIGHT = [0, 0, 1];
const matters = [metal({ base: [.92, .62, .24], pat: [.10, .075, .040], age: .35, shine: .12 }), metal({ base: [.12, .20, .42], pat: [.05, .045, .05], age: .35, dust: .7, shine: .10 }), enamel(), bulb({ tint: [1, .7, .3] })];
// a toothed wheel lying in the xz plane: rim, spokes, hub. th half thickness, n teeth
export const gear = (s, c, R, n, { th = .035, spokes = 5, col = BRASS, y = 0, plate = null, m, turn = 0 } = {}) => {
  const M = at(c.x, y, c.z, 0, turn, 0), o0 = s.aM; if (m) s.aM = m; const dep = R * 2.6 / n; s.put(M, o => {
    const tooth = [[.0, 0], [.20, 0], [.32, 1], [.62, 1], [.74, 0], [1, 0]], r1 = R - dep * .5, prof = []; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) prof.push([(i + tooth[j][0]) / n * TAU, r1 + tooth[j][1] * dep]); const N = prof.length, P = (a, q, h) => V(Math.cos(a) * q, h, Math.sin(a) * q), r0 = R * .74;
    for (let i = 0; i < N; i++) { const a = prof[i], b = prof[(i + 1) % N], b0 = i === N - 1 ? b[0] + TAU : b[0]; o.col = EDGE; o.quad(P(a[0], a[1], th), P(b0, b[1], th), P(b0, b[1], -th), P(a[0], a[1], -th)); o.col = col; o.quad(P(a[0], r0, th), P(b0, r0, th), P(b0, b[1], th), P(a[0], a[1], th)); o.quad(P(a[0], a[1], -th), P(b0, b[1], -th), P(b0, r0, -th), P(a[0], r0, -th)); }
    o.rim([[r0, -th], [r0 - .012 * R, -th * 1.25], [r0 - .03 * R, -th], [r0 - .03 * R, th], [r0 - .012 * R, th * 1.25], [r0, th]], Math.max(36, n * 2), i => i === 2 ? EDGE : col); if (plate) for (const e of [1, -1]) o.grid(40, 1, (u, v) => ({ p: P(-u * TAU, v * r0 * .985, e * th * .35), c: plate }), { flip: e < 0 });
    for (let i = 0; i < spokes; i++) o.put(at(0, 0, 0, 0, i / spokes * TAU, 0), q => { q.bar([V(R * .10, 0, 0), V(R * .4, 0, R * .035), V(r0, 0, 0)], v => R * (.060 - .030 * Math.sin(v * 3.14)), 6, EDGE, { seg: 6, squash: Math.min(1.4, th / (R * .05)) }); });
    for (const e of [1, -1]) o.put(at(0, e * th * .6, 0, e > 0 ? 0 : Math.PI), q => q.turn([[R * .19, 0], [R * .19, th], [R * .14, th * 1.4], [R * .11, th * 1.4], [R * .09, th * 2.2], [0, th * 2.4]], 18, v => v > .34 && v < .5 ? LIGHT : EDGE)); o.rim([[r0 * 1.10, th * 1.02], [r0 * 1.13, th * 1.02], [r0 * 1.13, -th * 1.02], [r0 * 1.10, -th * 1.02]], 48, i => i === 0 || i === 2 ? LIGHT : col);
  }, m); s.aM = o0;
};
const band = (s, R, w, d, n, colOut = BRASS) => s.rim([[R - d, -w], [R, -w], [R + d, -w * .8], [R + d, w * .8], [R, w], [R - d, w], [R - d * 1.1, 0]], n, i => i === 2 ? colOut : i > 4 ? LIGHT : EDGE);
export default {
  matters, deep: 1.0,
  // the striker falls on the bell with every beat, once it has reason to
  bodyMove: 'float b=k>.02?pow(max(uBeat,0.),1.5):0.; if(aM.w>1.5){RIG(rotA(vec3(0.,0.,1.),sin(t*24.)*.03*b*k),vec3(0.,7.0,0.),vec3(0.))} else if(aM.w>.5){float a=mix(-.10,mix(-.62,.10,b),k); RIG(rotA(vec3(0.,0.,1.),a),vec3(1.62,4.35,0.),vec3(0.))}',
  body: () => make(s => {
    const C = V(0, .9, 0); // the meridian: a broad ring on edge, its degrees cut through to the light
    s.put(at(C.x, C.y, C.z, 1.5708), o => { band(o, 3.02, .26, .13, 84, EDGE); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, big = i % 4 === 0; for (const e of [1, -1]) o.put(at(Math.cos(a) * 3.02, e * .265, Math.sin(a) * 3.02, 0, -a, 0), q => q.box(big ? .22 : .12, .03, big ? .10 : .05, at(), big ? LIGHT : BLUED)); } });
    s.put(at(C.x, C.y, C.z, 0, 0, .14), o => { band(o, 2.72, .20, .10, 72); around(12, (i, a) => o.put(at(Math.cos(a) * 2.84, 0, Math.sin(a) * 2.84), q => q.ball(V(), i % 3 ? .07 : .13, i % 3 ? EDGE : LIGHT, 8, 6))); });
    // the axis of the world, tilted, with an arrow at one end and a feather at the other
    s.put(at(C.x, C.y, C.z, 0, 0, -.41), o => { for (const e of [1, -1]) o.bar([V(0, e * 1.35, 0), V(0, e * 3.5, 0)], .055, 7, EDGE); for (const e of [1, -1]) o.turn([[.10, e * 3.0 - .14], [.17, e * 3.0], [.10, e * 3.0 + .14]], 10, EDGE); o.turn([[.0, 3.4], [.26, 3.5], [0, 4.0]], 6, LIGHT, { flat: true }); for (const a of [0, 1.57]) o.put(at(0, -3.55, 0, 0, a, 0), q => q.box(.46, .5, .03, at(), BLUED, .6)); });
    // cradle, pillar and foot
    { const pts = []; for (let i = 0; i <= 14; i++) { const a = lerp(200, 340, i / 14) / 180 * Math.PI; pts.push(V(Math.cos(a) * 3.42, .9 + Math.sin(a) * 3.42, 0)); } s.bar(pts, v => .12 + .12 * Math.sin(v * Math.PI), 10, (v, u) => [0, .5 + .5 * Math.abs(Math.cos(u * TAU)), 0], { seg: 30, squash: 1.7, up: V(0, 0, 1) }); for (const q of [1, -1]) s.put(at(q * 3.24, -.32, 0), o => { o.ball(V(), .25, EDGE, 12, 8); o.turn([[.10, .2], [.05, .5], [0, .62]], 8, BLUED); }); }
    s.turn([[0, -7.65], [.05, -7.25], [.20, -6.95], [.17, -6.7], [.34, -6.45], [.95, -6.15], [1.12, -5.95], [1.05, -5.75], [.5, -5.55], [.26, -5.2], [.22, -4.9], [.42, -4.55], [.52, -4.2], [.42, -3.85], [.24, -3.6], [.36, -3.3], [.55, -3.05], [.6, -2.85], [0, -2.5]], 22, v => v > .33 && v < .39 ? LIGHT : v > .60 && v < .73 ? STEEL : v > .28 && v < .45 || v > .8 ? EDGE : BRASS); s.put(at(0, -5.05, 0), o => gear(o, V(), 1.25, 26, { th: .09, spokes: 6 })); s.put(at(0, -4.72, 0), o => gear(o, V(), .82, 18, { th: .07, spokes: 5, col: STEEL }));
    // the bell tower: a post, a blued bell, a gilded point, and the hammer on its arm
    s.turn([[.34, 4.02], [.42, 4.15], [.26, 4.4], [.13, 4.7], [.13, 5.1]], 14, v => v < .3 ? EDGE : BRASS); s.bar([V(.0, 4.35, 0), V(-1.1, 4.75, 0), V(-1.25, 6.0, 0), V(-.75, 6.95, 0), V(0, 7.08, 0)], .075, 7, EDGE, { seg: 18 }); s.aM = [0, 0, 0, 2]; s.turn([[.92, 5.28], [.96, 5.36], [.82, 5.56], [.68, 5.95], [.62, 6.35], [.42, 6.66], [.12, 6.78], [.10, 7.05]], 22, v => v < .28 ? LIGHT : v > .8 ? EDGE : BLUED); s.aM = [0, 0, 0, 0]; s.turn([[.0, 7.0], [.16, 7.08], [.12, 7.2], [.03, 7.3], [0, 7.55]], 8, EDGE);
    s.bar([V(.1, 4.32, 0), V(.9, 4.2, 0), V(1.62, 4.35, 0)], .085, 7, BRASS, { seg: 8 }); s.put(at(1.62, 4.35, 0, 1.5708), o => gear(o, V(), .34, 12, { th: .06, spokes: 4 })); s.aM = [0, 0, 0, 1]; s.bar([V(1.62, 4.35, 0), V(1.78, 5.0, 0), V(1.52, 5.72, 0)], .055, 6, EDGE, { seg: 10 }); s.put(at(1.36, 5.76, 0, 0, 0, 1.5), o => o.turn([[.0, -.30], [.17, -.28], [.19, -.10], [.13, 0], [.19, .10], [.16, .26], [0, .30]], 12, v => v > .3 && v < .7 ? LIGHT : BLUED), [0, 0, 0, 1]); s.aM = [0, 0, 0, 0];
  }),
  // a graduated band, one in three carries the signs of the zodiac as studs of light
  ring: () => make(s => { band(s, 1.0, .055, .016, 72, NIGHT); around(36, (i, a) => s.put(at(Math.cos(a) * 1.0, .057, Math.sin(a) * 1.0, 0, -a, 0), q => q.box(i % 3 ? .018 : .030, .012, i % 3 ? .006 : .014, at(), i % 3 ? BLUED : LIGHT))); s.put(at(1.03, 0, 0), o => o.ball(V(), .085, NIGHT, 14, 10)); s.put(at(1.03, 0, 0, .5), o => o.hoop(.125, .010, 22, 4, EDGE)); s.put(at(-1.02, 0, 0), o => o.ball(V(), .05, SUN, 10, 7)); }),
  heart: () => make(s => { s.ball(V(), .86, SUN, 24, 16); s.hoop(.90, .05, 32, 5, EDGE); s.put(at(0, 0, 0, 1.5708), o => o.hoop(.90, .05, 32, 5, EDGE)); around(8, (i, a, M) => s.put(M.clone().multiply(at(.92, 0, 0, 0, 0, -1.5708)), o => { const l = i & 1 ? .34 : .52; o.turn([[.13, 0], [.09, l * .4], [.0, l]], 5, EDGE, { flat: true }); })); }),
  mote: () => make(s => { s.ball(V(), .20, NIGHT, 10, 7); s.put(at(0, 0, 0, .4), o => o.rim([[.27, -.008], [.36, -.008], [.36, .008], [.27, .008]], 22, EDGE)); s.put(at(.31, 0, 0), o => o.ball(V(), .05, LIGHT, 6, 4)); }),
  poses: {
    heart: (o, t, k, E) => E.set(.41, o.spin * .8, 0),
    // three circles round one centre, nested while it sleeps, each on its own axis when it wakes
    ring: (o, j, t, k, out) => { out.R = lerp([2.42, 2.12, 1.82][j], [4.1, 5.5, 7.0][j], k); out.y = lerp(.9, [.9, .9, .9][j], k); const a = o.spin * [.9, -.6, .4][j]; out.x = lerp(.14 + j * .05, .35 + j * .95 + a * .7, k); out.yaw = a * 1.2 + j * 2; out.z = lerp(0, [.5, -.7, .25][j], k); }
  },
  wake(G, o) { G.fx.sparks?.(o.pos.clone().setY(o.pos.y + 6), UP, 40, { color: [1, .74, .38], speed: 14, spread: 1.4, life: .9 }); }, sing(G, o) { G.fx.sparks?.(o.pos.clone().setY(o.pos.y + 6), UP, 70, { color: [1, .78, .45], speed: 20, spread: 1.6, life: 1.1 }); },
  basin: () => make(s => { s.rim([[1.26, -.55], [1.24, .02], [1.16, .10], [1.16, .16], [1.0, .20], [.95, .10], [.92, -.4]], 60, i => i === 4 ? LIGHT : i === 0 ? NIGHT : i === 3 ? BRASS : EDGE); around(24, (i, a) => { const b = i % 6 === 0; s.put(at(Math.cos(a) * 1.21, b ? .13 : .07, Math.sin(a) * 1.21, 0, -a, 0), o => o.box(b ? .13 : .07, b ? .26 : .06, b ? .075 : .03, at(), b ? BLUED : LIGHT, b ? .5 : 1)); }); s.put(at(0, .02, 0), o => o.rim([[1.30, -.16], [1.36, -.16], [1.36, -.10], [1.30, -.10]], 60, EDGE)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .785; s.put(at(Math.cos(a) * 1.32, -.12, Math.sin(a) * 1.32), o => o.ball(V(), .10, NIGHT, 10, 7)); } }),
  gate: {
    // the train runs, and walks itself out of the way
    move: 'float o=ez(open,aM.y); vec3 c=vec3(cos(aM.x),0.,sin(aM.x)); float w=(t*.06+open*3.)*sign(aM.z)/(aM.w-1.); RIG(rotA(vec3(0.,1.,0.),w),c*abs(aM.z),c*o*(1.52-abs(aM.z)*.5))',
    shape: () => make(s => {
      skirt(s, (u, v) => Math.abs(v - .20) < .03 ? EDGE : NIGHT, { lump: .012, th: .15 }); s.rim([[.955, -.15], [1.0, -.19], [1.10, -.19], [1.14, -.13], [1.14, .13], [1.10, .19], [1.0, .19], [.955, .15], [.93, .05], [.93, -.05]], 90, i => i === 8 ? LIGHT : i === 1 || i === 5 ? BRASS : EDGE);
      around(60, (i, a) => { for (const e of [1, -1]) s.put(at(Math.cos(a) * 1.05, e * .193, Math.sin(a) * 1.05, 0, -a, 0), o => o.box(i % 5 ? .04 : .075, .012, i % 5 ? .008 : .02, at(), i % 5 ? BLUED : LIGHT)); });
      // four great wheels in mesh, four smaller behind them. aM: which way it leaves, its delay, how far out its hub sits (the sign is the way it turns), 1 + its radius
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .3927, c = V(Math.cos(a) * .585, 0, Math.sin(a) * .585), q = i & 1 ? -1 : 1; gear(s, c, .431, 32, { th: .035, spokes: 6, y: .05, m: [a, .5, q * .585, 1.43], plate: NIGHT, turn: i & 1 ? Math.PI / 32 : 0 }); const b = a + TAU / 8, d = V(Math.cos(b) * .66, 0, Math.sin(b) * .66); gear(s, d, .37, 26, { th: .032, spokes: 5, y: -.05, col: STEEL, m: [b, .9, -q * .66, 1.37], plate: STEEL }); } gear(s, V(), .27, 17, { th: .04, spokes: 5, y: .125, m: [.52, 0, .001, 1.27] }); gear(s, V(), .27, 17, { th: .04, spokes: 5, y: -.12, m: [.52 + Math.PI, 0, .001, 1.27] });
    }),
    // the dial behind the train; a hand of light sweeps it away
    look: 'float an=fract(atan(p.x,p.y)/6.28318+1.),sw=open*1.12-.02,g=step(sw,an)*step(r,1.02); float hd=smoothstep(.02,.0,abs(an-sw))*step(.01,open)*step(open,.95); vec2 q=p*vS*.55,i=floor(q),f=fract(q)-.5-(h12(i)-.5)*.5; float st=smoothstep(.09,.0,length(f))*step(.6,h12(i+3.))*(.5+.5*sin(uTime*2.+h12(i)*40.)); float rg=smoothstep(.10,.0,abs(fract(r*5.)-.5))*.25; col=(vec3(.006,.014,.045)+hue*(st*1.6+rg*(.35+uBeat*.4)+exp(-r*r*30.)*.35))*g+gold*hd*step(r,1.)*2.5; al=.93*g;'
  }
};
