// THE UNFINISHED CORNER. Somebody small was given this wall. White drawing paper is pinned all round, and on it a whole country in pencil: hills and a water, houses, trees, a sun, a moon, a boat, a flying lantern. A strip of it is coloured in,
// in big plain colours, over the edges now and then; the rest is waiting. In front stands a hill of blue paper with a moon and a door cut out of it, and the only warm light of the room comes from in there. The crayons lie where they fell.
import { Toy, V, TAU, clamp, place, spline, live, strike, shell, matter, quiet, calm, PAPER, GLAZE, WOOD, LACQUER, BRASS, brass } from './table-near-kit.js';
const RED = [.80, .085, .045], YEL = [1, .66, .035], BLU = [.045, .27, .74], GRN = [.10, .46, .11], ORA = [.95, .34, .05];
const g3 = c => `vec3(${c.map(v => v.toFixed(3)).join()})`;
const DRAW = /* glsl */`
float bx(vec2 p,vec2 b){ p=abs(p)-b; return max(p.x,p.y); }
float tri(vec2 p,float w,float h){ return max(-p.y,(abs(p.x)*h+p.y*w-w*h)/length(vec2(w,h))); }
float star(vec2 p,float r){ float a=mod(atan(p.x,p.y)+.6283,1.2566)-.6283,l=length(p); p=vec2(l*cos(a)-r,l*abs(sin(a))); return dot(p,vec2(.306,.952)); }
float sunny(vec2 p,float r){ float a=mod(atan(p.y,p.x),.5236)-.2618,l=length(p); vec2 q=l*vec2(cos(a),sin(a)); return min(l-r,bx(q-vec2(r*1.62,0.),vec2(r*.34,r*.085))); }
float tree(vec2 p){ return min(min(length(p-vec2(0.,4.6))-2.1,length(p-vec2(-1.7,3.1))-1.75),length(p-vec2(1.7,3.0))-1.8); }
// one shape of the drawing: what is behind it goes, it is coloured where the colour has got to, and its outline comes last
void put(inout vec3 c,inout float ln,float d,vec3 col,float on,vec2 u,float px,float j){
 float in1=smoothstep(.05+px,-.05,d); ln*=1.-in1; c=mix(c,vec3(.86,.845,.79),in1);
 float br=vnoise(vec3(u.x*.55+j*3.,u.y*4.2,j)),e=d+.05+.34*(vnoise(vec3(u*.8,j))-.5); float m=on*smoothstep(.10+px,-.05,e)*mix(1.,smoothstep(.06,.24,br+.10),.55); c=mix(c,col*(.84+.30*br),m);
 ln=max(ln,smoothstep(.10+px,.03,abs(d))*(.62+.38*vnoise(vec3(u*3.1,j)))); }`;
