// The Geode Mouth: a tuning fork split from one amethyst, held in brass. The gate is an iris of the same crystal; the wells are broken geodes.
import { make, V, TAU, UP, at, along, around, skirt, curve, rng, lerp } from './kit.js'; import { metal, crystal, stone } from './matter.js';
const BRASS = [0, .35, 0], EDGE = [0, 1, 0], GEM = [1, 0, 0], RIND = [2, .1, 0], CUT = [2, 1, 0], LIGHT = [0, 0, 1];
const matters = [metal({ base: [.86, .56, .22], pat: [.085, .085, .080], age: .4 }), crystal({ body: [1.05, .95, 1.2], rock: [.10, .085, .12] }), stone({ a: [.045, .036, .052], b: [.23, .18, .20], band: [[.42, .30, .46], [.80, .66, .62]], bump: .9 })];
// a wandering crust of small crystals along a line
const spray = (s, r, p, d, n, len, spread, w = .2) => { for (let i = 0; i < n; i++) { const q = V(r() - .5, r() - .5, r() - .5).multiplyScalar(spread), l = len * r.range(.55, 1.15); s.prism(p.clone().addScaledVector(q, .35), d.clone().multiplyScalar(.9).add(q.multiplyScalar(1 / Math.max(spread, .1) * .9)), l, l * w * r.range(.8, 1.2), l * w * .85, { rnd: r, tip: .34, sides: 5 }); } };
export default {
  matters, deep: 1.05,
  bodyMove: 'float h=sat((pos.y+3.)/10.); float d=aM.x*(k*.28*h+sin(t*27.)*.055*min(blaze,2.)*h*h); pos.x+=d; pA.x+=d; pB.x+=d;',
  body: () => make(s => {
    const r = rng(411); for (const q of [1, -1]) {
      s.aM = [q, 0, 0, 0]; const ax = v => V(q * lerp(1.42, 2.05, v), lerp(-2.7, 6.5, v), 0), fat = v => Math.pow(Math.max(0, Math.sin(Math.PI * (.10 + v * .86))), .55) * (1 + .07 * Math.sin(v * 21 + q) + .05 * Math.sin(v * 47)), sh = (a, v, k) => { const p = ax(v), f = fat(v) * k; p.x += q * Math.cos(a) * .92 * f * (1 + .06 * Math.sin(a * 9 + v * 30)); p.z += Math.sin(a) * 1.02 * f; return p; };
      // the stone rind outside, the sawn agate rim, and the lining the crystals stand on
      const W = 1.72; s.grid(9, 22, (u, v) => ({ p: sh(-W + u * 2 * W, v, 1), c: RIND }), { flat: true, flip: q < 0 }); s.grid(9, 22, (u, v) => ({ p: sh(-W + u * 2 * W, v, .72), c: [2, .1, 0] }), { flip: q > 0 });
      for (const e of [1, -1]) s.grid(22, 2, (u, v) => ({ p: sh(e * W, u, 1 - v * .28), c: CUT }), { flip: q * e > 0 });
      s.col = GEM; const tall = [[.0, 1, .50], [.36, .72, .32], [-.38, .78, .34], [.12, .48, .26], [-.14, .40, .24]]; tall.forEach(([z, h, w], i) => s.prism(ax(.02 + i * .012).add(V(-q * (.10 + (i > 2 ? .30 : 0)), 0, z)), V(q * (i > 2 ? -.02 : .063), 1, z * .04), 10.0 * h, w, w * .86, { rnd: r, tip: .10 / h, sides: 6 }));
      for (let i = 0; i < 26; i++) { const v = .05 + i / 26 * .90, a = (r() - .5) * 2.7, p = sh(a, v, .70), l = r.range(.45, .95) * (.55 + fat(v) * .5); s.prism(p, V(-q * Math.cos(a), .55 + v * .5, -Math.sin(a) * .8), l, l * .19, l * .16, { rnd: r, tip: .36, sides: 5 }); }
      // brass collars with claws
      for (const y of [-1.55, 1.6, 4.55]) { const v = (y + 2.7) / 9.2, p = ax(v), f = fat(v); s.put(at(p.x, p.y, 0, 0, 0, -q * .068, [1.03 * f, 1, 1.13 * f]), o => { o.rim([[1.0, -.17], [1.09, -.12], [1.04, 0], [1.09, .12], [1.0, .17], [.96, 0]], 26, i => i === 1 || i === 2 ? BRASS : EDGE); for (const a of [0, .9, 2.24, 3.14, 4.04, 5.38]) o.bar([V(Math.cos(a) * 1.05, -.05, Math.sin(a) * 1.05), V(Math.cos(a) * 1.16, .26, Math.sin(a) * 1.16), V(Math.cos(a) * 1.0, .56, Math.sin(a) * 1.0)], v => .07 * (1 - v * .8), 5, EDGE); }, s.aM); }
    }
    s.aM = [0, 0, 0, 0]; const yoke = [V(-2.05, -1.9, 0), V(-1.9, -3.2, 0), V(-1.0, -4.15, 0), V(0, -4.45, 0), V(1.0, -4.15, 0), V(1.9, -3.2, 0), V(2.05, -1.9, 0)];
    s.bar(yoke, v => .40 + .16 * Math.sin(v * Math.PI), 16, (v, u) => [0, .3 + .6 * Math.pow(Math.abs(Math.cos(u * TAU)), 4), Math.abs(Math.sin(u * TAU)) > .97 ? 1 : 0], { seg: 26, squash: 1.7, up: V(0, 0, 1) });
    s.turn([[0, -7.6], [.08, -7.2], [.34, -6.85], [.30, -6.5], [.14, -6.3], [.22, -5.9], [.62, -5.5], [.72, -5.2], [.50, -4.9], [.62, -4.5], [.0, -4.2]], 18, v => v > .28 && v < .38 ? LIGHT : v > .5 && v < .72 ? EDGE : BRASS);
    s.col = GEM; spray(s, r, V(0, -3.75, 0), UP, 11, 1.0, .9, .17); around(6, (i, a) => s.prism(V(Math.cos(a) * .3, -5.7, Math.sin(a) * .3), V(Math.cos(a), -.55, Math.sin(a)), .95, .14, .12, { rnd: r, tip: .4 }));
  }),
  // a brass crown set all round with crystal
  ring: () => make(s => { const r = rng(52); s.rim([[.975, -.038], [1.012, -.045], [1.03, 0], [1.012, .045], [.975, .038], [.985, .010], [.985, -.010]], 60, i => i === 5 ? LIGHT : i === 1 || i === 2 ? EDGE : BRASS); s.col = GEM; around(20, (i, a) => { const l = i % 5 === 0 ? .22 : r.range(.09, .17), u = i % 2 ? .5 : -.35; s.prism(V(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0), V(Math.cos(a), u, Math.sin(a)), l, l * .22, l * .18, { rnd: r, tip: .4, sides: 5 }); }); }),
  heart: () => make(s => { const r = rng(77); s.col = GEM; s.prism(V(0, -.1, 0), V(0, 1, 0), 2.5, .60, .42, { rnd: r, tip: .6 }); s.prism(V(0, .1, 0), V(0, -1, 0), 2.2, .60, .42, { rnd: rng(77), tip: .66 }); around(6, (i, a) => s.prism(V(Math.cos(a) * .3, -.2, Math.sin(a) * .3), V(Math.cos(a) * .6, i & 1 ? 1 : -.8, Math.sin(a) * .6), 1.15, .17, .12, { rnd: r, tip: .4 })); }),
  mote: () => make(s => { s.col = GEM; s.prism(V(0, 0, 0), UP, .5, .11, .09, { rnd: rng(9), tip: .7, sides: 5 }); s.prism(V(0, 0, 0), V(0, -1, 0), .5, .11, .09, { rnd: rng(9), tip: .7, sides: 5 }); }),
  wake(G, o) { G.fx.shards?.(o.pos, 16, o.col, 9); }, sing(G, o) { G.fx.shards?.(o.pos, 26, o.col, 15); },
  basin: () => make(s => {
    const r = rng(15), wob = (a, y) => 1 + .06 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 13 + y * 4); s.rim([[1.22, -.55], [1.30, -.15], [1.20, .16], [1.06, .24]], 40, i => i === 3 ? RIND : [2, i === 2 ? .9 : .1, 0], { flat: true, wave: (a, y) => wob(a, y) }); s.rim([[1.03, .20], [1.03, .28], [.97, .28], [.95, .18]], 48, i => i === 2 ? LIGHT : EDGE); s.col = GEM; for (let i = 0; i < 44; i++) { const a = r() * TAU, l = r.range(.14, .36) * (i % 9 ? 1 : 1.7); s.prism(V(Math.cos(a) * 1.16 * wob(a, 0), .08, Math.sin(a) * 1.16 * wob(a, 0)), V(Math.cos(a) * r.range(.1, .9), 1, Math.sin(a) * r.range(.1, .9)), l, l * .19, l * .16, { rnd: r, tip: .32 }); }
  }),
  gate: {
    move: 'float o=ez(open,aM.y); vec3 c=vec3(cos(aM.x),0.,sin(aM.x)); RIG(rotA(vec3(0.,1.,0.),o*1.25),c*.98,c*o*1.12+vec3(0.,sin(open*9.42)*.02,0.))',
    shape: () => make(s => {
      const r = rng(66), n = 9, H = Math.PI / n; skirt(s, (u, v) => v < .08 ? CUT : RIND, { lump: .10 });
      s.rim([[.955, -.10], [1.01, -.15], [1.09, -.13], [1.12, 0], [1.09, .13], [1.01, .15], [.955, .10], [.925, .03], [.925, -.03]], 80, i => i === 7 ? LIGHT : i === 1 || i === 4 ? EDGE : BRASS);
      s.col = GEM; around(27, (i, a) => { const q = i % 3 === 0; for (const e of [1, -1]) s.prism(V(Math.cos(a) * 1.05, e * .10, Math.sin(a) * 1.05), V(Math.cos(a) * r.range(.2, 1), e * 1.2, Math.sin(a) * r.range(.2, 1)), q ? .30 : r.range(.12, .2), q ? .055 : .034, q ? .046 : .03, { rnd: r, tip: .35 }); });
      // nine long crystals, their points together
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, X = V(Math.cos(a), 0, Math.sin(a)), Z = V(-Math.sin(a), 0, Math.cos(a)), P = (x, z, y) => V().addScaledVector(X, x).addScaledVector(Z, z).add(V(0, y, 0)), w = x => Math.min(x * Math.tan(H) * 1.03, .315); s.aM = [a, (i % 3) / 2, 0, 1]; s.col = GEM; s.aA = [X.x * 1.08, 0, X.z * 1.08, .17]; s.aB = [0, 0, 0, (i * .37 + .11) % 1];
        for (const e of [1, -1]) { const y = e * (.018 + (i % 2) * .012), t = [P(.0, 0, y), P(.86, w(.86), y * .6), P(1.10, w(1.1), y * .6)], b = [P(.0, 0, y), P(.86, -w(.86), y * .6), P(1.10, -w(1.1), y * .6)], c = [P(.10, 0, e * .035), P(.80, .10, e * .085), P(1.10, .10, e * .085)], d = [P(.10, 0, e * .035), P(.74, -.12, e * .075), P(1.10, -.12, e * .075)]; const F = (...q) => e > 0 ? s.quad(q[0], q[1], q[2], q[3], [0, .9], [.3, .4], [.6, .4], [1, .9]) : s.quad(q[3], q[2], q[1], q[0], [0, .9], [.3, .4], [.6, .4], [1, .9]); F(t[0], t[1], c[1], c[0]); F(t[1], t[2], c[2], c[1]); F(d[0], d[1], b[1], b[0]); F(d[1], d[2], b[2], b[1]); F(c[0], c[1], d[1], d[0]); F(c[1], c[2], d[2], d[1]); }
        s.aA = [0, 0, 0, 0]; s.aB = [0, 0, 0, 0]; const tip = P(.93, 0, 0); for (const e of [1, -1]) { s.put(along(P(.90, 0, e * .085), V(0, e, 0)), o => { o.col = EDGE; o.turn([[.11, 0], [.12, .02], [.08, .035], [.04, .06], [0, .065]], 10, v => v > .75 ? LIGHT : EDGE); }, s.aM); } s.aM = [0, 0, 0, 0];
      }
    }),
    // light leaking through the seams of the crystals, breaking up from the middle
    look: 'float sp=abs(fract(a*9./6.28318)-.5)*2.,seam=smoothstep(.10/max(r,.12),.0,sp); float hole=open*1.6-.2,g=smoothstep(hole,hole+.25,r+(wob-.5)*.2); col=(hue*(.10+.25*wob)+mix(hue,gold,.5)*(seam*(1.+1.4*uBeat)+exp(-r*r*90.)*3.))*g*step(r,1.02); al=.72*g*step(r,1.02);'
  }
};
