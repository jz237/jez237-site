// Cloud lying against the foot of the cliff: a real volume, marched against scene depth, so rock stands in it.
import * as THREE from 'three';
import { U, NOISE } from './common.js';
import { Pass } from './engine.js';
const u = value => ({ value });
export class CloudSea {
  constructor(AIR, R) {
    const inv = u(new THREE.Matrix4()), uP = this.p = u(new THREE.Vector4(-92, -250, 0, 1)), cam = U.uCam;
    this.march = new Pass(`precision highp sampler3D;uniform sampler3D uNoise3;${NOISE}${AIR}
uniform sampler2D tD;uniform mat4 iVP;uniform vec3 uCam;uniform vec4 uP;
float top(vec2 q){float a=texture(uNoise3,vec3(q*.00026,.37+uClock*.0006)).r,b=texture(uNoise3,vec3(q*.0011+.4,.11+uClock*.0011)).r;return uP.x+(a-.5)*120.+(b-.5)*74.;}
float den(vec3 p,float lod){float h=top(p.xz)-p.y;float r=length(p.xz-uCam.xz);h-=170.*smoothstep(650.,2300.,r+1900.*(texture(uNoise3,vec3(p.xz*.00052,.8)).r-.5)+700.*(texture(uNoise3,vec3(p.xz*.0021,.3)).r-.5));float wl=smoothstep(-190.,-60.,p.x)*smoothstep(8.,-20.,p.x);h+=wl*46.*smoothstep(.46,.72,texture(uNoise3,vec3(p.x*.004,p.y*.007,p.z*.0045)+vec3(0.,uClock*.002,.21)).r);if(h<-46.)return 0.;vec3 w=vec3(uClock*.5,0.,uClock*.2);
 float e=(texture(uNoise3,(p+w)*vec3(.0042,.0056,.0042)).r-.5)*64.;if(lod<34.)e+=(texture(uNoise3,(p+w*1.6)*.0135).r-.5)*30.*(1.-lod/34.);if(lod<11.)e+=(texture(uNoise3,(p+w*2.4)*.043).g-.5)*13.*(1.-lod/11.);if(lod<4.)e+=(texture(uNoise3,(p+w*3.)*.13).g-.5)*5.*(1.-lod/4.);
 return clamp((h+e)/mix(26.,44.,wl),0.,1.)*(1.-smoothstep(1900.,3600.,r));}
void main(){float z=texture2D(tD,vUv).r;vec4 q=iVP*vec4(vUv*2.-1.,min(z,.99999)*2.-1.,1.);vec3 E=q.xyz/q.w-uCam;float far=length(E);vec3 d=E/far;if(z>=.99999)far=5200.;gl_FragColor=vec4(0.,0.,0.,1.);
 float hi=uP.x+92.;if(d.y>-.004&&uCam.y>hi)return;float t0=uCam.y>hi?(hi-uCam.y)/d.y:0.,t1=d.y<0.?(uP.y-uCam.y)/d.y:5200.;t1=min(t1,min(far,5200.));if(t0>=t1)return;
 float J=h21(gl_FragCoord.xy);float t=t0;float T=1.;vec3 o=vec3(0.);vec3 L=uL;float m=max(dot(d,L),0.);float ph=.30+.55*pow(m,3.)+1.1*pow(m,18.);float hitT=0.,wsum=0.;
 float st=max(3.,t0*.022);t+=st*J;
 for(int i=0;i<56;i++){if(t>=t1||T<.015)break;vec3 P=uCam+d*t;float D=den(P,st);if(D>0.){float ds=min(st,t1-t);float a=1.-exp(-D*.060*ds);
   float s1=den(P+L*14.,st+8.),s2=den(P+L*42.+vec3(0.,6.,0.),st+20.);float sun=exp(-(s1*1.5+s2*1.7+D*.55));float pw=1.-exp(-D*3.2);float sky=clamp(1.-(top(P.xz)-P.y)/70.,.10,1.);
   vec3 c=vec3(.046,.064,.100)*(.12+.95*sky*sky)*uDayK+uLight*vec3(1.,.70,.44)*uDayK*(sun*ph*mix(.45,1.,pw)*1.05+.020*sky);
   o+=T*a*c;hitT+=T*a*t;wsum+=T*a;T*=1.-a;}
  float gr=D>0.?.020:.036;st=max(D>0.?3.:6.,t*gr);t+=st;}
 if(wsum>0.){vec3 P=d*(hitT/wsum)*.001;vec3 c=air(o/max(1.-T,1e-3),uEye+P);o=c*(1.-T);}
 float f=1.;o*=uP.w;T=mix(1.,T,uP.w);gl_FragColor=vec4(o,T);}`, { ...R, uNoise3: U.uNoise3, tD: u(null), iVP: inv, uCam: cam, uP });
    // back to full size without smearing across an edge
    this.join = new Pass(`uniform sampler2D t,tC,tD;uniform vec2 res,nf;float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){float z=lin(texture2D(tD,vUv).r);vec2 g=vUv*res-.5;vec2 f=fract(g),b=floor(g);vec4 s=vec4(0.);float w=0.;for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){vec2 o=vec2(i,j);vec2 q=(b+o+.5)/res;vec2 k=o-f;float zz=lin(texture2D(tD,q).r);float ww=exp(-dot(k,k)*.85)*(1./(1e-3+abs(zz-z)/z*6.+.02));s+=texture2D(tC,q)*ww;w+=ww;}s/=w;gl_FragColor=vec4(texture2D(t,vUv).rgb*s.a+s.rgb,1.);}`, { t: u(null), tC: u(null), tD: u(null), res: u(new THREE.Vector2()), nf: u(new THREE.Vector2()) });
    this.passes = [this.march, this.join];
  }
  draw(e, iVP, cam) {
    const r = e.r, M = this.march.u, J = this.join.u; M.tD.value = e.world.depthTexture; M.iVP.value.copy(iVP); this.march.draw(r, e.cloudRT);
    J.t.value = e.world.texture; J.tC.value = e.cloudRT.texture; J.tD.value = e.world.depthTexture; J.res.value.set(e.cloudRT.width, e.cloudRT.height); J.nf.value.set(cam.near, cam.far); this.join.draw(r, e.dofRT); return e.dofRT.texture;
  }
}
