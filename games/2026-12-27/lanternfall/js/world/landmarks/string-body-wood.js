// The paint of bridge, tailpiece, pegs, scroll and bow: the wood of string-kit.js, with four kinds more and two of its kinds painted anew.
//   maple: three hundred years of air and of hands have made it amber. Fine years of the tree lie across it, rays of the tree show as small pale scales, the edges are polished, and it is dark where nobody could reach to clean
//   ebony: black to the eye, but brown where the light goes into it, with fine pores and with scratches where the strings have been changed. 12 brass, 13 silver, 14 gut and felt, 15 hair, 16 silk
import { wood, THREE } from './string-kit.js';
export const HAIR = 15, SILK = 16;
const PAINT = /* glsl */`
if(k0==4){
 float w1=vnoise(vec3(g.x*.05,g.y*.012,g.z*.1)+3.),ph=g.x*.92+4.6*w1,fw=1.2*(abs(gx.x)+abs(gy.x)),f=fract(ph),yr=h11(floor(ph)+.5),fade=1.-smoothstep(.22,.60,fw),yl=smoothstep(.25,.90,f)*(1.-smoothstep(.93,min(1.,.94+fw),f))*(.25+.75*yr*yr);
 vec4 t1=textureGrad(tMatA,vec3(g.x*.052,g.y*.0075,8.),gx*vec2(.052,.0075),gy*vec2(.052,.0075)),t2=textureGrad(tMatA,vec3(g.x*.33,g.y*.034,8.),gx*vec2(.33,.034),gy*vec2(.33,.034)); float px=length(gx)+length(gy)+1e-5,near=1.-smoothstep(.03,.16,px),fib=(t1.r-.47)*.9+(t2.r-.47)*1.1*near,pore=0.;
 // from a ship's length on: single fibres, and short dark pores between them
 if(px<.10){ float pn=1.-smoothstep(.030,.10,px); vec4 t3=textureGrad(tMatA,vec3(g.x*1.45,g.y*.105,8.),gx*vec2(1.45,.105),gy*vec2(1.45,.105)); fib+=(t3.r-.47)*1.25*pn; pore=smoothstep(.60,.80,t3.g+.45*(t2.r-.47))*pn;
  if(px<.030){ vec4 t4=textureGrad(tMatA,vec3(g.x*6.3,g.y*.47,8.),gx*vec2(6.3,.47),gy*vec2(6.3,.47)); float p4=1.-smoothstep(.008,.030,px); fib+=(t4.r-.47)*.95*p4; pore=max(pore,.7*smoothstep(.66,.84,t4.g)*p4); } }
 // rays: small scales that shine a little paler than what lies round them, long along the wood, in uneven clouds
 float ray=0.; for(int i=0;i<2;i++){ float z=i==0?1.:2.3; vec2 q0=vec2(g.x*1.55+.4*w1,g.y*.62)*z; float r0=floor(q0.x); q0.y+=h11(r0+z*31.)*9.; vec2 c0=vec2(r0,floor(q0.y)),e=fract(q0)-.5; float h=h12(c0+z*57.),h2=h12(c0.yx+z*13.),L=.20+.28*h2,wd=(.10+.16*h)*sqrt(max(1.-e.y*e.y/(L*L),0.)),aw=max(.10,1.6*z*(abs(gx.x)+abs(gx.y)*.4+abs(gy.x)+abs(gy.y)*.4)),f0=1.-smoothstep(.45,1.3,aw); ray+=smoothstep(wd+aw*.5,wd-aw*.5,abs(e.x+(h-.5)*.5))*step(.42,fract(h*7.3))*(.4+.6*h2)*f0*(i==0?1.:.7); } ray*=smoothstep(.32,.62,M.r*.6+mid*.4);
 float br=step(abs(p.z-70.),9.)*step(abs(p.x),47.),foot=br*smoothstep(24.,2.,p.y+(big-.47)*18.),head=br*smoothstep(81.,90.,p.y+(big-.47)*7.),side=br*smoothstep(.80,.40,abs(n.z));
 // what gathers in the cut-outs and under the horns, and what runs down from them
 float hx=abs(p.x),soot=br*max(exp(-max(0.,abs(length(vec2(hx*.95,(p.y-40.)*1.02))-10.2)-.2)*.55)*.55,exp(-length(vec2((hx-29.)*.75,p.y-37.))*.13)*.8*(1.-side)),run=br*smoothstep(.42,.66,vnoise(vec3(p.x*.75,p.y*.045,4.))+.25*(t1.r-.5))*smoothstep(6.,-4.,abs(p.y-54.)-22.)*(1.-side);
 float v=.40+yl*.24*fade+(big-.47)*1.05+(mid-.5)*.24+(M.g-.52)*.75-fib*.62+foot*.40+soot*.44+run*.22+side*.14-worn*.22+deep*.2;
 v=clamp(v,0.,1.); vec3 c=v<.45?mix(vec3(.61,.405,.200),vec3(.40,.220,.094),v/.45):mix(vec3(.40,.220,.094),vec3(.105,.044,.020),(v-.45)/.55); c*=1.+.34*ray*(1.-.6*soot); c=mix(c,vec3(.74,.62,.46),head*sat(.70+(A.r-.5)*1.3-yl*.3)*.60); c=mix(c,vec3(.71,.49,.26),worn*.38*(1.-foot*.6));
 float cr=textureGrad(tMatA,vec3(g.x*.42,g.y*.030,4.),gx*vec2(.42,.030),gy*vec2(.42,.030)).b; c*=mix(1.,.55,smoothstep(.60,.42,cr)*near*.7); c*=1.-.38*pore;
 s.albedo=c; s.rough=clamp(.38+.16*M.r-.10*worn-.07*ray+.35*head+.14*foot,.2,.95); s.normal=normalize(n+N*.035+vec3(0.,0.,0.)); s.sss=.10;
 if(lie>-.9){ float d=smoothstep(.0,.8,lie+(big-.47)*1.3+(A.r-.5)*.5); s.albedo=mix(s.albedo,vec3(.70,.60,.49),d*d*.75); s.rough=mix(s.rough,.92,d*d); }
}
else if(k0==5&&vK.w<-1.5&&vK.w>-5.){ // where hands and strings go: long fine scratches with the grain, and a brown glow at the edges
 float px=length(gx)+length(gy)+1e-5,near=1.-smoothstep(.05,.30,px); vec4 t=textureGrad(tMatA,vec3(g.x*.9,g.y*.05,8.),gx*vec2(.9,.05),gy*vec2(.9,.05)); float sc=smoothstep(.62,.80,t.r)*near; s.albedo=s.albedo*.9+vec3(.026,.018,.013)*sc+vec3(.030,.015,.008)*worn*worn; s.rough=clamp(s.rough+.10*sc,.05,1.);
 // the tailpiece: a line of silver let in all round, and below the strings a flower of pearl with a leaf at each side
 if(p.z>150.&&n.y>.55&&abs(p.x)<29.){ float t9=sat((p.z-152.)/110.),hw=mix(27.5,13.5,pow(t9,.82)),e0=min(hw-abs(p.x),min(p.z-156.,259.5-p.z)),aa=max(.03,px*.8),l9=smoothstep(.20+aa,.20-aa*.2,abs(e0-2.6))+.7*smoothstep(.08+aa,.08-aa*.2,abs(e0-3.5));
  vec2 q=vec2(abs(p.x),p.z-191.); float r9=length(q),an=atan(q.x,-q.y),pt=r9-(3.6+3.0*abs(cos(an*3.))),d9=min(max(pt,1.5-r9),r9-.95); vec2 lf=vec2(q.x*.6+q.y*.8,-q.x*.8+q.y*.6); float leaf=max(length(vec2(lf.x-1.6,lf.y+9.6))-7.4,length(vec2(lf.x+5.4,lf.y+9.6))-7.4); vec2 st=vec2(q.x,q.y-15.); leaf=min(leaf,max(length(st-vec2(-5.6,4.))-6.6,.5-st.y)); d9=min(d9,leaf); float pe=smoothstep(aa,-aa*.3,d9)*(1.-smoothstep(.0,.05+aa,-d9-9.)),rim9=smoothstep(.13+aa,.13,abs(d9));
  vec3 sh=.5+.5*cos(6.283*(vec3(0.,.33,.67)+dot(V,n)*.9+vnoise(p*.55)*1.3)); s.albedo=mix(s.albedo,vec3(.70,.66,.58),sat(l9)*.8); s.metal=max(s.metal,sat(l9)*.25); s.albedo=mix(s.albedo,mix(vec3(.70,.67,.62),sh,.22)*(.75+.35*mid),pe); s.albedo*=1.-.75*rim9*(1.-sat(l9)); s.rough=mix(s.rough,.22,max(pe,sat(l9))); } }
else if(k0==12){ s.albedo=mix(vec3(.78,.52,.22),vec3(.28,.17,.07),sat(.35+(M.g-.5)*1.8+(1.-worn)*.35-worn*.3)); s.metal=.9; s.rough=.26+.25*M.r-.1*worn; s.normal=normalize(n+N*.04); }
else if(k0==13){ s.albedo=mix(vec3(.80,.77,.70),vec3(.22,.19,.16),sat((M.g-.45)*2.+.25)); s.metal=.9; s.rough=.24+.22*M.r; s.normal=normalize(n+N*.03+vec3(0.,0.,sin(g.y*9.)*.25*(1.-smoothstep(.1,.5,length(gx)+length(gy))))); }
else if(k0==14){ float tw=sin((g.x+g.y*1.6)*5.),nr=1.-smoothstep(.08,.35,length(gx)+length(gy)); s.albedo=mix(vec3(.030,.018,.014),vec3(.44,.30,.16),worn)*(.8+.25*tw*nr); s.metal=0.; s.rough=.8-.3*worn; s.normal=normalize(n+N*.06); }
else if(k0==16){ float tw=sin(g.y*7.+g.x*2.),nr=1.-smoothstep(.10,.40,length(gx)+length(gy)); vec3 c=worn<.25?vec3(.20,.022,.020):worn<.5?vec3(.030,.085,.055):worn<.75?vec3(.028,.045,.13):vec3(.30,.18,.045); s.albedo=c*(.75+.35*tw*nr); s.metal=0.; s.rough=.45; }
`;
export const paint = K => wood(K, { key: 'body', before: 'int k0=k;if(k>11)k=5;', surface: PAINT });
// Horse hair: a ribbon stands for thirty of them. Near by it is seen through between them, far off it is a veil that thins toward its end. aG: metres across, metres along, how freely it hangs 0..1; aK.y: how far out in the ribbon -1..1
export const hair = (K, still) => K.mat('bowhair', () => K.gfx.gMaterial({ name: 'string-hair', side: THREE.DoubleSide, attributes: 'in vec4 aG,aK;', varyings: 'vec4 vG;vec4 vK', vertex: `vG=aG;vK=aK;float hg=aG.z*aG.z,ph=aK.z*19.;pos.xz+=vec2(.3746,-.9272)*hg*${still ? '.25' : '1.'}*(.9+1.5*sin(uTime*.62+pos.z*.055+ph*.15)+.55*sin(uTime*1.7+ph+aG.y*.18));pos.x+=hg*.35*sin(uTime*1.1+ph*2.);`,
  surface: `bool band=vK.y>.5;float e0=fwidth(vG.x),lv=max(0.,log2(max(e0,1e-6)*27./.42)),q=exp2(-ceil(lv)),a=vG.x*27.*q+(2.9*sin(vG.y*.31+vK.z*9.)*vG.z+vK.z*37.+(vnoise(vec3(vG.x*.8,vG.y*.33,vK.z*9.+2.))-.5)*(band?5.:13.)+(vnoise(vec3(vG.x*2.9,vG.y*.9,vK.z*7.))-.5)*4.)*q,id=floor(a),h=h11(id+vK.z*91.),fr=abs(fract(a)-.5),w=mix(.44,.24,sat(vG.y/26.))*(.65+.6*h)*(band?1.:step(vK.y,.20+.30*h11(id*1.7+3.))); /* toward the sides of a ribbon more and more hairs are missing */ /* the further off, the thicker the strands that are left: never thinner than two pixels, or they would crawl */
if(vG.y>26.*(.45+.55*h)+vK.x||!band&&fr>w)discard;
float lk=vnoise(vec3(vG.x*5.+2.,vG.y*.35,vK.z*3.)),lk2=vnoise(vec3(vG.x*17.,vG.y*.6,1.)),soft=band?.16:.45;
s.albedo=mix(vec3(.80,.73,.58),vec3(.46,.34,.20),h*h*.8+.4*sat(vG.y/20.))*(1.-soft*fr/max(w,.05))*(band?.34+.50*lk+.42*lk2:.75+.4*lk);s.rough=.42;s.sss=.8;s.normal=normalize(s.normal+cross(s.normal,vec3(0.,1.,0.))*((fract(a)-.5)*(band?.35:1.)+(lk-.5)*.8));` }));