const PAPER_ = /* glsl */`
{ float r=length(P.xz),an=atan(P.z,P.x),sd=mod(an-uDir.z+3.14159,6.28318)-3.14159,px=vDepth*.0011/uS; vec2 u=vec2(sd*uWall,P.y)/uS; u+=(vec2(vnoise(vec3(u*.33,2.)),vnoise(vec3(u*.33,9.)))-.5)*.75*smoothstep(.0,.25,3.14159-abs(sd));
 float grain=vnoise(vPos*7.); vec3 paper=vec3(.86,.845,.79)*(.95+.07*grain),c=paper; float ln=0.;
 float to=dot(P.xz,uDir.xy)/max(r,uWall*.62),on=smoothstep(-.012,.012,to-.40+(vnoise(vec3(u.x*.22,u.y*1.7,5.))-.5)*.20); // how far the colour has got
 bool ground=P.y<uLow+.06; float up=P.y/max(length(P),.1);
 if(ground||up>.80){ // the floor and the top: shapes to try the colours on, and stars
  vec2 q=P.xz/uS/5.6,id=floor(q),f=(fract(q)-.5)*5.6; float h=h12(id+(ground?0.:31.)); f+=(vec2(h12(id+3.),h12(id+7.))-.5)*1.7; float hc=h12(id+17.); vec3 col=hc<.22?RED_:hc<.45?YEL_:hc<.70?BLU_:hc<.86?GRN_:ORA_; float d=ground?(h<.35?length(f)-1.35:h<.62?star(f,1.75):h<.80?bx(mat2(.9,.43,-.43,.9)*f,vec2(1.15)):9.):(h<.62?star(f,1.25+.6*h):9.); if(!ground)col=YEL_;
  if(!ground&&on>.5){ float br=vnoise(vec3(u.x*.4,P.x*2.6/uS,1.)); c=mix(c,BLU_*(.86+.28*br),on*mix(1.,smoothstep(.04,.2,br+.1),.6)); } put(c,ln,d,col,on,f,px,h*9.); }
 else {
  float w1=sin(sd*3.+.6)*1.9+sin(sd*7.+1.)*.6;
  put(c,ln,8.9+.5*sin(sd*9.)-u.y,BLU_,on,u,px,1.);                                   // the sky is a strip at the top
  put(c,ln,sunny(u-vec2(8.6,5.6),1.9),YEL_,on,u,px,2.);
  { vec2 p=u-vec2(-24.,5.2); put(c,ln,max(length(p)-2.1,1.75-length(p-vec2(1.1,.5))),YEL_,on,u,px,3.); }
  { vec2 p=u-vec2(-1.,6.3); put(c,ln,min(min(length(p*vec2(1.,1.15))-1.25,length(p-vec2(1.5,-.25))-.95),length(p+vec2(1.5,.3))-.9),vec3(.93,.92,.88),on,u,px,4.); }
  { vec2 p=vec2(abs(u.x+31.),u.y-4.6); put(c,ln,min(length(p)-1.9,bx(p-vec2(0.,2.5),vec2(.55,.7))),YEL_,on,u,px,5.); put(c,ln,tri(vec2(p.y+.2,p.x-1.7),1.0,2.3),RED_,on,u,px,6.); put(c,ln,length(p)-.85,ORA_,on,u,px,7.); } // the flying lantern
  put(c,ln,(u.y-(-1.4+w1))*.92,vec3(.45,.62,.07),on,u,px,8.);                         // hills
  { vec2 p=u-vec2(-6.4,-3.4); put(c,ln,bx(p-vec2(1.7,6.4),vec2(.5,1.3)),ORA_,on,u,px,9.); put(c,ln,bx(p-vec2(0.,2.2),vec2(2.9,2.3)),RED_,on,u,px,10.); put(c,ln,tri(p-vec2(0.,4.4),3.7,3.0),BLU_,on,u,px,11.); put(c,ln,bx(p-vec2(0.,1.2),vec2(.72,1.3)),YEL_,on,u,px,12.); vec2 w=vec2(abs(p.x)-1.85,p.y-2.7); put(c,ln,bx(w,vec2(.55)),YEL_,on,u,px,13.); ln=max(ln,smoothstep(.06+px,.0,min(abs(w.x),abs(w.y)))*step(bx(w,vec2(.55)),0.)); }
  { vec2 p=u-vec2(3.3,-3.3); put(c,ln,bx(p-vec2(0.,1.2),vec2(.45,1.9)),vec3(.36,.13,.035),on,u,px,14.); put(c,ln,tree(p),GRN_,on,u,px,15.); put(c,ln,min(min(length(p-vec2(-1.2,3.4))-.36,length(p-vec2(1.5,2.6))-.36),length(p-vec2(.2,5.2))-.36),RED_,on,u,px,16.); }
  { vec2 p=u-vec2(22.,-3.0); put(c,ln,bx(p-vec2(0.,2.6),vec2(3.6,2.7)),RED_,on,u,px,17.); vec2 t=vec2(abs(p.x)-3.6,p.y); put(c,ln,bx(t-vec2(0.,3.3),vec2(1.1,3.6)),ORA_,on,u,px,18.); put(c,ln,tri(t-vec2(0.,6.8),1.6,2.4),BLU_,on,u,px,19.); put(c,ln,bx(p-vec2(0.,1.2),vec2(1.,1.4)),YEL_,on,u,px,20.); put(c,ln,bx(vec2(t.x,p.y-4.6),vec2(.3,.6)),YEL_,on,u,px,21.); }
  { vec2 p=u-vec2(-18.,-3.2); put(c,ln,bx(p-vec2(0.,1.2),vec2(.4,1.9)),vec3(.36,.13,.035),on,u,px,22.); put(c,ln,min(min(tri(p-vec2(0.,1.8),2.6,3.2),tri(p-vec2(0.,3.6),2.1,2.9)),tri(p-vec2(0.,5.2),1.5,2.6)),GRN_,on,u,px,23.); }
  { vec2 p=u-vec2(34.5,-3.6); put(c,ln,bx(p-vec2(0.,1.8),vec2(.16,2.6)),GRN_,on,u,px,24.); float a=mod(atan(p.y-5.2,p.x),1.0472)-.5236,l=length(p-vec2(0.,5.2)); vec2 q=l*vec2(cos(a),sin(a)); put(c,ln,length((q-vec2(1.75,0.))*vec2(.8,1.25))-.98,RED_,on,u,px,25.); put(c,ln,l-1.0,YEL_,on,u,px,26.); }
  { vec2 p=u-vec2(13.2,-5.4); put(c,ln,tri(vec2(p.x-.2,p.y-1.6),2.1,4.0),RED_,on,u,px,27.); put(c,ln,max(max(-p.y,p.y-1.4),abs(p.x)-2.2-p.y*.6),YEL_,on,u,px,28.); } // the boat: the colour ends in the middle of its sail
  { float wv=.45-abs(sin(u.x*1.25))*.55; put(c,ln,(u.y-(-5.0+wv+.7*sin(sd*2.)))*.9,BLU_,on,u,px,29.); float y=u.y+7.2+.5*sin(sd*2.); ln=max(ln,smoothstep(.08+px,.02,abs(y+abs(sin(u.x*1.25+1.5))*.5))*.55); }
  { vec2 p=u-vec2(-25.,-7.6); put(c,ln,min(length(p*vec2(.62,1.))-1.15,tri(vec2(p.y,3.2-p.x),1.3,2.2)),ORA_,on,u,px,30.); }
 }
 // the sheets it is drawn on, and the strips that hold them
 { vec2 g=vec2(sd/${(TAU / 7).toFixed(4)},u.y/8.6+.42); vec2 f=abs(fract(g)-.5); float se=min((.5-f.x)*uWall/uS*${(TAU / 7).toFixed(4)},(.5-f.y)*8.6); if(!ground)c*=1.-.20*smoothstep(.16+px,.0,se); }
 c=mix(c,vec3(.055,.060,.075),ln*.80); s.albedo=c; s.rough=.93; s.sss=.35; s.emissive=c*mix(vec3(.060,.060,.060),vec3(.105,.095,.080),on); s.normal=normalize(n+(vec3(grain,vnoise(vPos*7.+5.),vnoise(vPos*7.+9.))-.5)*.10+(vec3(vnoise(vPos*.55),vnoise(vPos*.55+5.),vnoise(vPos*.55+9.))-.5)*.16); }`;
