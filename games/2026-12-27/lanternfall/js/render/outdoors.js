// The picture under an open sky. Three of the renderer's passes (light, haze, the last grade) are swapped for copies made here that know a sun, a sky and ground without end; everything else of them stays as it is: the lantern, the
// lights, the bounce. A hollow without `land` compiles, binds and runs none of it. Everything here works in the caves of the same map as well: the light volume says there that neither sun nor sky comes in.
// One truth: whatever stands before the sun is in sunK() here and in G.open.sunAt() (game/open.js), with the same numbers. Change one and you change the other.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, VOLUME, LIGHTS, FULLVERT } from './glsl.js'; import * as PASS from './passes.js'; import { FAR, FN } from '../world/land.js';
import { AIR, SKY, paintSky } from './outdoors-sky.js';
export { AIR, SKY };
const u = v => ({ value: v }), v3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), V4 = () => new THREE.Vector4(), many = n => Array.from({ length: n }, V4);
// Past its sides the distance volume is continued by the height of the far ground, above its top by what stands highest in it (the same line as OpenField.sample)
const OPEN = VOLUME.replace('float sdf(vec3 p){return texture(tSdf,((p-uVolO)/uVox+.5)/uVolN).r;}', /* glsl */`
uniform sampler2D tFarG; uniform sampler3D tSky; uniform vec4 uSkyN,uSunE;
vec4 farAt(vec2 q){return texture(tFarG,(q/${(2 * FAR).toFixed(1)}+.5)*${((FN - 1) / FN).toFixed(6)}+${(.5 / FN).toFixed(6)});}
float sdf(vec3 p){vec3 q=((p-uVolO)/uVox+.5)/uVolN;if(max(abs(q.x-.5),abs(q.z-.5))>.4985)return min((p.y-farAt(p.xz).r)*.8+3.,60.);/* the far grid is ten metres coarse: three metres of doubt, so that the ground never shades itself */if(q.y>.995)return min((q.y-.995)*uVolN.y*uVox+texture(tSdf,vec3(q.x,.995,q.z)).r,60.);return texture(tSdf,q).r;}`);
// x: does the sun come here, y: how much of the sky is open here. The volume knows it for its inside, the far grid (how high the shadow stands) for the rest
export const SKYLIGHT = AIR + /* glsl */`
uniform vec4 uCloud[6],uCast[12],uDust[12],uWing[4],uWingC[4],uDusk; uniform vec2 uCloudY[6]; uniform int uDustN,uCastN,uCloudN,uWingN; uniform float uLow,uDuskR,uHeart; uniform vec3 uSunX,uSunY;
vec2 lightAt(vec3 p){vec3 q=((p-uVolO)/uSkyN.w+.5)/uSkyN.xyz;float o=max(max(abs(q.x-.5),abs(q.z-.5)),q.y-.5);float f=smoothstep(.485,.497,o);vec2 a=vec2(0.);if(f<1.){vec4 v=texture(tSky,q);vec3 s=smoothstep(v.rgb-uSunE.y,v.rgb+uSunE.y,uSunE.xxx);a=vec2(uAirK.z>.5?v.a:sat(s.x-s.y+s.z),v.a);}if(f>0.){vec4 g=farAt(p.xz);float k=(p.y-g.r)/60.,lo=k>1.?mix(g.b,g.a,min(k-1.,1.6)):mix(g.g,g.b,max(k,0.));a=mix(a,vec2(uAirK.z>.5?1.:smoothstep(-.022,.022,uSunE.z-lo),1.),f);}return a;}
// uCloud: where the body hangs (x, z) and how wide it is, uCloudY: how high and how thick. Its edge is a sum of three waves, for the page has to know it as well
float cloudK(vec3 p){float v=1.;for(int i=0;i<6;i++){if(i>=uCloudN)break;vec4 c=uCloud[i];float y=uCloudY[i].x-p.y,f=float(i);if(c.z<=0.||y<0.)continue;vec2 d=p.xz+uSunD.xz/max(uSunD.y,.07)*y-c.xy,e=d/c.zw;float r=dot(e,e);if(r<1.7){r*=1.+.16*sin(d.x*.13+f*2.1)*sin(d.y*.15+f*1.3)+.09*sin(d.x*.31-d.y*.22+f*4.);v*=1.-.93*smoothstep(1.14,.80,r);}}return v;}
// balls of dust: how much of one the light goes through
float dustK(vec3 p){float v=0.;for(int i=0;i<12;i++){if(i>=uDustN)break;vec4 q=uDust[i];vec3 w=q.xyz-p;float t=dot(w,uSunD),d=(dot(w,w)-t*t)/(q.w*q.w);if(d>=1.)continue;float h=sqrt(1.-d)*q.w;v+=max(max(t+h,0.)-max(t-h,0.),0.)/q.w*(1.-d);}return v>0.?exp(-v*2.6):1.;}
// flat things as wide as a house: laid out on the plane the sun looks along, so each is one small matrix
float wingK(vec3 p){vec2 a=vec2(dot(p,uSunX),dot(p,uSunY));float z=dot(p,uSunD),v=1.;for(int i=0;i<4;i++){if(i>=uWingN)break;vec4 c=uWingC[i];if(c.w<=0.||z>c.z)continue;vec2 d=a-c.xy,e=vec2(dot(d,uWing[i].xy),dot(d,uWing[i].zw));e*=e;v*=1.-c.w*smoothstep(1.12,.88,e.x*e.x+e.y*e.y);}return v;}
// the last shade: something stands on the horizon before the sun, and its shadow is one plane that climbs as the sun sinks. Just above its edge the light is red
float duskH(vec3 p){float s=dot(p.xz,uDusk.xy);return s>uDuskR?99.:p.y-(uDusk.z+s*uDusk.w);}
float heartK(vec2 q){float x=q.x/10.6,y=(q.y-40.)/10.2,k=x*x+y*y-1.,e=k*k*k-x*x*y*y*y;return smoothstep(.07,-.07,e);}
`;
const SUN = /* glsl */`
uniform float uSharp,uMapOn,uMapPx; uniform highp sampler2DShadow tSunMap; uniform mat4 uSunM;
// what is a mesh and not rock throws its shadow from a map drawn from the sun
float meshK(vec3 P,vec3 N,float j){if(uMapOn<.5)return 1.;vec3 q=(uSunM*vec4(P+N*.45+uSunD*.35,1.)).xyz;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;if(uLow>.5)return texture(tSunMap,q);float a=j*6.283,c=cos(a)*uMapPx,s=sin(a)*uMapPx;return(texture(tSunMap,q+vec3(c,s,0.))+texture(tSunMap,q+vec3(-s,c,0.))+texture(tSunMap,q+vec3(-c,-s,0.))+texture(tSunMap,q+vec3(s,-c,0.)))*.25;}
float castK(vec3 P){float v=1.;for(int i=0;i<12;i++){if(i>=uCastN)break;vec4 q=uCast[i];if(q.w<=0.)continue;vec3 w=q.xyz-P;float t=dot(w,uSunD);if(t<q.w*.8||t>260.)continue;float r=length(w-uSunD*t);v*=mix(1.,smoothstep(q.w*.55,q.w*(1.1+t*.012),r),smoothstep(260.,90.,t)*.92);}return v;}
// Everything between a place and the sun but the rock itself. sunAt() on the page multiplies the same list (all but small flying things and meshes)
vec3 sunK(vec3 P,vec3 N,float j){float h=duskH(P);if(h<-1.5)return vec3(0.);float v=smoothstep(-1.2,1.2,h);if(uAirK.z<.5)v*=cloudK(P);if(v>.003)v*=castK(P)*dustK(P)*wingK(P);if(v>.003)v*=meshK(P,N,j);return v*mix(vec3(1.),vec3(1.5,.42,.22),exp(-max(h,0.)*.13)*step(-900.,uDusk.z));}
// Along the ray to the sun through the rock near by. Past seventy metres only what the volume is not sure of is followed further, so that a rim far off throws a sharp edge too, and past that what the volume says. So a blast hole lets the sun in at once.
// The heart in the bridge is cut exactly: a ray that would pass through it asks its own curve, and steps over the wood round it
float sunSharp(vec3 p,vec3 n,float j,float steps,out float t){t=.7+j*.25;float r=1.,hk=1.,ta=1e6,tb=1e6;float away=min(distance(p,uEye),220.);vec3 o=p+n*(.5+away*.007+max(away-90.,0.)*.014);/* far off the ground is drawn in coarser pieces that lie a little under the real one */if(uHeart>.5&&uSunD.z>.1&&o.z<58.&&o.y>-20.){float tz=(66.-o.z)/uSunD.z;vec3 q=o+uSunD*tz;if(abs(q.x)<12.8&&abs(q.y-40.)<12.6){hk=heartK(q.xy);if(hk<=0.)return 0.;ta=tz-14./uSunD.z;tb=tz+15./uSunD.z;if(uLow>.5)ta=min(ta,24.);}}
 float far=uLow>.5?70.:230.;for(float i=0.;i<steps+(uLow>.5?3.:16.);i++){if(t>ta&&t<tb)t=tb;float h=sdf(o+uSunD*t);if(h<-.05)return 0.;r=min(r,.06+uSharp*(1.-.42*smoothstep(50.,130.,t))*h/t);if(t>70.&&(t>=tb||ta>1e5)){float v=lightAt(p+uSunD*t).x;/* a dark cell alone proves nothing: between two of them the heights it is told are mixed. The ray goes on and strikes by itself */if(h>7.&&(t>far||v>.98&&(uLow>.5||t>165.))||t>330.||o.y+uSunD.y*t>106.)break;}t+=clamp(h*.92,.35+t*(uLow>.5?.05:.028),16.);}
 float k=smoothstep(0.,1.,sat(r))*hk;return k>0.&&(t>=tb||ta>1e5)?k*lightAt(p+n+uSunD*t).x:k;}
`;
const need = (s, a, b) => { if (!s.includes(a)) throw new Error('outdoors: the pass has changed, not found: ' + a.slice(0, 60)); return s.replace(a, () => b); };
// ---------------------------------------------------------------- light
let L = need(PASS.LIGHT, VOLUME, OPEN); L = need(L, 'vec3 wpos(', SKYLIGHT + SKY + SUN + 'uniform vec4 uCab; uniform mat3 uShip;\nvec3 wpos(');
L = need(L, 'if(z>=1.){o0=vec4(uFog*.5,1.);return;}', 'if(z>=1.){vec3 rd=normalize(wpos(uv,.5)-uEye),dx=normalize(wpos(uv+vec2(1./uRes.x,0.),.5)-uEye)-rd,dy=normalize(wpos(uv+vec2(0.,1./uRes.y),.5)-uEye)-rd;o0=vec4(min(sane(skyG(rd,dx,dy,uTime)),vec3(60.)),1.);return;}');
L = need(L, ' // glossy bounce:', /* glsl */`
 // the sky and the sun
 bool cab=dist<2.2; vec2 li=lightAt(cab?uEye:P+N*2.2);float skyV=li.y;if(!cab)col*=mix(vec3(1.42,.965,.76),vec3(1.),sat(skyV*2.5));/* under the wood everything light has touched is wood */ {vec3 am=airc(normalize(N+vec3(0.,.30,0.)))*.42+uShade*(.62+.38*N.y);col+=(dif+al*sss*.3)*am*ao*skyV*uAmbK;
  float nl=dot(N,uSunD);if(!cab&&nl>-sss*.5&&uAirK.w>0.){float sv=0.;vec2 hh=P.xz-vec2(66.,-94.);bool hill=uHeart>.5&&P.y>-4.&&dot(hh,hh)<1760.;float far=hill?0.:uLow>.5?smoothstep(110.,170.,dist):smoothstep(200.,270.,dist);sv=far>0.?lightAt(P+N*4.5+uSunD*2.).x:li.x;/* far away the coarse grid is asked a cell above the ground, or a crest throws teeth */if(far<1.){float a2=0.,t=0.;if(hill||li.y>(uLow>.5?.3:.06)||max(li.x,lightAt(P+N*1.5+uSunD*9.).x)>.004)/* only where there is no sky the volume's word is enough: under one its cells leave holes in the light */a2=sunSharp(P,R>.922&&N.y>.35?normalize(N+vec3(0.,1.6,0.)):N/* ripples lean, the ground under them does not */,j,uShadowSteps,t);sv=mix(a2,sv,far);}
   if(sv>.002){vec3 sk=sunK(P,N,j)*sv;if(uAO>0.&&dist<120.&&sk.r>.01){float len=.20*(1.+dist*.035);for(float i=1.;i<8.;i++){vec3 q=P+N*(.03+dist*.0012)+uSunD*(i-.6+j*.6)*len;vec4 h=uVP*vec4(q,1.);vec2 u=h.xy/h.w*.5+.5;float dd=texture(tG2,u).a,zz=distance(q,uEye);if(dd>2.2&&zz>dd+.03+dist*.0015&&zz<dd+len*2.6){sk*=.12+.10*i;break;}}} /* small things that no map holds, close to what they stand on */
    float gl=acos(clamp(dot(V,uSunD),-1.,1.));vec3 H=normalize(V+uSunD);col+=uSunC*(1.+1.1*exp(-gl*gl*420.)+.30*exp(-pow((gl-.11)/.016,2.)))/* the glory round one's own shadow */*sk*brdf(N,V,uSunD,dif,f0,max(R,.16),sss,1.);
    // grains of dust that catch the sun as one flies by
    if(uLow<.5&&R>.86&&dist<64.&&al.r>.34&&N.y>.35){vec3 g=P*8.,c=floor(g),r=h33(c);if(r.x<.22){vec3 m=normalize(N*.8+(h33(c+5.7)-.5)*1.7);col+=uSunC*sk*pow(sat(dot(m,H)),320.)*smoothstep(.34,.06,length(fract(g)-.5-(r-.5)*.4))*(1.5+5.*r.y)*smoothstep(64.,20.,dist);}}}}
  // the cockpit, the second sign: in the sun the struts lie sharp across it, in the shade it is blue and the dials light up. uCab.x is what the rule says, not what the picture thinks
  if(cab){vec3 p=uShip*(P-uEye),s=uShip*uSunD,q=uShip*N;float b=dot(p,s),t=-b+sqrt(max(b*b-dot(p,p)+2.2,0.));vec3 h=(p+s*t)/1.483;float an=atan(h.y,h.x)*.95493,rim=sqrt(max(1.-h.z*h.z,0.)),st=smoothstep(.030,.044,abs(fract(an+.5)-.5)*rim*1.047);st*=smoothstep(.028,.040,abs(h.z+.52))*smoothstep(.034,.046,abs(h.z-.22))*smoothstep(.012,.020,abs(h.z+.80));
   float day=uCab.x*uAirK.w,pale=smoothstep(.30,.62,dot(al,vec3(.35,.45,.2)))*(1.-M);float lid=1.-.94*uCab.y*smoothstep(-.12,.12,p.y-mix(.75,-.95,uCab.y)); // the light goes out from the top
   if(uCab.z>0.&&uCab.z<1.){vec2 w=vec2(p.x-mix(1.15,-1.15,uCab.z),p.y+.60+.10*sin(uCab.z*3.14))/1.35;float hd=length(w/vec2(.17,.12))-1.;for(int i=0;i<5;i++){float fi=float(i)-2.,L1=.34-.035*fi*fi;vec2 a=vec2(sin(fi*.30),cos(fi*.30)),e=w-vec2(fi*.062,.05);float k=clamp(dot(e,a),0.,L1);hd=min(hd,(length(e-a*k)-(.024-.030*k))*9.);}lid*=1.-.9*smoothstep(.12,-.08,hd);}
   vec3 sun=uSunC*st*day*lid;col=col*mix(vec3(.20,.36,.80),vec3(.80),day)*mix(.10,1.,lid)+sun*(brdf(N,V,uSunD,dif,f0,max(R,.20),0.,1.)*1.1+al*(.050+.085*sat(q.y*.5+.5)))+(1.-day)*(sqrt(al)*vec3(.008,.024,.075)*(1.3+q.y)*lid+al*pale*vec3(1.,.62,.26)*.80);}
 }
 // glossy bounce:`);
