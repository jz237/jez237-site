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
// violet overhead, a belt of gold on the side away from the sun, and under the sun the fire
vec3 airc(vec3 d){float up=max(d.y,0.),h=length(d.xz)+1e-4,to=.5+.5*dot(d.xz,uSunD.xz)/h/max(length(uSunD.xz),.1),near=to*to*to,sd=max(dot(d,uSunD),0.),bk=(up-.072)/.115;
 vec3 k=mix(uTop,uBelt,exp(-up*3.9));k=mix(k,mix(uRim,uRimS,near),exp(-up*mix(15.,7.5,near)));k+=uBack*exp(-bk*bk)*(1.-to*.60);return k+uSunC*(pow(sd,6.)*.014+pow(sd,40.)*.030+pow(sd,420.)*.10)*uAirK.w;}
`;
export const SKY = /* glsl */`
uniform sampler2D tHigh,tGlobe; uniform vec3 uWorld,uWorldX,uWorldY,uWorldL; uniform float uGlobeK;
float ringAt(float R,float w){float u=(R-${f(RIN)})/${f(ROUT - RIN)};return u<=0.||u>=1.?0.:textureGrad(tGlobe,vec2(u,.5),vec2(w/${f(ROUT - RIN)},0.),vec2(0.)).a;}
// how much of the globe stands before a direction, and its light, for things that only mirror it softly. soft: how rough they are
vec3 globeSoft(vec3 d,float soft){vec2 q=vec2(dot(d,uWorldX),dot(d,uWorldY))/${f(DISC)};float r=length(q);return dot(d,uWorld)<0.?vec3(0.):vec3(.86,.74,.64)*uGlobeK*smoothstep(1.+soft,1.-soft,r)*sat(.55+.6*q.x)*smoothstep(.0,.16,d.y);}
vec3 globe(vec3 k,vec3 d,float px){float c=dot(d,uWorld);if(c<.52)return k;const vec3 A=vec3(${AX.map(f).join()});vec3 L=uWorldL;vec2 q=vec2(dot(d,uWorldX),dot(d,uWorldY))/${f(DISC)};float r2=dot(q,q),r=sqrt(r2),e=px/${f(DISC)},hz=smoothstep(.0,.17,d.y),cov=smoothstep(1.+e,1.-e,r),day=1.-uAirK.z;
 vec3 tint=mix(vec3(1.),uSunC/max(uSunC.r,max(uSunC.g,uSunC.b)),.35*day),G=vec3(0.);
 if(cov>0.){vec3 n=vec3(q,sqrt(max(1.-r2,0.)));float nl=dot(n,L),li=smoothstep(-.05,.80,nl);li*=li*(1.6-.6*li);vec3 w=textureGrad(tGlobe,q*.5+.5,vec2(e*.5,0.),vec2(0.,e*.5)).rgb;w*=w;
  float s=-dot(n,A)/dot(L,A);if(s>0.){vec3 h=n+L*s;li*=1.-.86*ringAt(length(h),e*2.5/max(n.z,.2));} // the ring lays its shadow across the face
  G=w*tint*li;G+=vec3(.95,.40,.22)*exp(-pow((nl-.045)/.085,2.))*.11*w;float rim=pow(1.-n.z,3.);G+=mix(vec3(.60,.62,.95),tint,.3)*rim*smoothstep(-.15,.7,nl)*.55;}
 float sky0=mix(1.,.24,cov*hz*day);k*=sky0;vec3 add=G*cov; /* its night side is darker than the air beside it */
 {float o=max(r-1.,0.),lm=smoothstep(-.35,.9,dot(q/max(r,1e-3),L.xy));add+=mix(vec3(.45,.52,.95),tint,.35)*(1.-cov)*lm*(exp(-o*26.)*.20+exp(-o*7.)*.035);}
 // the ring: a plane through the middle of it, before it below, behind it above
 {float z=-dot(q,A.xy)/A.z,R=sqrt(r2+z*z);if(R>${f(RIN)}&&R<${f(ROUT)}&&(r>1.-e||z>0.)){float gr=e*mix(1.,1./A.z,abs(dot(q,normalize(A.xy)))/max(r,.01)),a=ringAt(R,gr);vec3 h=vec3(q,z);float t=dot(h,L),sh=t<0.?smoothstep(.94,1.05,length(h-L*t)):1.;a*=z<0.?1.-cov:1.;add*=1.-a*.80;k*=1.-a*.25*day;add+=mix(vec3(.96,.80,.62),vec3(.70,.66,.74),smoothstep(1.55,2.05,R))*tint*a*(.14+.71*sh);}}
 return k+add*uGlobeK*hz;}
