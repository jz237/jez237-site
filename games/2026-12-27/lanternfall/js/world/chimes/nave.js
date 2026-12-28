// The Drowned Nave: organ pipes that went down with the church, grown over with barnacles, a bell buoy riding on their heads. The gate is a tide door of bronze leaves.
import { make, V, TAU, UP, at, along, around, skirt, rng, lerp } from './kit.js'; import { metal, shell, bulb, plain } from './matter.js';
const BRONZE = [0, .30, 0], EDGE = [0, 1, 0], LIME = [1, 1, 0], GLASS = [2, 0, 0], WEED = [3, .5, 0], LIGHT = [0, 0, 1];
const matters = [metal({ base: [.60, .40, .20], pat: [.055, .20, .17], age: .85, dust: .5, shine: .20 }), shell(), bulb({ tint: [.45, .9, .8] }), plain({ a: [.030, .055, .018], b: [.14, .17, .035], sss: .8 })];
// barnacles crowd together: each a cup with a dark mouth
const cups = (s, r, n, where, k = 1) => { for (let i = 0; i < n; i++) { const [p, d] = where(i), w = r.range(.09, .23) * (i % 6 ? 1 : 1.5) * k; s.put(along(p.addScaledVector(d, -.03 * k), d.clone().add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(.5)), w, r() * 6), o => o.lathe([[1, 0], [.82, .55], [.52, 1.0], [.40, .98], [.30, .45]], 7, { wob: a => 1 + .13 * Math.sin(a * 3 + i), ab: v => ({ c: [1, v > .74 ? 0 : 1, 0] }) })); } };
export default {
  matters, deep: 1.25,
  // the pipes breathe up and down in turn, the bell rocks on its hoop
  bodyMove: 'if(aM.w>2.5){float s=uv.y; pos.xz+=vec2(sin(t*.9+aM.x+s*3.),cos(t*.7+aM.x*2.+s*2.))*s*s*.55;} else if(aM.w>1.5){float a=sin(t*2.3)*(.10+.30*k+.20*min(blaze,1.5)); RIG(rotA(vec3(0.,0.,1.),a),vec3(0.,7.0,0.),vec3(0.))} else if(aM.w>.5){float y=k*(.30+.42*sin(t*1.5-aM.x*1.3)*aM.y); pos.y+=y;}',
  body: () => make(s => {
    const r = rng(318), pipes = [[-2.42, .10, .29, 3.5, -2.0], [-1.72, -.30, .36, 4.9, -1.7], [-.98, .16, .42, 6.2, -1.35], [.98, -.16, .42, 6.2, -1.35], [1.72, .30, .36, 4.9, -1.7], [2.42, -.10, .29, 3.5, -2.0]];
    pipes.forEach(([x, z, w, top, mouth], i) => {
      s.aM = [i, 1, 0, 1]; s.put(at(x, 0, z), o => {
        o.turn([[w * .30, -4.3], [w * .34, -3.6], [w * .98, mouth - .32], [w * 1.10, mouth - .25], [w * 1.10, mouth - .12], [w, mouth - .06], [w, lerp(mouth, top, .45)], [w * 1.10, lerp(mouth, top, .45) + .05], [w * 1.10, lerp(mouth, top, .45) + .20], [w, lerp(mouth, top, .45) + .25], [w * 1.0, top - .35], [w * 1.22, top - .08], [w * 1.26, top], [w * .92, top + .02], [w * .86, top - .7]], 16, v => v > .95 ? LIGHT : v > .72 || v < .36 && v > .2 || v > .42 && v < .62 ? EDGE : BRONZE);
        // on both faces: the mouth with its lip, and the long tuning slot that fills with light
        for (const f of [1, -1]) { const q = w * 1.015 * f, P = (a, y, k = 1) => V(a * f, y, q * k); o.col = LIGHT; o.quad(P(-w * .52, mouth), P(w * .52, mouth), P(w * .52, mouth + .30), P(-w * .52, mouth + .30)); o.col = EDGE; o.quad(P(-w * .62, mouth + .30, 1.04), P(w * .62, mouth + .30, 1.04), P(w * .34, mouth + .80, .98), P(-w * .34, mouth + .80, .98)); o.col = LIGHT; const y0 = mouth + 1.05, y1 = top - .55; o.quad(P(-w * .17, y0), P(w * .17, y0), P(w * .17, y1), P(-w * .17, y1)); }
      }, s.aM);
    });
    s.aM = [0, 0, 0, 0]; // the wind chest they stand in, the straps, the ballast and its chain
    s.put(at(0, 0, 0, 0, 0, 0, [1, 1, .40]), o => o.turn([[.0, -5.5], [1.2, -5.35], [2.35, -4.9], [2.78, -4.45], [2.86, -4.3], [2.78, -4.12], [2.86, -3.98], [2.72, -3.85], [2.3, -3.78], [0, -3.74]], 30, v => v > .42 && v < .55 ? LIGHT : v > .3 ? EDGE : BRONZE)); for (const [y, x] of [[-2.65, 2.85], [2.55, 2.72]]) s.put(at(0, y, 0, 0, 0, 0, [x, 1, .74]), o => o.rim([[1, -.13], [1.05, -.09], [1.05, .09], [1, .13], [.95, .05], [.95, -.05]], 40, i => i === 1 ? BRONZE : EDGE));
    s.turn([[0, -6.9], [.16, -6.75], [.62, -6.35], [.78, -5.95], [.62, -5.55], [.4, -5.3]], 16, v => v > .4 && v < .6 ? LIGHT : BRONZE); for (let i = 0; i < 3; i++) s.put(at(0, -6.95 - i * .22, 0, 0, i & 1 ? 1.57 : 0, 0, [.13, .19, .13]), o => o.put(at(0, 0, 0, 1.57), q => q.hoop(1, .28, 12, 5, BRONZE)));
    s.bar([V(-1.0, 5.0, .16), V(-.7, 6.3, .05), V(0, 7.05, 0), V(.7, 6.3, -.05), V(1.0, 5.0, -.16)], .10, 7, EDGE, { seg: 18 }); s.put(at(0, 7.2, 0), o => o.ball(V(), .20, LIGHT, 10, 6));
    s.aM = [0, 0, 0, 2]; s.turn([[.58, 5.35], [.62, 5.42], [.50, 5.62], [.38, 5.95], [.33, 6.35], [.20, 6.62], [.05, 6.70], [.05, 7.0]], 16, v => v < .22 ? EDGE : BRONZE); s.turn([[.0, 5.18], [.11, 5.24], [.13, 5.36], [.04, 5.5], [.03, 6.5]], 8, v => v < .6 ? LIGHT : EDGE); s.aM = [0, 0, 0, 0];
    cups(s, r, 46, i => { if (i < 26) { const a = r() * TAU, y = r.range(-5.1, -3.8), k = 2.3 + (y + 5.1) * .4; return [V(Math.cos(a) * k, y, Math.sin(a) * k * .42), V(Math.cos(a), .15, Math.sin(a) * 2).normalize()]; } const q = pipes[r.int(0, 5)], a = r() * TAU, y = r.range(-2.4, 1.6) - r() * 1.2; return [V(q[0] + Math.cos(a) * q[2], y, q[1] + Math.sin(a) * q[2]), V(Math.cos(a), .1, Math.sin(a))]; });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .3, x = Math.cos(a) * 2.5, z = Math.sin(a) * 1.0, L = r.range(1.3, 2.9), k = r() * 9, w = r.range(.09, .17); s.grid(1, 9, (u, v) => { const p = V(x + (u - .5) * w * 2 * (1 - v * .7), -4.4 - v * L, z + Math.sin(v * 9 + k) * .10); p.m = [k, 0, 0, 3]; return { p, c: WEED }; }); }
  }),
  // a bronze band with fishing floats lashed to it
  ring: () => make(s => { const r = rng(8); s.rim([[.985, -.050], [1.02, -.046], [1.03, 0], [1.02, .046], [.985, .050], [.975, .008], [.975, -.008]], 60, i => i === 5 ? LIGHT : i === 1 || i === 2 ? BRONZE : EDGE); around(8, (i, a, M) => { s.put(M.clone().multiply(at(1.075, 0, 0)), o => { o.ball(V(), i & 1 ? .055 : .085, GLASS, 10, 7); o.hoop(i & 1 ? .058 : .088, .009, 14, 4, EDGE); }); }); cups(s, r, 22, () => { const a = r() * TAU; return [V(Math.cos(a) * 1.02, r.range(-.04, .04), Math.sin(a) * 1.02), V(Math.cos(a), 0, Math.sin(a))]; }, .20); }),
  heart: () => make(s => { s.ball(V(), 1.02, GLASS, 24, 16); for (let i = 0; i < 4; i++) s.put(at(0, 0, 0, 1.5708, 0, i * .785), o => o.hoop(1.05, .045, 32, 5, EDGE)); s.hoop(1.06, .055, 32, 5, EDGE); for (const y of [1, -1]) s.put(at(0, y * 1.02, 0, y > 0 ? 0 : Math.PI), o => o.turn([[.30, 0], [.26, .12], [.12, .18], [.10, .34], [0, .38]], 10, EDGE)); }),
  mote: () => make(s => { s.ball(V(), .22, GLASS, 9, 6); s.hoop(.225, .018, 12, 4, EDGE); }),
  poses: { heart: (o, t, k, E) => E.set(Math.sin(t * 1.1 + o.i) * .16, o.spin * .5, Math.cos(t * .9 + o.i) * .16) },
  wake(G, o) { G.fx.bubbles?.(o.pos, 40, 3, .16, 5); }, sing(G, o) { G.fx.bubbles?.(o.pos, 70, 3.4, .2, 7); },
  // a font made of one great shell
  basin: () => make(s => { const r = rng(4), sc = a => 1 + .075 * Math.abs(Math.sin(a * 7)); s.grid(98, 8, (u, v) => { const a = -u * TAU, P = [[.80, -.55], [1.10, -.42], [1.24, -.12], [1.26, .16], [1.16, .32], [1.07, .26], [1.00, .16], [.92, .02], [.80, -.3]], q = Math.min(7.999, Math.max(0, v * 8)), i = Math.floor(q), f = q - i, R = (P[i][0] + (P[i + 1][0] - P[i][0]) * f) * lerp(1, sc(a), Math.min(1, v * 2.5)), y = P[i][1] + (P[i + 1][1] - P[i][1]) * f + (v > .3 && v < .8 ? .05 * Math.abs(Math.sin(a * 7)) : 0); return { p: V(Math.cos(a) * R, y, Math.sin(a) * R), c: LIME }; }); s.rim([[1.005, .17], [1.01, .235], [.965, .235], [.95, .15]], 48, i => i === 2 || i === 1 ? LIGHT : EDGE); cups(s, r, 40, () => { const a = r() * TAU, y = r.range(-.4, .1); return [V(Math.cos(a) * 1.24, y, Math.sin(a) * 1.24), V(Math.cos(a), .2, Math.sin(a))]; }, .30); }),
  gate: {
    // each leaf feathers edge-on like a vane, then draws back into the wall
    move: 'if(aM.w<1.5){float o=ez(open,aM.y); vec3 c=vec3(cos(aM.x),0.,sin(aM.x)); RIG(rotA(c,sat(o*2.2)*1.45),c*.6,c*sat(o*1.6-.6)*1.15)}',
    shape: () => make(s => {
      const r = rng(29), n = 8, H = Math.PI / n; skirt(s, (u, v) => [0, Math.abs(((u * 24) % 1) - .5) > .46 || Math.abs(v - .34) < .05 ? 1 : .15, 0], { lump: .012, th: .12 }); s.rim([[.945, -.10], [.99, -.17], [1.10, -.17], [1.14, -.12], [1.14, .12], [1.10, .17], [.99, .17], [.945, .10], [.92, .04], [.92, -.04]], 80, i => i === 8 ? LIGHT : i % 2 ? BRONZE : EDGE);
      around(32, (i, a, M) => { for (const e of [1, -1]) s.put(M.clone().multiply(at(1.045, e * .165, 0, e > 0 ? 0 : Math.PI)), o => o.turn([[.026, 0], [.022, .02], [0, .03]], 6, EDGE)); }); cups(s, r, 120, () => { const a = r() * TAU, b = r.range(-.8, .8), e = r() < .5 ? 1 : -1; return [V(Math.cos(a) * r.range(1.0, 1.13), e * .17, Math.sin(a) * r.range(1.0, 1.13)), V(Math.cos(a) * .3, e, Math.sin(a) * .3)]; }, .16);
      for (let i = 0; i < n; i++) {
        const a0 = (i + .5) / n * TAU, X = V(Math.cos(a0), 0, Math.sin(a0)), Z = V(-Math.sin(a0), 0, Math.cos(a0)), m = [a0, (i % 2) * .8, 0, 1], P = (x, w, y) => { const p = V().addScaledVector(X, x * Math.cos(w * H)).addScaledVector(Z, x * Math.sin(w * H)).add(V(0, y, 0)); p.m = m; return p; };
        // a dished leaf, thicker at its rib, lapped over its neighbour
        for (const e of [1, -1]) s.grid(8, 10, (u, v) => { const w = (u - .5) * 2.12, x = .015 + v * 1.02; return { p: P(x, w, e * (.022 + .075 * (1 - w * w) * Math.sin(Math.min(1, v * 1.15 + .08) * 2.6) + .012 * (w > 0 ? 1 : -1) * e)), c: [0, Math.abs(w) > .93 ? 1 : .3 + .5 * Math.pow(Math.max(0, 1 - Math.abs(w) * 3), 2), 0] }; }, { flip: e > 0 });
        s.aM = m; for (const e of [1, -1]) { for (let j = 0; j < 5; j++) { const x = .22 + j * .17, Y = e * (.075 + .03 * Math.sin(x * 2.8)); s.bar([P(x + .07, -.80, e * .045), P(x, 0, Y), P(x + .07, .80, e * .045)], .010, 4, EDGE, { seg: 6 }); for (const w of [-.72, 0, .72]) s.put(along(P(x + .035, w, w ? e * .06 : Y), V(0, e, 0), .5), o => o.turn([[.034, 0], [.028, .03], [0, .045]], 6, EDGE), m); } s.bar([P(.10, 0, e * .07), P(.5, 0, e * .108), P(.97, 0, e * .07)], .017, 5, j => LIGHT, { seg: 8 }); } s.aM = [0, 0, 0, 0];
      }
      for (const e of [1, -1]) s.put(at(0, e * .06, 0, e > 0 ? 0 : Math.PI), o => { o.turn([[.13, 0], [.135, .03], [.10, .05], [.055, .06], [.05, .10], [0, .11]], 18, v => v > .5 ? LIGHT : EDGE); }, [0, .8, 0, 1]);
    }),
    // water standing in the door: it drops away as the leaves turn
    look: 'float y=p.y+.04*sin(p.x*9.+uTime*2.)+(wob-.5)*.12,top=1.15-open*2.6,g=smoothstep(top,top-.10,y)*step(r,1.03); float ca=pow(.5+.5*sin(p.x*17.+wob*9.+uTime)*sin(p.y*15.-uTime*1.3+wob*7.),3.); vec3 bg=refr((vec2(wob,vnoise(vec3(p*vS*.4,uTime*.4+5.)))-.5)*.5); col=(bg*mix(vec3(.5,.8,.8),hue,.4)*.75+hue*(ca*.16+.05))*g+mix(hue,vec3(1.),.6)*smoothstep(.07,.0,abs(y-top))*step(r,1.)*step(.01,open)*step(open,.97)*1.3; al=.92*g;'
  }
};
