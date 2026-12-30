// The Open String: a bell worked like an instrument. Eight metres of old maple with a waist and two bouts, purfled at shoulder and lip, f-holes cut through on both sides, and on its crown a lyre of two arms that ends in a scroll. One gut string runs from the peg under the scroll down through the crown, past the holes, out at the mouth to an ebony button.
// Asleep it stands frosted with rosin dust, blue, and its string hangs slack; awake the dust is off, the varnish burns and one sees light through the holes. Now and then the string plucks itself: that is how one finds it.
// There is no gate and no well body here: the ways out are open and the places to rest are only places.
import { make, V, TAU, at, lerp } from './kit.js';
// f-holes, two on the side toward +z and two on the side away. d: metres to the edge, negative inside
const hole = `float hd=9.; if(vR.y>-3.&&vR.y<1.6){ float ra=length(vR.xz),sd0=vR.z<0.?-1.:1.,an=atan(vR.x*sd0,vR.z*sd0),mi=an<0.?-1.:1.; vec2 q=vec2((an*mi-.62)*ra,vR.y+.80); q.x-=.10*q.y;
 float yy=clamp(q.y,-1.22,1.22),cu=.30*sin(yy*1.29); hd=max((abs(q.x-cu)-(.055+.115*(1.-yy*yy*.67)))*.86,abs(q.y)-1.24); hd=min(hd,min(length(q-vec2(.13,1.20))-.19,length(q-vec2(-.13,-1.20))-.24)); hd=min(hd,max(abs(q.x)-.27,abs(q.y+q.x*.5)-.030)); }`;
// maple: flames across the grain that turn with the eye, a red varnish that is thicker where hands do not come; e marks what hands have worn. e under 0: the inside, bare spruce, and what light there is comes from there
const maple = `${hole} if(hd<0.)discard; float g=vnoise(vec3(P.x*9.,P.y*.9,P.z*9.)),bg=vnoise(P*.55),fine=vnoise(P*7.);
if(e<-.5){ s.albedo=mix(vec3(.34,.20,.10),vec3(.55,.38,.21),g)*.8; s.rough=.8; s.emissive+=mix(vec3(1.,.50,.15),hue,.18)*(.02+1.5*wake*wake+min(lit,4.)*.40)*(.55+.45*g)*smoothstep(-4.4,-1.,vR.y); }
else{ float an2=atan(vR.z,vR.x),fl=.5+.5*sin(P.y*7.5+5.*vnoise(vec3(vR.xz*1.4,P.y*.5))+V.y*2.4),jo=smoothstep(.985,.998,abs(cos(an2)));
 float pa=abs(vR.y+3.02),pb=abs(vR.y-2.46),pf=min(abs(pa-.075),abs(pb-.060)),pw=max(.020,vDepth*.0012),li=smoothstep(pw+.012,pw-.006,pf)*step(vR.y,2.9),pale=step(min(pa/.075,pb/.060),1.)*(1.-li),rim=smoothstep(.10,.03,hd);
 float th=clamp(.40+.42*(bg-.5)+.30*(.5-fl)+.22*smoothstep(1.2,2.6,vR.y)+.35*jo-.65*e,0.,1.); vec3 c=th<.5?mix(vec3(.66,.38,.14),vec3(.36,.115,.030),th*2.):mix(vec3(.36,.115,.030),vec3(.110,.026,.013),th*2.-1.); c=mix(c,vec3(.68,.49,.30),max(e*.7,pale*.55))*(.80+.34*g); c=mix(c,vec3(.014,.011,.010),li*.92); c=mix(c,vec3(.50,.33,.19),rim*step(0.,hd)*.7);
 // the dust of the rosin: thick on what looks up, thin where the flames stand, in fine feathers between
 float ice=1.-smoothstep(.08,.95,wake),fr=ice*sat(.36+.70*n.y+1.3*(bg-.5)+.8*(fine-.5)+.25*smoothstep(-1.,-3.6,vR.y)); vec3 dustc=mix(vec3(.13,.24,.50),vec3(.40,.58,.90),sat(fr*.8+(fine-.4)*.5));
 s.albedo=mix(c*(1.-.6*jo),dustc,fr*.86); s.rough=mix(mix(.13,.50,e*.8)+.10*bg,.82,fr); s.sss=mix(.12,.45,fr); s.normal=normalize(n+(vec3(g,vnoise(P*3.),bg)-.5)*mix(.05,.30,fr));
 s.emissive+=vec3(1.,.48,.15)*min(lit,3.)*.05*(.4+.6*fl)*(1.-li)*(1.-fr)+vec3(.16,.30,.72)*fr*(.020+.055*pow(1.-sat(dot(n,V)),2.))+vec3(1.,.55,.18)*rim*wake*wake*.5; }`;
