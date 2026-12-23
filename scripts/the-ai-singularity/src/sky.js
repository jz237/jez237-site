// Night sky, weather and the Light. Units inside the march are kilometres.
import * as THREE from 'three';
import { U, NOISE, v2, v3, v4 } from './common.js';
import { Pass } from './engine.js';

/** Tileable 3D noise, drawn once on the GPU. r: soft fbm  g: ridged  b: cellular  a: fine */
export function noise3(r, n = 96) {
  const t = new THREE.WebGL3DRenderTarget(n, n, n, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  for (const k of ['wrapS', 'wrapT', 'wrapR']) t.texture[k] = THREE.RepeatWrapping;
  const p = new Pass(`uniform float z;
vec3 H(vec3 p,float m){p=mod(p,m);p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}
float G(vec3 p,float m){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float r[8];for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);r[k]=dot(H(i+o,m),f-o);}
 return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z);}
float C(vec3 p,float m){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec3 o=vec3(x,y,k);vec3 q=o+H(i+o,m)*.5+.5-f;d=min(d,dot(q,q));}return sqrt(d);}
void main(){vec3 p=vec3(vUv,z);float a=0.,b=0.,s=.5;float m=4.;for(int i=0;i<4;i++){float g=G(p*m,m);a+=g*s;b+=(1.-abs(g)*2.)*s;s*=.5;m*=2.;}
 float c=1.-(C(p*5.,5.)*.6+C(p*10.,10.)*.3+C(p*20.,20.)*.1);float d=G(p*18.,18.)*.6+G(p*36.,36.)*.4;gl_FragColor=vec4(a*.9+.5,clamp((b-.45)*1.9,0.,1.),c,d*.8+.5);}`, { z: { value: 0 } });
  for (let i = 0; i < n; i++) { p.u.z.value = (i + .5) / n; r.setRenderTarget(t, i); r.render(p.scene, Pass.cam); }
  r.setRenderTarget(null); p.mat.dispose(); return t.texture;
}

/** Combed threads, tileable, with mip levels: r fine, g strands, b broad, a knots. */
export function threads(r, n3, n = 1024) {
  const t = new THREE.WebGLRenderTarget(n, n, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: 16 }); t.texture.wrapS = t.texture.wrapT = THREE.RepeatWrapping;
  const p = new Pass(`uniform highp sampler3D N;float s(float a,float b,float c,float w){vec2 q=vec2(vUv.x+w,vUv.y);return texture(N,vec3(q.x*a,q.y*b,c)).r;}
void main(){float w=(texture(N,vec3(vUv.x*1.,vUv.y*1.,.13)).r-.5)*.10+(texture(N,vec3(vUv.x*3.,vUv.y*2.,.53)).r-.5)*.030;
 float a=abs(s(9.,1.,.21,w)-.5)*2.,b=abs(s(17.,1.,.67,w)-.5)*2.,c=abs(s(31.,2.,.41,w)-.5)*2.;float g=pow(1.-a,5.)*.7+pow(1.-b,7.)*.45;float f=pow(1.-b,9.)*.5+pow(1.-c,8.)*.7;
 float m=s(2.,1.,.8,w)*.6+s(4.,1.,.3,w)*.4;float k=smoothstep(.62,.8,s(6.,3.,.9,w));gl_FragColor=vec4(clamp(f*(.4+1.2*m),0.,1.),clamp(g*(.35+1.3*m),0.,1.),smoothstep(.3,.75,m),k);}`, { N: { value: n3 } });
  p.draw(r, t); r.setRenderTarget(null); p.mat.dispose(); return t.texture;
}

