// The Night Line (biome 11): how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// People built here once and the moon has kept it. Walls are laid in cream tile, gone black where the smoke rose; the floor is flags or ballast. Which of the coverings a room wears is told by `band` in its look, which nothing else
// asks for while `bands` is 0: 9 tile with the red course (the passages, and what a room gets that says nothing), 1 tile without it, 2 engine brick, 3 boards, 4 bare soot rock. `own` says how much of it is left on the rock.
export default {
  // hewn by hand and dressed flat: broad shallow faces, nothing that hangs
  sculpt: ({ noise }) => (x, y, z, a) => a * (.9 * noise(x * .035, y * .035, z * .035) + .35 * noise(x * .11, y * .11, z * .11)),
  surface: /* glsl */`
{
#if ROOMS==1
 float st=zBand;
#else
 float st=9.;
#endif
 float px=vDepth*.0013,wall=smoothstep(.80,.60,abs(n.y)),flo=smoothstep(.62,.80,n.y),top0=smoothstep(.62,.80,-n.y),own0=1.-cut; vec2 h2=normalize(n.xz+vec2(1e-4,0.)); float an=floor(atan(h2.y,h2.x)*2.5465+.5)/2.5465; vec2 tg=vec2(-sin(an),cos(an)); float U=dot(p.xz,tg),W0=p.y;
 float smoke=sat(vnoise(p*.050+3.)*.95-.42+.55*smoothstep(-.15,-.75,n.y)+.38*smoothstep(.30,.75,vnoise(vec3(U*.42,W0*.035,7.)))),drip=smoothstep(.55,.80,vnoise(vec3(U*.9,W0*.07,3.)));
 if(st>8.5||st<1.5){ // glazed tile, a hand long, laid in running bond
  vec2 g=vec2(U/.95,W0/.46); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 id=vec2(floor(g.x),row),f=fract(g)-.5; float h=h12(id+17.),h1=h12(id+71.); vec2 e=(.5-abs(f))*vec2(.95,.46); float near=smoothstep(.12,.025,px),edge=min(e.x,e.y),gr=smoothstep(.014+px,.030+px*1.6,edge)*near+(1.-near);
  float gone=step(.992-.03*smoke,h1)*own0,k=wall*own0*mix(1.,smoothstep(.30,.52,A.r+.62-gone),.9); float bn=abs(mod(W0+5.5,11.)-5.5),red=st>8.5?step(bn,.62):0.,blk=st>8.5?step(bn,1.24)*(1.-red):step(abs(mod(W0+2.,17.)-8.5),.31);
  vec3 cream=mix(uRockB,uRockC,h*h*.40)*(.90+.18*h1); vec3 t=mix(cream,vec3(.020,.020,.022),blk); t=mix(t,vec3(.50,.022,.012)*(.75+.5*h),red); t=mix(t,vec3(.30,.24,.15)*cream*2.,.40*drip*(1.-red)); float so=smoothstep(.10,.80,smoke*(st>8.5?1.:.72)+.20*A.r+.12*h)*(st>8.5?1.:.78); t*=mix(1.,st>8.5?.085:.20,so); t=mix(cream*(st>8.5?.26:.44),t,gr);
  t=mix(t,vec3(.060,.052,.045)*(.6+.8*A.r)*mix(1.,.3,so),gone); al=mix(al,t,k); vec2 bv=sign(f)*smoothstep(.13,.02,e)*near; vec3 T3=vec3(tg.x,0.,tg.y); vec3 fl=normalize(vec3(h2.x,n.y*.25,h2.y)); s.normal=normalize(mix(s.normal,normalize(mix(n,fl,.45)+T3*(bv.x*.55+(h-.5)*.07)+vec3(0.,bv.y*.55+(h1-.5)*.07,0.)+(s.normal-n)*.10),k*(1.-gone*.8))); s.rough=mix(s.rough,mix(.09+.08*h1+.24*so,.80,(1.-gr)*near+gone),k); }
 else if(st<2.5){ // engine brick, blue-black and hard, one in nine burnt red
  vec2 g=vec2(U/1.02,W0/.40); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 id=vec2(floor(g.x),row),f=fract(g)-.5; float h=h12(id+5.),h1=h12(id+37.); vec2 e=(.5-abs(f))*vec2(1.02,.40); float near=smoothstep(.15,.03,px),gr=smoothstep(.02+px,.045+px*1.6,min(e.x,e.y))*near+(1.-near),k=wall*own0;
  vec3 t=mix(uRockA*1.6,uRockB*1.7,h)*(.7+.5*A.r); t=mix(t,vec3(.070,.026,.019)*(.6+.7*h1),step(.94,h1)); t=mix(vec3(.055,.052,.048),t,gr); t*=mix(1.,.42,smoothstep(.2,.8,smoke)); t+=vec3(.20,.19,.17)*smoothstep(.74,.92,vnoise(vec3(U*.5,W0*.12,21.)))*.14; float run=smoothstep(.40,.62,vnoise(vec3(U*.30,W0*.030,11.)));/* where the water comes down it is black and shines */ t*=1.-.45*run; al=mix(al,t,k); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.40+(vec3(h,h1,h12(id+9.))-.5)*.16),k)); s.rough=mix(s.rough,mix(.34+.30*h,.13+.08*h1,run),k); }
 else if(st<3.5){ // boards, painted once
  float b=U/1.25,id=floor(b),f=abs(fract(b)-.5)*1.25,gn=vnoise(vec3(U*7.,W0*.35,id*7.)); vec3 t=mix(uRockA,uRockB,.30+.45*h11(id+3.)+.35*gn); t*=smoothstep(.600,.560-px,f)*.8+.2; al=mix(al,t,wall*own0); s.normal=normalize(mix(s.normal,normalize(n+vec3(tg.x,0.,tg.y)*(gn-.5)*.2),wall*own0)); s.rough=mix(s.rough,.62,wall*own0); }
 // underfoot: flags before a platform, ballast where the rails run. Wet, so that every lamp has a second one under it
 if(flo>.01&&st!=4.){ float bal=st>8.5||st>1.5?1.:0.; if(bal<.5){ vec2 g=p.xz/vec2(3.1,2.1); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 id=vec2(floor(g.x),row),e=(.5-abs(fract(g)-.5))*vec2(3.1,2.1); float h=h12(id),gr=smoothstep(.03+px,.07+px*1.6,min(e.x,e.y)); vec3 t=mix(uRockC*.42,uRockB*.50,h)*(.65+.5*A.r)*mix(.35,1.,gr); al=mix(al,t,flo*own0); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.25),flo*own0)); s.rough=mix(s.rough,.20+.24*h,flo*own0); }
  else { vec3 q=p*2.3; float g1=vnoise(q),g2=vnoise(q*2.1+5.); vec3 t=mix(uRockA*.8,vec3(.10,.095,.090),smoothstep(.45,.75,g1*.6+g2*.5)); al=mix(al,t,flo*own0*.9); s.normal=normalize(mix(s.normal,normalize(n+(vec3(g1,g2,vnoise(q+9.))-.5)*1.1*smoothstep(80.,20.,vDepth)),flo*own0)); s.rough=mix(s.rough,.55,flo*own0); }
  float pud=smoothstep(.40,.50,vnoise(p*vec3(.13,.05,.13)+13.))*flo*own0*smoothstep(.86,.97,n.y); s.rough=mix(s.rough,.045,pud); s.normal=normalize(mix(s.normal,n,pud*.95)); al*=1.-.62*pud; }
 // overhead the smoke of nine thousand years
 al=mix(al,vec3(.012,.0115,.012)*(.5+1.1*A.r)*(st>3.5&&st<4.5?2.2:1.),top0*own0*.92); s.rough=mix(s.rough,.62,top0*own0); glit=.0;
}
`,
  // what holds on to these walls: lamps in cages, valves, ventilators, lamps on chains, lime that has come through the roof, and what the porters left standing
  eco: [
    { k: 'cagelamp', v: 2, m: 'iron', n: 88, s: [2.3, 4.2], y: [-.40, .35], gap: 19, stand: 'normal', lamp: 1.5, bright: 2.6, seat: .01, far: 200 },
    { k: 'chainlamp', v: 3, m: 'iron', n: 54, s: [3.5, 9], y: [-1, -.45], gap: 17, stand: 'hang', lamp: 1.4, bright: 2.6, pow: 1.5, far: 200 },
    { k: 'ventilator', v: 2, m: 'iron', n: 44, s: [3, 6.5], y: [-.45, .40], gap: 18, stand: 'normal', bright: .3, seat: .02 },
    { k: 'handwheel', v: 3, m: 'iron', n: 90, s: [1.6, 3.6], y: [-.5, .45], gap: 9, stand: 'normal', bright: .3, seat: .02 },
    { k: 'limedrip', v: 3, m: 'iron', n: 130, s: [1.2, 5.5], y: [-1, -.4], gap: 5, stand: 'hang', pow: 1.8, dim: .2 },
    { k: 'churns', v: 3, m: 'iron', n: 60, s: [1.8, 3.4], y: [.72, 1], gap: 9, stand: 'up', bright: .5, seat: .01 }],
  // smuts coming down, and now and then one that is still alight
  motes: { style: 0, count: 1.05, share: .20, drift: [.10, -.12, .05], sway: 1.4, size: .015, rare: .026, lit: 1.5, color: [.93, .92, .90], self: [.34, .33, .30], self2: [1, .10, .05] }
};