L = need(L, 'float occ=sat(ao+.15);', /* glsl */`float occ=sat(ao+.15);if(!cab){vec3 q=normalize(rr+vec3(0.,.02,0.)),im=(airc(q)+globeSoft(q,.06+R*.9))*skyV*smoothstep(-.25,.15,rr.y)*.85;
  // old lacquer is a mirror when one looks along it: what stands on the wood stands in it too, upside down. One ray through the rock, only for smooth things seen aslant
  if(uLow<.5&&R<.40&&nv<.62&&dist<240.&&skyV>.03){float k=max(t-2.,.8),h=9.;for(int i=0;i<9;i++){h=sdf(P+N*.5+rr*k);if(h<.35||k>170.)break;k+=clamp(h*.96,.5,26.);}float hit=smoothstep(1.4,.35,h)*step(k,170.)*smoothstep(.40,.30,R);
   if(hit>0.){vec3 Q=P+N*.5+rr*k,m=sdfN(Q);vec3 a=abs(Q.z-70.)<9.&&abs(Q.x)<46.&&Q.y>6.?vec3(.46,.27,.12):abs(Q.x)<24.&&Q.y>9.?vec3(.030,.018,.013):Q.z>142.&&Q.x>60.&&Q.y>6.||Q.x>36.&&Q.z<-55.&&Q.z>-135.&&Q.y>5.?vec3(.66,.56,.42):vec3(.20,.075,.032);im=mix(im,a*(uSunC*uAirK.w*sat(dot(m,uSunD))*lightAt(Q+m*2.).x*.318+uShade*(.62+.38*m.y)*uAmbK*.8),hit);}}
  sp+=im;}`);
