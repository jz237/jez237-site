// The Kiln: a great clay bell, cracked by its own heat and held together by it. The gate is a portcullis of basalt columns with the melt behind it; the wells are crucibles.
import { make, V, TAU, UP, at, along, around, skirt, rng, lerp, Body } from './kit.js'; import { clay, melt, metal, stone } from './matter.js';
const CLAY = [0, 0, 0], RAW = [0, 1, 0], MELT = [1, 0, 0], IRON = [2, .3, 0], WORN = [2, 1, 0], BASALT = [3, 0, 0], JOINT = [3, .2, 1], LIGHT = [2, 0, 1];
const matters = [clay(), melt(), metal({ base: [.30, .27, .26], pat: [.16, .055, .028], age: .75, dust: .6, shine: .3 }), stone({ a: [.022, .020, .024], b: [.10, .088, .085], bump: .7 })];
// a wall of revolution broken into sherds. R(y) outer radius, th thickness; gap parts the pieces; out = how the pieces are told apart when they move
const sherds = (s, r, R, y0, y1, nu, nv, th, { skip, gap = .035, kind = 1, raw = RAW, col = CLAY, sub = 3, lean = .4 } = {}) => {
  const J = []; for (let j = 0; j <= nv; j++) { J.push([]); for (let i = 0; i <= nu; i++) J[j].push(i === nu ? [J[j][0][0] + 1, J[j][0][1]] : [(i + (j & 1) * .5 * lean + (r() - .5) * .42) / nu, j === 0 || j === nv ? j / nv : (j + (r() - .5) * .46) / nv]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = J[j][i], b = J[j][i + 1], c = J[j + 1][i + 1], d = J[j + 1][i], mu = (a[0] + b[0] + c[0] + d[0]) / 4, mv = (a[1] + b[1] + c[1] + d[1]) / 4; if (skip && skip(mu, mv)) continue; s.aM = [mu * TAU, lerp(y0, y1, mv), r(), kind];
    const q = (u, v, k) => { const g = gap * (Math.abs(u * 2 - 1) > .99 || Math.abs(v * 2 - 1) > .99 ? 1 : 0), U = lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), W = lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v), x = lerp(U, mu, g * 2.2), y = lerp(y0, y1, lerp(W, mv, g * 2.2)), ang = -x * TAU, Q = R(y) - k * th; return V(Math.cos(ang) * Q, y, Math.sin(ang) * Q); };
    s.grid(sub, sub, (u, v) => ({ p: q(u, v, 0), c: col })); s.grid(sub, sub, (u, v) => ({ p: q(u, v, 1), c: col }), { flip: true }); const E = [[(t, k) => q(t, 0, k), 0], [(t, k) => q(1, t, k), 0], [(t, k) => q(1 - t, 1, k), 0], [(t, k) => q(0, 1 - t, k), 0]]; for (const [f] of E) s.grid(sub, 1, (u, v) => ({ p: f(Math.min(1, Math.max(0, u)), 1 - v), c: raw }), { flat: true });
  } s.aM = [0, 0, 0, 0];
};
const PROF = [[2.86, -4.3], [2.72, -3.9], [2.42, -3.2], [2.14, -1.9], [1.98, 0], [1.90, 1.6], [1.74, 2.9], [1.34, 4.0], [.72, 4.75], [.42, 5.0]], bellR = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const a = PROF[i - 1], b = PROF[i], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return .42; };
export default {
  matters, deep: 1.9,
  // awake, the sherds float off one another and breathe on the heat between them; the clapper swings
  bodyMove: 'if(aM.w>1.5){float a=sin(t*3.1)*(.05+.13*k+.10*min(blaze,1.5)); RIG(rotA(vec3(0.,0.,1.),a),vec3(0.,3.6,0.),vec3(0.))} else if(aM.w>.5){float o=k*(.16+.30*aM.z+.10*sin(t*1.2+aM.z*20.))+min(blaze,2.)*.10*aM.z; vec3 c=vec3(cos(aM.x),0.,-sin(aM.x)); RIG(rotA(vec3(-c.z,0.,c.x),o*.22*(aM.z-.4)),c*2.+vec3(0.,aM.y,0.),c*o+vec3(0.,o*(aM.y+.5)*.10,0.))}',
  body: () => make(s => {
    const r = rng(913); // two of the pieces are long lost, front and back: that is where the heart shows
    sherds(s, r, bellR, -4.3, 5.0, 9, 6, .24, { skip: (u, v) => { const y = lerp(-4.3, 5, v), w = Math.min(Math.abs(((u % 1) + 1) % 1 - .25), Math.abs(((u % 1) + 1) % 1 - .75)); return w < .085 && y > -.9 && y < 2.7; } });
    // the crown it was hung by: four loops of clay and a chimney that still draws
    around(4, (i, a) => { const c = Math.cos(a + .785), z = Math.sin(a + .785); s.bar([V(c * .55, 4.75, z * .55), V(c * 1.25, 5.25, z * 1.25), V(c * 1.15, 5.95, z * 1.15), V(c * .35, 6.15, z * .35)], .17, 8, CLAY, { seg: 10 }); });
    s.turn([[.40, 4.9], [.34, 5.4], [.38, 5.9], [.56, 6.1], [.60, 6.35], [.52, 6.7], [.66, 7.15], [.64, 7.28], [.50, 7.2], [.40, 6.8], [0, 6.72]], 16, v => v > .88 ? MELT : v > .58 && v < .8 ? RAW : CLAY); s.turn([[1.5, 3.72], [1.62, 3.66], [1.66, 3.80], [1.55, 3.92], [1.42, 3.86]], 26, IRON);
    // an iron belt at the lip, let in with light
    s.rim([[2.86, -4.42], [2.98, -4.30], [2.90, -3.96], [2.74, -3.92], [2.70, -4.30]], 44, i => i === 1 ? LIGHT : i === 0 || i === 2 ? WORN : IRON); around(12, (i, a) => s.put(at(Math.cos(a) * 2.93, -4.13, Math.sin(a) * 2.93, 0, -a, -1.4, .11), o => o.turn([[1, 0], [.8, .6], [0, 1]], 6, WORN)));
    s.aM = [0, 0, 0, 2]; s.turn([[.09, -4.6], [.09, 3.6]], 7, IRON); s.turn([[0, -7.6], [.10, -7.2], [.22, -6.7], [.30, -6.25], [.62, -5.95], [.80, -5.5], [.66, -5.05], [.24, -4.7], [.16, -4.4], [0, -4.35]], 16, v => v > .40 && v < .52 ? LIGHT : v > .5 && v < .75 ? WORN : IRON); s.aM = [0, 0, 0, 0];
  }),
  // a hoop of fired clay in five pieces, white hot where it broke
  ring: () => make(s => { const r = rng(6); for (let i = 0; i < 5; i++) { const a0 = i / 5 * TAU + r() * .10, a1 = a0 + TAU / 5 - r.range(.16, .30), n = 11, W = [[.965, -.055], [1.03, -.065], [1.055, 0], [1.03, .065], [.965, .055]]; s.rim(W, n, CLAY, { a0, a1 }); for (const [a, f] of [[a0, 0], [a1, 1]]) { const P = W.map(w => V(Math.cos(-a) * w[0] * 1, w[1], Math.sin(-a) * w[0])); s.col = RAW; for (let k = 1; k < 4; k++) f ? s.tri(P[0], P[k + 1], P[k]) : s.tri(P[0], P[k], P[k + 1]); } s.put(at(Math.cos(-(a0 + a1) / 2) * 1.05, 0, Math.sin(-(a0 + a1) / 2) * 1.05), o => o.ball(V(), .045, IRON, 7, 5)); } }),
  heart: () => make(s => { s.ball(V(), 1.0, MELT, 22, 14, { sq: 1.18, wob: (a, b) => 1 + .07 * Math.sin(a * 3 + b * 4) + .05 * Math.sin(a * 5 - b * 7) }); for (let i = 0; i < 3; i++) s.put(at(0, 0, 0, i * 1.1 + .3, i * 2, .5), o => o.hoop(1.12, .055, 30, 5, IRON)); }),
  mote: () => make(s => { const r = rng(3); s.box(.42, .52, .16, at(0, 0, 0, .3, .2, .1), CLAY, .55); s.box(.36, .10, .17, at(-.02, -.27, 0, .3, .2, .1), RAW, .9); }),
  poses: { heart: (o, t, k, E) => E.set(t * .11, o.spin * .7, Math.sin(t * .5) * .3), swell: (o, t, k) => 1 + .05 * Math.sin(t * 2.2 + o.i) * (.3 + k) },
  wake(G, o) { G.fx.debris?.(o.pos, 12, 9, false); G.fx.sparks?.(o.pos, UP, 40, { color: [1, .45, .12], speed: 14, spread: 1.4, life: 1.1 }); }, sing(G, o) { G.fx.sparks?.(o.pos, UP, 80, { color: [1, .55, .18], speed: 20, spread: 1.6, life: 1.4 }); },
  basin: () => make(s => { const r = rng(12); sherds(s, r, y => 1.12 + .13 * Math.sin((y + .5) * 2.2), -.55, .20, 13, 2, .10, { gap: .02, kind: 0, sub: 2, raw: MELT }); s.rim([[1.22, .19], [1.25, .26], [1.0, .28], [.96, .19]], 48, i => i === 2 ? LIGHT : IRON); around(6, (i, a, M) => { s.put(M.clone().multiply(at(1.27, -.05, 0, 0, 0, -.12)), o => { o.box(.12, .75, .22, at(), IRON, .7); o.put(at(.05, .18, 0, 0, 0, -1.5), q => q.turn([[.05, 0], [.04, .04], [0, .06]], 6, WORN)); }); }); }),
  gate: {
    // the columns part in the middle: teeth up, teeth down, one after another
    move: 'float o=ez(open,aM.y); float d=o*1.22*aM.x+sin(open*31.+aM.y*9.)*.006*step(.01,open)*step(open,.95); pos.z-=d; pA.z-=d; pB.z-=d;',
    shape: () => make(s => {
      const r = rng(81), n = 9, w = 2 * 1.0 / n; skirt(s, BASALT, { lump: .15, n: 54 }); // the arch: blocks of basalt, molten in the joints
      const N = 22; for (let i = 0; i < N; i++) { const a0 = i / N * TAU + .012, a1 = (i + 1) / N * TAU - .012, h = .15 + (i % 2) * .03 + r() * .02, R1 = 1.13 + r() * .05; s.rim([[.93, -h], [R1, -h], [R1, h], [.93, h]], 3, BASALT, { a0, a1, flat: true }); for (const a of [a0, a1]) { const p = (R, y) => V(Math.cos(-a) * R, y, Math.sin(-a) * R); s.col = BASALT; s.quad(p(.93, -h), p(R1, -h), p(R1, h), p(.93, h)); } } s.rim([[.945, -.105], [1.10, -.12], [1.10, .12], [.945, .105]], 72, i => i === 3 ? LIGHT : [2, 0, .8]);
      for (let i = 0; i < n; i++) {
        const x = -1 + w * (i + .5), H = Math.sqrt(Math.max(.02, 1 - Math.min(.97, Math.abs(x)) ** 2)) + .10, cut = (i % 2 ? .22 : -.22) + r.range(-.06, .06), z = (i % 2 ? .035 : -.035), R = w * .53;
        for (const q of [1, -1]) { // hexagonal, jointed, bitten to a point
          s.aM = [q, Math.abs(i - 4) / 4 * .7 + (i % 2) * .3, 0, 1]; const y0 = cut * 1, y1 = H * q, L = Math.abs(y1 - y0), J = Math.max(2, Math.round(L / .24)), hex = (k, t, f) => { const a = k / 6 * TAU + .5236; return V(x + Math.cos(a) * R * f, z + Math.sin(a) * R * f * .9, -(lerp(y0, y1, t))); };
          const lv = [[0, 0]]; lv.push([Math.min(.4, .13 / L), .96]); for (let j = 1; j < J; j++) { const t = lerp(.13 / L, 1, j / J); lv.push([t - .008 / L, 1], [t, .90], [t + .008 / L, 1]); } lv.push([1, 1]);
          for (let j = 0; j < lv.length - 1; j++) for (let k = 0; k < 6; k++) { const a = hex(k, ...lv[j]), b = hex(k + 1, ...lv[j]), c = hex(k + 1, ...lv[j + 1]), d = hex(k, ...lv[j + 1]); s.col = j === 0 ? WORN : lv[j][1] < .95 || lv[j + 1][1] < .95 && j > 1 ? [3, .2, .75] : BASALT; q > 0 ? s.quad(a, d, c, b) : s.quad(a, b, c, d); }
        }
      } s.aM = [0, 0, 0, 0];
    }),
    // the melt that stands behind the bars; it drains through the floor when they part
    look: 'float n=vfbm(vec3(p*vS*.16+vec2(0.,uTime*.10),uTime*.07)+vfbm(vec3(p*vS*.11,uTime*.05))*1.5),y=p.y+(n-.5)*.35,top=1.2-open*2.7,g=smoothstep(top,top-.06,y)*step(r,1.05); float h=smoothstep(.36,.66,n); float cr=smoothstep(.02,.16,abs(n-.5)); col=(mix(blackbody(.22+h*.52)*(.55+1.1*h),hue*(.15+.5*h),.22)*(.25+.75*cr)*(1.+.25*uBass)+vec3(1.,.42,.10)*smoothstep(.10,.0,abs(y-top))*1.4*step(.01,open))*g; al=g;'
  }
};
