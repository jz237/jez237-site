// The Open String (biome 14): old varnished spruce and maple, ebony, paper, rosin, dust and layered stone, each known by its place. No three.js in this file.
// MATTER is shared with the meshes (landmarks/string-kit.js): it paints one of the kinds below on a surface that has said where it is. Before it stand:
//   int k: 0 dust 1 varnished spruce 2 bare wood 3 flamed maple, varnished 4 pale maple 5 ebony 6 paper 7 rosin 8 the bow's red wood 9 stone 10 fresh cut wood 11 pearl
//   vec3 g: metres across the grain, along it, and through it; vec2 gx, gy: how g.xy changes over one pixel; float worn: 0..1 where hands have been; float deep: 0..1 where the varnish has gathered;
//   float lie: how willingly dust lies here (under 0 none); float ink: black inlay 0..1; and p n V big mid open A M cut, as in render/terrain.js. It fills c1 (colour), nn (normal), r1 (rough), glit, s.sss, s.emissive
export const MATTER = /* glsl */`
 vec3 c1=vec3(0.),nn=n; float r1=.9,thick=0.,film=0.; float px=length(gx)+length(gy)+1e-5;
 const vec2 WD=vec2(.3746,-.9272); /* the way the light and the wind go */ vec2 wq=vec2(dot(p.xz,WD),dot(p.xz,vec2(.9272,.3746))); vec3 WX=vec3(WD.x,0.,WD.y),WZ=vec3(.9272,0.,.3746);
 #define GRAIN(S,L) textureGrad(tMatA,vec3(g.xy*S,L),gx*S,gy*S)
 bool isWood=k==1||k==2||k==3||k==4||k==10||k==8;
 if(isWood){
  float w1=vnoise(vec3(g.x*.052,g.y*.0065,g.z*.05)+3.);
  // the years of the tree: each its own width and its own darkness, soft on one side and sharp on the other. Past two hundred metres there is only their mean
  float fr=k==10?1.7:k==4?1.35:1.05,ph=g.x*fr+(k==10?2.6*w1+1.5*vnoise(vec3(g.x*.42,g.y*.011,9.)):6.4*w1)/* good years and lean ones */,fw=fr*1.25*(abs(gx.x)+abs(gy.x)),f=fract(ph),yr=h11(floor(ph)+.5),line=smoothstep(.35,.90,f)*(1.-smoothstep(.93,.93+max(.07,fw),f))*(.16+.84*yr*yr*yr);
  float p2=ph*4.6+2.*w1,f2=fract(p2),l2=smoothstep(.2,.8,f2)*(1.-smoothstep(.85,1.,f2))*h11(floor(p2)+9.);
  float fade=1.-smoothstep(.16,.50,fw); line=mix(.13,line,fade); line+=.42*mix(.21,l2,1.-smoothstep(.16,.42,fw*4.6))-.09;
  vec4 t1=GRAIN(vec2(.052,.0075),8.),t2=GRAIN(vec2(.33,.034),8.); float near=1.-smoothstep(.03,.14,px),fib=(t1.r-.47)*.95+(t2.r-.47)*1.25*near; if(px<.07){ float pn=1.-smoothstep(.025,.07,px); vec4 t3=GRAIN(vec2(1.5,.11),8.); fib+=(t3.r-.47)*1.5*pn; line+=.5*smoothstep(.62,.80,t3.g+.35*(t2.r-.47))*pn; if(px<.028){ vec4 t4=GRAIN(vec2(6.3,.47),8.); float p4=1.-smoothstep(.008,.028,px); fib+=(t4.r-.47)*1.1*p4; line+=.35*smoothstep(.66,.84,t4.g)*p4; } } // near by: short pores, and hairs of wood between the years
  if(k==1||k==3){
   // the varnish: how thick it stands decides the colour, from honey where it is thin to a red like old wine
   float v=.50+.42*deep+(M.g-.52)*.75+(big-.47)*1.05-.55*worn+(k==1?.36*line:.16*line)+fib*.55;
   float flame=0.; if(k==3){ float fn=vnoise(vec3(g.y*.21,g.x*.085,1.)),fp=g.y*1.5+7.*fn+g.x*.16+V.y*2.2; flame=(sin(fp)+.55*sin(fp*2.3+4.*fn))*.33+.5; float ff=1.-smoothstep(.5,1.6,2.*(abs(gx.y)+abs(gy.y))); flame=mix(.5,flame,ff*(.35+.65*smoothstep(.25,.7,mid))); v+=(.5-flame)*.60; }
   // where the lacquer has gone the wood stands bare; its edge is chipped along the net of fine cracks
   vec4 cr=GRAIN(vec2(.83,1.07),10.); float net=(cr.g-.12)*near*smoothstep(.46,.70,M.b+(mid-.5)*.6)*.50;
   float gone=smoothstep(.56,.66,worn*.62+(big-.47)*.9+(A.r-.5)*.30+(mid-.5)*.16+net*.10);
   v=clamp(v+net*.22,0.,1.); c1=v<.5?mix(vec3(.50,.300,.125),vec3(.250,.092,.034),v*2.):mix(vec3(.250,.092,.034),vec3(.085,.024,.014),v*2.-1.);
   vec3 bare=mix(vec3(.60,.42,.24),vec3(.33,.19,.095),sat(line*1.1+.35*flame+.25-fib*.9)); c1=mix(c1,bare,gone*.85);
   r1=mix(.12+.15*M.r+.10*net+.05*line,.72,gone); nn=normalize(n+(MN*.020+N*.012)*(1.-gone));
   if(px<.10){ vec2 q0=vec2(g.x*8.5+1.2*w1,g.y*.95); float r0=floor(q0.x); q0.y+=h11(r0+5.)*7.; vec2 c0=vec2(r0,floor(q0.y)),e=fract(q0)-.5; float h=h12(c0+3.),L=.18+.30*h,wd=.17*sqrt(max(1.-e.y*e.y/(L*L),0.)),aw=max(.06,6.*(abs(gx.x)+abs(gy.x))),po=smoothstep(wd+aw*.5,wd-aw*.5,abs(e.x+(h-.5)*.5))*step(.45,fract(h*5.7))*(1.-smoothstep(.4,1.2,aw)); c1*=1.-.50*po*(1.-.5*gone);
    float n3=smoothstep(.55,.92,cr.g)*near*(1.-gone)*smoothstep(.28,.52,M.b+(mid-.5)*.5); c1*=1.-.30*n3; r1+=.22*n3+.12*po; nn=normalize(nn+MN*.03*near+N*.05*near); }
   // a hair's breadth of relief: the hard lines of the years stand up under the lacquer
   float rel=(f-.62)*fade*near*.10*yr; vec3 gn=normalize(cross(vec3(0.,0.,1.),n)+1e-4); nn=normalize(nn-gn*(k==1?rel:0.));
  } else if(k==8){ c1=mix(vec3(.27,.074,.030),vec3(.070,.016,.010),sat(.34+line*.6-fib*.9+(M.g-.5)*1.3)); c1*=.74+.52*vnoise(vec3(g.x*.35,g.y*.07,3.)); r1=.20+.2*M.r; nn=normalize(n+N*.02); }
  else if(k==4){ // maple that never saw varnish, only air and three hundred years of dust
   // it is cut so that the rays of the tree show: thousands of short dark dashes along the grain, in two sizes. Rain has run down it in long stains, hands have browned its feet, and the strings have powdered its head white
   float ray=0.,rel=0.; vec2 w0=vec2(g.x+1.1*(w1-.5)+.5*(t1.r-.5),g.y); for(int i=0;i<2;i++){ float z=i==0?1.:2.7; vec2 q0=vec2(w0.x*2.7,w0.y*.80)*z; float r0=floor(q0.x); q0.y+=h11(r0+z*31.)*9.; vec2 c0=vec2(r0,floor(q0.y)),e=fract(q0)-.5; float h=h12(c0+z*57.),h2=h12(c0.yx+z*13.),L=.12+.36*h2,wd=(.05+.17*h)*sqrt(max(1.-e.y*e.y/(L*L),0.)),aw=max(.05,2.7*z*(abs(gx.x)+abs(gy.x))*.7),f0=1.-smoothstep(.35,1.1,aw),d=smoothstep(wd+aw*.5,wd-aw*.5,abs(e.x+(h-.5)*1.3*(.5-wd)+(h2-.5)*e.y*.35))*step(.01,wd); ray+=mix(.10,d*step(.38,fract(h*7.3))*(.45+.55*h2),f0)*(i==0?.95:.70)*(.40+1.1*smoothstep(.3,.7,M.r)); rel+=d*e.x*f0; }
   float run=smoothstep(.50,.80,GRAIN(vec2(.0048,.055),5.).g+(big-.47)*.5)*smoothstep(.75,.3,abs(n.y)),br=step(abs(p.z-70.),8.)*step(abs(p.x),46.),foot=br*smoothstep(26.,3.,p.y+(big-.47)*22.),head=br*smoothstep(80.,90.,p.y+(big-.47)*8.),side=smoothstep(.75,.35,abs(n.z))*br;
   float v=sat(line*.24+.22-fib*.55+(M.g-.52)*1.1+(big-.47)*1.2+ray*.62*(1.-.55*side)+deep*.25+foot*.38+run*.36+side*.24);
   c1=v<.5?mix(vec3(.60,.420,.245),vec3(.355,.205,.098),v*2.):mix(vec3(.355,.205,.098),vec3(.105,.046,.022),v*2.-1.); c1=mix(c1,c1*vec3(1.05,.70,.50),foot*.55); c1=mix(c1,vec3(.70,.61,.50),head*sat(.75-ray*.6+(A.r-.5)*1.2)*.62);
   float cr=GRAIN(vec2(.030,.42),4.).b; c1*=mix(1.,.45,smoothstep(.62,.40,cr)*near*.8); // a hair crack here and there
   r1=.34+.22*M.r+.10*ray+.25*head; nn=normalize(n+N*.05+normalize(cross(vec3(0.,0.,1.),n)+1e-4)*rel*.10); }
  else if(k==2){ c1=mix(vec3(.52,.335,.175),vec3(.225,.120,.055),sat(line*.95+.25-fib*1.0+(M.g-.5)*.9+(big-.5)*.7+deep*.5)); r1=.74+.12*t1.r; nn=normalize(n+N*.10); }
  else { float sp=GRAIN(vec2(.75,.05),8.).r,tw=GRAIN(vec2(.115,.0043),8.).r; /* long bundles of fibres that have come away together */ c1=mix(vec3(.80,.60,.36),vec3(.43,.245,.105),sat(line*1.35+(sp-.45)*1.7*near+(.47-tw)*1.15-fib*.7+deep*.7)); c1*=1.-.45*smoothstep(.60,.74,t2.r)*near; r1=.86; nn=normalize(n+N*.05+cross(n,vec3(0.,0.,1.))*(sp-.47)*.5*near); /* no more: along a wall that the sun only grazes every bump would be a stain */ }
  c1=mix(c1,vec3(.016,.012,.011),ink); r1=mix(r1,.30,ink);
  // dust lies in the channel along the rim, in corners and in the lee, and thins out in long tongues with the wind
  if(lie>-.9){ float ws=vnoise(vec3(wq.x*.085,wq.y*.42,2.)); float d=lie+(big-.47)*1.7+(ws-.5)*.55+(A.r-.5)*.55+(t2.r-.47)*.6*near; vec4 dg=textureGrad(tMatA,vec3(p.xz*.42,5.),dX.xz*.42,dY.xz*.42); film=smoothstep(-.34,.44,d); film=smoothstep(.0,.55,film*film*1.25+(dg.r-.55)*.9*film)*.9; thick=smoothstep(.22,.40,d+(dg.r-.5)*.35); }
 }
 if(k==0||thick>0.){
  // dust, combed by one wind: ripples a stride apart near by, great ones from further, two trains of each so that they fork and end as real ones do; coarse dark grains lie in the troughs
  float wr=vnoise(vec3(wq.x*.11,wq.y*.055,5.)),pw=length(vec2(dot(dX.xz,WD),dot(dY.xz,WD)));
  float a1=wq.x*6.6+7.*wr+big*9.,a2=wq.x*6.1+wq.y*.9+5.*wr-big*7.,fa=1.-smoothstep(.35,1.5,pw*6.6),b1=wq.x*1.18+4.4*wr+big*5.,fb=1.-smoothstep(.35,1.5,pw*1.18);
  float lee=smoothstep(.10,.34,dot(n.xz,WD)),calm=smoothstep(.36,.62,M.r*.35+mid*.65)*(1.-lee)*smoothstep(.62,.86,n.y);
  float s1=(cos(a1)+.42*cos(2.*a1+.9)+.75*cos(a2))*.5*fa*calm,s2=(cos(b1)+.42*cos(2.*b1+.9)+.22*cos(3.*b1+1.7))*fb*(.35+.65*calm)*(1.-lee);
  vec4 dg=textureGrad(tMatA,vec3(p.xz*.42+.3,5.),dX.xz*.42,dY.xz*.42); vec2 db=textureGrad(tMatB,vec3(p.xz*.42+.3,5.),dX.xz*.42,dY.xz*.42).xy*2.-1.;
  vec3 dn=normalize(n-WX*(s1*.44+s2*.15)+N*.06+vec3(db.x,0.,db.y)*.30+WZ*(s1*(wr-.5)*.10));
  float tr=(sin(a1)*.6+sin(a2)*.4)*fa*calm,sl=vnoise(vec3(wq.y*1.3,wq.x*.05,9.));
  vec3 d1=mix(vec3(.60,.505,.435),vec3(.82,.745,.645),sat(.55+(M.g-.52)*1.5+(big-.47)*1.6)); d1=mix(d1,vec3(.70,.565,.52),smoothstep(.45,.75,wr)*.35); d1*=(1.+.10*tr-.06*lee*sl)*(.90+.20*dg.r); d1=mix(d1,d1*vec3(.62,.56,.54),smoothstep(.25,.95,-tr)*.42*fa);
  float dr=.93; 
  // small stones, each with its shade, and the line of steps something light has left
  if(px<.20&&k==0){ float C=2.3; vec2 q2=wq/C,i2=floor(q2),o2=fract(q2); vec3 h=h33(vec3(i2,7.)); float few=step(h.x,.07+.45*smoothstep(.48,.70,mid)); if(few>0.){ float R1=.035+.10*h.y*h.y; vec2 e=o2-(vec2(.22,.22)+.42*h.zy); float an=h.z*6.3,ds=length(e*vec2(1.+.35*sin(an+atan(e.y,e.x)*2.),1.)); float in1=smoothstep(R1,R1*.86,ds),aa=1.-smoothstep(.08,.20,px),tail=smoothstep(R1*1.05,R1*.45,abs(e.y))*smoothstep(-R1*.2,R1*.4,e.x)*smoothstep(R1*4.6,R1*1.4,e.x)*(1.-in1); d1*=1.-.52*tail*aa; d1=mix(d1,mix(vec3(.23,.12,.085),vec3(.42,.30,.25),h.z)*(.7+.6*A.r),in1*aa); dn=normalize(mix(dn,normalize(WX*e.x/R1+WZ*e.y/R1+vec3(0.,.75,0.)+N*.3),in1*aa)); } }
  // and here and there a line of steps: something light went by, two by two, and has not come back
  if(px<.11&&k==0&&n.y>.8){ float bx=wq.x+wq.y*.35,tk=wq.y*.94+7.*sin(bx*.061)+2.6*sin(bx*.17+1.),li=floor(tk/64.+.5); tk-=li*64.; float st=bx/1.15,si=floor(st),sd=mod(si,2.)*2.-1.; vec2 e=vec2((st-si-.5)*1.15,tk-sd*.30); float on=step(.35,h11(li*3.7+floor(bx/140.)+5.))*(1.-smoothstep(.05,.11,px)),q0=length(e*vec2(4.6,6.6)),pit=smoothstep(1.05,.55,q0)*on,lip=smoothstep(.45,0.,abs(q0-1.25))*on; d1*=1.-.36*pit*smoothstep(1.,-1.,e.x*4.6)-.10*pit+.14*lip*step(0.,e.x); dn=normalize(dn+(WX*e.x*4.+WZ*e.y*5.)*(lip*.5-pit*.9)); }
  if(k==0){ c1=d1; nn=dn; r1=dr; glit=max(glit,1.1); }
  else { c1=mix(c1,d1,thick); nn=normalize(mix(nn,dn,thick)); r1=mix(r1,dr,thick); glit=max(glit,.4*thick); }
 }
 if(isWood&&film>0.){ float a=film*(1.-thick)*.42; c1=mix(c1,vec3(.66,.56,.46),a); r1=mix(r1,.86,min(1.,a*1.7)); }
 if(k==5){ // ebony, polished by hands, brown where the light goes into it
  float t=GRAIN(vec2(.30,.022),8.).r,t0=GRAIN(vec2(.050,.006),8.).r; c1=mix(vec3(.006,.005,.006),vec3(.024,.0135,.0095),sat((t-.45)*1.7+(t0-.45)*1.6+.18)); c1=mix(c1,vec3(.036,.027,.023),worn*.6); r1=.13+.18*M.r+.12*worn+.12*smoothstep(.15,.45,abs(n.y))*smoothstep(.97,.80,abs(n.y)); nn=normalize(n+N*.018+MN*.012);
  if(lie>-.9){ float d=smoothstep(-.1,.7,lie+(big-.47)*1.4+(A.r-.5)*.6); d*=d; c1=mix(c1,vec3(.50,.42,.34),d*.45); r1=mix(r1,.86,d); } }
 if(k==6){ // old paper: fibres, clouds, brown where it was held
  float fb1=GRAIN(vec2(.40,.31),5.).r; c1=mix(vec3(.80,.735,.60),vec3(.66,.545,.375),sat((big-.45)*1.2+(M.g-.5)*.9+deep*.7))*(.93+.14*fb1); c1=mix(c1,vec3(.50,.33,.17),smoothstep(.70,.80,mid)*smoothstep(.5,.8,A.r)*.5); r1=.92; s.sss=.7; nn=normalize(n+N*.05); c1*=1.-.93*ink; }
 if(k==7){ // rosin: amber one sees into. Clouds and flaws hang in it at their own depth, and slide as one goes by
  vec3 rd=refract(-V,n,.66); vec3 q1=p+rd*3.,q2=p+rd*9.; float c0=vnoise(q1*.36),c2=vnoise(q2*.13+7.); vec2 rg=vec2(rd.x+rd.y*.6,rd.z+rd.y*.5),g0=vec2(p.x+p.y*.6,p.z+p.y*.5); vec2 ga=vec2(dX.x+dX.y*.6,dX.z+dX.y*.5),gb=vec2(dY.x+dY.y*.6,dY.z+dY.y*.5);
  #define DEEP(D,S,L) textureGrad(tMatA,vec3((g0+rg*D)*S,L),ga*S,gb*S)
  vec4 f1=DEEP(1.6,.070,10.),f2=DEEP(5.,.043,10.),f3=DEEP(.7,.16,2.); float flaw=smoothstep(.52,.88,f1.g)*smoothstep(.46,.66,c0)*.55+smoothstep(.46,.85,f2.g)*smoothstep(.44,.64,c2)*.45; c0=c0*.72+.34*f3.r*c0+.10*f2.r;
  c1=mix(vec3(.085,.017,.002),vec3(.50,.185,.026),sat(c0*.75+c2*.65-.18)); c1=mix(c1,vec3(.86,.42,.085),deep*.8); c1=mix(c1,vec3(.92,.60,.24),flaw*(n.y>0.?.45:.10)*(1.-.6*worn)); float gl=smoothstep(.20,.85,c2*.65+c0*.45); vec3 gi=giAt(p+n*4.); s.emissive+=(mix(vec3(.55,.10,.004),vec3(1.2,.46,.05),gl)+vec3(1.3,.5,.06)*deep*.6)*mix(1.,.70,smoothstep(0.,.9,n.y))*(.030+.55*dot(gi,vec3(.34)))*(.30+1.25*gl*gl)*(.35+.65*open)+vec3(1.,.62,.18)*flaw*(.04+.55*dot(gi,vec3(.33)))*(1.-.8*worn);
  r1=.07+.12*M.r+.10*f3.r; s.sss=.85; nn=normalize(n+N*.05+MN*.05*(1.-worn)); if(worn>0.){ float pw1=sat(worn*(.55+.9*ink+(A.r-.5)*.8)); c1=mix(c1,vec3(.80,.62,.40),pw1*.75); r1=mix(r1,.8,pw1); s.emissive*=1.-.6*pw1; } }
 if(k==11){ float e=vnoise(p*.8+V*2.2),e2=vnoise(p*2.3-V*3.); c1=mix(vec3(.62,.82,.80),vec3(.92,.66,.80),e); c1=mix(c1,vec3(.80,.84,.58),smoothstep(.45,.8,e2)*.6); r1=.12; s.sss=.3; }
 if(k==9){ // layered stone: broad beds, thin ones in them, a few nearly black; dark water stains down the steep sides, dust on every ledge
  float y1=p.y+(big-.47)*4.6+(M.r-.5)*1.2+dot(p.xz,vec2(.020,-.012)),yp=abs(dX.y)+abs(dY.y)+px*.15; float b0=vnoise(vec3(2.,y1*.21,3.)),b1=vnoise(vec3(0.,y1*.62,3.)),b2=mix(.5,vnoise(vec3(4.,y1*2.1,9.)),1.-smoothstep(.12,.45,yp)); float t=b0*.42+b1*.38+b2*.30;
  c1=mix(vec3(.27,.105,.062),vec3(.53,.275,.175),smoothstep(.34,.60,t)); c1=mix(c1,vec3(.72,.56,.45),smoothstep(.60,.72,t)*.85); c1=mix(c1,vec3(.090,.048,.040),smoothstep(.60,.70,b1*.7+b2*.35)*step(b0,.62)*.80); c1*=.72+.50*A.r;
  float st=smoothstep(.52,.78,vnoise(vec3(dot(p.xz,vec2(1.,.6))*.42,p.y*.030,dot(p.xz,vec2(-.6,1.))*.42)))*smoothstep(.55,.15,abs(n.y)); c1=mix(c1,c1*vec3(.34,.29,.30),st*.75);
  float led=(b2-.5)*.6+(b1-.5)*.5; nn=normalize(n+N*.40+MN*.22+vec3(0.,1.,0.)*led*.5*(1.-smoothstep(.2,.7,yp))*(1.-abs(n.y))); r1=.88-.25*st;
  float up2=smoothstep(.66,.90,n.y+(A.r-.5)*.35+led*.3); c1=mix(c1,vec3(.70,.60,.53)*(.86+.2*A.r),up2); nn=normalize(mix(nn,n+N*.1,up2)); }
`;
// Wherever a face is cut straight across the grain one looks at the ends of the fibres: the years stand there as rings round a heart that lies off to one side, fine pale rays run out from it, pores lie in it like pricks of a needle, and in old wood a few cracks have opened along the rays.
// It goes on top of MATTER and asks the same names, and it finds such faces by itself: nothing changes there as one goes along the grain (g.y). g.xz has to be a place across the grain, in metres
export const ENDS = /* glsl */`
 if(k==1||k==2||k==3||k==4||k==10||k==8){ float E9=dot(dX,dX),F9=dot(dX,dY),G9=dot(dY,dY),D9=max(E9*G9-F9*F9,1e-14),en=smoothstep(.30,.07,(G9*gx.y*gx.y-2.*F9*gx.y*gy.y+E9*gy.y*gy.y)/D9); if(ef>=0.)en=ef; en*=1.-ink; if(en>.01){
  vec2 e9=dot(ac,ac)>0.?ac:g.xz,q9=e9-vec2(-7.3,-10.7); float pw=sqrt(E9)+sqrt(G9)+1e-5,l9=length(q9)+1e-3,w9=vnoise(vec3(e9*.13,g.y*.01+2.)),rr=l9+2.6*w9+.35*vnoise(vec3(e9*.7,5.)),fr=k==4?1.7:1.35,ph=rr*fr,f9=fract(ph),y9=h11(floor(ph)+.5),fw=fr*pw*1.2,an=atan(q9.y,q9.x)*.1591549,nr=1.-smoothstep(.04,.22,pw);
  float li9=mix(.20,smoothstep(.20,.86,f9)*(1.-smoothstep(.88,.88+max(.10,fw),f9))*(.25+.75*y9*y9),1.-smoothstep(.18,.55,fw)),p3=rr*fr*4.3,l3=smoothstep(.2,.8,fract(p3))*(1.-smoothstep(.82,1.,fract(p3)))*h11(floor(p3)+4.)*(1.-smoothstep(.16,.45,fw*4.3));
  float ra=textureGrad(tMatA,vec3(an*66.,rr*.043,8.),vec2(pw*10.5/max(l9,2.),0.),vec2(0.,pw*.043)).r,rb=textureGrad(tMatA,vec3(an*230.,rr*.11,8.),vec2(pw*36.6/max(l9,2.),0.),vec2(0.,pw*.11)).r,po=textureGrad(tMatA,vec3(e9*.43,5.),vec2(pw*.43,0.),vec2(0.,pw*.43)).r,pq=textureGrad(tMatA,vec3(e9*1.7,5.),vec2(pw*1.7,0.),vec2(0.,pw*1.7)).r;
  float si=an*17.+.10*w9,sh=h11(floor(si)+11.),op=sat(1.-abs(rr-9.-26.*fract(sh*7.))/(5.+9.*fract(sh*13.))),wd=.17*op*sqrt(op)*step(.35,sh),ck=smoothstep(wd+pw*.6,wd-pw*.6,abs(fract(si)-.5)*.3696*l9+.10*(po-.5))*step(.004,wd);
  vec3 la=k==10?vec3(.66,.445,.235):k==2?vec3(.36,.215,.105):k==4?vec3(.52,.325,.150):ef>=0.?vec3(.42,.185,.070):vec3(.30,.120,.045),lb=k==10?vec3(.315,.160,.066):k==2?vec3(.130,.066,.030):k==4?vec3(.170,.078,.032):vec3(.080,.026,.014);
  vec3 c9=mix(la,lb,sat(.12+li9*.80+l3*.32+(.47-ra)*1.15+(.47-rb)*.8*nr+(po-.55)*.75+(pq-.55)*.7*nr+(big-.47)*.8+deep*.30)); c9*=1.-.80*ck; if(k==1||k==3||k==8)c9*=.92+.3*M.r;
  c1=mix(c1,c9,en); r1=mix(r1,k==1||k==3||k==8?.34+.25*po:k==4?.62:.90,en); nn=normalize(mix(nn,normalize(n+N*(k==10?.08:.07)),en)); } }
`;
export default {
  // The ground of this country is laid down in land/string-map.js; here only the stone west of the wood gets its ledges (land/string.js says where: rough). a: how much, in metres at the most about 1.2
  sculpt: ({ noise }) => (x, y, z, a) => { const n = noise(x * .021, y * .03, z * .021), t = (y + 5 * n) / 5.4, f = t - Math.floor(t); return a * (.75 * noise(x * .06, y * .06, z * .06) + .9 * ((f < .7 ? f / .7 : (1 - f) / .3) - .5)); },
  surface: /* glsl */`
 { const float HW[87]=float[87](0.,0.,0.,56.9,70.4,80.4,87.9,93.6,98.1,102.1,105.6,108.4,111.1,113.1,114.9,115.9,116.9,117.4,117.9,117.9,117.9,117.6,116.9,116.1,114.9,113.6,112.4,111.1,109.6,108.1,106.4,104.4,102.4,99.1,93.9,89.6,87.4,85.9,85.1,84.4,83.9,83.6,83.4,83.4,83.9,84.4,85.1,86.4,88.1,90.6,94.9,100.1,105.9,113.6,120.1,124.1,127.6,130.6,133.4,135.9,137.9,139.9,141.4,142.6,143.9,144.6,144.9,144.9,144.6,143.9,142.9,141.6,139.6,137.4,134.6,131.6,127.9,123.4,118.1,112.1,104.6,95.6,85.1,70.1,39.9,0.,0.);
  vec3 q=p,dX=dFdx(p),dY=dFdy(p); float ax=abs(q.x),sx=q.x<0.?-1.:1.;
  // metres to the outline of the instrument, + inside; its top; how deep under that
  float zi=clamp((q.z+150.)/5.,1.,@HM@.); int i0=int(zi); float zf=zi-float(i0),h0=HW[i0-1],h1=HW[i0],h2=HW[min(i0+1,@HL@)],h3=HW[min(i0+2,@HL@)],hs=zf<.5?mix(h1-h0,h2-h1,zf+.5):mix(h2-h1,h3-h2,zf-.5);
  float bz=min(min((mix(h1,h2,zf)-ax)/sqrt(1.+hs*hs*.04),q.z+138.),271.6-q.z-q.x*q.x*.00067),bt=sat(bz/84.),top=-14.+18.*(1.-pow(1.-bt,2.1))-3.*exp(-(bz-9.)*(bz-9.)/36.)-2.*smoothstep(4.,0.,bz)*step(bz,4.),dp=top-q.y;
  bool inb=bz>-1.8&&q.z>-139.5;
  int k=0; float worn=0.,deep=0.,lie=-1.,ink=0.,dull=0.; vec3 g=vec3(q.x-sx*q.y,q.z,q.y); vec2 gx=vec2(dX.x-sx*dX.y,dX.z),gy=vec2(dY.x-sx*dY.y,dY.z);
  vec2 ac=vec2(0.); float ef=-1.; /* ac: the place across the grain, where g.xz is not one; ef: how much of the ends one sees, where the ground's own triangles would tell too roughly */
  #define ACROSS g=vec3(q.y+(q.z-70.)*.6,q.x,q.z-70.);gx=vec2(dX.y+dX.z*.6,dX.x);gy=vec2(dY.y+dY.z*.6,dY.x);
  if(inb){
   if(dp<3.4&&n.y>.55||dp<1.6&&n.y>.2||dp<.8){ k=1; deep=smoothstep(34.,2.,bz)*.55; worn=smoothstep(3.4,.2,bz)*.55+smoothstep(26.,8.,length((q.xz-vec2(sx*96.,-96.))*vec2(1.,.7)))*.35+smoothstep(30.,6.,length((q.xz-vec2(sx*24.,70.))*vec2(.8,1.)))*.30; lie=n.y*1.15-1.66+.80*exp(-(bz-9.)*(bz-9.)/30.)+(1.-open)*1.1+.50*exp(-dot(vec2(q.x*.040,(q.z-34.)*.030),vec2(q.x*.040,(q.z-34.)*.030)));
    float il=abs(abs(bz-6.2)-1.05); ink=smoothstep(.46,.46-max(.10,px0),il)*step(.5,n.y); }
   else if(bz>6.&&dp<8.8&&abs(n.y)<.75){ k=q.x<-38.&&q.x>-66.&&q.z>118.&&q.z<238.?10:2; deep=k==10?smoothstep(6.5,8.5,dp)*.5+smoothstep(1.6,.6,dp)*.7:.55; g=vec3(q.y+q.x*.25,q.z,q.x); gx=vec2(dX.y+dX.x*.25,dX.z); gy=vec2(dY.y+dY.x*.25,dY.z); }
   else if(q.y<-56.){ k=2; deep=.25; lie=.25+(1.-open)*.8-.6*step(n.y,.6); }
   else if(bz<2.6&&n.y<.6){ k=3; g=vec3(q.y,abs(n.x)>abs(n.z)?q.z:q.x,0.); gx=vec2(dX.y,abs(n.x)>abs(n.z)?dX.z:dX.x); gy=vec2(dY.y,abs(n.x)>abs(n.z)?dY.z:dY.x); deep=.35+.5*smoothstep(10.,7.4,dp); lie=n.y*1.2-.75+(1.-open)*.55; }
   else { k=2; deep=.2*smoothstep(-20.,-50.,q.y); if(abs(n.y)<.62){ bool ex=abs(n.x)>abs(n.z); g=vec3(q.y,ex?q.z:q.x,0.); gx=vec2(dX.y,ex?dX.z:dX.x); gy=vec2(dY.y,ex?dY.z:dY.x); } }
  }
  // the Button: a room turned out of one dark log, so its years stand round it as rings
  if(q.z>267.&&dp>6.){ vec2 r2=q.xy-vec2(0.,-44.); float r=length(r2); if(r<30.){ vec2 d2=r2/max(r,.1); k=2; deep=.95*smoothstep(266.,274.,q.z); lie=n.y>.6?-.45:-1.; g=abs(n.z)>.6?vec3(r,abs(atan(r2.y,r2.x))*16.,q.z):vec3(q.z*1.6+r*.5,abs(atan(r2.y,r2.x))*16.,r); float g1=length(dX),g2=length(dY); gx=abs(n.z)>.6?vec2(dot(dX.xy,d2),g1):vec2(dX.z*1.6,g1); gy=abs(n.z)>.6?vec2(dot(dY.xy,d2),g2):vec2(dY.z*1.6,g2); } }
  if(abs(q.z-70.)<7.&&ax<42.&&q.y>3.2&&!(n.y>.6&&q.y<7.5)){ k=4; ACROSS; lie=n.y-1.05+(1.-open)*.5; deep=smoothstep(10.,2.,q.y)*.5+smoothstep(84.,90.,q.y)*.35; }
  else if(q.z<-7.&&q.z>-236.&&ax<23.&&q.y>-30.&&dp<-3.||q.z<-130.&&q.z>-236.&&ax<19.&&q.y>mix(-11.,-27.,smoothstep(-235.,-128.,q.z))-1.5){ float bh=mix(62.,19.,clamp((-10.-q.z)/212.,0.,1.)); if(q.z>-223.&&(q.y>bh-8.&&ax<21.)){ k=5; g=vec3(q.x+q.y,q.z,0.); gx=vec2(dX.x+dX.y,dX.z); gy=vec2(dY.x+dY.y,dY.z); lie=n.y-1.35+(1.-open)*.2; float sd=abs(abs(q.x)-mix(15.,7.5,sat((70.-q.z)/292.))); sd=min(sd,abs(abs(q.x)-mix(5.,2.5,sat((70.-q.z)/292.)))); worn=smoothstep(1.2,.2,sd)*step(.5,n.y); } else { k=3; g=vec3(q.y+q.x,q.z,0.); gx=vec2(dX.y+dX.x,dX.z); gy=vec2(dY.y+dY.x,dY.z); worn=.45*smoothstep(-150.,-190.,q.z)*step(q.y,20.); lie=n.y*1.2-1.5; } }
  if(q.z<-222.&&ax<62.&&q.y>-14.){ float r=length(q.yz-vec2(26.,-290.)); k=3; g=vec3(r,atan(q.y-26.,q.z+290.)*24.,q.x); float g1=length(vec2(dX.y,dX.z)),g2=length(vec2(dY.y,dY.z)); gx=vec2(dot(dX.yz,normalize(q.yz-vec2(26.,-290.))),g1); gy=vec2(dot(dY.yz,normalize(q.yz-vec2(26.,-290.))),g2); if(q.z>-256.){ g=vec3(q.y+q.x,q.z,0.); gx=vec2(dX.y+dX.x,dX.z); gy=vec2(dY.y+dY.x,dY.z); } deep=.2; worn=.4*smoothstep(26.,32.,r); lie=n.y*1.2-1.35+(1.-open)*.4; if(r<17.&&ax<22.){ dull=.40; ef=smoothstep(.62,.93,abs(n.x)); ac=q.yz-vec2(23.3,-272.); /* turned out of one log that lies across: rings on both its ends, and round about the grain runs from one to the other */ vec2 o=q.yz-vec2(19.,-281.),d=o/max(length(o),.1); g=vec3(length(o),q.x,atan(o.x,o.y)*12.); gx=vec2(dot(dX.yz,d),dX.x); gy=vec2(dot(dY.yz,d),dY.x); deep=.12; } /* in the vault the lacquer is blind: on the net of its cracks every lamp drew white scratches */ if(ax>14.2&&q.y<19.&&q.y>-4.&&q.z>-268.&&(q.z>-259.||r>33.)){ k=5; g=vec3(q.z+q.y,q.x,0.); gx=vec2(dX.z+dX.y,dX.x); gy=vec2(dY.z+dY.y,dY.x); lie=n.y-1.25; } }
  // the Worm's Way: bored through one log. Its years run along it, its flames stand round it as rings
  if(ax<11.5&&q.z<-104.&&q.z>-259.&&q.y>-42.&&q.y<44.){ const vec2 WW[6]=vec2[6](vec2(-112.,-30.),vec2(-146.,-12.),vec2(-176.,1.),vec2(-222.,1.5),vec2(-241.,14.),vec2(-256.,33.)); float bd=1e4,so=0.,al0=0.,ad=0.; vec2 bt2=vec2(1.,0.),bo=vec2(0.); for(int i=0;i<5;i++){ vec2 a=WW[i],b=WW[i+1]-a,w=q.zy-a; float L=length(b); vec2 t=b/L; float s=dot(w,t),c=clamp(s,i==0?-14.:0.,L); vec2 o=w-t*c; float d=dot(o,o); if(d<bd){ bd=d; bt2=t; bo=o; so=w.y*t.x-w.x*t.y; al0=ad+s; } ad+=L; }
   float r=sqrt(bd+q.x*q.x); vec3 ta=vec3(0.,bt2.y,bt2.x),ra=vec3(q.x,bo.y,bo.x); if(r<10.6&&dot(n,ra)<0.){ k=3; float an=atan(q.x,-so); g=vec3(abs(an)*9.2,al0*.62,r); ra/=max(r,.1); vec3 ti=cross(ta,ra); gx=vec2(dot(dX,ti),dot(dX,ta)*.62); gy=vec2(dot(dY,ti),dot(dY,ta)*.62); float mr=abs(fract(al0/21.+.5)-.5)*21.; worn=.10; deep=.15+.45*smoothstep(3.4,.4,mr); lie=n.y-1.30; ink=smoothstep(.34,.34-clamp(length(dX)+length(dY),.05,.3),mr); } }
  if(q.z>150.&&q.z<264.&&ax<40.&&q.y>6.8&&dp<-1.5){ k=5; lie=n.y-1.3; g=vec3(q.x+q.y,q.z,0.); gx=vec2(dX.x+dX.y,dX.z); gy=vec2(dY.x+dY.y,dY.z); }
  { float r=length(q.xz-vec2(-86.,222.)); if(r<28.5&&dp<-1.2){ k=5; g=vec3(r-q.y,atan(q.z-222.,q.x+86.)*20.,0.); gx=vec2(length(dX),length(dX)); gy=vec2(length(dY),length(dY)); worn=smoothstep(23.,25.,r)*.8; lie=smoothstep(8.,4.,q.y)*.6*step(r,23.)+n.y-1.5; } }
  if(q.x>140.){ if(abs(q.x-mix(232.,176.,clamp((q.z+235.)/415.,0.,1.)))<7.&&q.y>-14.&&length(vec2(q.x-mix(232.,176.,clamp((q.z+235.)/415.,0.,1.)),q.y+5.))<6.4){ k=8; g=vec3(q.y+q.x,q.z,0.); gx=vec2(dX.y+dX.x,dX.z); gy=vec2(dY.y+dY.x,dY.z); } if(abs(q.z-186.)<18.5&&abs(q.x-176.)<7.5&&q.y>-28.){ float e=length(q.yz-vec2(-10.,186.)); k=e<5.?11:5; if(abs(e-5.6)<.5)k=11; } }
  if(q.x<-150.&&length(q.xz-vec2(-212.,110.))<41.5&&q.y>-20.){ k=7; deep=smoothstep(26.,42.,length(q.xz-vec2(-212.,110.))+5.*(big-.5)); float bw=q.x*.80+q.z*.60; worn=n.y>.6?smoothstep(17.,9.,abs(dot(q.xz-vec2(-212.,110.),vec2(-.60,.80))+3.*(big-.5)))*.95:0.; ink=vnoise(vec3((q.z*.80-q.x*.60)*2.2,bw*.03,4.))-.5; }
  if(q.x>60.&&q.z>140.&&q.z<200.&&dp<-1.6&&inb){ k=6; float cs=.927,sn=.375; vec2 w1=q.xz-vec2(94.,168.); float uu=w1.x*cs+w1.y*sn,vv=q.y-29.; g=vec3(uu,vv,0.); gx=vec2(dX.x*cs+dX.z*sn,dX.y); gy=vec2(dY.x*cs+dY.z*sn,dY.y); deep=smoothstep(3.5,.0,min(26.-abs(uu),28.-abs(vv)));
   // staves and notes, softened to the size of a pixel, so that they turn grey and never crawl
   float py=max(.03,(abs(gx.y)+abs(gy.y))),pxu=max(.03,(abs(gx.x)+abs(gy.x))),row=floor((vv+25.)/6.4),y0=vv+25.-row*6.4-1.2,st=0.; for(int i=0;i<5;i++){ float d=abs(y0-.72*float(i)); st=max(st,sat((.085+py*.5-d)/py)); }
   float cx=uu+26.,cell=floor(cx/3.4),h=h11(cell*3.7+row*17.1),h2=h11(cell*1.9+row*5.3+2.); vec2 e=vec2(fract(cx/3.4)*3.4-1.7,y0-.36*floor(h2*9.)); mat2 rt=mat2(.94,.34,-.34,.94); vec2 e1=rt*e/vec2(.62,.43); float hd=sat((1.-length(e1))/(max(pxu,py)*2.2)+.5),dir=h2<.5?1.:-1.,stem=sat((.075+pxu*.5-abs(e.x-.52*dir))/pxu)*step(0.,e.y*dir)*step(e.y*dir,2.7); st=max(st,step(h,.74)*step(1.5,row+1.)*max(hd,stem)); ink=st*step(abs(uu),22.8)*step(abs(vv),24.6)*(.88+.12*A.r); }
  if(inb&&dp<-1.1&&q.z<-55.&&q.z>-135.&&q.x>36.&&q.x<104.&&q.y>2.){ k=6; // the paper hill: loose sheets, one over the other, each with its own staves and lying its own way
   vec3 T0=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-3)),T1=cross(n,T0); vec2 u=abs(n.y)>.75?vec2(q.x,q.z):vec2(dot(q.xz,vec2(.927,.375)),q.y); vec2 ux=abs(n.y)>.75?dX.xz:vec2(dot(dX.xz,vec2(.927,.375)),dX.y),uy=abs(n.y)>.75?dY.xz:vec2(dot(dY.xz,vec2(.927,.375)),dY.y); if(abs(n.y)<=.75&&abs(dot(n.xz,vec2(.927,.375)))>.7){ u.x=dot(q.xz,vec2(-.375,.927)); ux.x=dot(dX.xz,vec2(-.375,.927)); uy.x=dot(dY.xz,vec2(-.375,.927)); }
   float best=-1.; vec2 bl=vec2(0.),bh=vec2(0.); float rim=9.; float pu=length(ux)+length(uy)+1e-3; const vec2 SZ=vec2(9.5,7.5); vec2 ic=floor(u/SZ); for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ vec2 c=ic+vec2(i,j); vec3 h=h33(vec3(c,3.)); float an=(h.x-.5)*.62; vec2 d=u-(c+.5+(h.yz-.5)*.45)*SZ; d=vec2(cos(an)*d.x+sin(an)*d.y,cos(an)*d.y-sin(an)*d.x); vec2 e=abs(d)-vec2(6.3,4.9); float o=max(e.x,e.y); if(o<0.&&h.z>best){ best=h.z; bl=d; bh=h.xy; rim=-o; } }
   deep=.25*bh.x; float py=max(.02,pu*.7),row=floor((bl.y+4.)/2.05),y0=bl.y+4.-row*2.05-.45,st=0.; for(int i=0;i<5;i++)st=max(st,sat((.028+py*.5-abs(y0-.26*float(i)))/py)); float cx=bl.x*1.15+bh.y*7.,h=h13(vec3(floor(cx),row,floor(bh.x*97.))); vec2 e=vec2((fract(cx)-.5)/1.15,y0-.13*floor(fract(h*7.)*9.)); float hd=sat((1.-length(e/vec2(.22,.155)))/(pu*4.)+.5); st=max(st,step(h,.62)*max(hd,sat((.03+pu*.35-abs(e.x-.19))/(pu*.7))*step(0.,e.y)*step(e.y,.95))); ink=st*step(abs(bl.x),5.6)*step(abs(bl.y),4.2)*.85*step(.18,bh.y); ink=max(ink,.30*smoothstep(.30,.0,rim)); n=normalize(n+(T0*(bh.x-.5)+vec3(0.,1.,0.)*(bh.y-.5))*.22); g=vec3(bl,0.); gx=ux; gy=uy; }
  if(!inb&&q.x<-112.&&q.x>-336.&&k==0&&q.z<330.){ float rim=q.y+13.+(big-.47)*7.; float west=smoothstep(-112.,-132.,q.x); if(west>.5&&(n.y<.80||q.y<-20.&&q.y>-48.&&n.y<.86||length(q.xz-vec2(-152.,14.))<30.&&n.y<.93)||q.y>-6.&&length(q.xz-vec2(-224.,24.))<56.)k=9; }
  if(!inb&&q.x<-420.&&k==0&&n.y<.80&&q.y>-34.)k=9;
  if(cut>.35){ if(k==1||k==3||k==2){ k=10; deep=.2; } }
`.replace('@HM@', '84').replaceAll('@HL@', '86').replaceAll('px0', '(length(dX)+length(dY))*.6') + MATTER + ENDS + /* glsl */`
  al=c1*mix(.62,1.,smoothstep(.05,.75,open)); s.rough=max(r1,dull); cov=1.; s.normal=nn; s.metal=0.; n=vec3(0.,1.,0.); /* no water runs here */
 }
`,
  eco: [],
  motes: { style: 0, count: 1, share: .12, drift: [.9, .05, .55], sway: .9, size: .016, rare: .030, lit: 1.0, color: [1, .93, .84], self: [.16, .11, .07], self2: [.10, .12, .20] }
};