L = need(L, 'uniform mat4 uInvVP', 'uniform float uAmbK,uLampOut; uniform mat4 uInvVP');
// ---------------------------------------------------------------- haze: thick in the hollows of the land, thin above, and it lies between one far ridge and the next, so near, middle and far stand apart. The far ground sinks into it and so into the sky
let H = need(PASS.VOL, VOLUME, OPEN); H = need(H, 'void main(){', SKYLIGHT + 'uniform sampler2D tHigh; uniform vec4 uGust; uniform float uAmbK,uLampOut,uDustK;void main(){');
H = need(H, 'if(dist<=0.)dist=220.;', 'bool bare=dist<=0.;if(bare)dist=1e5;'); H = need(H, 'float mx=min(dist,170.)', 'float mx=min(dist,bare?mix(1500.,500.,sat(rd.y*5.)):1700.)');
H = need(H, 'pow((i+1.)/uSteps,1.7)', 'pow((i+1.)/(uSteps+3.),2.35)'); H = need(H, 'i<uSteps;', 'i<uSteps+3.;');
H = need(H, 'float s=sdf(p);if(s<-.6)continue;', 'float s=sdf(p);if(s<-.6)continue;vec2 li=lightAt(p);if(uLow<.5&&p.y<5.&&abs(p.x)<140.&&li.y<.22&&li.y>.004)li.x=(li.x+lightAt(p+uSunD*5.).x+lightAt(p-uSunD*5.).x)*.333;/* a bar of sun in the hall is thinner than the cells that know of it: asked along itself it does not fall to pieces */');
H = need(H, 'float d=fd*(.25+1.7*n*n*1.6);d+=fd*1.3*exp(-max(s,0.)*.45)*n;', /* glsl */`
  float gust=0.;if(uGust.w>.01&&t<150.){vec2 a=uGust.xy;gust=uGust.w*.045*smoothstep(.50,.80,vnoise(vec3(dot(p.xz,a)*.016-uTime*1.5,p.y*.16,dot(p.xz,vec2(-a.y,a.x))*.13)))*exp(-t*.012);}float sk=li.y,d=fd*(.25+1.7*n*n*1.6);d+=fd*1.3*exp(-max(s,0.)*.45)*n;{float ins=step(-.1,.499-max(abs(((p-uVolO)/uVox/uVolN).x-.5),abs(((p-uVolO)/uVox/uVolN).z-.5))),low=smoothstep(4.,-46.,p.y)*ins;float o=uDustK*(.50+.8*n)*exp(-max(p.y,0.)*.012)+uDustK*4.*low*n+uDustK*8.*exp(-max(s,0.)*.35)*smoothstep(.40,.72,n)*(1.-smoothstep(150.,400.,t))+uDustK*6.5*exp(-max(s-3.,0.)*.055)*smoothstep(320.,900.,t);d=mix(d*(1.+7.*li.x*sat(1.2-sk*5.)*smoothstep(5.,-6.,p.y))/* in the halls dust hangs in every bar of sun */,o,sat(sk*1.6))+gust;}`);
