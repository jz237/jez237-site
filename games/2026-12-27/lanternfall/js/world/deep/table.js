// The Hollow on the Table (biome 13): how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// All of it is a model on a maker's bench: sheets of card and ply, each five metres thick, laid one on the other. Every sheet was cut a little differently, so the walls go in steps; the cutter burnt the edges, and between the
// burnt lines one sees the plies. Which covering a room wears is told by `band` in its look, which nothing else asks for while `bands` is 0: 9 sheets (the passages, and what a room gets that says nothing), 1 a smooth painted wall, 4 felt in wooden frames (the Cutting Mat).
const SHEET = 5, h1 = i => { const v = Math.sin(i * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v); };
export default {
  // each sheet has an outline of its own: noise that is the same through its whole thickness, with a sharp step to the next
  sculpt: ({ noise }) => (x, y, z, a) => { const q = y / SHEET + 40, i = Math.floor(q), f = q - i, own = k => (h1(k) - .5) * 2.6 + 1.9 * noise(x * .040 + k * 3.1, k * 7.7, z * .040) + .5 * noise(x * .13, k * 5.3, z * .13), e = .06, t = f > 1 - e ? .5 * (1 - (1 - f) / e) : f < e ? -.5 * (1 - f / e) : 0; return a * (t > 0 ? own(i) * (1 - t) + own(i + 1) * t : t < 0 ? own(i) * (1 + t) - own(i - 1) * t : own(i)); },
  surface: /* glsl */`
{
#if ROOMS==1
 float st=zBand;
#else
 float st=9.;
#endif
 float px=vDepth*.0013,own0=1.-cut,flat0=smoothstep(.55,.80,abs(n.y)),near=smoothstep(60.,14.,vDepth);
 if(st>3.5&&st<4.5){ // the wall of the workroom: green felt stretched in frames of dark wood, pricked all over, and paler where something hung for years
  vec3 an=abs(n); vec2 u=an.y>.6?p.xz:an.x>an.z?p.zy:p.xy; vec2 c=vec2(17.,26.),g=u/c,id=floor(g),f=(fract(g)-.5)*c; vec2 e=c*.5-abs(f); float ed=min(e.x,e.y),fr=smoothstep(1.25+px,1.15-px,ed),lip=smoothstep(.35,.0,abs(ed-1.35)); float hs=h12(id+3.7);
  float fz=vnoise(vec3(u*6.,2.)),fz2=vnoise(vec3(u*19.,5.)),cl=vfbm(vec3(u*.10,hs*9.)); vec3 felt=mix(uRockA,uRockB,.25+.75*cl)*(.80+.28*fz+.22*fz2*near)*(.86+.28*hs); vec2 gh=abs(f-(vec2(hs,fract(hs*7.))-.5)*4.)-c*vec2(.19,.22); felt*=1.+.55*step(.45,fract(hs*13.))*smoothstep(.5,.0,max(gh.x,gh.y)); felt*=mix(1.,.45,smoothstep(3.2,1.2,ed)); vec2 pin=fract(u/1.7)-.5; vec2 pi1=floor(u/1.7); pin-=(vec2(h12(pi1),h12(pi1+9.))-.5)*.7; felt*=1.-.8*smoothstep(.07,.03,length(pin))*step(.55,h12(pi1+3.))*near;
  float al0=e.x<e.y?u.y:u.x,ac=e.x<e.y?u.x:u.y; float gr=vnoise(vec3(al0*.22,ac*3.4,hs)),gr2=vnoise(vec3(al0*.8,ac*13.,hs)); vec3 wd=uRockC*(.55+.7*gr+.35*gr2*near); wd*=mix(.45,1.,smoothstep(.0,.16,ed)); wd*=1.+.9*smoothstep(.22,.0,abs(ed-1.05)); vec3 cc=mix(felt,wd,fr); cc*=1.-.6*lip*(1.-fr);
  al=mix(al,cc,own0); s.rough=mix(s.rough,mix(.96,.42,fr),own0); s.sss=.10*own0*(1.-fr); vec3 tw=(vec3(fz,fz2,vnoise(vec3(u*19.,8.)))-.5)*mix(.5,.10,fr)*near; s.normal=normalize(mix(s.normal,normalize(n+tw),own0)); }
 else if(st>2.5){ // sheets. On the cut side: plies, light and dark by turns, and at the top and bottom of every sheet the brown the cutter left
  float q=p.y/5.+40.,i=floor(q),f=q-i,e=min(f,1.-f)*5.; float hs=h11(i*1.7+3.); vec3 face=mix(uRockB*.86,uRockB*1.18,hs); float fib=vnoise(vec3(p.x*.9,p.y*9.,p.z*.9)),fl=vnoise(p*3.1);
  float pl=f*7.,pi0=floor(pl),pf=abs(fract(pl)-.5); float dark=mod(pi0+step(.5,hs),2.); vec3 cutc=mix(face*1.10,mix(uRockC,face,.42),dark)*(.80+.30*fib+.12*fl); cutc*=mix(1.,.55,smoothstep(.40,.50-px*.5,pf)*smoothstep(.10,.02,px)); float burn=smoothstep(1.05,.0,e-.25*vnoise(vec3(p.xz*.8,i))); cutc=mix(cutc,vec3(.060,.030,.014),burn*.88); cutc*=.72+.5*vnoise(vec3(dot(p.xz,vec2(1.3,.9)),i*3.,2.)); // the cutter's own small stops
  // on the broad side: kraft card, its fibres, the flutes showing through, a pencil line here and there, and the burnt edge where the next sheet begins
  float g=vfbm(vec3(p.xz*.13,i)),spk=smoothstep(.80,.90,vnoise(vec3(p.xz*vec2(7.,1.6),i+3.)))*near,spl=smoothstep(.82,.92,vnoise(vec3(p.xz*vec2(1.8,8.),i+9.)))*near; float flu=.5+.5*sin(dot(p.xz,vec2(.96,.28))*5.6); vec3 top=face*(.84+.36*g)*(1.-.07*flu*smoothstep(.2,.05,px)); top=mix(top,uRockC*1.1,spk*.35); top=mix(top,uRockB*1.5,spl*.35);
  vec2 rl=vec2(dot(p.xz,vec2(.92,.39)),dot(p.xz,vec2(-.39,.92))); float ln=min(abs(fract(rl.x/23.+hs)-.5)*23.,abs(fract(rl.y/31.+hs*.5)-.5)*31.); float pen=smoothstep(.10+px*1.4,.04,ln)*smoothstep(.35,.6,vnoise(vec3(rl*.09,i+5.)))*(.45+.55*vnoise(p*6.)); top=mix(top,vec3(.10,.10,.115),pen*.62);
  vec3 c=mix(cutc,top,flat0); float pores=vnoise(p*17.); c*=.92+.16*pores; al=mix(al,c,own0); s.rough=mix(s.rough,.86-.12*burn*(1.-flat0),own0); vec3 bump=vec3(0.,(dark-.5)*.22*(1.-flat0),0.)+vec3(.96,0.,.28)*cos(dot(p.xz,vec2(.96,.28))*5.6)*.10*flat0*near; s.normal=normalize(mix(s.normal,normalize(n+bump+(vec3(fib,fl,pores)-.5)*.12*near),own0)); s.sss=.12*own0; }
 else if(st>1.5){ // blue paper, and on it everything is drawn in white: the squares, the edge of every sheet as a contour, a cross where two of them meet
  float q=p.y/5.+40.,i=floor(q),f=q-i,e=min(f,1.-f)*5.; vec3 an=abs(n); vec2 u=an.y>.6?p.xz:an.x>an.z?p.zy:p.xy; float wd=vfbm(vec3(u*.11,i)),fb=vnoise(vec3(u*vec2(1.6,11.),i)); vec3 b=mix(uRockA,uRockB,.25+.62*wd+.20*fb)*(.86+.2*vnoise(p*7.)); vec2 g1=abs(fract(u/2.)-.5)*2.,g2=abs(fract(u/10.)-.5)*10.; float fine=smoothstep(.05+px,.01,min(g1.x,g1.y))*smoothstep(.11,.03,px),bold=smoothstep(.085+px*1.3,.02,min(g2.x,g2.y));
  float edge=smoothstep(.16+px*1.6,.06,abs(e-.30))*(1.-flat0),rim=smoothstep(.055+px,.01,abs(e-1.05))*(1.-flat0)*step(.4,fract(dot(p.xz,vec2(.61,.55)))); float rub=.35+.65*smoothstep(.25,.6,vnoise(vec3(u*.9,7.))); float w=sat(fine*.20+bold*.42+edge*.95+rim*.5)*rub; vec3 c=mix(b,vec3(.74,.86,1.),w); al=mix(al,c,own0); s.emissive+=vec3(.45,.68,1.)*w*.055*own0; s.rough=mix(s.rough,.88,own0); s.normal=normalize(mix(s.normal,normalize(n+(vec3(fb,wd,vnoise(p*7.+3.))-.5)*.10*near),own0)); s.sss=.2*own0; }
 else if(st>.5){ // a wall that was painted dark a long time ago, with a wide brush, and rubbed clean of chalk many times
  float br=vnoise(vec3(p.x*.22+p.z*.22,p.y*.05,3.)),b2=vnoise(vec3((p.x+p.z)*2.6,p.y*.25,7.)),cl=vfbm(p*.045+9.),sm=smoothstep(.52,.80,vfbm(vec3(p.x*.07+p.z*.05,p.y*.11,p.z*.07-p.x*.05)+21.)); vec3 c=mix(uRockA*1.35,uRockB*1.05,sat(.30+.55*cl+.22*(br-.5)+.16*(b2-.5))); c+=vec3(.040,.046,.044)*sm*(.5+.5*b2); c*=.93+.12*vnoise(p*5.); al=mix(al,c,own0); s.normal=normalize(mix(s.normal,normalize(n+vec3(b2-.5,0.,.5-b2)*.05*near),own0)); s.rough=mix(s.rough,.74-.10*b2,own0);
  if(n.y>.5){ float bd=p.z/7.5,id=floor(bd),bf=abs(fract(bd)-.5)*7.5,gr=vnoise(vec3(p.x*.12,bd*5.,id*3.)); vec3 w0=mix(vec3(.030,.040,.038),vec3(.082,.090,.076),gr*.8+.35*h11(id)); w0*=smoothstep(3.72,3.60-px,bf)*.75+.25; al=mix(al,w0*(.85+.3*vnoise(p*2.)),flat0*own0); s.rough=mix(s.rough,.52,flat0*own0); } }
 glit=0.;
}
`,
  // pins with heads of glass, still lit where somebody marked a place; shavings from the pencil; clips and tacks. The shapes are in landmarks/table-shapes.js
  eco: [
    { k: 'glasspin', v: 3, m: 'iron', n: 66, s: [3.2, 6.5], y: [-1, 1], gap: 17, stand: 'normal', lamp: 1.25, bright: 2.2, seat: .02, r: [.10, .8], hp: 6, far: 200 },
    { k: 'glasspin', v: 3, m: 'iron', n: 70, s: [1.4, 2.8], y: [-1, 1], gap: 4, near: .8, stand: 'normal', bright: 1.8, seat: .02, hp: 4 },
    { k: 'shaving', v: 3, m: 'gold', n: 150, s: [1.8, 5.5], y: [.35, 1], gap: 5, stand: 'normal', pow: 1.7, bright: .2 },
    { k: 'tack', v: 1, m: 'brass', n: 90, s: [1.4, 2.8], y: [-1, 1], gap: 8, stand: 'normal', bright: .2, seat: .03 },
    { k: 'clip', v: 2, m: 'iron', n: 60, s: [2.6, 5], y: [.45, 1], gap: 11, stand: 'normal', bright: .2 }],
  motes: { style: 0, count: .8, share: .3, drift: [.04, -.12, .03], sway: .8, size: .014, rare: .03, lit: 1.4, color: [1, .92, .78], self: [1, .8, .4], self2: [.4, .6, 1] }
};