const SKY = /* glsl */`
uniform highp sampler3D uNoise3;uniform vec3 uLDir,uLCol,uSkyHi,uSkyLo,uLight;uniform vec4 uGlow,uWall,uWall2;uniform float uClock,uStars,uCloud,uDay,uHalo;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 stars(vec3 d){vec3 o=vec3(0.);for(int k=0;k<2;k++){float s=k==0?210.:420.;vec3 a=abs(d);vec2 q=a.x>a.y&&a.x>a.z?d.yz/d.x:a.y>a.z?d.xz/d.y:d.xy/d.z;q*=s;vec2 i=floor(q);float r=h(i+float(k)*7.+floor(d.x*2.)*3.);if(r>.982){vec2 f=fract(q)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.6;float b=(r-.982)/.018;o+=mix(vec3(1.,.82,.65),vec3(.7,.85,1.),h(i+1.))*exp(-dot(f,f)*55.)*b*b*(k==0?1.:.4);}}return o;}
// The Light seen from far away: veils round a core, never a disc
vec3 farLight(vec3 d){float R=uGlow.x;if(uGlow.y<=0.)return vec3(0.);vec3 f=uLDir;vec3 r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);float z=dot(d,f);if(z<-.2&&R<.5)return vec3(0.);vec2 q=vec2(dot(d,r),dot(d,u))/max(z,.05);
 vec2 p=q/R;float l=length(p*vec2(1.,.72));
 float ang=atan(p.y,p.x);vec3 n=vec3(p*.21,uClock*.010);float w=texture(uNoise3,n).r;float s1=texture(uNoise3,vec3(p.x*.55+w*.5,p.y*.075+w*.2,uClock*.006+.3)).g;float s2=texture(uNoise3,vec3(p.x*1.7+w*.9,p.y*.16,uClock*.009+.7)).g;
 float core=exp(-l*l*5.);float body=exp(-l*l*1.05);float veil=body*(.22+1.25*s1*s1+.55*s2*s2*s1);
 veil*=1.-.62*uDay;float halo=.030/(1.+l*l*3.2)+.0055/(1.+l*l*.12);
 vec3 c=uLight*(core*2.4+veil*.85*mix(vec3(1.),vec3(1.12,.9,.66),smoothstep(0.,1.6,l)))+uLight*vec3(1.05,.84,.62)*halo*uGlow.z;return c*uGlow.y*smoothstep(-.2,.15,z);}
// The passing. Kilometres; z>0 is behind us. Eight folded sheets hang one behind another, met exactly by each
// ray like cloth, so nothing is ever sampled as dust. Where a fold turns edge-on the light piles up into a seam.
uniform sampler2D uThread;
float env(float u){return smoothstep(0.,.24,u)*smoothstep(1.,.62,u);}
float fold(float a,float z,float id){return (texture(uNoise3,vec3(a*.040+id*.37,z*.0050+id*.11,id*.213+uClock*.0004)).r-.5)*8.2+(texture(uNoise3,vec3(a*.135+id*.21,z*.0135,id*.317+.3)).r-.5)*1.7;}
// each sheet sweeps at its own angle and bows its own way: x across the threads, y along them
vec2 flow(vec2 q,float id){float an=.20+.44*sin(id*2.1+.9);float bow=(.010+.008*sin(id*1.7))*(q.y-21.)*(q.y-21.);float y=q.x+bow*sin(id*2.9+1.1)+2.2*sin(q.y*.13+id*1.9);float c=cos(an),s=sin(an);return vec2(y*c+q.y*s,q.y*c-y*s);}
float cloth(vec2 q,float id){vec2 f=flow(q,id);return fold(f.x,f.y,id);}
float deck(vec3 p,float cov){vec3 q=vec3(p.x,p.y*1.5,p.z-uClock*.02);float n=texture(uNoise3,q*.055).r*.62+texture(uNoise3,q*.17+.4).b*.30+texture(uNoise3,q*.52+.1).r*.16;return clamp((n-cov)*5.5,0.,1.);}
vec4 clouds(vec3 d,float lo,float hi,float cov,float J,vec3 lit){if(d.y<.004)return vec4(0.,0.,0.,1.);float t0=lo/d.y,t1=min(hi/d.y,40.);if(t0>34.)return vec4(0.,0.,0.,1.);vec3 o=vec3(0.);float T=1.;const float N=7.;float dt=(t1-t0)/N;
 for(float i=0.;i<N;i++){float t=t0+dt*(i+J);vec3 p=d*t;float y=(p.y-lo)/(hi-lo);float c=deck(p,cov)*smoothstep(0.,.18,y)*smoothstep(1.,.45,y);if(c<=0.)continue;float k=c*1.5*min(dt,1.2);float a=1.-exp(-k);
  float rim=exp(-c*3.6);o+=T*a*lit*(.010+.42*rim)*(.55+.45*y);T*=1.-a;}
 float f=exp(-t0*.030);return vec4(o*f,mix(1.,T,f));}
vec3 passing(vec3 d,vec3 bg,float J){
 float A=uWall.x;if(A<=0.)return bg;vec3 o=vec3(0.);float T=1.;const float SL=.115;
 float zm=uWall.y+uWall.z*.42;vec3 toC=normalize(vec3(-6.5,3.4,clamp(0.,uWall.y+4.,uWall.y+uWall.z-10.)));float near_=max(dot(d,toC),0.);
 // ordinary weather, in front, black against it
 float lead=env(clamp((clamp(d.z/max(-d.x,.08)*6.,-40.,40.)-uWall.y)/uWall.z,0.,1.));vec3 lit=uLight*vec3(1.,.58,.28)*lead*(.35+.9*pow(near_,3.));
 if(d.y>0.){vec4 c=clouds(d,1.2,2.9,.585,J,lit);o+=c.rgb*T;T*=c.a;if(d.y>.12){c=clouds(d,7.4,9.6,.635,J,lit*.8);o+=c.rgb*T;T*=c.a;}}
 // two ranges of hills stand between us and it, black, and they are nothing beside it
 if(d.y>-.05&&d.x<.15){{ // hedgerows and copses where the fields end
  float az=atan(d.z,-d.x+.0001);float zz=tan(clamp(az,-1.45,1.45))*.62-uWall2.z;float cp=smoothstep(.42,.60,texture(uNoise3,vec3(zz*.55,.4,.9)).r);float hh=.0050+.0120*cp*(.45+texture(uNoise3,vec3(zz*2.9,.15,.3)).r)+.0060*texture(uNoise3,vec3(zz*9.,.8,.2)).r*(.35+cp)+.0016*texture(uNoise3,vec3(zz*31.,.3,.7)).a;float el=(hh-.004)/(.62/max(cos(az),.12));float m=smoothstep(el+.0012,el-.0012,d.y);o+=T*m*uLight*vec3(1.,.60,.33)*(.014+.16*exp(-max(d.y+.004,0.)*75.)*(.55+.9*texture(uNoise3,vec3(zz*.9,.6,uClock*.003)).r))*lead;T*=1.-m;}
 for(int r=0;r<2;r++){float R=r==0?3.4:8.5;float az=atan(d.z,-d.x+.0001);float zz=tan(clamp(az,-1.45,1.45))*R-uWall2.z*(r==0?1.:1.);float hh=(texture(uNoise3,vec3(zz*(r==0?.060:.034),.21+float(r)*.3,.5)).r-.30)*(r==0?1.05:2.7)+(texture(uNoise3,vec3(zz*.31,.7,.1+float(r)*.4)).r-.5)*(r==0?.20:.42)+(texture(uNoise3,vec3(zz*1.7,.3,.6)).a-.5)*.045;float el=hh/(R/max(cos(az),.12));float m=smoothstep(el+.0016,el-.0016,d.y);vec3 hc=uLight*vec3(1.,.52,.24)*(r==0?.010:.030)*lead*exp(-max(d.y,0.)*6.);hc+=uLight*vec3(1.,.60,.34)*(r==0?.12:.12)*lead*exp(-max(d.y,0.)*(r==0?42.:26.));o+=T*m*hc;T*=1.-m;}}
 for(int i=0;i<8;i++){float id=float(i);float D=4.3+id*1.35+id*id*.17;
  float den=d.x+SL*d.z;float t;if(d.x<-.0005){t=-D/d.x;if(t*d.z<-6.&&den<-.0005)t=(-D-6.*SL)/den;else if(t*d.z<-6.)continue;}else{if(den>-.004)continue;t=(-D-6.*SL)/den;if(t*d.z>-6.)continue;}
  if(t>150.)continue;float dn=min(den<-.0005&&t*d.z<-6.?den:d.x,-.03);vec2 q;float a,h=0.;
  for(int k=0;k<4;k++){q=vec2(d.y,d.z)*t;float z=q.y-uWall.y;h=cloth(vec2(q.x,z),id);float bx=-D-min(0.,0.)+(q.y<-6.?SL*(-q.y-6.):0.)+h;t+=.75*(bx-d.x*t)/dn; t=clamp(t,1.2,170.);}
  q=vec2(d.y,d.z)*t;float z=q.y-uWall.y;float u=z/uWall.z;if(u<=0.||u>=1.||q.x<-.3)continue;float e=env(u);vec2 fl=flow(vec2(q.x,z),id);a=fl.x;
  // edge-on folds: slope of the cloth against the ray
  float g=.34;vec2 Q=vec2(q.x,z);float hy=(cloth(Q+vec2(g,0.),id)-cloth(Q-vec2(g,0.),id))/(2.*g),hz=(cloth(Q+vec2(0.,g),id)-cloth(Q-vec2(0.,g),id))/(2.*g);vec3 n=normalize(vec3(1.,-hy,-hz+(q.y<-6.?SL:0.)));float nv=abs(dot(n,d));
  // threads run along the cloth; the sampler filters them, so far ones melt instead of sparkling
  vec2 uv=vec2(a*.074+id*.31+h*.02,fl.y*.0165+id*.17);vec4 th=texture2D(uThread,uv);vec4 t2=texture2D(uThread,uv*vec2(5.3,3.1)+.37);vec4 t3=texture2D(uThread,uv*vec2(23.,9.)+.11);
  float reach=smoothstep(.49,.72,texture(uNoise3,vec3(a*.030+id*.41,fl.y*.0110,id*.27)).r+.07*sin(id*2.4));       // some reaches blaze, some are nearly out
  float shp=smoothstep(34.,6.,t);float th_=.10+mix(th.b*.42,th.g*.55,.35+.65*shp)+th.r*t2.g*1.5*mix(.10,1.,shp)+t2.r*t3.r*.95*smoothstep(22.,5.,t);
  float edge=1./(nv+.115);float top=mix(1.5,27.,e)*(.65+.8*texture(uNoise3,vec3(z*.011,id*.31,.7)).r);float cap=smoothstep(top*1.05,top*.45,q.x+2.*(th.g-.5));
  float body=e*cap*smoothstep(-.3,.25,q.x);
  float deep=id/7.;float em=body*reach*th_*(.026+.125*pow(edge*.34,2.1))*(1.+.9*deep);
  float al=1.-exp(-body*(.05+.34*(1.-reach)*th.b+.30*th.g)*min(edge,5.)*.55);
  float hot=clamp(em*1.9+deep*.25,0.,1.);vec3 col=mix(vec3(1.,.40,.13),mix(vec3(1.,.68,.36),vec3(1.,.93,.80),smoothstep(.30,.95,hot)),smoothstep(0.,.30,hot));
  float ex=exp(-t*.022);
  // between one curtain and the next: rain and cloud, lit through, hiding what is behind; and where it stands on the land, spray
  {vec3 hq=vec3(q.x*.085+id*.27,(q.y-uWall.y*.6)*.031,id*.19+uClock*.004);float h1=texture(uNoise3,hq).r,h2=texture(uNoise3,hq*3.3+.4).b,h3=texture(uNoise3,hq*vec3(9.,11.,9.)+.7).r;float hz=smoothstep(.50,.80,h1*.62+h2*.30+h3*.16)*e*cap*smoothstep(-.3,.6,q.x);float lt=.35+.9*h2;float ft=e*exp(-max(q.x,0.)*(.55+.8*h1))*(.35+1.1*h1)*smoothstep(-.5,.1,q.x);
   float ha=1.-exp(-(hz*1.5+ft*1.1));o+=T*uLight*mix(vec3(1.,.46,.17),vec3(1.,.74,.46),lt*.6+ft*.3)*(hz*lt*.050+ft*.085)*ex;T*=1.-ha*.62;}
  o+=T*uLight*(col*em*6.4*ex+vec3(1.,.52,.22)*(1.-ex)*al*.060*e);T*=1.-al*mix(.55,1.,ex);}
 vec3 halo=uLight*vec3(1.,.62,.32)*(.020*pow(near_,5.)+.007*pow(near_*.5+.5,4.))*exp(-max(d.y,0.)*1.1)*uWall2.y;
 return bg*mix(1.,T,A)+(o+halo)*A;}
vec3 sky(vec3 d,float J){float y=max(d.y,-.05);vec3 c=mix(uSkyLo,uSkyHi,pow(clamp(y*1.6+.02,0.,1.),.45));
 float over=0.;
 if(uCloud>0.&&d.y>.01){vec2 q=d.xz/(d.y+.09);float n=texture(uNoise3,vec3(q*.11,uClock*.002)).r*.7+texture(uNoise3,vec3(q*.33,.4+uClock*.003)).r*.3;over=smoothstep(.62-.35*uCloud,.86-.30*uCloud,n)*smoothstep(.01,.14,d.y);
  float lit=pow(max(dot(d,uLDir),0.),3.);c=mix(c,uSkyLo*1.5+uLCol*(.012+.06*lit)*(.4+n),over*.92);}
 if(uStars>0.&&d.y>0.)c+=stars(d)*uStars*smoothstep(0.,.25,d.y)*(1.-over);
 // day-side scatter for the climb of the Light
 if(uDay>0.){float m=max(dot(d,uLDir),0.);float hz=exp(-max(d.y,0.)*5.5);vec3 w=uLight*(vec3(1.,.62,.32)*hz*(.030+.085*pow(m,4.))+vec3(1.,.80,.56)*(.018*pow(m,3.)+.05*pow(m,24.)));vec3 z0=mix(vec3(.018,.040,.085),vec3(.045,.085,.150),hz)*(.45+.55*m);c=mix(c,z0+w,uDay);
  // high cirrus, combed
  if(d.y>.015){vec2 q=d.xz/(d.y+.12);float w0=texture(uNoise3,vec3(q*.05,.2)).r;float n=texture(uNoise3,vec3(q.x*.16+w0*1.2,q.y*.028+w0*.4,.6)).g;float k=smoothstep(.42,.95,n)*smoothstep(.015,.2,d.y);c+=uLight*vec3(1.,.78,.55)*k*uDay*(.010+.05*pow(m,5.));}}
 c+=farLight(d);c=passing(d,c,J);
 float g=smoothstep(0.,-.06,d.y);return mix(c,uSkyLo*.4,g*(1.-uDay));}
`;

