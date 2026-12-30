// The picture under an open sky. Two of the renderer's passes (light, haze) are swapped for copies made here that know a sun, a sky and ground without end; everything else of them stays as it is: the lantern, the
// lights, the bounce. A hollow without `land` compiles, binds and runs none of it. Everything here works in the caves of the same map as well: the light volume says there that neither sun nor sky comes in.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, VOLUME, LIGHTS, FULLVERT } from './glsl.js'; import * as PASS from './passes.js'; import { FAR, FN } from '../world/land.js';
const u = v => ({ value: v }), v3 = (a = [0, 0, 0]) => new THREE.Vector3(...a);
// Past its sides and its top the distance volume is continued by the height of the far ground
const OPEN0 = VOLUME.replace('float sdf(vec3 p){return texture(tSdf,((p-uVolO)/uVox+.5)/uVolN).r;}', /* glsl */`
uniform sampler2D tFarG; uniform sampler3D tSky; uniform vec4 uSkyN; uniform vec3 uSunD,uSunC,uTop,uBelt,uRim,uRimS,uWorld; uniform vec4 uAirK,uCast[12],uCloud[6]; uniform vec4 uSunE;
vec4 farAt(vec2 q){return texture(tFarG,(q/${(2 * FAR).toFixed(1)}+.5)*${((FN - 1) / FN).toFixed(6)}+${(.5 / FN).toFixed(6)});}
float sdf(vec3 p){vec3 q=((p-uVolO)/uVox+.5)/uVolN;if(q.y>.995||max(abs(q.x-.5),abs(q.z-.5))>.4985)return min((p.y-farAt(p.xz).r)*.8+3.,60.);/* the far grid is ten metres coarse: three metres of doubt, so that the ground never shades itself */return texture(tSdf,q).r;}`);
// x: does the sun come here, y: how much of the sky is open here. The volume knows it for its inside, the far grid (how high the shadow stands) for the rest
export const SKYLIGHT = /* glsl */`
vec2 lightAt(vec3 p){vec3 q=((p-uVolO)/uSkyN.w+.5)/uSkyN.xyz;float o=max(max(abs(q.x-.5),abs(q.z-.5)),q.y-.5);float f=smoothstep(.485,.497,o);vec2 a=vec2(0.);if(f<1.){vec4 v=texture(tSky,q);vec3 s=smoothstep(v.rgb-uSunE.y,v.rgb+uSunE.y,uSunE.xxx);a=vec2(uAirK.z>.5?v.a:sat(s.x-s.y+s.z),v.a);}if(f>0.){vec4 g=farAt(p.xz);float k=(p.y-g.r)/60.,lo=k>1.?mix(g.b,g.a,min(k-1.,1.6)):mix(g.g,g.b,max(k,0.));a=mix(a,vec2(uAirK.z>.5?1.:smoothstep(-.022,.022,uSunE.z-lo),1.),f);}return a;}
// The clouds: where the shadow of each lies on the ground at height 0 (x, z), and how far it reaches. The page asks the same (G.open.cloudAt)
float veil(vec3 p,float t){vec2 q=p.xz-uSunD.xz/max(uSunD.y,.07)*p.y;float v=1.;for(int i=0;i<6;i++){vec4 c=uCloud[i];if(c.z<=0.)continue;vec2 d=(q-c.xy)/c.zw;float r=dot(d,d);if(r<2.4)v*=1.-.9*smoothstep(1.25,.75,r+.55*(vnoise(vec3(q*.030,float(i)*7.+t*.02))-.5));}return v;}
vec3 airc(vec3 d){float up=max(d.y,0.),h=length(d.xz)+1e-4,to=.5+.5*dot(d.xz,uSunD.xz)/h/max(length(uSunD.xz),.1),near=to*to*to,sd=max(dot(d,uSunD),0.);
 vec3 k=mix(uTop,uBelt,exp(-up*4.2));k=mix(k,mix(uRim,uRimS,near),exp(-up*mix(15.,8.5,near)));return k+uSunC*(pow(sd,7.)*.012+pow(sd,50.)*.030+pow(sd,420.)*.10)*uAirK.w;}
`;
const SKY = /* glsl */`
float bump(vec2 a,float f,float s){return vnoise(vec3(a*f,s))*.60+vnoise(vec3(a*f*2.7,s+2.))*.27+vnoise(vec3(a*f*7.3,s+3.))*.13;}
vec3 sky(vec3 d,float t){vec3 k=airc(d);float up=max(d.y,0.),lum=dot(k,vec3(.3,.6,.1));vec2 a=d.xz/max(length(d.xz),1e-3);
 // stars, thick along one great band; the thin air lets them through even beside the sun
 float dim=uAirK.x*smoothstep(.02,.24,d.y)*smoothstep(.22,.03,lum);
 if(dim>.01){float band=dot(d,normalize(vec3(.42,.30,.86)));float mw=exp(-band*band*22.);vec3 q=d*150.,i=floor(q);vec3 r=h33(i);float s=length(fract(q)-.5-(r-.5)*.6),on=step(.955-.050*mw,h13(i+.5));k+=mix(vec3(1.,.80,.62),vec3(.70,.84,1.),r.y)*smoothstep(.30,.0,s)*on*(.25+2.6*pow(r.z,9.))*dim;
  k+=mix(vec3(.030,.020,.050),vec3(.060,.055,.075),vnoise(d*9.))*mw*(.35+.9*vfbm(d*vec3(5.,8.,5.)))*smoothstep(.72,.35,vfbm(d*6.+3.)*exp(-band*band*90.)*1.5)*dim;}
 // the pale world that Ysmer goes round: the same one as in the morning of the ending, nearer now and lit by the same sun
 {vec3 P=uWorld;float c=dot(d,P);if(c>.60){vec3 X=normalize(cross(vec3(.2,1.,.1),P)),Y=cross(P,X);vec2 q=vec2(dot(d,X),dot(d,Y))/.36;float r=dot(q,q);if(r<1.){vec3 n=X*q.x+Y*q.y-P*sqrt(1.-r);float li=uAirK.z>.5?smoothstep(1.1,.3,r)*.8+.15:smoothstep(-.10,.85,dot(n,normalize(uSunD+vec3(0.,.30,0.))));float w1=vnoise(vec3(q*2.6,1.))*1.3,b=vfbm(vec3(q.y*6.+w1,q.x*.8,2.));vec3 w=mix(vec3(.80,.66,.58),vec3(.46,.50,.66),smoothstep(.3,.62,b));w=mix(w,vec3(.98,.88,.78),smoothstep(.55,.75,vfbm(vec3(q.x*2.,q.y*9.+w1,5.))));
   k=mix(k,k*.75+w*(.012+.42*li),smoothstep(1.,.985,r)*smoothstep(.0,.16,d.y));}
  float e=abs(sqrt(r)-1.);k+=vec3(.42,.52,.75)*exp(-e*34.)*.05;
  // its ring, thin as a drawn line
  vec2 g=vec2(q.x*.94+q.y*.34,(-q.x*.34+q.y*.94)*6.4);float R1=length(g),ri=smoothstep(1.38,1.42,R1)*smoothstep(2.05,1.98,R1)*(.45+.55*vnoise(vec3(R1*34.,1.,1.)))*(r<1.&&g.y>0.?0.:1.);k+=vec3(.62,.54,.50)*ri*.16*smoothstep(.0,.14,d.y);}}
 // veils of dust very high up, combed by one wind
 if(d.y>.02){vec2 q=d.xz/(up+.16)*.8+vec2(t*.004,t*.0024);float w=vfbm(vec3(q*.40,7.)),n=vfbm(vec3(q*vec2(.45,1.6)+w*1.9,2.+t*.004));float c=smoothstep(.46,.80,n)*smoothstep(.02,.2,d.y);float sd=max(dot(d,uSunD),0.);vec3 lit=mix(uRim*1.1,uRimS*1.25,pow(sd,1.6))+uSunC*pow(sd,9.)*.05;k=mix(k,lit,c*mix(.20,.40,pow(sd,3.)));}
 // far weather: a wall of dust that stands on the horizon on one side, and lightning in it now and then
 {float side=dot(a,normalize(vec2(-uSunD.z,uSunD.x)));float w=smoothstep(.15,.95,side);if(w>0.&&d.y<.30){float top=.045+.17*w*bump(a+t*.0006,3.1,1.)+.030*(bump(a+t*.0015,13.,5.)-.5);float in1=smoothstep(.012,-.030,d.y-top)*w;float puff=vfbm(vec3(a*8.+t*.002,d.y*20.-t*.004));vec3 dk=mix(uRim*.34+uTop*.6,uRim*1.05,puff*.75);dk+=uSunC*.018*smoothstep(-.03,.0,d.y-top)*puff;
   float cell=floor(t*.31),fl=step(.62,h11(cell))*exp(-fract(t*.31)*9.)*(.55+.45*sin(t*61.));vec2 at=vec2(h11(cell+3.)*1.1-.3,.0);float az=dot(a,normalize(uSunD.xz));dk+=vec3(.75,.70,1.)*fl*uAirK.y*exp(-abs(az-at.x)*9.)*(.5+puff)*.9;k=mix(k,dk,in1*.94);}}
 // the sun
 if(uAirK.z<.5){float s=dot(d,uSunD);k+=uSunC*vec3(9.,7.5,6.)*smoothstep(.99968,.99982,s);}
 return k;}
`;
const TWO = globalThis.location?.search.includes('two'); // only to measure what a second volume would cost: every look at the rock looks twice
const need = (s, a, b) => { if (!s.includes(a)) throw new Error('outdoors: the pass has changed, not found: ' + a.slice(0, 60)); return s.replace(a, () => b); };
// ---------------------------------------------------------------- light
const OPEN = TWO ? OPEN0.replace('return texture(tSdf,q).r;}', 'float a=texture(tSdf,q).r,b=texture(tSdf,q*.31+.2).r;vec3 e=abs(q-.5);float m=max(e.x,max(e.y,e.z));return m>.3?mix(a,min(a,b+90.),smoothstep(.3,.4,m)):a;}') : OPEN0;
let L = need(PASS.LIGHT, VOLUME, OPEN); L = need(L, 'vec3 wpos(', SKYLIGHT + SKY + `
uniform float uSharp;
// Along the ray to the sun through the rock near by. Past seventy metres only what the volume is not sure of is followed further, so that a rim far off throws a sharp edge too, and past that what the volume says. So a blast hole lets the sun in at once
float sunSharp(vec3 p,vec3 n,float j,float steps,out float t){t=.5+j*.6;float r=1.;for(float i=0.;i<steps+8.;i++){float h=sdf(p+n*.5+uSunD*t);if(h<-.05)return 0.;r=min(r,.06+uSharp*h/t);if(t>70.){float v=lightAt(p+uSunD*t).x;if(v<.02)return 0.;if(v>.98||t>230.)break;}t+=clamp(h*.92,.35+t*.008,16.);}return smoothstep(0.,1.,sat(r));}
float heartK(vec3 p,float sv){vec2 h=p.xz-vec2(66.,-94.);if(p.y<-20.||dot(h,h)>1760.||uSunD.z<.1)return sv;float t=(66.-p.z)/uSunD.z;vec3 q=p+uSunD*t;if(q.y<24.||q.y>56.||abs(q.x)>20.)return sv;float x=q.x/10.6,y=(q.y-40.)/10.2,k=x*x+y*y-1.,e=k*k*k-x*x*y*y*y;return smoothstep(.06,-.06,e);}
vec3 wpos(`);
L = need(L, 'if(z>=1.){o0=vec4(uFog*.5,1.);return;}', 'if(z>=1.){vec3 rd=normalize(wpos(uv,.5)-uEye);o0=vec4(min(sky(rd,uTime),vec3(60.)),1.);return;}');
L = need(L, ' // glossy bounce:', /* glsl */`
 // the sky and the sun
 vec2 li=lightAt(dist<2.2?uEye:P+N*2.2);float skyV=li.y; {vec3 up=normalize(N+vec3(0.,.30,0.));vec3 am=mix(airc(up),uTop*.35+uBelt*.65,.55);am*=mix(.40,1.,sat(N.y*.5+.5));col+=(dif+al*sss*.3)*am*ao*skyV*uAmbK;
  float nl=dot(N,uSunD),sv=0.;if(nl>-sss*.5&&uAirK.w>0.){if(dist<2.2)sv=li.x*.55;else{float far=smoothstep(110.,170.,dist);sv=far>0.?lightAt(P+N*4.5+uSunD*2.).x:li.x;/* far away the coarse grid is asked a cell above the ground, or a crest throws teeth */vec2 l1=lightAt(P+N*1.5+uSunD*9.);if(far<1.){float a2=0.,t=0.;if(max(li.x,l1.x)>.004){a2=sunSharp(P,N,j,uShadowSteps,t);if(a2>0.)a2*=lightAt(P+N*1.5+uSunD*t).x;}sv=mix(a2,sv,far);}}
   sv=heartK(P,sv);if(sv>.002){if(uAirK.z<.5)sv*=veil(P,uTime);for(int i=0;i<12;i++){vec4 q=uCast[i];if(q.w<=0.)continue;vec3 w=q.xyz-P;float t=dot(w,uSunD);if(t<q.w*.8||t>260.)continue;float r=length(w-uSunD*t);sv*=mix(1.,smoothstep(q.w*.55,q.w*(1.1+t*.012),r),smoothstep(260.,90.,t)*.92);}
    float gl=acos(clamp(dot(V,uSunD),-1.,1.));col+=uSunC*(1.+1.1*exp(-gl*gl*420.)+.30*exp(-pow((gl-.11)/.016,2.)))/* the glory round one's own shadow */*sv*brdf(N,V,uSunD,dif,f0,max(R,.18),sss,1.);}}}
 // glossy bounce:`);
