// The Open String: a bell of old maple, eight metres high, built of staves like a cask, with one gut string through it from the peg in its crown to the button under its mouth. Asleep the string hangs slack and dull; when it wakes it is drawn tight and glows, and one sees it swing.
// There is no gate and no well body here: the ways out are open and the places to rest are only places. FIRST PLAIN ONE; package B6 owns this file.
import { make, V, TAU, at, around, lerp } from './kit.js';
// maple: flames across the grain that turn with the eye, a red varnish that is thicker in the joints; e marks what hands have worn
const maple = (a, b) => `float g=vnoise(vec3(P.x*9.,P.y*.9,P.z*9.)),bg=vnoise(P*.55),fl=.5+.5*sin(P.y*7.5+5.*vnoise(vec3(vR.xz*1.4,P.y*.5))+V.y*2.4),sv=abs(fract((atan(vR.z,vR.x)/6.28318+.5)*12.)-.5)*2.,jo=smoothstep(.93,.985,sv); float th=clamp(.42+.35*(bg-.5)+.27*(.5-fl)+.35*jo-.65*e,0.,1.); vec3 c=th<.5?mix(vec3(.62,.36,.14),${a},th*2.):mix(${a},${b},th*2.-1.); c=mix(c,vec3(.66,.47,.28),e*.7)*(.80+.34*g); s.albedo=c*(1.-.7*jo)*mix(.72,1.,wake); s.rough=mix(.13,.55,e*.8)+.10*bg; s.sss=.12; s.normal=normalize(n+(vec3(g,vnoise(P*3.),bg)-.5)*.05); s.emissive+=vec3(1.,.50,.16)*min(lit,3.)*.05*(.4+.6*fl);`;
const ebony = 'float g=vnoise(vec3(P.x*14.,P.y*2.,P.z*14.)); s.albedo=mix(vec3(.012,.010,.010),vec3(.055,.036,.027),g*.7+e*.4); s.rough=.20+.18*g; s.normal=normalize(n+(g-.5)*.05);';
const gut = 'float w=.5+.5*sin(P.y*26.+atan(vR.z,vR.x)); vec3 c=mix(vec3(.62,.50,.32),vec3(.90,.80,.58),w); s.albedo=c*(.7+.3*w); s.rough=.38; s.sss=.8; s.emissive+=mix(vec3(1.,.62,.24),hue,.25)*(.03+.9*wake*wake+min(lit,4.)*.9)*(.75+.25*w)*(.8+.35*uBeat);';
const rosin = 'float f=vnoise(P*2.6-V*1.1),f2=vnoise(P*7.),nv=sat(dot(n,V)); s.albedo=mix(vec3(.30,.075,.006),vec3(.74,.30,.05),f); s.rough=.12+.2*f2; s.sss=.85; s.emissive+=mix(vec3(.9,.26,.02),vec3(1.5,.72,.16),f)*(.05+.55*wake+min(lit,4.)*.6)*(.35+.65*nv);';
const matters = [maple('vec3(.33,.105,.028)', 'vec3(.105,.024,.012)'), ebony, gut, rosin], MAPLE = [0, 0, 0], WORN = [0, 1, 0], DARK = [1, .2, 0], GUT = [2, 0, 1], ROSIN = [3, 0, 1];
const OUT = [[1.02, 3.05], [1.62, 2.86], [2.02, 2.42], [2.16, 1.70], [2.06, .80], [1.98, -.10], [2.10, -1.10], [2.44, -2.10], [2.96, -2.92], [3.34, -3.40]], IN = OUT.map(([r, y], i) => [r - (i ? .20 : .5), y - (i ? .02 : .24)]).reverse();
export default {
  matters, deep: 1.05, gauge: '(vR.y+3.6)/6.8',
  // aM: how far along the string (0 to 1), 0, 0, 1. It swings widest in its middle, slowly to and fro and fast across
  bodyMove: 'if(aM.w>.5&&aM.w<1.5){float q=sin(aM.x*3.14159),b=.03*k+.17*min(blaze,1.6); pos.x+=q*(b*sin(t*41.)+.10*(1.-k)*sin(aM.x*9.)); pos.z+=q*b*.6*cos(t*37.);}',
  body: () => make(s => {
    s.turn(OUT, 40, MAPLE); s.turn(IN, 40, MAPLE); s.turn([[3.34, -3.40], [3.42, -3.50], [3.36, -3.62], [3.12, -3.60], [3.14, -3.42]], 40, WORN); s.turn([[.0, 3.22], [.62, 3.20], [1.02, 3.05]], 40, MAPLE);
    for (const [r, y] of [[2.19, 1.62], [2.02, .02], [2.62, -2.38]]) s.hoop(r, .075, 48, 6, DARK, { y });
    // the crown: a peg across a small box, and a ring to hang by
    s.box(.95, 1.0, .72, at(0, 3.62, 0), MAPLE, .86); s.put(at(0, 3.72, 0, 0, 0, Math.PI / 2), o => { o.turn([[0, -1.62], [.11, -1.58], [.14, -.9], [.17, .75], [.12, .80], [.10, .95], [.30, 1.10], [.34, 1.36], [.16, 1.58], [0, 1.62]], 14, DARK); });
    const L = []; for (let i = 0; i <= 14; i++) L.push(V(0, 4.32 + Math.sin(i / 14 * TAU) * .30, Math.cos(i / 14 * TAU) * .30)); s.bar(L, .06, 6, DARK, { seg: 20 });
    // the string, and the button that holds it
    s.grid(6, 26, (u, v) => { const a = -u * TAU, y = lerp(-4.45, 3.35, v), p = V(Math.cos(a) * .075, y, Math.sin(a) * .075); p.m = [v, 0, 0, 1]; return { p, c: GUT }; }, { exact: true });
    s.put(at(0, -4.62, 0), o => o.turn([[0, -.42], [.16, -.38], [.24, -.22], [.14, -.04], [.30, .10], [.24, .26], [0, .30]], 16, DARK));
  }),
  ring: () => make(s => { s.rim([[.985, -.030], [1.004, -.030], [1.010, 0], [1.004, .030], [.985, .030]], 64, i => i === 2 ? WORN : MAPLE); s.hoop(1.011, .005, 64, 4, DARK, { y: .012 }); s.hoop(1.011, .005, 64, 4, DARK, { y: -.012 }); }),
  // a lump of rosin, broken off
  heart: () => make(s => { const w = (a, b) => 1 + .16 * Math.sin(a * 3 + b * 2) + .12 * Math.sin(a * 5 - b * 4 + 1); s.grid(9, 6, (u, v) => { const a = -u * TAU, b = (v - .5) * Math.PI, r = .82 * w(a, b); return { p: V(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r * .8, Math.sin(a) * Math.cos(b) * r), c: ROSIN, fall: V(0, v > .5 ? 1 : -1, 0) }; }, { flat: true }); }),
  // small ebony pegs that go round
  mote: () => make(s => { s.turn([[0, -.30], [.035, -.28], [.05, .06], [.035, .08], [.11, .14], [.12, .22], [.05, .30], [0, .31]], 8, DARK); s.ball(V(0, .33, 0), .035, GUT, 6, 4); })
};