const ebony = 'float g=vnoise(vec3(P.x*14.,P.y*2.,P.z*14.)),ice=(1.-smoothstep(.08,.95,wake))*sat(.35+.7*n.y+.9*(vnoise(P*3.)-.5)); s.albedo=mix(mix(vec3(.012,.010,.010),vec3(.055,.036,.027),g*.7+e*.4),vec3(.34,.46,.68),ice*.7); s.rough=mix(.20+.18*g,.8,ice); s.normal=normalize(n+(g-.5)*.05);';
const gut = 'float w=.5+.5*sin(P.y*26.+atan(vR.z,vR.x)),aw=wake*wake; vec3 c=mix(vec3(.62,.50,.32),vec3(.90,.80,.58),w); s.albedo=mix(vec3(.44,.56,.76),c,smoothstep(.05,.7,wake))*(.7+.3*w); s.rough=.38; s.sss=.8; s.emissive+=mix(vec3(.18,.34,.80),mix(vec3(1.,.62,.24),hue,.2),smoothstep(.03,.5,wake))*(.10+1.5*aw+min(lit,4.)*.9+blaze*1.2)*(.75+.25*w)*(.85+.3*uBeat);';
const rosin = 'float f=vnoise(P*2.6-V*1.1),f2=vnoise(P*7.),nv=sat(dot(n,V)); s.albedo=mix(vec3(.30,.075,.006),vec3(.74,.30,.05),f); s.rough=.12+.2*f2; s.sss=.85; s.emissive+=mix(vec3(.9,.26,.02),vec3(1.5,.72,.16),f)*(.05+.55*wake+min(lit,4.)*.6)*(.35+.65*nv);';
const matters = [maple, ebony, gut, rosin], MAPLE = [0, 0, 0], WORN = [0, 1, 0], INNER = [0, -1, 0], DARK = [1, .2, 0], GUT = [2, 0, 1], ROSIN = [3, 0, 1];
// from the crown over the upper bout, the waist and the lower bout to the lip
const OUT = [[.55, 3.12], [1.05, 3.02], [1.62, 2.78], [2.04, 2.36], [2.20, 1.86], [2.14, 1.32], [1.92, .84], [1.72, .42], [1.66, .02], [1.76, -.46], [2.04, -1.00], [2.44, -1.62], [2.84, -2.22], [3.14, -2.82], [3.32, -3.40]], IN = OUT.map(([r, y], i) => [Math.max(.3, r - .17), y - (i < 4 ? .16 : .02)]).reverse();
const PEG = 5.52, FOOT = -5.0, EYE = 6.62;
// the scroll: a band that rolls in, looked at along x; every turn stands out further than the one outside it
const scroll = s => s.grid(8, 46, (u, v) => {
  const a = -.62 * Math.PI + v * 5.0 * Math.PI, r = lerp(.86, .16, Math.pow(v, .72)), w = .27 + .30 * v, h = lerp(.20, .10, v), q = u * TAU, cx = Math.cos(q), cy = Math.sin(q), X = Math.sign(cx) * Math.pow(Math.abs(cx), .45) * w, H = Math.sign(cy) * Math.pow(Math.abs(cy), .55) * h, R = r + H;
  return { p: V(X, EYE + Math.sin(a) * R, -Math.cos(a) * R + .06), c: Math.abs(cx) > .8 ? WORN : MAPLE };
}, { exact: true });
export default {
  matters, deep: 1.05, gauge: '(vR.y+3.6)/6.8',
  // aM: how far along the string (0 to 1), 0, 0, 1. Asleep it hangs in a slow bow; awake it is tight, and shivers widest in its middle, slowly to and fro and fast across
  bodyMove: 'if(aM.w>.5&&aM.w<1.5){float q=sin(aM.x*3.14159),b=.012+.03*k+.20*min(blaze,1.6); pos.x+=q*(b*sin(t*41.)+.16*(1.-k)*sin(aM.x*5.+t*.5)); pos.z+=q*(b*.6*cos(t*37.)+.10*(1.-k)*sin(aM.x*7.-t*.4));}',
  body: () => make(s => {
    s.turn([...OUT].reverse(), 44, MAPLE); s.turn([...IN].reverse(), 36, INNER); // the lip hangs over the ribs, as the edge of a belly does
    s.turn([[3.16, -3.36], [3.34, -3.34], [3.47, -3.44], [3.50, -3.56], [3.42, -3.68], [3.24, -3.70], [3.12, -3.60], [3.16, -3.36]].reverse(), 48, WORN);
    s.turn([[.30, 3.02], [.34, 3.26], [.62, 3.30], [.70, 3.20], [.62, 3.08]].reverse(), 24, DARK);
    // the lyre: two arms that spring from the shoulder, lean in and hold the peg between them
    for (const q of [1, -1]) {
      const L = [V(q * 1.36, 2.72, 0), V(q * 1.52, 3.30, 0), V(q * 1.28, 3.95, 0), V(q * .74, 4.45, 0), V(q * .48, 4.95, 0), V(q * .42, 5.55, 0), V(q * .34, 5.98, -.02)]; s.bar(L, v => lerp(.27, .15, Math.min(1, v * 1.3)) + .05 * Math.exp(-Math.pow((v - .30) / .10, 2)), 8, v => v > .24 && v < .40 ? WORN : MAPLE, { seg: 16, squash: 1.35, up: V(0, 0, 1) });
      s.ball(V(q * 1.36, 2.70, 0), .34, DARK, 10, 6, { sq: .55 });
    }
    s.box(.80, .26, .46, at(0, 5.98, -.02), MAPLE, .8); scroll(s); for (const q of [1, -1]) s.ball(V(q * .56, EYE, .06), .13, DARK, 8, 5);
    // the peg: a shaft across, and a flat heart to turn it by
    s.put(at(0, PEG, 0, 0, 0, Math.PI / 2), o => { o.turn([[0, -.86], [.10, -.84], [.13, -.60], [.16, .52], [.24, .60], [.24, .68], [.14, .76], [.12, .98]], 12, DARK); }); s.grid(12, 6, (u, v) => { const a = -u * TAU, b = (v - .5) * Math.PI, r = Math.cos(b); return { p: V(-1.22 + Math.cos(a) * r * .34, PEG + Math.sin(a) * r * .31, Math.sin(b) * .11), c: DARK, fall: V(0, 0, v > .5 ? 1 : -1) }; });
    // the string, and the button that holds it
    s.grid(6, 30, (u, v) => { const a = -u * TAU, y = lerp(FOOT + .1, PEG, v), p = V(Math.cos(a) * .070, y, Math.sin(a) * .070); p.m = [v, 0, 0, 1]; return { p, c: GUT }; }, { exact: true });
    s.put(at(0, FOOT, 0), o => o.turn([[0, -.62], [.10, -.58], [.16, -.40], [.12, -.24], [.34, -.12], [.42, .06], [.30, .22], [0, .28]], 18, DARK)); s.hoop(.20, .035, 16, 5, [0, 1, .5], { y: FOOT - .22 });
  }),
  ring: () => make(s => { s.rim([[.985, -.030], [1.004, -.030], [1.010, 0], [1.004, .030], [.985, .030]], 64, i => i === 2 ? WORN : MAPLE); s.hoop(1.011, .005, 64, 4, DARK, { y: .012 }); s.hoop(1.011, .005, 64, 4, DARK, { y: -.012 }); }),
  // asleep the three hoops lie round the foot like clamps that have been laid aside; awake they swing open round the bell, slowly
  poses: { ring(o, j, t, k, P) { const g = j & 1 ? -1 : 1, s = k * k * (3 - 2 * k), w = Math.sin(t * .5 + j * 2.1) * .10 * s; P.R = lerp([3.75, 3.95, 4.15][j], [4.7, 5.9, 7.3][j], s); P.y = lerp([-4.05, -4.35, -4.65][j], [-2.6, .9, 3.6][j], s); P.x = lerp(.02 * g, [.20, -.34, .24][j], s) + w; P.z = lerp(.03, [-.16, .10, -.28][j], s) + w * g; P.yaw = o.spin * g * (.3 + .15 * j); } },
  // a lump of rosin, broken off: it lies in the crown like a lamp
  heart: () => make(s => { const w = (a, b) => 1 + .16 * Math.sin(a * 3 + b * 2) + .12 * Math.sin(a * 5 - b * 4 + 1); s.grid(9, 6, (u, v) => { const a = -u * TAU, b = (v - .5) * Math.PI, r = .62 * w(a, b); return { p: V(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r * .8, Math.sin(a) * Math.cos(b) * r), c: ROSIN, fall: V(0, v > .5 ? 1 : -1, 0) }; }, { flat: true }); }),
  // small ebony pegs that go round
  mote: () => make(s => { s.turn([[0, -.30], [.035, -.28], [.05, .06], [.035, .08], [.11, .14], [.12, .22], [.05, .30], [0, .31]], 8, DARK); s.ball(V(0, .33, 0), .035, GUT, 6, 4); }),
  wake(G, o) { G.fx.shards?.(o.pos, 14, [.62, .76, 1], 8); }, sing(G, o) { G.fx.shards?.(o.pos, 22, [1, .78, .42], 12); G.fx.sparks?.(o.pos, V(0, 1, 0), 30, { color: [1, .74, .34], speed: 10, spread: 1.4, life: 1 }); },
  // it plucks itself: dull and far between asleep, clear and in a chord when it is awake
  live(G, o, dt, near) {
    if (!(dt > 0) || G.state !== 'play') return; o.pluck = (o.pluck ?? 2 + o.i * 1.7) - dt; if (o.pluck > 0) return; const up = o.state === 'singing', n = o.plucks = (o.plucks || 0) + 1; o.pluck = up ? 4.5 + (n * 1.37) % 3 : 6.5 + (n * 2.31) % 4; if (up || o.state === 'asleep') o.jolt = Math.max(o.jolt, up ? .34 : .22); if (!near) return;
    G.audio?.play?.(up ? 'cello-a' : 'wood-hollow', { pos: o.pos, gain: up ? .22 : .34, rate: up ? [.5, .667, .75, 1][(n + o.i) % 4] : [.94, 1.06, .84][o.i % 3] });
  }
};