export class Sky {
  constructor() {
    const s = v => ({ value: v });
    this.u = { uNoise3: U.uNoise3, uLDir: U.uLDir, uLCol: U.uLCol, uClock: U.uClock, uSkyHi: s(v3(.0012, .0020, .0042)), uSkyLo: s(v3(.0035, .0050, .0080)), uLight: s(v3(1, .86, .66)), uGlow: s(v4(.05, 0, 1, 0)), uWall: s(v4(0, 60, 46, 0)), uWall2: s(v4(0, 1, 0, 0)), uStars: s(0), uCloud: s(.6), uThread: s(null), uDay: s(0), uHalo: s(0) };
    const ray = `uniform mat4 iVP;uniform vec3 eye;uniform float flip;`;
    this.p = new Pass(SKY + ray + `void main(){vec2 q=vUv*2.-1.;if(flip<0.)q.x=-q.x;vec4 p=iVP*vec4(q,1.,1.);vec3 d=normalize(p.xyz/p.w-eye);if(flip<0.)d.y=-d.y;gl_FragColor=vec4(min(sky(d,h(gl_FragCoord.xy+fract(uClock*3.)*91.)),vec3(120.)),1);}`, { ...this.u, iVP: s(new THREE.Matrix4()), eye: s(v3()), flip: s(1) });
    this.c = new Pass(SKY + `uniform vec3 X,Y,Z;void main(){vec2 q=vUv*2.-1.;vec3 d=normalize(Z+X*q.x+Y*q.y);gl_FragColor=vec4(min(sky(d,.5),vec3(60.)),1);}`, { ...this.u, X: s(v3()), Y: s(v3()), Z: s(v3()) });
    this.r = new Pass(`uniform samplerCube uEnv;uniform float uEnvI;` + ray + `void main(){vec2 q=vUv*2.-1.;q.x=-q.x;vec4 p=iVP*vec4(q,1.,1.);vec3 d=normalize(p.xyz/p.w-eye);d.y=abs(d.y);gl_FragColor=vec4(textureLod(uEnv,d,.6).rgb*uEnvI,1.);}`, { uEnv: U.uEnv, uEnvI: U.uEnvI, iVP: s(new THREE.Matrix4()), eye: s(v3()), flip: s(1) });
    this.F = [[[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
    this.m = new THREE.Matrix4();
  }
  view(r, target, cam) { const u = this.p.u; u.iVP.value.copy(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).invert(); u.eye.value.setFromMatrixPosition(cam.matrixWorld); u.flip.value = 1; this.p.draw(r, target); }
  reflect(r, target, iVP) { const u = this.r.u; u.iVP.value.copy(iVP); u.eye.value.copy(U.uCam.value); this.r.draw(r, target); }
  face(r, env, i, last) { const [x, y, z] = this.F[i], u = this.c.u; u.X.value.set(...x); u.Y.value.set(...y); u.Z.value.set(...z); env.texture.generateMipmaps = last; r.setRenderTarget(env, i); r.render(this.c.scene, Pass.cam); if (last) r.setRenderTarget(null); }
}
