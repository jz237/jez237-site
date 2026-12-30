// The Covered House (biome 12): how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// Nobody has lived here for years, but the paper is still on the walls. Which paper a room wears is told by `band` in its look, which nothing else asks for while `bands` is 0:
// 21 ochre with a fine stripe, 22 wide stripes, 23 a trellis with ivy, 24 staves with notes, 25 Dutch tiles with ships, 26 numbers without order, 27 plain linen, 28 swallows. Anything else is the way under the furniture:
// boards below, webbing and springs above, the hems of the sheets on either side and a thread of lamplight along the skirting. rockB is the ground of the paper, rockC its print, rockA the dark things (print, floor, joints).
// The ink (game/twists/hearing-paint.js) wants pale walls (.30-.65) with dark lines (under .08) and little between: that is why nothing here is shaded by hand. `own` says how much of the paper is left on the rock.
export default {
  // plastered flat: it only sags a little
  sculpt: ({ noise }) => (x, y, z, a) => a * .5 * noise(x * .04, y * .04, z * .04),
  surface: /* glsl */`
#define SG(a,b) length(q-(a)-((b)-(a))*clamp(dot(q-(a),(b)-(a))/dot((b)-(a),(b)-(a)),0.,1.))
{
#if ROOMS==1
 float st=zW>.5?zBand:9.;
#else
 float st=9.;
#endif
 float px=vDepth*.0014,wall=smoothstep(.78,.62,abs(n.y)),flo=smoothstep(.62,.78,n.y),top0=smoothstep(.62,.78,-n.y),own0=1.-cut; vec2 h2=normalize(n.xz+vec2(1e-4,0.)); float an=floor(atan(h2.y,h2.x)*2.5465+.5)/2.5465; vec2 tg=vec2(sin(an),-cos(an)); /* to the right of whoever looks at the wall */ float U=dot(p.xz,tg),H=p.y;
 vec3 dark=uRockA,ground=uRockB,ink=uRockC,t=ground; float soft0=.94+.12*vnoise(vec3(U*.22,H*.10,an))-.05*A.r,nb=0.; vec3 T3=vec3(tg.x,0.,tg.y);
 if(st>20.5&&wall>.01){
  if(st<21.5){ float d=abs(mod(U,4.2)-2.1),e=abs(mod(U+.32,4.2)-2.1); t=mix(t,ink,max(smoothstep(.10+px,.10-px,d),.8*smoothstep(.04+px,.04-px,e))*smoothstep(.6,.1,px)); }
  else if(st<22.5){ float q=mod(U,7.2),d=min(abs(q-1.8),abs(q-5.4)),inR=smoothstep(-px,px,1.8-abs(q-3.6)); t=mix(ground,ink,inR); t=mix(t,dark,smoothstep(.10+px,.10-px,abs(d-.0))*.95); t=mix(t,vec3(.78,.60,.22),smoothstep(.07+px,.07-px,abs(d-.34))*.9);
   vec2 c=vec2(mod(U+3.6,7.2)-3.6,mod(H,6.4)-3.2); float a=atan(c.y,c.x),r=length(c*vec2(1.5,1.)); float f=r-(.95+.42*cos(a*4.)); /* a flower in every pale stripe */ t=mix(t,ink,smoothstep(px,-px,abs(f)-.07)*smoothstep(.5,.1,px)*(1.-inR)); t=mix(t,ink,smoothstep(px,-px,r-.34)*(1.-inR)); }
  else if(st<23.5){ vec2 g=vec2(U+H,U-H)*.7071/4.2,f=abs(fract(g)-.5)*4.2; float l=min(f.x,f.y),over=step(.5,fract(dot(floor(g*2.),vec2(.5)))); float lat=smoothstep(.17+px,.17-px,l),edge=smoothstep(.27+px,.27-px,l); t=mix(t,dark,edge*.95); t=mix(t,ink,lat);
   vec2 q=vec2(U,H)/2.1; vec2 id=floor(q); for(int i=0;i<2;i++){ vec2 k=id+vec2(float(i),0.); float h=h12(k+3.),h1=h12(k+41.); vec2 c=(q-k-vec2(h,.3+.4*h1))*2.1; float grow=smoothstep(.42,.60,vnoise(vec3(k*.21,5.))); float ca=cos(h*6.28),sa=sin(h*6.28); c=vec2(c.x*ca-c.y*sa,c.x*sa+c.y*ca); float a=atan(c.x,c.y),r=length(c),leaf=r-(.46+.11*cos(a*5.)+.09*cos(a))*(.75+.65*h1); leaf=min(leaf,max(abs(c.x+.12*sin(c.y*3.))-.05,abs(c.y+.75)-.75)); leaf=max(leaf,.03-abs(c.x)*step(-.1,c.y)*step(r,.4)); t=mix(t,dark,smoothstep(px,-px,leaf)*grow); } }
  else if(st<24.5){ float row=floor(H/7.6),y=H-row*7.6-3.8,ln=abs(fract(y/.62+.5)-.5)*.62; float in5=step(abs(y),1.40); t=mix(t,dark,smoothstep(.045+px,.045-px*.5,ln)*in5*smoothstep(.45,.08,px)); float X=U+row*3.7,bar=abs(mod(X,13.)-6.5); t=mix(t,dark,smoothstep(.06+px,.06-px,bar)*in5);
   float c0=floor(X/2.6),h=h12(vec2(c0,row)),h1=h12(vec2(c0,row+31.)); vec2 q=vec2(X-(c0+.5)*2.6,y-(floor(h*8.)-3.5)*.31); vec2 e=vec2(q.x*.94+q.y*.34,-q.x*.34+q.y*.94); float note=length(e/vec2(.46,.31))-1.; float up1=h>.5?-1.:1.; vec2 s1=q-vec2(.38*up1,1.0*up1); float stem=max(abs(s1.x)-.045,abs(s1.y)-1.0); vec2 s2=q-vec2(.38*up1+.20,1.86*up1); float flag=max(abs(s2.x)-.22,abs(s2.y+s2.x*.7*up1)-.12); float hollow=h1>.72?length(e/vec2(.26,.15))-1.:9.; float on=step(.22,h1); float m1=min(min(note*.31,stem),h1<.5?flag:9.); float a1=smoothstep(px,-px,m1)*on; t=mix(t,h1>.72&&hollow<0.?vec3(.70,.66,.62):dark,a1); }
  else if(st<25.5){ vec2 g=vec2(U,H)/3.3,id=floor(g),f=(fract(g)-.5)*3.3; float h=h12(id+7.),h1=h12(id+53.); t*=.94+.12*h1; float j=1.65-max(abs(f.x),abs(f.y)); vec2 co=1.65-abs(f); float orn=min(length(co-.18)-.30,abs(length(co)-.62)-.05); float d=orn;
   if(h>.30){ vec2 q=f; q.x*=h1>.5?1.:-1.; q*=1.05; float hull=max(max(-(q.y+.55),q.y+.18-.10*q.x*q.x),abs(q.x)-.86-.45*(q.y+.36)); float mast=max(abs(q.x+.05)-.035,abs(q.y-.32)-.62); vec2 a=q-vec2(.02,-.05); float s1=max(max(-a.x,-a.y),a.x*1.1+a.y*.75-.72); vec2 b=q-vec2(-.12,-.02); float s2=max(max(b.x,-b.y),-b.x*1.5+b.y*.8-.62); float sea=abs(q.y+.72-.06*sin(q.x*6.))-.045; float sea2=abs(q.y+.95-.05*sin(q.x*7.+2.))-.035; d=min(d,min(min(hull,mast),min(min(s1,s2),min(max(sea,abs(q.x)-1.2),max(sea2,abs(q.x)-.8))))); }
   else { float r=length(f),a=atan(f.y,f.x); d=min(d,min(abs(r-(.55+.28*cos(a*6.)))-.06,r-.16)); }
   t=mix(t,ink,smoothstep(px,-px,d)); t=mix(t,dark,smoothstep(.05+px,.05-px,j)*smoothstep(.4,.05,px)); nb=smoothstep(.16,.05,j); s.rough=mix(s.rough,.22,wall*own0); }
  else if(st<26.5){ vec2 g=vec2(U,H)/2.9; for(int i=0;i<2;i++){ vec2 G=g+float(i)*vec2(.5,.37),id=floor(G); float h=h12(id+11.+float(i)*70.),h1=h12(id+29.+float(i)*70.),h3=h12(id+97.); vec2 q=(fract(G)-.5-vec2(h1-.5,h3-.5)*.25)*2.9/(i==0?1.7:.85); float w=(h3-.5)*.9,cw=cos(w),sw=sin(w); q=vec2(q.x*cw-q.y*sw,q.x*sw+q.y*cw); int dn=int(h*9.99); float d=9.; /* digits, out of strokes */ if(dn==0)d=abs(length(q*vec2(1.45,1.))-.44)*.8; else if(dn==1)d=min(SG(vec2(.02,-.45),vec2(.02,.45)),SG(vec2(-.18,.26),vec2(.02,.45))); else if(dn==2)d=min(min(max(abs(length(q-vec2(0.,.20))-.25),min(-q.y+.10,-q.x+.02)),SG(vec2(.24,.13),vec2(-.26,-.45))),SG(vec2(-.26,-.45),vec2(.28,-.45))); else if(dn==3)d=min(max(abs(length(q-vec2(0.,.22))-.23),-q.x-.08),max(abs(length(q-vec2(0.,-.21))-.25),-q.x-.08)); else if(dn==4)d=min(min(SG(vec2(.13,.45),vec2(.13,-.45)),SG(vec2(.13,.45),vec2(-.28,-.13))),SG(vec2(-.28,-.13),vec2(.32,-.13))); else if(dn==5)d=min(min(SG(vec2(.23,.45),vec2(-.18,.45)),SG(vec2(-.18,.45),vec2(-.20,.06))),max(abs(length(q-vec2(-.02,-.17))-.28),-q.x-.16)); else if(dn==6)d=min(abs(length(q-vec2(0.,-.19))-.26),SG(vec2(-.24,-.10),vec2(.12,.45))); else if(dn==7)d=min(SG(vec2(-.26,.45),vec2(.26,.45)),SG(vec2(.26,.45),vec2(-.06,-.45))); else if(dn==8)d=min(abs(length(q-vec2(0.,.23))-.20),abs(length(q-vec2(0.,-.21))-.25)); else d=min(abs(length(q-vec2(0.,.19))-.26),SG(vec2(.24,.10),vec2(-.12,-.45))); d-=.055; float P=px/(i==0?1.7:.85); t=mix(t,i==1?dark:h1<.5?ink:dark,smoothstep(P,-P,d)); } }
  else if(st<27.5){ nb=.5; }
  else { vec2 g=vec2(U+floor(H/4.6)*2.3,H)/vec2(5.2,4.6),id=floor(g); float h=h12(id+3.); vec2 q=(fract(g)-.5)*vec2(5.2,4.6)-vec2(h-.5,h12(id+19.)-.5); q.x*=h>.5?1.:-1.; float w=.35+.5*h; q=vec2(q.x*cos(w)-q.y*sin(w),q.x*sin(w)+q.y*cos(w)); float wing=max(length(q-vec2(0.,-1.05))-1.45,-(length(q-vec2(0.,-1.32))-1.50)); float body=length(q*vec2(2.6,.9)-vec2(0.,.12))-.42; vec2 tq=vec2(abs(q.x),q.y+.35); float tail=max(abs(tq.x-(-q.y-.30)*.32)-.07,abs(q.y+.66)-.36); t=mix(t,dark,smoothstep(px,-px,min(wing,min(body,tail)))*step(.18,h)); }
  t*=soft0; al=mix(al,t,wall*own0); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.05),(wall)*own0)); if(st<24.5||st>25.5)s.rough=mix(s.rough,.82,wall*own0);
 }
 else if(wall>.01){ // the hems of all the sheets, hanging to the floor on either side
  float w0=vnoise(vec3(U*.16,H*.02,an*3.)),f=U*2.2+w0*7.; float fold=.5+.5*sin(f),fine=vnoise(vec3(U*1.4,H*.05,an)); vec3 lin=ground*(.90+.16*fold-.10*fine); float which=h11(floor((U+3.*w0)/15.)+an); lin=mix(lin,lin*vec3(1.02,.90,.86),step(.66,which)); lin=mix(lin,lin*vec3(.88,.96,1.04),step(which,.28)); lin=mix(lin,dark,smoothstep(.985,1.,sin(f+2.6))*.0);
  al=mix(al,lin,wall*own0); s.normal=normalize(mix(s.normal,normalize(n+T3*cos(f)*.75+T3*(fine-.5)*.5),wall*own0)); s.rough=mix(s.rough,.92,wall*own0); s.sss=mix(s.sss,.25,wall*own0);
 }
 if(flo>.01){ // boards. In the great rooms they are laid in herringbone, in the ways one after the other
  vec2 q=st>20.5?vec2(p.x+p.z,p.x-p.z)*.7071:p.xz; float L0=st>20.5?6.4:9.,W1=st>20.5?1.05:1.5; if(st>20.5){ float z=floor(q.x/L0); q=mod(z,2.)<.5?q:q.yx+vec2(3.1,1.7); } float b=floor(q.y/W1),fy=abs(fract(q.y/W1)-.5)*W1,lx=q.x+h11(b+5.)*L0,k=floor(lx/L0),fx=abs(fract(lx/L0)-.5)*L0; float h=h12(vec2(b,k)),gn=vnoise(vec3(q.x*.7,q.y*7.,h*30.)); vec3 wd=dark*(.55+.65*h+.35*gn); float j=min(W1*.5-fy,L0*.5-fx); wd*=mix(.25,1.,smoothstep(.02,.06+px,j)); float dust=smoothstep(.35,.75,vnoise(p*.09+31.)); wd+=vec3(.026,.025,.022)*dust;
  al=mix(al,wd,flo*own0); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.05),flo*own0)); s.rough=mix(s.rough,mix(.26,.80,dust)+.15*h,flo*own0); }
 if(top0>.01){
  if(st>20.5){ vec3 pl=mix(ground,vec3(.56,.53,.46),.72); float r1=abs(fract((abs(p.x)+abs(p.z))*.045)-.5); pl=mix(pl,dark,smoothstep(.012,.006,abs(r1-.25))*.0); al=mix(al,pl*(.94+.1*vnoise(p*.2)),top0*own0); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.05),top0*own0)); s.rough=mix(s.rough,.9,top0*own0); }
  else { // webbing nailed over and under, and between the straps the springs
   vec2 g=p.xz/3.4,f=fract(g)-.5,id=floor(g); float sx=smoothstep(.31+px*.3,.31-px*.3,abs(f.x)),sz=smoothstep(.31+px*.3,.31-px*.3,abs(f.y)); float ov=mod(id.x+id.y,2.); vec3 jute=mix(ground,vec3(.52,.40,.22),.75); float red=smoothstep(.02+px*.2,.02,min(abs(abs(f.x)-.24)+(1.-sx),1.)),red2=smoothstep(.02+px*.2,.02,min(abs(abs(f.y)-.24)+(1.-sz),1.)); float wv=.9+.2*vnoise(p*9.); vec3 A1=mix(jute,dark,red*.9)*wv,A3=mix(jute,dark,red2*.9)*wv; vec2 co=(abs(f)-.5)*3.4; float r=length(co),coil=smoothstep(.10,.06,abs(fract(r*2.1)-.5)*.5)*step(r,1.1); vec3 bk=mix(dark*.6,vec3(.50,.47,.42),coil); vec3 tt=bk; float a=ov>.5?1.:0.; tt=mix(tt,mix(A3,A1,a),max(sx,sz)); tt=mix(tt,A1,sx*(1.-sz)); tt=mix(tt,A3,sz*(1.-sx)); al=mix(al,tt,top0*own0); vec3 bn=vec3((sx>.5?0.:sign(f.x))*.0,0.,0.); s.normal=normalize(mix(s.normal,normalize(n+(s.normal-n)*.10+bn),top0*own0)); s.rough=mix(s.rough,.9,top0*own0); } }
 if(st<20.5){ float ln=(n.y-.52)/.07; ln=exp(-ln*ln); s.emissive+=vec3(1.,.66,.30)*ln*own0*.30*(.6+.4*vnoise(vec3(p.xz*.06,3.))); }
 if(cut>.01){ vec2 g=vec2(U/1.9,H/.8); g.x+=.5*mod(floor(g.y),2.); vec2 e=abs(fract(g)-.5); al=mix(al,uCut*mix(1.,.75,step(.46,max(e.x,e.y))),cut*.9); }
 glit=.0;
}
#undef SG
`,
  eco: [],
  // dust in the light: it hangs, and hardly falls
  motes: { style: 0, count: .85, share: .22, drift: [.05, -.05, .03], sway: 1.2, size: .014, rare: 0, lit: 1.2, color: [.96, .93, .86], self: [.30, .29, .27], self2: [.36, .33, .26] }
};