vec3 skyG(vec3 d,vec3 dx,vec3 dy,float t){vec3 k=airc(d);float up=max(d.y,0.),lum=dot(k,vec3(.3,.6,.1)),hl=max(length(d.xz),1e-3);vec2 a=d.xz/hl;float to=.5+.5*dot(a,normalize(uSunD.xz)),sd=max(dot(d,uSunD),0.),day=1.-uAirK.z;
 // stars, thick along one great band; the thin air lets them through even beside the sun
 float dim=uAirK.x*smoothstep(.05,.34,d.y)*smoothstep(.20,.02,lum);
 if(dim>.01){const vec3 B=vec3(.420,.300,.857);float band=dot(d,B),mw=exp(-band*band*20.);vec4 dust=textureGrad(tHigh,vec2(dot(d,normalize(vec3(B.z,0.,-B.x))),band)*.9+.3,dx.xy,dy.xy);vec3 q=d*170.,i=floor(q),r=h33(i);float s=length(fract(q)-.5-(r-.5)*.6),on=step(.962-.060*mw,h13(i+.5)),b=pow(r.z,8.);
  k+=mix(vec3(1.,.78,.58),vec3(.66,.82,1.),r.y)*smoothstep(.24+.12*b,.0,s)*on*(.30+3.4*b)*dim;float lane=smoothstep(.62,.30,dust.b*(1.+.5*exp(-band*band*160.)));k+=mix(vec3(.052,.030,.066),vec3(.060,.066,.100),dust.g)*mw*lane*(.35+1.1*dust.a)*dim;}
 k=globe(k,d,length(dx));
 // combed ice very high up: lit from below by a low sun, gold toward it and rose away from it
 if(d.y>.012){float g=1./(up+.11);vec2 q=d.xz*g,w=vec2(t*.0011,t*.0007),gx=(dx.xz-q*dx.y)*g*.115,gy=(dy.xz-q*dy.y)*g*.115;vec2 uv=q*.115+w,s2=normalize(uSunD.xz);vec4 c0=textureGrad(tHigh,uv,gx,gy);float cv=smoothstep(.34,.66,textureGrad(tHigh,uv*.41+.37,gx*.41,gy*.41).g),c=smoothstep(.30,.86,c0.r*.80+c0.a*.20+(cv-.5)*.42);
  float c1=textureGrad(tHigh,uv+s2*.016,gx*2.,gy*2.).r;float lit=sat(.50+(c0.r-c1)*2.6+.25*(1.-c));vec3 hot=mix(uBack*1.9+uRimS*.16,uRimS*1.15,to*to)+uSunC*(pow(sd,8.)*.10+pow(sd,60.)*.35)*day,cold=mix(uBelt*1.15+uShade*.10,uRim*.8,to);c*=smoothstep(.012,.13,d.y)*mix(.80,.42,smoothstep(.25,.95,up))*mix(.62,1.,to)*(1.-.86*smoothstep(.62,.90,dot(d,uWorld))); /* it leaves a window for the ringed world */k=mix(k,mix(cold,hot,lit),c*.86);}
 // thin bars of cloud lie along the far rim of the land, one behind the other
 if(d.y<.24&&d.y>-.02){float az=atan(a.x,a.y)*.15915;vec2 uv=vec2(az*3.+t*.0002,d.y*2.3+.11),gx=vec2(length(dx)*.48/hl,0.),gy=vec2(0.,length(dy)*2.3);vec4 b=textureGrad(tHigh,uv,gx,gy);float bar=smoothstep(.50,.74,b.r*.7+b.g*.3)*smoothstep(-.005,.035,d.y)*smoothstep(.24,.10,d.y);float un=textureGrad(tHigh,uv-vec2(0.,.018),gx,gy).r;vec3 e=mix(uBelt*1.1+uBack*.25,mix(uBack*1.7,uRimS*1.25,to*to)+uSunC*.02*day,sat(.45+(b.r-un)*3.2));k=mix(k,e,bar*.72);
 // far weather: a wall of dust that stands on the horizon on one side, and lightning in it now and then
  float side=dot(a,normalize(vec2(-uSunD.z,uSunD.x))),w=smoothstep(.10,.95,side);if(w>0.){vec2 v=vec2(az*2.+t*.00012,d.y*.6+.63);float pt=textureGrad(tHigh,v,gx,gy).b*.72+textureGrad(tHigh,v*3.+.4,gx*3.,gy*3.).b*.28,top=.024+.25*w*(pt-.16);float in1=smoothstep(.010,-.022,d.y-top)*w;if(in1>0.){vec4 pf=textureGrad(tHigh,vec2(az*9.+t*.0004,d.y*3.2-t*.0003),gx*3.,gy*1.4);float puff=smoothstep(.25,.75,pf.b);vec3 dk=mix(uBelt*.55+uShade*.10,mix(uRim,uBack*1.6,.5)*1.05,puff*.8);dk+=(uRimS*.25+uBack*.9+uSunC*.02*day)*smoothstep(-.040,.002,d.y-top)*(.25+puff);
   float cell=floor(t*.31),fl=step(.62,h11(cell))*exp(-fract(t*.31)*9.)*(.55+.45*sin(t*61.));dk+=vec3(.75,.70,1.)*fl*uAirK.y*exp(-abs(dot(a,normalize(uSunD.xz))-h11(cell+3.)*1.1+.3)*9.)*(.5+puff)*.9;k=mix(k,dk,in1*.93);}}}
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
  // r: ice combed by the wind, in hooks. g: where there is any. b: heaps. a: the ripple a fish has on its back
  vec2 q=u+w*.15+w2*.055;float r=fb(q,vec2(3.,13.),7,.56,11.),hk=fb(q+vec2(0.,w.x*.3),vec2(7.,38.),5,.6,23.);r=smoothstep(.26,.80,r*.68+hk*.32);
  float g=smoothstep(.22,.78,fb(u+w*.16,vec2(4.),5,.52,31.)),b=fb(u+w2*.10+w*.10,vec2(5.),7,.54,53.),bb=1.-abs(fb(u+w2*.06,vec2(11.),5,.5,61.)*2.-1.);b=smoothstep(.22,.80,b*.75+bb*.25);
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