H = need(H, 'vec3 L=giAt(p)*.85*tint+haze+waveAt(p)*.35;', /* glsl */`
  vec3 L=giAt(p)*.85*tint*mix(vec3(1.27,.93,.70),vec3(1.),sat(sk*2.5))+haze*(1.-sat(sk*1.6))+waveAt(p)*.35;{float sd=max(dot(rd,uSunD),0.),h=duskH(p);L+=airc(normalize(vec3(rd.x,.035+max(rd.y,0.)*.5,rd.z)))*sk*.92;L+=uSunC*uAirK.w*li.x*sat(h*.4+.5)*(uAirK.z>.5?.4:t<420.&&uLow<.5?cloudK(p)*dustK(p):.9)*(.026+.11*pow(sd,5.)+.34*pow(sd,34.));}`);
H = need(H, 'S+=L.col*max(I,0.)*w*w*uFogD*.075', 'S+=L.col*max(I,0.)*w*w*max(uFogD*.45,.0016)*.075');
// the lantern is an extra in the sun and all there is in the dark
L = need(L, 'lampCone(l)*(d2+1.)', 'lampCone(l)*uLampOut*(d2+1.)'); H = need(H, 'lampCone(l)*(d2+1.)', 'lampCone(l)*uLampOut*(d2+1.)'); L = need(L, 'if(at>1e-4&&dist>2.2)', 'at=max(at-1e-4,0.);if(at>0.&&dist>2.2)'); H = need(H, 'if(at>1e-4){float sh=1.,q=1.;', 'at=max(at-1e-4,0.);if(at>0.){float sh=1.,q=1.;'); // where it ends it fades: in open air one saw the edge of it as a disc
// The bodies of the clouds, and balls of dust. Each is a soft ball pressed flat: how much of it a ray goes through has a closed form, so nothing is marched. Lit from the side the sun is on, blue on the other, and at the rim before the sun they burn
H = need(H, ' o0=', `
 for(int i=0;i<6;i++){if(i>=uCloudN)break;vec4 c=uCloud[i];if(c.z<=0.)continue;float f=float(i);vec3 C=vec3(c.x,uCloudY[i].x,c.y),R=vec3(c.z,uCloudY[i].y,c.w)*1.12;vec3 a=(uEye-C)/R,b=rd/R;float bb=dot(b,b),t0=-dot(a,b)/bb;if(t0<0.||t0>dist)continue;vec3 m=a+b*t0;float r=dot(m,m);if(r>1.9)continue;vec3 w=(uEye+rd*t0-C);vec2 q=vec2(w.x*.8+w.z*.6,w.y*1.5-w.z*.3)*.0105+f*.37+uTime*vec2(.0006,.0002);
  float n1=texture(tHigh,q).b,n2=uLow>.5?.5:texture(tHigh,q*3.3+.21).b,nz=(n1-.5)*1.05+(n2-.5)*.42,k=r-nz*(.42+.75*r)+.18*smoothstep(-.1,-.7,m.y),de=1.-exp(-5.*smoothstep(1.,.12,k));vec3 nn=normalize(m*vec3(1.,1.25,1.)-normalize(b)*sqrt(max(1.-r,.02))*.85+vec3(0.,(n2-.5)*.5,0.));float lt=sat(dot(nn,normalize(uSunD*R))*.55+.42+(n1-.5)*.75+(n2-.5)*.5),sd=max(dot(rd,uSunD),0.);
  vec3 cl=mix(uShade*.30+uBelt*.35+uRim*.95+uBack*.16,uSunC*uAirK.w*vec3(.098,.104,.112)+uRim*.6,lt*lt*(3.-2.*lt));cl+=uSunC*uAirK.w*(1.-de)*(.02+1.2*pow(sd,40.)+.16*pow(sd,6.));de*=.97*smoothstep(3000.,1200.,t0);S=S*(1.-de*.6)+T*cl*de;T*=1.-de;}
 for(int i=0;i<12;i++){if(i>=uDustN)break;vec4 c=uDust[i];vec3 a=uEye-c.xyz;float t0=-dot(a,rd);float d2=(dot(a,a)-t0*t0)/(c.w*c.w);if(d2>1.3)continue;float hf=sqrt(max(1.3-d2,0.))*c.w,t1=max(t0-hf,0.),t2=min(t0+hf,dist);if(t2<=t1)continue;vec3 w=uEye+rd*clamp(t0,t1,t2)-c.xyz;vec2 q=vec2(w.x+w.z*.7,w.y*1.2-w.z*.4)*.031+float(i)*.23+uTime*vec2(.004,-.002);float n1=texture(tHigh,q).b,n2=texture(tHigh,q*3.1).b;float de=1.-exp(-(t2-t1)/c.w*2.2*smoothstep(1.1,.15,d2-(n1-.5)*1.1-(n2-.5)*.4));float lt=sat(dot(normalize(w+vec3(0.,.001,0.)),uSunD)*.5+.45+(n1-.5)*.8);
  de*=.92;S+=T*de*(mix(uShade*.55+uRim*.3,uSunC*uAirK.w*.135+uRim*.3,lt)+uSunC*uAirK.w*.10*(1.-de)*pow(max(dot(rd,uSunD),0.),6.));T*=1.-de;}
 o0=`);