L = need(L, 'float occ=sat(ao+.15);', 'float occ=sat(ao+.15);sp+=airc(normalize(rr+vec3(0.,.02,0.)))*skyV*smoothstep(-.25,.15,rr.y)*.8;');
L = need(L, 'uniform mat4 uInvVP', 'uniform float uAmbK; uniform mat4 uInvVP');
// ---------------------------------------------------------------- haze: thick in the hollows of the land, thin above, blue away from the sun. The far ground sinks into it and so into the sky
let H = need(PASS.VOL, VOLUME, OPEN); H = need(H, 'void main(){', SKYLIGHT + 'uniform float uAmbK;void main(){');
H = need(H, 'if(dist<=0.)dist=220.;', 'bool bare=dist<=0.;if(bare)dist=1e5;'); H = need(H, 'float mx=min(dist,170.)', 'float mx=min(dist,bare?mix(1500.,500.,sat(rd.y*5.)):1700.)');
H = need(H, 'pow((i+1.)/uSteps,1.7)', 'pow((i+1.)/(uSteps+3.),2.35)'); H = need(H, 'i<uSteps;', 'i<uSteps+3.;');
H = need(H, 'float s=sdf(p);if(s<-.6)continue;', 'float s=sdf(p);if(s<-.6)continue;vec2 li=lightAt(p);');
H = need(H, 'float d=fd*(.25+1.7*n*n*1.6);d+=fd*1.3*exp(-max(s,0.)*.45)*n;', /* glsl */`
  float gust=0.;if(uGust.w>.01&&t<150.){vec2 a=uGust.xy;gust=uGust.w*.045*smoothstep(.50,.80,vnoise(vec3(dot(p.xz,a)*.016-uTime*1.5,p.y*.16,dot(p.xz,vec2(-a.y,a.x))*.13)))*exp(-t*.012);}float sk=li.y,d=fd*(.25+1.7*n*n*1.6);d+=fd*1.3*exp(-max(s,0.)*.45)*n;{float low=smoothstep(4.,-46.,p.y)*step(-.1,.499-max(abs(((p-uVolO)/uVox/uVolN).x-.5),abs(((p-uVolO)/uVox/uVolN).z-.5)));float o=uDustK*(.55+.9*n)*exp(-max(p.y,0.)*.012)+uDustK*4.5*low*n+uDustK*9.*exp(-max(s,0.)*.35)*smoothstep(.40,.72,n)*(1.-smoothstep(150.,400.,t));d=mix(d,o,sat(sk*1.6))+gust;}`);