export function unfinished(K) {
  const R = K.zone.rad, r0 = Math.min(...R), s = clamp(r0 / 14, .7, 1.6), quietly = calm(K), a = quiet(K, a => [[r0 * .6, -4, 0], [r0 * .7, 0, 0], [r0 * .6, -5, 6], [r0 * .6, -5, -6]].map(([d, y, x]) => [Math.cos(a) * d - Math.sin(a) * x, y, Math.sin(a) * d + Math.cos(a) * x])), c0 = Math.cos(a), s0 = Math.sin(a), low = -R[1] * .72, own = [];
  const paints = t => t.replace(/RED_/g, g3(RED)).replace(/YEL_/g, g3(YEL)).replace(/BLU_/g, g3(BLU)).replace(/GRN_/g, g3(GRN)).replace(/ORA_/g, g3(ORA));
  shell(K, 'paste', { nu: 72, nv: 34, inset: 1.0, low, rag: .4, uniforms: { uDir: { value: V(c0, s0, a) }, uWall: { value: r0 * .9 }, uLow: { value: low }, uS: { value: s } }, uniformsGLSL: 'uniform vec3 uDir; uniform float uWall,uLow,uS;', head: DRAW, surface: paints(PAPER_) });
  // ---- the hill: one bent sheet, blue for the night and green as far as the brush came, and what was cut out of it
  const Hh = 9.4 * s, Rh = 8.0 * s, X = c0 * r0 * .66, Z = s0 * r0 * .66, base = Math.max(K.floor(X, Z, low * .4), low) + .2, inw = Math.atan2(-s0, -c0) / TAU, prof = v => [Rh * Math.pow(Math.max(0, 1 - v * v), .62) * (1 + .05 * Math.sin(v * 9)), Hh * v], at = (u, v, o) => { const g = u * TAU, [r, y] = prof(v), q = r * (1 + .16 * Math.sin(g * 2 + 1) + .09 * Math.sin(g * 5) * (1 - v)); return o.set(Math.cos(g) * q + v * 2.2 * s * Math.sin(1), y, Math.sin(g) * q); };
  const M = matter(K, 'paste', { worn: .5, head: DRAW, extra: paints(/* glsl */`
if(k==40){ vec2 u=vUv; float px=vDepth*.0011,ln=0.; float br=vnoise(vec3(u.x*.5,u.y*4.,3.)); vec3 c=vec3(.045,.085,.33)*(.75+.5*br)*(.93+.08*q3); float gd=u.y-3.5-.9*sin(u.x*.55+1.)-.5*vnoise(vec3(u.x*1.6,1.,2.)); put(c,ln,gd,GRN_,1.,u,px,1.);
 { vec2 q=vec2(u.x+.6,u.y-.4)/2.3,id=floor(q),f=(fract(q)-.5)*2.3; f+=(vec2(h12(id+2.),h12(id+5.))-.5)*.7; if(id.y<1.&&abs(u.x)>2.)put(c,ln,length(f)-.42,h12(id)<.5?YEL_:RED_,step(gd,-.7),u,px,2.); } ln*=step(gd,.2);
 vec2 m=u-vec2(-2.7,6.1); float cut=min(max(length(m)-1.45,1.2-length(m-vec2(.85,.35))),star(u-vec2(2.0,6.6),.95)); cut=min(cut,star(u-vec2(4.6,5.0),.6)); vec2 d=u-vec2(.5,0.); cut=min(cut,max(abs(d.x)-1.05,d.y>1.9?length(d-vec2(0.,1.9))-1.05:-1.)); float hole=smoothstep(.04+px,-.04,cut);
 c=mix(c,vec3(.80,.79,.74),ln*.55); s.albedo=mix(c,vec3(.04,.02,.01),hole); s.rough=.9; s.sss=.6; s.normal=normalize(n+grit*.06); float warm=uOn*(1.+hit); s.emissive=mix(mix(c,vec3(.30,.16,.06),.25)*(.5+2.2*exp(-max(cut,0.)*1.5)),vec3(1.,.50,.12)*(6.5-1.5*smoothstep(0.,-.8,cut)),hole)*warm; }`) }), t = new Toy(); own.push(M);
  t.at(place(X, base, Z)).ink([1, 1, 1], 40).sheet(72, 18, (u, v, o) => at(inw + u - .5, v * .985, o), { uv: (u, v) => [(u - .5) * TAU * 6.6, v * 9.4] }).at(null);
  const spot = (e0, d) => { let e = e0, b = -99; for (let i = 0; i < 15; i++) { const f = e0 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .16, h = a + f, m = Math.min(K.lane(Math.cos(h) * d, low + 4 * s, Math.sin(h) * d), 9 + 2 * s) - i * .12 - (Math.abs(Math.atan2(Math.sin(f), Math.cos(f))) < .85 ? 9 : 0); if (m > b) { b = m; e = f; } } const g = a + e, x = Math.cos(g) * d, z = Math.sin(g) * d; return [x, Math.max(low, K.floor(x, z, low * .4)), z]; }, sc = q => q.map(v => v * s); const p1 = spot(1.15, r0 * .66), p2 = spot(-1.12, r0 * .64), p3 = spot(-1.75, r0 * .60);
  // a tin of blue that ran over a little, and a jar with the wide brush in it, still yellow
  t.at(place(...p1)).ink([.70, .70, .66], GLAZE, 0, 0, .3).lathe([[0, 0], [2.3, 0], [2.3, 3.6], [2.45, 3.7], [2.45, 3.9], [2.1, 3.9], [2.1, 3.3]].map(sc), 28).ink(BLU, GLAZE, .10).lathe([[2.32, 1.1], [2.33, 2.9]].map(sc), 28).lathe([[2.1, 3.5], [1.4, 3.55], [0, 3.52]].map(sc), 24).tube(spline([[2.2, 3.9, .3], [2.5, 3.4, .4], [2.42, 1.6, .5]].map(sc), 8), v => .26 * s * (1 + .4 * v), 7);
  t.at(place(...p2)).ink([.42, .56, .55], GLAZE, .05, 0, .6).lathe([[0, .1], [1.6, 0], [1.8, .3], [1.8, 3.6], [1.5, 4.2], [1.55, 4.7], [1.7, 4.8]].map(sc), 26).at(place(p2[0], p2[1] + 1.2 * s, p2[2], .24, .6, .16)).ink(RED, LACQUER).lathe([[.30, 0], [.36, 3], [.28, 6], [.36, 8.2]].map(sc), 12).ink(brass, BRASS).lathe([[.40, 8.2], [.52, 8.6], [.54, 9.6]].map(sc), 14).ink(YEL, WOOD, .12).lathe([[.54, 9.6], [.82, 10.4], [.72, 11.4], [.25, 12.5], [0, 12.8]].map(sc), 14, { wob: g => 1 + .07 * Math.sin(g * 9) });
  // crayons: a paper sleeve with a dark line at each end, and the blunt point
  const crayon = (m, c, L, r) => { const deep = c.map(v => v * .35); t.at(m).ink(c, GLAZE, .06).lathe([[0, 0], [r * .92, 0], [r * .92, r * .5]].map(sc), 14).ink(c, PAPER, .05).lathe([[r, r * .5], [r, L * .80]].map(sc), 14).ink(deep, PAPER).lathe([[r * 1.02, r], [r * 1.02, r * 1.4]].map(sc), 14).lathe([[r * 1.02, L * .80 - r * .9], [r * 1.02, L * .80 - r * .5]].map(sc), 14).ink(c, GLAZE, .08).lathe([[r * .92, L * .80], [r * .88, L * .84], [r * .38, L * .97], [r * .2, L], [0, L]].map(sc), 14); };
  [[RED, 0, 0, .3, 7.4], [YEL, 1.9, .9, 1.25, 6.6], [GRN, -2.0, .4, -.5, 7.0]].forEach(([c, x, z, y, L], i) => crayon(place(p3[0] + x * s, p3[1] + (.75 + (i === 1 ? .55 : 0)) * s, p3[2] + (z - 2) * s, Math.PI / 2 - (i === 1 ? .12 : 0), y, 0), c, L, .72)); t.at(null);
  const body = K.mesh(t.build(), M), lamp = K.light(X, base + 4.4 * s, Z, [1, .75, .46], 2.6, 34 * s); K.light(-c0 * r0 * .3, r0 * .55, -s0 * r0 * .3, [.92, .96, 1], .5, 30 * s); K.fill(0, 0, 0, [1, .95, .86], .40);
  K.post([X, base, Z], [X, base + Hh * .7, Z], 5.1 * s, 2.8 * s); let v = 0, x = 0, fl = 0; const hit = (n, p) => { strike([M], p); v += .8; fl = 1; }; K.target(X, base + 4 * s, Z, 6 * s, { hit }); K.target(p2[0], p2[1] + 6 * s, p2[2], 2.6 * s, { hit }); K.target(p1[0], p1[1] + 2 * s, p1[2], 2.6 * s, { hit });
  return { update(dt, S) { live(K, own, dt); v += (-x * 60 - v * 2) * Math.min(dt, .03); x += v * Math.min(dt, .03); body.rotation.y = x * .006; fl = Math.max(0, fl - dt); const on = 1 + (quietly ? 0 : .10 * S.beat - .3 * fl * (Math.sin(S.time * 31) > 0 ? 1 : 0)); lamp.power = 2.6 * on; M.uniforms.uOn.value = on; } };
}