// ---------------------------------------------------------------- the bounce: under an open sky light goes up and does not come back
const B = need(PASS.GI, 'vec3 L=sum/6.*uGiKeep+ (6.-ws)/6.*cell(c)*.62;', 'float skyA=texelFetch(tStatic,ivec3(c),0).a;vec3 L=(sum/6.*uGiKeep+(6.-ws)/6.*cell(c)*.62)*(1.-.30*skyA);');
// ---------------------------------------------------------------- the last grade: more depth between light and shade, cold in the dark and warm in the light, open corners. And two signs that lie on the glass: dust that the sun lights up, and the black thread
let E = need(PASS.FINAL, 'void main(){vec2 uv=vUv,', AIR + 'uniform vec4 uCab,uSunS; uniform float uHour; void main(){vec2 uv=vUv,');
E = need(E, 'c*=uLift;c*=1.-rr*.85;', /* glsl */`c*=uLift*uHour;c*=1.-rr*.50;
 {float l=dot(c,vec3(.25,.6,.15))+1e-5,m=.17*pow(l/.17,1.20);c*=m/l;float d=smoothstep(.16,.0,m),h=smoothstep(.20,1.1,m);c*=mix(vec3(1.),vec3(.90,.98,1.16),d*.8);c*=mix(vec3(1.),vec3(1.05,1.0,.93),h);l=dot(c,vec3(.25,.6,.15));c=max(mix(vec3(l),c,1.13),0.);}
 if(uCab.x>.02&&uAirK.w>0.){vec2 g=q*46.,i=floor(g);vec3 r=h33(vec3(i,3.));float sp=smoothstep(.10+.16*r.z*r.z,.0,length(fract(g)-.5-(r.xy-.5)*.7))*step(.90,h13(vec3(i,9.)));float to=uSunS.z*exp(-dot(q-uSunS.xy,q-uSunS.xy)*1.6);c+=uSunC/max(uSunC.r,1e-3)*(sp*(.010+.16*to)+to*to*.020)*uCab.x;}
 if(uCab.w>0.){float x=uv.x,y=mix(.335,.585,x)+(sin(x*3.1416)*sin(uTime*47.)*.0022+sin(x*6.2832)*sin(uTime*71.)*.0011)*uCab.w-.012*sin(x*3.1416)*(1.-uCab.w),w=abs(uv.y-y)/max(fwidth(vUv.y),1e-5);c*=1.-smoothstep(1.9,.7,w)*min(uCab.w*3.,1.);c+=vec3(.10,.06,.04)*smoothstep(1.,.0,abs(w-1.6))*uCab.w*step(y,uv.y);}`);
