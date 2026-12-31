// The sky over open ground, as shader text that any surface may use (the light pass, the haze, a bowl of water): airc(d) the plain air, sky(d, t) all of it, skyG(d, dx, dy, t) the same with the size of a pixel known.
// Two pictures are painted once on the graphics card: tHigh, four kinds of weather that repeat for ever, and tGlobe, the face of the ringed world with its ring as a row of brightness. So the sky asks no noise at all, on any card
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, FULLVERT } from './glsl.js';
export const DISC = .36, RIN = 1.26, ROUT = 2.16; // sine of the half width of the globe, and its ring in its own radii
// the axis of the world and its ring, seen from here: x to the left, y up, z toward us
const AX = (() => { const v = [-.345, .915, .215], l = Math.hypot(...v); return v.map(q => q / l); })();
const f = v => v.toFixed(5);
export const AIR = /* glsl */`
uniform vec3 uSunD,uSunC,uTop,uBelt,uRim,uRimS,uBack,uShade; uniform vec4 uAirK;
// Each quarter of the sky has its own colour: fire under the sun, rose on both its flanks, blue violet where the night comes up, and overhead the blue of great depth. Opposite the sun a breath of rose lies over the shadow of the land
vec3 airc(vec3 d){float up=max(d.y,0.),h=length(d.xz)+1e-4,to=.5+.5*dot(d.xz,uSunD.xz)/h/max(length(uSunD.xz),.1),near=to*to*to,sd=max(dot(d,uSunD),0.),side=4.*to*(1.-to),bk=(up-.105)/.070;
 vec3 k=mix(uTop,uBelt,exp(-up*mix(3.6,2.9,near)));k=mix(k,mix(uRim,uRimS,near),exp(-up*mix(9.5,6.2,near)));k+=uBack*(side*side*exp(-up*8.5)*.62+exp(-bk*bk)*(1.-to)*.17);return k+uSunC*(pow(sd,6.)*.016+pow(sd,40.)*.030+pow(sd,420.)*.10)*uAirK.w;}
`;
export const SKY = /* glsl */`
uniform sampler2D tHigh,tGlobe; uniform vec3 uWorld,uWorldX,uWorldY,uWorldL; uniform float uGlobeK,uSky0;
float ringAt(float R,float w){float u=(R-${f(RIN)})/${f(ROUT - RIN)};return u<=0.||u>=1.?0.:textureGrad(tGlobe,vec2(u,.5),vec2(w/${f(ROUT - RIN)},0.),vec2(0.)).a;}
// how much of the globe stands before a direction, and its light, for things that only mirror it softly. soft: how rough they are
vec3 globeSoft(vec3 d,float soft){vec2 q=vec2(dot(d,uWorldX),dot(d,uWorldY))/${f(DISC)};float r=length(q);return dot(d,uWorld)<0.?vec3(0.):vec3(.86,.74,.64)*uGlobeK*smoothstep(1.+soft,1.-soft,r)*sat(.55+.6*q.x)*smoothstep(.0,.16,d.y);}
float near3(float to){return to*to*to;}
float side3(float to){float s=4.*to*(1.-to);return s*s;}
vec3 globe(vec3 k,vec3 d,float px){float c=dot(d,uWorld);if(c<.52)return k;const vec3 A=vec3(${AX.map(f).join()});vec3 L=uWorldL;vec2 q=vec2(dot(d,uWorldX),dot(d,uWorldY))/${f(DISC)};float r2=dot(q,q),r=sqrt(r2),e=px/${f(DISC)},hz=smoothstep(.0,.17,d.y),cov=smoothstep(1.+e,1.-e,r),day=1.-uAirK.z;
 vec3 tint=mix(vec3(1.),uSunC/max(uSunC.r,max(uSunC.g,uSunC.b)),.35*day),G=vec3(0.);
 if(cov>0.){vec3 n=vec3(q,sqrt(max(1.-r2,0.)));float nl=dot(n,L),li=smoothstep(-.05,.80,nl);li*=li*(1.6-.6*li);vec3 w=textureGrad(tGlobe,q*.5+.5,vec2(e*.5,0.),vec2(0.,e*.5)).rgb;w*=w;
  float s=-dot(n,A)/dot(L,A);if(s>0.){vec3 h=n+L*s;li*=1.-.86*ringAt(length(h),e*2.5/max(n.z,.2));} // the ring lays its shadow across the face
  G=w*tint*li;G+=vec3(.95,.40,.22)*exp(-pow((nl-.045)/.085,2.))*.11*w;float rim=pow(1.-n.z,3.);G+=mix(vec3(.60,.62,.95),tint,.3)*rim*smoothstep(-.15,.7,nl)*.55;}
 float far=smoothstep(.16,.66,d.y);k*=1.-cov*mix(.10,.56*far,day);/* all the light of the evening lies this side of it: low down its night side is lost in the air, and only far up, where the air is thin, it stands as a darker blue */vec3 add=G*cov*mix(vec3(1.),vec3(.98,.90,.86),(1.-far)*day);
 {float nl=dot(q/max(r,1e-3),normalize(L.xy)),cr=smoothstep(.72,1.,r)*cov;add+=mix(vec3(.30,.42,.95),vec3(.62,.62,.80),day*.4)*pow(cr,7.)*smoothstep(.55,-.35,nl)*smoothstep(-1.3,-.2,nl)*(.05+.13*far);}/* the thin lit edge of its night */
 {float o=max(r-1.,0.),lm=smoothstep(-.35,.9,dot(q/max(r,1e-3),L.xy));add+=mix(vec3(.45,.52,.95),tint,.35)*(1.-cov)*lm*(exp(-o*26.)*.20+exp(-o*7.)*.035);}
 // the ring: a plane through the middle of it, before it below, behind it above
 {float z=-dot(q,A.xy)/A.z,R=sqrt(r2+z*z);if(R>${f(RIN)}&&R<${f(ROUT)}&&(r>1.-e||z>0.)){float gr=e*mix(1.,1./A.z,abs(dot(q,normalize(A.xy)))/max(r,.01)),a=ringAt(R,gr);vec3 h=vec3(q,z);float t=dot(h,L),sh=t<0.?smoothstep(.78,1.22+.55*min(-t,1.6),length(h-L*t))*mix(1.,smoothstep(.99,1.9,r),sat(-t*1.3)):1.;/* the globe's shadow ends in half light, and within it the ring still has some from the lit face: it is one ring all round, and no piece of it stands alone */a*=z<0.?(1.-cov)*mix(1.,smoothstep(.98,1.75,r),sat(-dot(q,normalize(L.xy))/max(r,.01)*3.)):1.;/* where it comes out from behind the dark side it comes slowly: cut off at an edge that nobody sees it hung there like a splinter */add*=1.-a*.80;k*=1.-a*.25*day*sh;add+=mix(vec3(.96,.80,.62),vec3(.70,.66,.74),smoothstep(1.55,2.05,R))*tint*a*(.21+.64*sh);}}
 return k+add*uGlobeK*hz;}
vec3 skyG(vec3 d,vec3 dx,vec3 dy,float t){t-=uSky0;/* whoever comes up finds the clouds where they stand best; from then on they drift */vec3 k=airc(d);float onG=dot(d,uWorld)>0.?smoothstep(1.02,.98,length(vec2(dot(d,uWorldX),dot(d,uWorldY)))/${f(DISC)}):0.;float up=max(d.y,0.),lum=dot(k,vec3(.3,.6,.1)),hl=max(length(d.xz),1e-3);vec2 a=d.xz/hl;float to=.5+.5*dot(a,normalize(uSunD.xz)),sd=max(dot(d,uSunD),0.),day=1.-uAirK.z;
 // stars, thick along one great band; the thin air lets them through even beside the sun
 float dim=uAirK.x*smoothstep(.05,.34,d.y)*smoothstep(.20,.02,lum)*(1.-onG);
 if(dim>.01){const vec3 B=vec3(.420,.300,.857);float band=dot(d,B),mw=exp(-band*band*20.);vec4 dust=textureGrad(tHigh,vec2(dot(d,normalize(vec3(B.z,0.,-B.x))),band)*.9+.3,dx.xy,dy.xy);vec3 q=d*170.,i=floor(q),r=h33(i);float s=length(fract(q)-.5-(r-.5)*.6),on=step(.962-.060*mw,h13(i+.5)),b=pow(r.z,8.);
  k+=mix(vec3(1.,.78,.58),vec3(.66,.82,1.),r.y)*smoothstep(.24+.12*b,.0,s)*on*(.30+3.4*b)*dim;float lane=1.-.80*smoothstep(.15,.95,dust.b)*exp(-band*band*70.);k+=mix(vec3(.040,.026,.062),vec3(.046,.054,.092),dust.g)*mw*lane*(.30+.75*dust.b*dust.b+.35*dust.a)*dim;}
 k=globe(k,d,length(dx));
 // combed ice very high up: long threads that lie along one wind, ribbed here and there, and frayed at their ends. The low sun lights them from below: gold about it, rose on its flanks, a pale lilac where the night comes. Their backs are grey violet
 if(d.y>.010){const vec2 W=vec2(-.920,.392);float g=1.12/(up+.235);vec2 q0=d.xz*g,ex=(dx.xz-q0*dx.y)*g,ey=(dy.xz-q0*dy.y)*g,q=vec2(dot(q0,W),dot(q0,vec2(-W.y,W.x))),gx=vec2(dot(ex,W),dot(ex,vec2(-W.y,W.x))),gy=vec2(dot(ey,W),dot(ey,vec2(-W.y,W.x)));vec2 uv=q*vec2(.092,.128)+vec2(.00042*t+.80,.055*sin(q.x*.8+.9)+t*.0001+.43),ax=gx*vec2(.092,.128),ay=gy*vec2(.092,.128);
  float where=textureGrad(tHigh,uv*.37+.31,ax*.37,ay*.37).g,c0=textureGrad(tHigh,uv,ax,ay).r,fi=textureGrad(tHigh,uv*3.7+.13,ax*3.7,ay*3.7).r;vec2 su=normalize(uSunD.xz),s2=vec2(dot(su,W),dot(su,vec2(-W.y,W.x)))*vec2(.092,.128);float thin=smoothstep(.30,.95,up);
  float raw=c0*.86+(fi-.42)*.34+(where-.5)*.62,c=smoothstep(.40,1.02,raw-.10*thin),c1=textureGrad(tHigh,uv+s2*.22,ax*2.,ay*2.).r,lit=sat(.62+(c0-c1)*1.9+(fi-.42)*.5-.42*c);
  vec3 rose=uBack*1.55+uRimS*.10,hot=mix(mix(uRim*1.35+uBack*.42,rose,smoothstep(.02,.40,to)),uRimS*1.12,smoothstep(.45,.95,to))+uSunC*(pow(sd,8.)*.09+pow(sd,60.)*.34)*day,cold=mix(uBelt*.75+uShade*.34+uRim*.18,mix(uBelt,uRimS,.30)+uBack*.10,near3(to));
  c*=smoothstep(.010,.12,d.y)*mix(.90,.40,thin)*(1.-.80*smoothstep(.60,.90,dot(d,uWorld))*day-.55*uAirK.z);/* it leaves a window for the ringed world, and by night for the stars */k=mix(k,mix(cold,hot,lit*lit*(3.-2.*lit)),c*.92);}
 // thin bars of cloud lie along the far rim of the land, one behind the other
 if(d.y<.20&&d.y>-.02){float az=atan(a.x,a.y)*.15915;vec2 uv=vec2(az*3.+t*.00025,d.y*3.6+.11),gx=vec2(length(dx)*.48/hl,0.),gy=vec2(0.,length(dy)*3.6);vec4 b=textureGrad(tHigh,uv,gx,gy);float bar=smoothstep(.34,.86,b.r*1.0+(b.g-.5)*.7)*smoothstep(-.004,.030,d.y)*smoothstep(.20,.07,d.y);
  vec3 e=mix(uBelt*.8+uRim*.35+uShade*.16,mix(uRim*1.1+uBack*.55,uRimS*1.10,near3(to))+uBack*.45*side3(to)+uSunC*.02*day,sat(.25+d.y*2.5+b.a*.5));k=mix(k,e,bar*.62);
 // far weather: a bank of cloud that stands on the horizon on one side, its heads in the last light, and lightning in it now and then
  float side=dot(a,normalize(vec2(-uSunD.z,uSunD.x))),w=smoothstep(.10,.80,side);if(w>0.){vec2 v=vec2(az*2.+t*.00012,.63);float pt=textureGrad(tHigh,v,vec2(.05,0.),vec2(0.,.05)).b*.62+textureGrad(tHigh,v*vec2(6.,1.)+.4,vec2(.03,0.),vec2(0.,.03)).b*.38;vec4 pf=textureGrad(tHigh,vec2(az*20.+t*.0009,d.y*3.4-t*.0002),gx*6.7,gy);float pf2=textureGrad(tHigh,vec2(az*63.+t*.0013,d.y*10.7+.3),gx*21.,gy*3.).b,puff=pf.b*.62+pf2*.38,H=-.030+.215*w*smoothstep(.20,.86,pt),in1=smoothstep(.012,-.030,d.y-H*.62)*w,ang=az*6.28319,low=smoothstep(.060,.0,d.y);
   vec3 cl=uBelt*.62+uShade*.20+uRim*.12,ht=uBack*.90+uRimS*.16+uRim*.42,dk=mix(cl,ht,.10+.22*puff);
   // heads like those of a cauliflower, three rows one before the other, each a ball that turns its bright side to the sun
   for(int j=0;j<3;j++){float N=j==0?84.:j==1?134.:214.,W=6.28319/N,i0=floor(ang/W);for(int e=-1;e<2;e++){float id=mod(i0+float(e)+N,N)+float(j)*311.,h1=h11(id*1.31+2.),h2=h11(id*2.17+5.),rr=W*(.46+.62*h1*h1);vec2 v=(vec2(ang,d.y)-vec2((i0+float(e)+.5+(h2-.5)*.6)*W,H*(1.-.27*float(j))+(h1-.75)*W*.9-rr*.5))/rr;float l=length(v)+(puff-.5)*.95;float on=smoothstep(1.02,.80,l)*w;if(on>0.){float li=sat(.16+.26*v.x+.34*v.y+(puff-.45)*.80+.34*smoothstep(-.075,.02,d.y-H)-.05*float(j));dk=mix(dk,mix(cl,ht,li*li*(3.-2.*li)),smoothstep(1.02,.78,l)*.86);in1=max(in1,on);}}}
   if(in1>0.){dk=mix(dk,k,low*.75);
   float cell=floor(t*.31),fl=step(.62,h11(cell))*exp(-fract(t*.31)*9.)*(.55+.45*sin(t*61.));dk+=vec3(.75,.70,1.)*fl*uAirK.y*exp(-abs(dot(a,normalize(uSunD.xz))-h11(cell+3.)*1.1+.3)*9.)*(.5+puff)*.9;k=mix(k,dk,in1*.92);}}}
 // the sun
 if(uAirK.z<.5){float s=dot(d,uSunD);k+=uSunC*(vec3(7.5,6.2,5.)*smoothstep(.99966,.99984,s)+vec3(1.,.84,.62)*(.90*exp((s-1.)*5200.)+.20*exp((s-1.)*620.)));}
 return k;}
vec3 sky(vec3 d,float t){vec3 x=normalize(cross(d,vec3(.13,1.,.21)))*.0022;return skyG(d,x,cross(d,x),t);}
`;
const PAINT = /* glsl */`${COMMON}
in vec2 vUv; layout(location=0) out vec4 o0; uniform float uKind;
float n2(vec2 p,vec2 n,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h12(mod(i,n)+s),h12(mod(i+vec2(1,0),n)+s),f.x),mix(h12(mod(i+vec2(0,1),n)+s),h12(mod(i+vec2(1,1),n)+s),f.x),f.y);}
float fb(vec2 u,vec2 n,int o,float g,float s){float a=1.,w=0.,v=0.;for(int i=0;i<o;i++){v+=a*n2(u*n,n,s+float(i)*13.7);w+=a;n*=2.;a*=g;}return v/w;}
float nb(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*vnoise(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.52;}return s;}
void main(){vec2 u=vUv;
 if(uKind<.5){vec2 w=vec2(fb(u,vec2(3.),5,.5,3.),fb(u,vec2(3.),5,.5,41.))-.5,w2=vec2(fb(u+w*.2,vec2(9.),4,.5,7.),fb(u+w*.2,vec2(9.),4,.5,77.))-.5;
  // r: ice combed by the wind: threads many times as long as wide, all bent together by slow waves, gathered in plumes that fray at the edge, and crossed by ribs here and there. g: where there is any. b: heaps. a: the ripple a fish has on its back
  float bend=(fb(u,vec2(2.),4,.42,3.)-.5)*.30+(fb(u,vec2(5.,3.),3,.5,19.)-.5)*.045;vec2 q=vec2(u.x,u.y+bend);float th=fb(q+vec2(fb(q,vec2(3.,19.),2,.5,71.)*.10,0.),vec2(2.,23.),5,.60,11.),lo=fb(q,vec2(3.,8.),4,.50,23.),fr=fb(q,vec2(9.,90.),3,.6,37.);
  float rib=.5+.5*sin(6.28318*(u.x*46.+u.y*7.)+bend*60.+w2.x*26.);rib=mix(1.,.88+.12*rib,smoothstep(.50,.66,fb(u,vec2(4.),4,.5,47.)));
  float r=smoothstep(.10,.92,sat((lo-.30)*1.55+(th-.5)*1.05+(fr-.5)*.42)*rib);
  float g=smoothstep(.24,.76,fb(u+w*.10,vec2(3.),5,.50,31.)),b=fb(u+w2*.10+w*.10,vec2(5.),7,.54,53.),bb=1.-abs(fb(u+w2*.06,vec2(11.),5,.5,61.)*2.-1.);b=smoothstep(.22,.80,b*.75+bb*.25);
  float rp=.5+.5*sin(6.28318*(u.y*34.+u.x*9.)+w.x*20.+w2.y*26.);rp=mix(.5,rp,smoothstep(.40,.66,fb(u+w*.1,vec2(5.),4,.5,87.)))*.55+.45*fb(q,vec2(24.,40.),4,.6,97.);o0=vec4(r,g,b,rp);return;}
 vec2 q=u*2.-1.;float r2=min(dot(q,q),.9999);vec3 n=vec3(q,sqrt(1.-r2));const vec3 A=vec3(${AX.map(f).join()});vec3 E=normalize(cross(vec3(0.,0.,1.),A)),F=cross(A,E);float la=dot(n,A);vec3 p=vec3(dot(n,E),la,dot(n,F));
 // belts run round the axis, sheared at their edges, with a few long storms riding in them
 float sh=nb(vec3(p.x*2.2,la*7.,p.z*2.2)+4.,5)-.48;float y=la+sh*.10*(1.-la*la);y+=.018*(nb(vec3(p.x*9.,la*34.,p.z*9.),4)-.45);
 float b=nb(vec3(1.7,y*8.5,2.),5),c=nb(vec3(9.,y*23.,5.),4),d=nb(vec3(p.x*5.+sh*4.,y*60.,p.z*5.),5);
 vec3 k=mix(vec3(.88,.72,.56),vec3(.60,.42,.36),smoothstep(.36,.62,b));k=mix(k,vec3(.42,.47,.66),smoothstep(.50,.70,c)*.75);k=mix(k,vec3(1.,.93,.82),smoothstep(.46,.70,d)*.55*smoothstep(.62,.40,b));k*=.80+.42*d;k=mix(k,vec3(.44,.50,.68)*(.7+.5*d),smoothstep(.62,.95,abs(la)));
 for(int i=0;i<4;i++){float f=float(i);float ly=vec4(-.27,.21,-.44,.05)[i],lo=vec4(.55,-.30,-.62,.12)[i],sz=vec4(.15,.075,.06,.045)[i];vec2 e=vec2((p.x-lo)*.55,la-ly);float l=length(e+vec2(0.,sh*.03))/sz;if(l<1.6){float sw=nb(vec3(e*mat2(cos(l*4.),-sin(l*4.),sin(l*4.),cos(l*4.))*26./(.4+l),f),4);k=mix(k,mix(vec3(.80,.42,.26),vec3(1.,.90,.78),sw*1.2)*(.75+.35*l),smoothstep(1.2,.75,l)*.9);k*=1.-.25*exp(-pow((l-1.15)/.14,2.));}}
 // a: the ring from its inner edge (0) to its outer one (1): fine grooves, two gaps
 float x=u.x,g=.30+.55*smoothstep(.05,.30,x);g*=.62+.55*n2(vec2(x*34.,3.),vec2(999.),1.);g*=.70+.50*n2(vec2(x*120.,7.),vec2(999.),2.);g*=.80+.35*n2(vec2(x*380.,9.),vec2(999.),3.);g*=1.-.94*smoothstep(.030,.014,abs(x-.615))-.55*smoothstep(.010,.004,abs(x-.86));g*=smoothstep(0.,.10,x)*smoothstep(1.,.955,x);g*=mix(1.,.62,step(.63,x));
 o0=vec4(sqrt(sat3(k)),sat(g*1.15));}`;
// Paints both pictures. Every tile is right round its edges; the smaller copies the card makes itself
export function paintSky(gfx) {
  const r = gfx.renderer, S = gfx.quality === 'low' ? 512 : 1024, mk = w => { const t = new THREE.WebGLRenderTarget(S, S, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: w, wrapT: w, type: THREE.UnsignedByteType }); t.texture.anisotropy = Math.min(gfx.quality === 'low' ? 2 : 8, r.capabilities.getMaxAnisotropy()); return t; };
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: PAINT, uniforms: { uKind: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), out = [mk(THREE.RepeatWrapping), mk(THREE.ClampToEdgeWrapping)];
  out.forEach((t, i) => { m.uniforms.uKind.value = i; gfx.tri.material = m; r.setRenderTarget(t); r.render(gfx.triScene, gfx.triCam); }); r.setRenderTarget(null); m.dispose(); return out;
}