H = need(H, 'vec3 L=giAt(p)*.85*tint+haze+waveAt(p)*.35;', /* glsl */`
  vec3 L=giAt(p)*.85*tint+haze*(1.-sat(sk*1.6))+waveAt(p)*.35;{float sd=max(dot(rd,uSunD),0.);L+=airc(normalize(vec3(rd.x,.05+max(rd.y,0.)*.3,rd.z)))*sk*.80;L+=uSunC*uAirK.w*li.x*(uAirK.z>.5?.4:t<420.?veil(p,uTime):.9)*(.028+.10*pow(sd,5.)+.30*pow(sd,34.));}`);
H = need(H, 'S+=L.col*max(I,0.)*w*w*uFogD*.075', 'S+=L.col*max(I,0.)*w*w*max(uFogD*.45,.0016)*.075');
H = need(H, 'uniform sampler3D tAir;', 'uniform float uDustK; uniform sampler3D tAir;');
// the lantern is an extra in the sun and all there is in the dark
L = need(L, 'lampCone(l)*(d2+1.)', 'lampCone(l)*uLampOut*(d2+1.)'); H = need(H, 'lampCone(l)*(d2+1.)', 'lampCone(l)*uLampOut*(d2+1.)'); L = L.replace('uniform float uAmbK;', 'uniform float uAmbK,uLampOut;'); H = H.replace('uniform float uAmbK;', 'uniform vec4 uGust; uniform float uAmbK,uLampOut,uCloudD;');
// the bodies of the clouds stand on the line from their shadow to the sun. Each is a soft flat ball: how much of it a ray goes through has a closed form, so nothing is marched
H = need(H, ' o0=', `
 if(uAirK.z<.5)for(int i=0;i<6;i++){vec4 c=uCloud[i];if(c.z<=0.)continue;vec3 C=vec3(c.x,0.,c.y)+uSunD*uCloudD,R=vec3(c.z,16.+.12*(c.z+c.w),c.w)*.95;vec3 a=(uEye-C)/R,b=rd/R;float bb=dot(b,b),t0=-dot(a,b)/bb;if(t0<0.||t0>dist)continue;vec3 m=a+b*t0;float r=dot(m,m);if(r>2.6)continue;vec3 w=uEye+rd*t0;float nz=vfbm(vec3(w.x,w.y*2.2,w.z)*.024+float(i)*9.+uTime*.004)*1.9+vnoise(w*vec3(.09,.16,.09)+float(i))*.35-1.12;float de=1.-exp(-2.6*smoothstep(1.15,.05,r-nz*(.55+r)));float sd=max(dot(rd,uSunD),0.);
  vec3 cl=mix(uBelt*.8+uRim*.35,uRim*1.15+uRimS*.25*sd,sat(m.y*.7+.5+nz*.7));cl+=uSunC*(.012+.03*sat(m.y+.4)*(1.-de*.5)+de*(1.-de)*1.6*pow(sd,40.));de*=.94;S+=T*cl*de*smoothstep(3000.,900.,t0);T*=1.-de*smoothstep(3000.,900.,t0);}
 o0=`);
export function openPasses(gfx) {
  const U = { tFarG: u(null), tSky: u(null), uSkyN: u(new THREE.Vector4(1, 1, 1, 1)), uSunD: u(v3([0, 1, 0])), uSunC: u(v3()), uTop: u(v3()), uBelt: u(v3()), uRim: u(v3()), uRimS: u(v3()), uWorld: u(v3([-.74, .36, -.62]).normalize()), uAirK: u(new THREE.Vector4(1, 1, 0, 1)), uCast: u(Array.from({ length: 12 }, () => new THREE.Vector4())), uCloud: u(Array.from({ length: 6 }, () => new THREE.Vector4())), uSunE: u(new THREE.Vector4()), uLampOut: u(1), uCloudD: u(400), uGust: u(new THREE.Vector4(1, 0, 0, 0)), uAmbK: u(1.5), uSharp: u(34), uDustK: u(.0004) };
  const pass = fs => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: fs, uniforms: { ...gfx.U, ...U }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  return { U, light: pass(L), vol: pass(H) };
}