// The heights a place sees the sun between, made ready to be mixed. A place without a gap says 255 for both its ends; mixed with a neighbour that has one, somewhere between the two a gap opens that neither of them knows, and a thin
// dark line crawls over sunlit dust. So whoever stands next to a gap gets one of no width, in the middle of it. Only the picture reads this copy; the rule reads whole cells
export function seamless(d, [X, Y, Z]) {
  const o = new Uint8Array(d), XY = X * Y, sum = new Uint16Array(XY * Z), num = new Uint8Array(XY * Z); for (let k = 0, n = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, n++) { const b = d[4 * n + 1], c = d[4 * n + 2]; if (b >= c || c === 255) continue; const m = b + c >> 1;
    for (let z = k ? k - 1 : 0; z <= k + 1 && z < Z; z++) for (let y = j ? j - 1 : 0; y <= j + 1 && y < Y; y++) for (let x = i ? i - 1 : 0, p = x + X * y + XY * z; x <= i + 1 && x < X; x++, p++) if (d[4 * p + 1] === 255) { sum[p] += m; num[p]++; } }
  for (let p = 0; p < num.length; p++) if (num[p]) o[4 * p + 1] = o[4 * p + 2] = Math.round(sum[p] / num[p]); return o;
}
export function openPasses(gfx) {
  const U = { tFarG: u(null), tSky: u(null), uSkyN: u(new THREE.Vector4(1, 1, 1, 1)), uSunD: u(v3([0, 1, 0])), uSunX: u(v3([1, 0, 0])), uSunY: u(v3([0, 0, 1])), uSunC: u(v3()), uTop: u(v3()), uBelt: u(v3()), uRim: u(v3()), uRimS: u(v3()), uBack: u(v3()), uShade: u(v3()), uWorld: u(v3([0, .3, -1]).normalize()), uWorldX: u(v3()), uWorldY: u(v3()), uWorldL: u(v3([.7, .3, .5])), uGlobeK: u(.6), tHigh: u(null), tGlobe: u(null),
    uAirK: u(new THREE.Vector4(1, 1, 0, 1)), uCast: u(many(12)), uCastN: u(12), uCloud: u(many(6)), uCloudY: u(Array.from({ length: 6 }, () => new THREE.Vector2(165, 12))), uCloudN: u(6), uDust: u(many(12)), uDustN: u(0), uWing: u(many(4)), uWingC: u(many(4)), uWingN: u(0), uDusk: u(new THREE.Vector4(0, 1, -9999, 0)), uDuskR: u(0), uHeart: u(0), uLow: u(0),
    uSunE: u(V4()), uLampOut: u(1), uGust: u(new THREE.Vector4(1, 0, 0, 0)), uAmbK: u(1), uSharp: u(48), uDustK: u(.0004), uCab: u(new THREE.Vector4(0, 0, 0, 0)), uShip: u(new THREE.Matrix3()), uSunS: u(V4()), uHour: u(1), tSunMap: u(null), uSunM: u(new THREE.Matrix4()), uMapOn: u(0), uMapPx: u(1 / 2048) };
  const pass = (fs, more) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: fs, uniforms: { ...gfx.U, ...more, ...U }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const art = paintSky(gfx); U.tHigh.value = art[0].texture; U.tGlobe.value = art[1].texture;
  return { U, art, gi: pass(B), light: pass(L), vol: pass(H), final: pass(E, gfx.P.final.uniforms) };
}
