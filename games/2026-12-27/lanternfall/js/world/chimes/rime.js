// The Rime Organ: a harp of ice strings in a silver frame. The gate is a rank of silver pipes that draws aside like a curtain; the wells are pools in a ring of icicles.
import { make, V, TAU, UP, at, along, around, skirt, curve, rng, lerp } from './kit.js'; import { metal, crystal, plain } from './matter.js';
const SILVER = [0, .3, 0], EDGE = [0, 1, 0], ICE = [1, 0, 0], LIGHT = [0, 0, 1], STRING = [0, 1, .85];
const matters = [metal({ base: [.80, .86, .92], pat: [.50, .60, .68], age: .30, dust: .8, shine: .10 }), crystal({ ice: 1, rock: [.3, .36, .42] })];
const flake = (s, R, w, th, arms = 6) => { s.col = ICE; for (let i = 0; i < arms; i++) { const a = i / arms * TAU, d = V(Math.cos(a), Math.sin(a), 0), o = { rnd: rng(3 + i), tip: .30, flat: th, sides: 6, k: .3 }; s.prism(V(0, 0, 0), d, R, w, w * .7, o); for (const [t, l] of [[.36, .30], [.60, .24], [.78, .13]]) for (const q of [1, -1]) s.prism(d.clone().multiplyScalar(R * t), V(Math.cos(a + q * 1.047), Math.sin(a + q * 1.047), 0), R * l, w * .55, w * .4, o); } };
const neck = curve([V(-2.45, 6.75, 0), V(-1.75, 6.35, 0), V(-.9, 5.2, 0), V(0, 4.72, 0), V(.95, 5.1, 0), V(1.8, 6.15, 0), V(2.55, 6.35, 0), V(2.85, 5.6, 0)]), neckY = x => { let b = 5, d = 9; for (let i = 0; i <= 60; i++) { const p = neck.getPoint(i / 60 * .86); if (Math.abs(p.x - x) < d) { d = Math.abs(p.x - x); b = p.y; } } return b; }, boardY = x => lerp(-4.55, 5.1, (x + 1.55) / 4.2);
export default {
  matters, deep: 1.0,
  // a plucked string swells in the middle; the pluck walks along the harp
  bodyMove: 'float w=pow(.5+.5*sin(t*2.6-aM.y*.62),6.)*k+min(blaze,2.)*.6; pos.z+=sin(t*34.+aM.y*2.)*.13*w*sin(aM.x*3.14159); pos.x+=cos(t*29.+aM.y)*.05*w*sin(aM.x*3.14159);',
  body: () => make(s => {
    const r = rng(207); // the pillar, turned like a taper, frozen over at both ends
    s.put(at(-2.45, 0, 0), o => o.turn([[.0, -5.2], [.44, -5.1], [.50, -4.85], [.34, -4.6], [.27, -4.2], [.34, -3.9], [.24, -3.6], [.25, 5.2], [.36, 5.5], [.26, 5.8], [.42, 6.2], [.52, 6.6], [.34, 6.95], [.0, 7.1]], 16, v => v > .40 && v < .56 ? SILVER : v > .30 && v < .40 ? LIGHT : EDGE)); for (let i = 0; i < 3; i++) { const pts = []; for (let j = 0; j <= 16; j++) { const t = j / 16, a = i * 2.094 + t * 9; pts.push(V(-2.45 + Math.cos(a) * .27, -3.5 + t * 8.6, Math.sin(a) * .27)); } s.bar(pts, .045, 4, EDGE, { seg: 40 }); }
    s.bar(neck.points.map(p => p.clone()), v => .30 + .10 * Math.sin(v * Math.PI), 14, (v, u) => [0, .3 + .7 * Math.pow(Math.abs(Math.sin(u * TAU)), 3), Math.abs(Math.cos(u * TAU)) > .985 ? 1 : 0], { seg: 34, squash: 1.9, up: V(0, 0, 1) });
    s.bar([V(2.85, 5.6, 0), V(2.35, 3.6, 0), V(1.15, .5, 0), V(-.15, -2.4, 0), V(-1.5, -4.75, 0)], v => .30 + .24 * v, 16, (v, u) => [0, .25 + .6 * Math.pow(Math.abs(Math.cos(u * TAU)), 4), Math.abs(Math.sin(u * TAU)) > .97 && v > .06 && v < .9 ? 1 : 0], { seg: 26, squash: 1.6, up: V(0, 0, 1) });
    s.bar([V(-2.45, -4.9, 0), V(-1.6, -5.15, 0), V(-.6, -5.05, 0), V(.35, -4.3, 0), V(.55, -3.1, 0), V(.05, -2.3, 0)], v => .42 - .16 * v, 12, SILVER, { seg: 16, squash: 1.7, up: V(0, 0, 1) }); s.turn([[0, -7.6], [.06, -7.2], [.22, -6.8], [.20, -6.5], [.36, -6.2], [.80, -5.8], [.95, -5.5], [.72, -5.2], [0, -5.0]], 18, v => v > .6 && v < .8 ? LIGHT : v > .5 ? EDGE : SILVER);
    for (let i = 0; i < 12; i++) { const x = -1.92 + i * .335, y1 = neckY(x) - .20, y0 = boardY(x) + .45, z = i & 1 ? .34 : -.34; if (y1 - y0 < .6) continue; s.grid(5, 9, (u, v) => { const a = -u * TAU, R = i % 4 ? .036 : .052, p = V(x + Math.cos(a) * R, lerp(y0, y1, v), z + Math.sin(a) * R); p.m = [v, i, 0, 1]; return { p, c: STRING }; }); s.put(along(V(x, y1 + .10, z), V(0, 1, 0), .1), o => o.turn([[1, -1.4], [1.2, -.6], [1, 1], [.4, 1.8], [0, 1.9]], 6, EDGE)); }
    // ice has grown on everything it could hold
    s.col = ICE; for (let i = 0; i < 9; i++) s.prism(V(-2.45 + r.range(-.35, .35), 6.4, r.range(-.35, .35)), V(r.range(-.5, .5), 1, r.range(-.5, .5)), r.range(.6, 1.25), .13, .11, { rnd: r, tip: .35 }); for (const [x, l, w] of [[0, 2.5, .26], [-.34, 1.6, .18], [.36, 1.8, .19], [.06, 1.2, .15]]) s.prism(V(x, 4.85, x * .3), V(x * .35, 1, 0), l, w, w * .8, { rnd: r, tip: .28 });
    for (let i = 0; i < 15; i++) { const t = r.range(.10, .95), p = neck.getPoint(t); s.prism(V(p.x, p.y - .15, r.range(-.45, .45)), V(0, -1, 0), r.range(.3, .8), .07, .03, { rnd: r, tip: .4, sides: 5 }); } for (let i = 0; i < 16; i++) { const a = r() * TAU, q = r.range(.2, .95); s.prism(V(Math.cos(a) * q - (i & 1 ? .9 : 0), -5.25, Math.sin(a) * q * .8), V(0, -1, 0), r.range(.4, 1.35) * (1.2 - q * .5), .11, .05, { rnd: r, tip: .4, sides: 5 }); } for (let i = 0; i < 7; i++) s.prism(V(.4 + r.range(-.3, .3), -3.4, r.range(-.3, .3)), V(r.range(.2, .9), r.range(-.4, .7), r.range(-.5, .5)), r.range(.6, 1.2), .15, .12, { rnd: r, tip: .35 });
  }),
  // a thin silver hoop hung with icicles
  ring: () => make(s => { const r = rng(44); s.rim([[.99, -.020], [1.012, -.024], [1.022, 0], [1.012, .024], [.99, .020], [.984, .006], [.984, -.006]], 64, i => i === 5 ? LIGHT : EDGE); s.col = ICE; around(26, (i, a) => { const l = i % 13 === 0 ? .42 : r.range(.08, .24); s.prism(V(Math.cos(a) * 1.0, .01, Math.sin(a) * 1.0), V(0, -1, 0), l, .030, .012, { rnd: r, tip: .4, sides: 5 }); if (i % 2) s.prism(V(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0), V(Math.cos(a) * .6, 1, Math.sin(a) * .6), l * .4, .022, .018, { rnd: r, tip: .4, sides: 5 }); }); }),
  heart: () => make(s => { flake(s, 1.25, .15, .55); s.put(at(0, 0, 0, 1.5708), o => o.turn([[0, -.20], [.22, -.17], [.30, 0], [.22, .17], [0, .20]], 6, LIGHT)); }),
  mote: () => make(s => { flake(s, .34, .055, .5); }),
  poses: { heart: (o, t, k, E) => E.set(0, o.yaw, o.spin * 1.2) },
  wake(G, o) { G.fx.shards?.(o.pos, 14, [.8, .93, 1], 8); }, sing(G, o) { G.fx.shards?.(o.pos, 24, [.8, .93, 1], 13); },
  basin: () => make(s => { const r = rng(21); s.rim([[1.20, -.55], [1.16, .06], [1.08, .16], [1.0, .16], [.95, .05], [.92, -.4]], 48, i => i === 3 ? LIGHT : EDGE); s.col = ICE; around(38, (i, a) => { const b = i % 5 === 0, l = b ? .62 : r.range(.2, .42); s.prism(V(Math.cos(a) * 1.15, -.18, Math.sin(a) * 1.15), V(Math.cos(a) * r.range(.15, .6), 1, Math.sin(a) * r.range(.15, .6)), l, b ? .095 : .07, b ? .08 : .055, { rnd: r, tip: .3 }); }); }),
  gate: {
    move: 'float o=ez(open,aM.y); float d=(aM.x<0.?-1.:1.)*(1.14+abs(aM.x)*.06)-aM.x; vec3 q=vec3(aM.x,0.,0.); RIG(rotA(vec3(0.,0.,1.),o*2.4*(aM.x<0.?-1.:1.)),q,vec3(d*o,0.,0.))',
    shape: () => make(s => {
      const r = rng(17), n = 10, w = 2 / n; skirt(s, (u, v) => [0, .12, 0], { lump: .07 }); s.rim([[.95, -.09], [.99, -.15], [1.06, -.165], [1.12, -.10], [1.12, .10], [1.06, .165], [.99, .15], [.95, .09], [.93, .025], [.93, -.025]], 80, i => i === 8 ? LIGHT : i % 2 ? SILVER : EDGE);
      s.col = ICE; for (let i = 0; i < 84; i++) { const a = r() * TAU, up = -Math.sin(a), e = r() < .5 ? 1 : -1; if (up > -.1) s.prism(V(Math.cos(a) * r.range(.95, 1.1), e * r.range(.09, .18), Math.sin(a) * r.range(.95, 1.1)), V(0, 0, 1), r.range(.06, .28) * (.3 + up), .018, .008, { rnd: r, tip: .5, sides: 5 }); else s.prism(V(Math.cos(a) * 1.06, e * .12, Math.sin(a) * 1.06), V(Math.cos(a) * r() * .5, e, -r() * .6), r.range(.08, .2), .03, .024, { rnd: r, tip: .4, sides: 5 }); }
      for (let i = 0; i < n; i++) {
        const x = -1 + w * (i + .5), H = Math.sqrt(1 - Math.min(.985, Math.abs(x)) ** 2) + .07, R = w * .56, z = i % 2 ? .055 : -.055, m = [x, 1 - Math.abs(x), 0, 1], mo = -H + .34 + Math.abs(x) * .1; // a pipe: foot, mouth and lip, body, rim
        s.put(at(x, z, 0, -1.5708), o => {
          o.turn([[R * .35, -H], [R * .5, mo - .16], [R, mo - .05], [R * 1.07, mo - .04], [R * 1.07, mo - .01], [R, mo], [R, mo + (H - mo) * .5], [R * 1.07, mo + (H - mo) * .5 + .01], [R * 1.07, mo + (H - mo) * .5 + .05], [R, mo + (H - mo) * .5 + .06], [R, H]], 14, v => v > .55 && v < .85 || v < .5 && v > .2 ? EDGE : SILVER);
          for (const f of [1, -1]) { const P = (a, y, k = 1) => V(a * f, y, R * 1.03 * f * k); o.col = LIGHT; o.quad(P(-R * .5, mo + .01), P(R * .5, mo + .01), P(R * .5, mo + .075), P(-R * .5, mo + .075)); o.quad(P(-R * .07, mo + .24), P(R * .07, mo + .24), P(R * .07, H - .12), P(-R * .07, H - .12)); o.col = EDGE; o.quad(P(-R * .6, mo + .075, 1.05), P(R * .6, mo + .075, 1.05), P(R * .3, mo + .19, .98), P(-R * .3, mo + .19, .98)); }
        }, m);
      }
    }),
    // frost flowers on the still air between the pipes; they melt back from the parting
    look: 'float wd=open*1.5-.2,g=smoothstep(wd,wd+.18,abs(p.x)+(wob-.5)*.25)*step(r,1.03); vec2 q=p*7.; float fe=0.; for(int i=0;i<3;i++){q=mat2(.5,.866,-.866,.5)*q; vec2 c=abs(fract(q*(1.+float(i)*.7))-.5); fe+=smoothstep(.06,.0,abs(c.x-c.y*.4))*.35;} vec3 bg=refr((vec2(fe,wob)-.5)*.35); col=(bg*vec3(.62,.80,.95)*.8+(hue*.18+vec3(.05,.08,.10))*(fe+.3*wob)+giAt(vPos+N)*fe*.4)*g; al=.9*g;'
  }
};
