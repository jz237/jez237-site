import * as THREE from 'three';
import { GL } from './gl.js'; import { Sky, skyGLSL, starGLSL } from './sky.js'; import { traceGLSL } from './glsl/trace.js'; import { camGLSL } from './glsl/map.js'; import { noiseGLSL } from './glsl/noise.js';
import { atlasGLSL, reliefGLSL, diskGLSL, R1 } from './glsl/disk.js'; import { toneGLSL } from './glsl/tone.js'; import { PLACES } from './places.js';
const OUT4 = 'layout(location=0) out uvec4 o0;layout(location=1) out uvec4 o1;layout(location=2) out uvec4 o2;layout(location=3) out uvec4 o3;\n';
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

// a true break in the picture: this pixel was re-traced, and a neighbour met a different fate
const edgeGLSL = `bool isEdge(usampler2D m,ivec2 p,ivec2 mx){ uint w=texelFetch(m,p,0).w; if((w&1024u)==0u) return false; w&=1023u; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) if((texelFetch(m,clamp(p+ivec2(i,j),ivec2(0),mx),0).w&1023u)!=w) return true; return false; }
`;
const coarseFS = OUT4 + traceGLSL + camGLSL + `uniform float uStep;void main(){ vec2 px=(floor(gl_FragCoord.xy)-1.)*uStep; Hit h=traceRay(localDir(px)); o0=h.a;o1=h.b;o2=h.c;o3=h.d; }`;
const resolveFS = OUT4 + traceGLSL + camGLSL + edgeGLSL + `uniform usampler2D t0,t1,t2,t3; uniform float uStep; uniform vec2 uErr,uSub; uniform int uSuper;
vec4 cw(float f){ return vec4(f*(-.5+f*(1.-.5*f)),1.+f*f*(-2.5+1.5*f),f*(.5+f*(2.-1.5*f)),f*f*(-.5+.5*f)); }
vec4 pas(uvec4 q){ return vec4(uintBitsToFloat(q.x),uintBitsToFloat(q.y),unpackHalf2x16(q.z)); }
void main(){ vec2 px=gl_FragCoord.xy+uJit;
  if(uSuper>0){ ivec2 p=ivec2(gl_FragCoord.xy); if(!isEdge(t0,p,ivec2(uRes)-1)) discard; Hit h=traceRay(localDir(px+uSub)); h.a.w|=1024u; o0=h.a;o1=h.b;o2=h.c;o3=h.d; return; }
  bool edge=false; if(uStep>1.5){ vec2 u=px/uStep+1.; ivec2 i0=ivec2(floor(u)); vec2 f=u-vec2(i0); vec4 wx=cw(f.x), wy=cw(f.y); uvec4 c=texelFetch(t0,i0,0); bool ok=true, brk=false; vec3 s=vec3(0.),b=vec3(0.),lo=vec3(9.),hi=vec3(-9.); 
    for(int j=0;j<4&&ok;j++) for(int i=0;i<4;i++){ uvec4 q=texelFetch(t0,i0+ivec2(i-1,j-1),0); if((q.w&4187135u)!=(c.w&4187135u)){ ok=false; brk=(q.w&1023u)!=(c.w&1023u); break; } vec3 d=uintBitsToFloat(q.xyz); s+=wx[i]*wy[j]*d; float bw=((i==1?1.-f.x:i==2?f.x:0.)*(j==1?1.-f.y:j==2?f.y:0.)); b+=bw*d; }
    uint np=(c.w>>1)&3u; 
    if(ok&&(c.w&1u)==0u&&distance(s,b)>uErr.x) ok=false;
    if(ok){ uvec4 P[3]; P[0]=uvec4(0u);P[1]=uvec4(0u);P[2]=uvec4(0u);
      for(uint k=0u;k<np&&ok;k++){ vec4 cs=vec4(0.),bs=vec4(0.); vec2 ds=vec2(0.); for(int j=0;j<4;j++) for(int i=0;i<4;i++){ ivec2 q=i0+ivec2(i-1,j-1); uvec4 v=k==0u?texelFetch(t1,q,0):k==1u?texelFetch(t2,q,0):texelFetch(t3,q,0); float w=wx[i]*wy[j]; vec4 z=pas(v); cs+=w*z; ds+=w*unpackHalf2x16(v.w); float bw=((i==1?1.-f.x:i==2?f.x:0.)*(j==1?1.-f.y:j==2?f.y:0.)); bs+=bw*z; }
        if(length(cs.xy-bs.xy)>uErr.y*length(cs.xy)||length(cs.zw-bs.zw)>uErr.y*4.*length(cs.xy)) ok=false; P[k]=uvec4(floatBitsToUint(cs.x),floatBitsToUint(cs.y),packHalf2x16(cs.zw),packHalf2x16(ds)); }
      if(ok){ o0=uvec4(floatBitsToUint((c.w&1u)==0u?normalize(s):vec3(0.,0.,1.)),c.w); o1=P[0];o2=P[1];o3=P[2]; return; } } edge=brk; }
  Hit h=traceRay(localDir(px)); if(edge) h.a.w|=1024u; o0=h.a;o1=h.b;o2=h.c;o3=h.d; }`;

const sceneGLSL = skyGLSL + starGLSL + diskGLSL + /* glsl */ `
uniform float uSpot, uSkyOn, uGrid;
float carter(vec3 n,float E,float L){ // Carter's constant from the local frame
  vec3 p=uU.yzw-n.x*uE1.yzw-n.y*uE2.yzw-n.z*uE3.yzw; float r=kr(uX), ct=uX.z/r, st=sqrt(max(1e-6,1.-ct*ct)); float rho=max(length(uX.xy),1e-5); 
  float pth=(uX.x*p.x+uX.y*p.y)*ct/st-r*st*p.z; return pth*pth+ct*ct*(L*L/(st*st)-A*A*E*E); }
void ends(vec2 e,vec2 of,int k,int np,uint tag,uint w,out vec3 a,out vec3 b,out float dl,out vec4 mid){ bool lv=(tag&512u)!=0u&&k==np-1; vec2 zz=unpackHalf2x16(w); dl=zz.x; mid=vec4(lv?0.:zz.y,(tag&(65536u<<uint(k)))!=0u?1.:-1.,(tag&(8192u<<uint(k)))!=0u?1.:-1.,(tag&(524288u<<uint(k)))!=0u?1.:-1.); uint sd=tag>>uint(3+2*k); a=vec3(e,((sd&1u)==1u?1.:-1.)*uSlab*length(e)); b=vec3(e+of,((sd&2u)==2u?1.:-1.)*uSlab*length(e+of));
  if(k==0&&slabF(uX)<0.){ if(length(uX.xy)>uRout*1.15){ float d0=distance(uX.xy,e), d1=length(of); a.z=clamp(mix(uX.z,b.z,d0/max(d0+d1,1e-4)),-uSlab*length(e),uSlab*length(e)); } else a.z=uX.z; } if(lv) b.z=zz.y*uSlab*length(e+of);
  // keep only the part of the path that lies over the disk
  vec2 d=of; float A2=dot(d,d), B=dot(e,d), C2=dot(e,e)-441., D=B*B-A2*C2; if(A2>1e-12){ if(D<=0.){ if(C2>0.) b=a; return; } D=sqrt(D); float t0=max(0.,(-B-D)/A2), t1=min(1.,(-B+D)/A2); if(t1<=t0){ b=a; return; } vec3 A0=a, V=b-a; a=A0+V*t0; b=A0+V*t1; } }
float gridMask(vec3 d,vec3 dx,vec3 dy){ float la=asin(clamp(d.z,-1.,1.)),lo=atan(d.y,d.x); float w=max(length(dx),length(dy)); float a=abs(fract(la/.2617994+.5)-.5)*.2617994, b=abs(fract(lo/.2617994+.5)-.5)*.2617994*cos(la); return max(1.-smoothstep(w*.7,w*1.7,a),1.-smoothstep(w*.7,w*1.7,b)); }
vec3 farSky(vec3 d,vec3 dx,vec3 dy,float g,bool points){ float cv; vec3 pr=pair(d,dx,dy,g,cv); vec3 s=sky(d,dx,dy,g); 
  if(points) s+=stars(d,dx,dy,g,uSpot); else { vec3 m=textureGrad(tMean,d,dx,dy).rgb; s+=2.4e-8*(bb(3700.*g)*m.r+bb(5800.*g)*m.g+bb(12000.*g)*m.b); }
  s=s*(1.-cv)+pr; if(uGrid>0.) s+=uGrid*gridMask(d,dx,dy)*vec3(.05,.09,.08); return s; }
`;
const shadeFS = traceGLSL + camGLSL + sceneGLSL + edgeGLSL + `uniform usampler2D t0,t1,t2,t3,tM; uniform float uFrame,uW; uniform int uSuper; uniform vec2 uSub; out vec4 o;
vec3 dirAt(ivec2 p,out uint w){ uvec4 q=texelFetch(t0,p,0); w=q.w&1u; return uintBitsToFloat(q.xyz); }
vec3 slope(ivec2 p,ivec2 e,vec3 d){ uint a,b; vec3 q=dirAt(p+e,a), r=dirAt(p-e,b); vec3 u=q-d, v=d-r; bool A1=a==0u&&dot(u,u)<1., B1=b==0u&&dot(v,v)<1.; if(A1&&B1){ float x=dot(u,u),y=dot(v,v); return x<y*4.&&y<x*4.?.5*(u+v):(x<y?u:v); } return A1?u:B1?v:vec3(0.); }
vec4 fetchP(int k,ivec2 p,out uint dl){ uvec4 v=k==0?texelFetch(t1,p,0):k==1?texelFetch(t2,p,0):texelFetch(t3,p,0); dl=v.w; return vec4(uintBitsToFloat(v.x),uintBitsToFloat(v.y),unpackHalf2x16(v.z)); }
vec3 pslope(int k,ivec2 p,ivec2 e,vec2 c,uint tag){ uint z; vec2 u=vec2(0.),v=vec2(0.); bool a=(texelFetch(t0,p+e,0).w&1023u)==tag,b=(texelFetch(t0,p-e,0).w&1023u)==tag; if(a) u=fetchP(k,p+e,z).xy-c; if(b) v=c-fetchP(k,p-e,z).xy; vec2 r=a&&b?(dot(u,u)<dot(v,v)?u:v):a?u:b?v:vec2(.03*length(c),0.); return vec3(r,0.); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(uRes)-1; vec2 px=gl_FragCoord.xy+uJit; uvec4 q=texelFetch(t0,p,0); bool edge=isEdge(tM,p,mx); if(uSuper>0){ if(!edge) discard; px+=uSub; } vec3 n=localDir(px); uint tag=q.w&1023u; int np=int((q.w>>1)&3u);
  float g=gInf(n), E=1./g, L=spinL(n), T=1.; vec3 col=vec3(0.); float Q=carter(n,E,L);
  float jit=u3(ivec3(gl_FragCoord.xy,int(uFrame))).x;
  if(uDiskOn>0.) for(int k=0;k<np;k++){ uint dw; float dl; vec4 mid; vec4 h=fetchP(k,p,dw); vec3 a,b; ends(h.xy,h.zw,k,np,q.w,dw,a,b,dl,mid);
      vec3 fx=pslope(k,p,ivec2(1,0),h.xy,tag), fy=pslope(k,p,ivec2(0,1),h.xy,tag); vec4 r=passage(a,b,fx,fy,E,L,Q,mid,jit,dl); if((uDbg&64)!=0) r=mid.x>0.?vec4(gGas(mid.x,E,L,Q,-mid.z),mid.x,float(k+1),0.):vec4(0.,0.,0.,1.); if((uDbg&32)!=0){ r=vec4(k==0?1.:0.,k==1?1.:0.,k==2?1.:0.,.0)*.3; } col+=T*r.rgb; T*=r.a; if(T<.004) break; }
  if((tag&1u)==0u&&T>.004&&uSkyOn>0.){ vec3 d=uintBitsToFloat(q.xyz); vec3 dx=slope(p,ivec2(1,0),d), dy=slope(p,ivec2(0,1),d); float m=max(length(dx),length(dy)); if(m<1e-6) m=.02; if(length(dx)<1e-7) dx=normalize(cross(d,dy+vec3(1e-4,0.,0.)))*m; if(length(dy)<1e-7) dy=normalize(cross(d,dx+vec3(0.,1e-4,0.)))*m; col+=T*farSky(d,dx,dy,g,true); }
  o=vec4(min(col,vec3(3e4)),T*((tag&1u)==0u?1.:0.)); if(any(isnan(o))||any(isinf(o))) o=vec4(0.); if(edge) o*=uW; }`;
const envFS = traceGLSL + sceneGLSL + `uniform int uFace; uniform float uN; uniform vec4 uLan[10]; uniform vec4 uLanC[10]; out vec4 o; 
float gI(vec3 n){ return -1./(uU.x-n.x*uE1.x-n.y*uE2.x-n.z*uE3.x); }
void main(){ vec3 e=faceDir(uFace,gl_FragCoord.xy/uN); vec3 n=vec3(-e.z,e.y,e.x); Hit h=traceRay(n); vec3 p=uU.yzw-n.x*uE1.yzw-n.y*uE2.yzw-n.z*uE3.yzw; float g=gI(n),E=1./g,L=uX.x*p.y-uX.y*p.x,Q=carter(n,E,L),T=1.; vec3 col=vec3(0.); uint tag=h.a.w; int np=int((tag>>1)&3u);
  vec3 d=uintBitsToFloat(h.a.xyz); vec3 dx=dFdx(d),dy=dFdy(d); float lim=.06; dx*=min(1.,lim/max(length(dx),1e-9)); dy*=min(1.,lim/max(length(dy),1e-9)); 
  if(uDiskOn>0.) for(int k=0;k<np;k++){ uvec4 v=k==0?h.b:k==1?h.c:h.d; vec2 xy=uintBitsToFloat(v.xy), of=unpackHalf2x16(v.z); float dl; vec4 mid; vec3 a,b; ends(xy,of,k,np,tag,v.w,a,b,dl,mid); float w=length(xy)*.02; vec4 r=passage(a,b,vec3(w,0.,0.),vec3(0.,w,0.),E,L,Q,mid,.5,dl); col+=T*r.rgb; T*=r.a; }
  if((tag&1u)==0u){ if(length(dx)<1e-7) dx=vec3(1e-3,0.,0.); if(length(dy)<1e-7) dy=vec3(0.,1e-3,0.); col+=T*farSky(d,dx,dy,g,false); }
  for(int i=0;i<10;i++){ if(uLanC[i].a<=0.) continue; float c=dot(n,uLan[i].xyz), s=2.2/uN; col+=uLanC[i].rgb*exp(-(1.-c)/(s*s))/(6.2831853*s*s)*uLan[i].w; }
  o=vec4(min(col,vec3(2e3)),1.); if(any(isnan(o))||any(isinf(o))) o=vec4(0.,0.,0.,1.); }`;
const taaFS = `uniform sampler2D tNow,tOld; uniform mat3 uCamNow,uCamOld; uniform vec2 uRes,uTan,uTanOld,uJit; uniform float uMix; out vec4 o;
vec3 enc(vec3 c){ return log2(c*64.+1.); } vec3 dec(vec3 c){ return (exp2(c)-1.)/64.; }
vec4 cub(sampler2D t,vec2 uv){ vec2 s=vec2(textureSize(t,0)),p=uv*s-.5,f=fract(p); p=floor(p)+.5; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2; vec2 a=(p-1.)/s,b=(p+w2/w)/s,c=(p+2.)/s; 
  vec4 r=texture(t,vec2(b.x,a.y))*w.x*w0.y+texture(t,vec2(a.x,b.y))*w0.x*w.y+texture(t,b)*w.x*w.y+texture(t,vec2(c.x,b.y))*w3.x*w.y+texture(t,vec2(b.x,c.y))*w.x*w3.y; return max(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(uRes)-1; vec4 c=texelFetch(tNow,p,0); vec3 e=enc(c.rgb), m=e, s=e*e, lo=e,hi=e; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ if(i==0&&j==0) continue; vec3 q=enc(texelFetch(tNow,clamp(p+ivec2(i,j),ivec2(0),mx),0).rgb); m+=q; s+=q*q; lo=min(lo,q); hi=max(hi,q); } m/=9.; s=sqrt(max(s/9.-m*m,0.));
  vec3 v=uCamNow*vec3((gl_FragCoord.xy*2.-uRes)/uRes*uTan,-1.); vec3 w=transpose(uCamOld)*v; if(w.z>=-1e-3||uMix>=1.){ o=c; return; } vec2 uv=(w.xy/-w.z/uTanOld)*.5+.5; if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){ o=c; return; }
  vec4 h=cub(tOld,uv); vec3 he=enc(h.rgb); vec3 a=max(lo,m-s*1.5)-.02, b=min(hi,m+s*1.5)+.02; vec3 hc=clamp(he,a,b); float moved=length(uv*uRes-gl_FragCoord.xy); float k=mix(uMix,.28,clamp(moved*.05,0.,1.)); k=mix(k,.5,clamp(length(hc-he)*.35-.1,0.,1.)*.6); o=vec4(dec(mix(hc,e,k)),mix(h.a,c.a,k)); }`;
const compFS = camGLSL.replace('uniform mat3 uCam;', 'uniform vec4 uU,uE1,uE2,uE3; uniform vec3 uX; uniform mat3 uCam;') + `uniform sampler2D tScene,tMesh; uniform vec4 uLan[10],uLanC[10]; uniform float uMeshOn,uCross[10],uGlare; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec4 s=texture(tScene,uv); vec3 c=s.rgb; vec3 n=localDir(gl_FragCoord.xy); float pix=2.*uTan.y/uRes.y;
  for(int i=0;i<10;i++){ if(uLanC[i].a<=0.) continue; vec3 w=n-uLan[i].xyz; float d=length(w)/pix; float sz=uRes.y/1080.; float core=exp(-d*d/(2.*.85*.85*sz*sz)); float t=1.; if(uCross[i]>0.){ vec3 v=transpose(uCam)*uLan[i].xyz; vec2 q=(v.xy/-v.z/uTan)*.5+.5; t=v.z<0.?texture(tScene,clamp(q,vec2(0.),vec2(1.))).a:0.; }
    float wide=uGlare*(.012/(1.+pow(d/(2.4*sz),2.6))+.00002/(1.+pow(d/(30.*sz),2.2))); vec3 v2=transpose(uCam)*w; float ang=atan(v2.y,v2.x); float sp=uGlare*.00035*pow(abs(cos(ang*3.+.35)),260.)/(1.+pow(d/(11.*sz),2.)); c+=uLanC[i].rgb*uLanC[i].a*t*(core+wide+sp); }
  if(uMeshOn>0.){ vec4 m=texture(tMesh,uv); c=c*(1.-m.a)+m.rgb; } o=vec4(min(max(c,0.),vec3(3e4)),1.); }`;
// a lens out of focus: every point becomes an even disc. Works on light, before the eye.
const dofFS = `uniform sampler2D t0; uniform vec2 uRes; uniform float uR,uFrame; out vec4 o; void main(){ vec2 uv=gl_FragCoord.xy/uRes; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFrame*.618034)*6.2831853; vec4 s=vec4(0.); float w=0.; for(int i=0;i<56;i++){ float r=sqrt((float(i)+.5)/56.), a=float(i)*2.3999632+j; vec4 c=textureLod(t0,uv+vec2(cos(a),sin(a))*r*uR/uRes,0.); float e=mix(.85,1.25,r); s+=min(c,vec4(vec3(120.),1.))*e; w+=e; } o=s/w; }`;
const ribVS = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec3 c; layout(location=2) in vec2 s; out vec3 vC; out vec2 vS; void main(){ vC=c; vS=s; gl_Position=vec4(p,0.,1.); }`;
const ribFS = `uniform sampler2D tScene; uniform vec2 uRes; in vec3 vC; in vec2 vS; out vec4 o; void main(){ float a=exp(-vS.x*vS.x*3.6)-.027, k=exp(-vS.x*vS.x*26.); a=max(a,0.); a=a*.55+k*.75; float t=vS.y>.5?texture(tScene,gl_FragCoord.xy/uRes).a:1.; o=vec4(vC*a*t,0.); }`;
const downFS = `uniform sampler2D t0; uniform vec2 uPx; uniform float uFirst; out vec4 o; vec3 S(vec2 u){ vec3 c=texture(t0,u).rgb; return uFirst>0.?c/(1.+.02*max(c.r,max(c.g,c.b))):c; } void main(){ vec2 u=gl_FragCoord.xy*uPx*2.; vec3 c=S(u)*.125; vec2 p=uPx; c+=(S(u+p*vec2(-1,-1))+S(u+p*vec2(1,-1))+S(u+p*vec2(-1,1))+S(u+p))*.125; c+=(S(u+p*vec2(-2,-2))+S(u+p*vec2(2,-2))+S(u+p*vec2(-2,2))+S(u+p*2.))*.03125; c+=(S(u+p*vec2(0,-2))+S(u+p*vec2(0,2))+S(u+p*vec2(-2,0))+S(u+p*vec2(2,0)))*.0625; o=vec4(c,1.); }`;
const upFS = `uniform sampler2D t0,t1; uniform vec2 uPx; uniform float uW; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*uPx; vec2 p=1./vec2(textureSize(t1,0)); vec3 c=texture(t1,u).rgb*4.; c+=(texture(t1,u+vec2(p.x,0.)).rgb+texture(t1,u-vec2(p.x,0.)).rgb+texture(t1,u+vec2(0.,p.y)).rgb+texture(t1,u-vec2(0.,p.y)).rgb)*2.; c+=texture(t1,u+p).rgb+texture(t1,u-p).rgb+texture(t1,u+vec2(p.x,-p.y)).rgb+texture(t1,u+vec2(-p.x,p.y)).rgb; o=vec4(texture(t0,u).rgb+c/16.*uW,1.); }`;
const meterFS = `uniform sampler2D t0,tPrev; uniform float uRate,uKey,uMin,uMax; out vec4 o; void main(){ float s=0.,w=0.; for(int j=0;j<18;j++) for(int i=0;i<32;i++){ vec2 u=(vec2(i,j)+.5)/vec2(32.,18.); float k=1.-.6*length(u-.5); float Y=dot(textureLod(t0,u,0.).rgb,vec3(.2627,.678,.0593)); s+=k*pow(max(min(Y,60.),0.),.62); w+=k; } float a=pow(s/w,1./.62); float e=clamp(uKey/pow(a+1e-4,.84),uMin,uMax); float p=texelFetch(tPrev,ivec2(0),0).r; o=vec4(p>0.&&uRate<1.?exp2(mix(log2(p),log2(e),uRate)):e); }`;
const finalFS = toneGLSL + `uniform sampler2D tC,tB,tE; uniform vec2 uRes; uniform float uNorm,uBloom,uEV,uFade,uSeed,uTrue,uManual; out vec4 o; uvec2 h(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=texture(tC,uv).rgb; float e=uManual>0.?uManual:texelFetch(tE,ivec2(0),0).r; c=mix(c,texture(tB,uv).rgb*uNorm,uBloom); c*=e*exp2(uEV)*uFade; c=display(c); uvec2 r=h(uvec2(gl_FragCoord.xy)+uint(uSeed)*uvec2(7919u,104729u)); c+=(vec2(r)/4294967295.).x/255.+(vec2(r)/4294967295.).y/255.-1./255.; o=vec4(c,1.); }`;

export const ALL = { coarse: coarseFS, resolve: resolveFS, shade: shadeFS, env: envFS, taa: taaFS, dof: dofFS, comp: compFS, down: downFS, up: upFS, meter: meterFS, final: finalFS, atlas: atlasGLSL, relief: reliefGLSL };
export class Engine {
  constructor(canvas, { three = true } = {}) {
    this.canvas = canvas; const attr = { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false };
    const gl = canvas.getContext('webgl2', attr); if (!gl) throw Error('no-webgl2'); this.gl = gl; this.G = new GL(gl); if (!this.G.color) throw Error('no-float-targets');
    this.sky = new Sky(this.G); this.frame = 0; this.q = { scale: 1, step: 4, extra: 3, diskN: 14, env: 256, sky: 2048, atlas: [4096, 2048], taa: true }; this.size = [0, 0];
    if (three) { this.R3 = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false }); this.R3.autoClear = false; this.R3.toneMapping = THREE.NoToneMapping; this.R3.outputColorSpace = THREE.LinearSRGBColorSpace; }
  }
  async init({ quality = {}, progress = () => {}, stars = [] } = {}) {
    Object.assign(this.q, quality); const G = this.G, gl = this.gl;
    this.P = { coarse: G.program(coarseFS, 'coarse'), resolve: G.program(resolveFS, 'resolve'), shade: G.program(shadeFS, 'shade'), env: G.program(envFS, 'env'), taa: G.program(taaFS, 'taa'), comp: G.program(compFS, 'comp'), down: G.program(downFS, 'down'), dof: G.program(dofFS, 'dof'), rib: G.program(ribFS, 'rib', ribVS), up: G.program(upFS, 'up'), meter: G.program(meterFS, 'meter'), final: G.program(finalFS, 'final'), atlas: G.program(atlasGLSL, 'atlas'), relief: G.program(reliefGLSL, 'relief') }; this.sky.compile();
    this.sky.tables(); this.sky.stars([{ d: PLACES.pulsar, T: 26000, lum: 0 }, ...stars]); await this.sky.galaxy(this.q.sky >= 2048 ? 2048 : 1024); await this.sky.bake(this.q.sky, { progress: (x) => progress(0.1 + 0.7 * x) });
    await G.settle(Object.values(this.P)); this.makeAtlas(); this.makeEnv(); this.exp = [0, 1].map(() => G.target(1, 1, ['r32f'])); this.expI = 0; progress(1);
  }
  makeAtlas() { const G = this.G, gl = this.gl, [w, h] = this.q.atlas, m = Math.floor(Math.log2(w)) + 1; const T = (i, W = w, H = h, M = m) => G.tex({ w: W, h: H, ifmt: i, mips: M, aniso: 16, wrap: [gl.REPEAT, gl.CLAMP_TO_EDGE] });
    for (const g of this.gas || []) { g.maps.forEach((t) => G.free(t)); G.free(g.relief); gl.deleteFramebuffer(g.f.f); gl.deleteFramebuffer(g.rf.f); }
    this.gas = [0, 1].map(() => { const maps = [T(gl.RGBA16F), T(gl.RG16F)], relief = T(gl.RGBA16F, w / 2, h / 2, m - 1); return { maps, relief, f: G.fbo(maps), rf: G.fbo([relief]), time: NaN }; }); this.gasI = 0; this.strip = 0; }
  makeEnv() { const n = this.q.env; if (this.env) this.env.dispose(); const gl = this.gl; this.env = new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); if (!this.R3) return; this.R3.initRenderTarget(this.env); this.envT = { t: this.R3.properties.get(this.env.texture).__webglTexture, target: gl.TEXTURE_CUBE_MAP, w: n, h: n }; this.envF = [0, 1, 2, 3, 4, 5].map((face) => this.G.fbo([{ tex: this.envT, face }])); this.envDirty = 6; this.envNext = 0; }
  resize(w, h) {
    const s = this.q.scale, W = Math.max(64, Math.round(w * s)), H = Math.max(64, Math.round(h * s)); if (this.size[0] === W && this.size[1] === H && this.stepNow === this.q.step) return; const G = this.G; this.size = [W, H]; this.stepNow = this.q.step; this.canvas.width = W; this.canvas.height = H;
    ['mapC', 'mapF', 'mapS', 'now', 'comp'].forEach((k) => G.free(this[k])); (this.hist || []).forEach((t) => G.free(t)); (this.bl || []).forEach((t) => G.free(t)); (this.soft || []).forEach((t) => G.free(t)); (this.bu || []).forEach((t) => G.free(t));
    const U = ['rgba32ui', 'rgba32ui', 'rgba32ui', 'rgba32ui'], st = this.q.step; this.mapC = G.target(Math.ceil(W / st) + 4, Math.ceil(H / st) + 4, U); this.mapF = G.target(W, H, U); this.mapS = G.target(W, H, U); this.now = G.target(W, H, ['rgba16f']); this.hist = [0, 1].map(() => G.target(W, H, ['rgba16f'])); this.comp = G.target(W, H, ['rgba16f']); this.soft = [0, 1, 2, 3].map(() => G.target(W, H, ['rgba16f'])); this.bl = []; this.bu = [];
    for (let i = 0, a = W >> 1, b = H >> 1; i < 8 && Math.min(a, b) >= 4; i++, a >>= 1, b >>= 1) { this.bl.push(G.target(a, b, ['r11'])); this.bu.push(G.target(a, b, ['r11'])); }
    if (this.R3) { this.mesh?.dispose(); this.mesh = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: this.q.msaa ?? 4, depthBuffer: true }); this.R3.initRenderTarget(this.mesh); this.meshT = { t: this.R3.properties.get(this.mesh.texture).__webglTexture, target: this.gl.TEXTURE_2D, w: W, h: H }; }
    this.cut = true;
  }
  geometry(o) { const a = o.a, c = o.cov; return { A: a, RP: 1 + Math.sqrt(1 - a * a), uX: o.X.slice(1, 4), uU: c[0], uE1: c[1], uE2: c[2], uE3: c[3], uSlab: 0.085, uRin: 1, uRout: this.S.disk === false ? 0 : R1 * 0.95, uTol: this.q.tol || 4e-6 }; }
  light() { const S = this.S; return { ...this.sky.uniforms(), uPulse: 1, uTrue: S.trueLight ? 1 : 0, tDisk: this.gas[this.gasI].maps[0], tLoop: this.gas[this.gasI].maps[1], tRelief: this.gas[this.gasI].relief, uGasAge: (S.diskTime ?? S.obs.X[0]) - this.gas[this.gasI].time, uSpin: S.obs.a, uIsco: S.isco || 2.90664, uLit: S.lit ?? 99, uTemp: S.trueLight ? 90000 : (S.diskTemp ?? 4300), uSlabK: 0.085, uTimeD: S.diskTime ?? S.obs.X[0], uDiskOn: S.disk === false ? 0 : 1, uDiskN: this.q.diskN, uDbg: S.dbg || 0, uAtlasN: this.q.atlas, uSkyOn: 1, uSpot: S.trueLight ? 0.6 : 0.74, uGrid: S.grid ? 1 : 0 }; }
  // The gas map is re-made a strip at a time into a spare buffer, for one common moment, then swapped in.
  // Between swaps the shader turns it by the exact orbital rate, so nothing steps.
  bakeAtlas(t, all) {
    const G = this.G, gl = this.gl, N = all ? 1 : 10; let g = this.gas[1 - this.gasI]; const U = { uSpin: this.S.obs.a, uIsco: this.S.isco || 2.90664 }, [w, h] = this.q.atlas;
    if (all) this.strip = 0; if (this.strip === 0) { const d = t - (this.lastT ?? t); g.time = t + (all || !(d > 0) || d > 1 ? 0 : d * N); } 
    G.begin(); if (this.strip < N) { const y0 = Math.floor((h * this.strip) / N), y1 = Math.floor((h * (this.strip + 1)) / N); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y0, w, y1 - y0); G.draw(this.P.atlas, { ...U, uN: this.q.atlas, uTime: g.time }, g.f); gl.disable(gl.SCISSOR_TEST); this.strip++; if (!all) return; }
    for (const x of g.maps) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.generateMipmap(gl.TEXTURE_2D); } G.draw(this.P.relief, { ...U, uN: [g.relief.w, g.relief.h], tG: g.maps[0] }, g.rf); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.relief.t); gl.generateMipmap(gl.TEXTURE_2D); this.gasI = 1 - this.gasI; this.strip = 0;
  }
  // S: { obs, cam:[9], fovY, trueLight, disk, grid, lanterns:[{n,rgb,amp,cross}], mesh:fn, dt, ev, fade, cut }
  render(S) {
    this.S = S; const G = this.G, gl = this.gl, P = this.P, [W, H] = this.size, f = this.frame++; G.begin(); const geo = this.geometry(S.obs); const cut = S.cut || this.cut; this.cut = false;
    const td = S.diskTime ?? S.obs.X[0]; if (S.disk !== false) { const cur = this.gas[this.gasI].time; if (cut || !(Math.abs(td - cur) < 6)) { if (!(Math.abs(td - cur) < 1e-3) || S.isco !== this.lastI) this.bakeAtlas(td, true); } else if (this.strip > 0 || Math.abs(td - cur) > 0.012) this.bakeAtlas(td, false); this.lastI = S.isco; } this.lastT = td; const lit = this.light();
    const tan = Math.tan((S.fovY * Math.PI) / 360), T = [(tan * W) / H, tan], j = this.q.taa && !S.noJitter ? [halton((f % 16) + 1, 2) - 0.5, halton((f % 16) + 1, 3) - 0.5] : [0, 0], cam = { uCam: S.cam, uRes: [W, H], uTan: T, uJit: j }, st = this.q.step;
    if (st > 1) G.draw(P.coarse, { ...geo, ...cam, uStep: st }, this.mapC); const mc = this.mapC.tx, m = this.mapF.tx;
    G.draw(P.resolve, { ...geo, ...cam, uStep: st, uErr: this.q.err || [2.5e-3, 4e-3], uSuper: 0, uSub: [0, 0], t0: mc[0], t1: mc[1], t2: mc[2], t3: mc[3] }, this.mapF);
    const K = st > 1 ? this.q.extra : 0, sh = (t, x) => G.draw(P.shade, { ...geo, ...cam, ...lit, uFrame: f % 64, t0: t[0], t1: t[1], t2: t[2], t3: t[3], tM: m[0], uW: 1 / (K + 1), uSuper: 0, uSub: [0, 0], ...x }, this.now); sh(m);
    for (let k = 0; k < K; k++) { const sub = [[0.33, -0.17], [-0.29, 0.31], [0.08, 0.41], [-0.42, -0.36], [0.45, 0.24], [-0.12, -0.44]][k % 6], ms = this.mapS.tx; // thin rings and rims get more rays
      G.draw(P.resolve, { ...geo, ...cam, uStep: 1, uErr: [1, 1], uSuper: 1, uSub: sub, t0: m[0], t1: m[1], t2: m[2], t3: m[3] }, this.mapS); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); sh(ms, { uSuper: 1, uSub: sub, uFrame: (f * 7 + k * 13) % 64 }); gl.disable(gl.BLEND); }
    const L = new Float32Array(40), C = new Float32Array(40), X = new Float32Array(10); (S.lanterns || []).slice(0, 10).forEach((q, i) => { L.set([...q.n, q.env ?? 1e-6], i * 4); C.set([...q.rgb, q.amp], i * 4); X[i] = q.cross ? 1 : 0; });
    const a = this.hist[f & 1], b = this.hist[1 - (f & 1)]; let scene = this.now;
    if (this.q.taa) { G.draw(P.taa, { tNow: this.now.tx[0], tOld: b.tx[0], uCamNow: S.cam, uCamOld: this.camOld || S.cam, uRes: [W, H], uTan: T, uTanOld: this.tanOld || T, uMix: cut ? 1 : S.taaMix ?? 0.065 }, a); scene = a; } this.camOld = S.cam.slice(); this.tanOld = T;
    if (S.mesh && this.R3) { // the lens of the lantern sees a live capture of this same sky
      const n = cut || this.envDirty ? 6 : 1; for (let k = 0; k < n; k++) { const face = this.envNext; this.envNext = (face + 1) % 6; G.draw(P.env, { ...geo, uTol: 2e-5, ...lit, uDiskN: 6, uFace: face, uN: this.q.env, uLan: L, uLanC: C }, this.envF[face]); } this.envDirty = 0; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.envT.t); gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      gl.bindVertexArray(null); this.R3.resetState(); this.R3.setRenderTarget(this.mesh); this.R3.setClearColor(0, 0); this.R3.clear(true, true, false); S.mesh(this.R3, this.env.texture); this.R3.setRenderTarget(null); this.R3.resetState(); G.begin(); }
    let meshT = this.meshT; const bl = S.trueLight ? [0, 0] : (S.lens || [0, 0]).map((q) => (q * H) / 1080); const blur = (src, r, a, b) => { G.draw(P.dof, { t0: src, uRes: [W, H], uR: r, uFrame: f % 64 }, a); G.draw(P.dof, { t0: a.tx[0], uRes: [W, H], uR: r * 0.22 + 0.4, uFrame: (f * 5 + 9) % 64 }, b); return b; }; if (bl[0] > 0.6) scene = blur(scene.tx[0], bl[0], this.soft[0], this.soft[1]); if (S.mesh && meshT && bl[1] > 0.6) meshT = blur(meshT, bl[1], this.soft[2], this.soft[3]).tx[0];
    G.draw(P.comp, { ...cam, uU: geo.uU, uE1: geo.uE1, uE2: geo.uE2, uE3: geo.uE3, uX: geo.uX, tScene: scene.tx[0], tMesh: meshT || scene.tx[0], uMeshOn: S.mesh ? 1 : 0, uLan: L, uLanC: C, uCross: X, uGlare: S.trueLight || S.noBloom ? 0 : 1 }, this.comp);
    if (S.ribbon) { const v = S.ribbon(S.cam, T, [W, H]); if (v?.length) { this.ribV ??= gl.createVertexArray(); this.ribB ??= gl.createBuffer(); gl.bindVertexArray(this.ribV); gl.bindBuffer(gl.ARRAY_BUFFER, this.ribB); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); [[0, 2, 0], [1, 3, 8], [2, 2, 20]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); }); G.set(P.rib, { tScene: scene.tx[0], uRes: [W, H] }); gl.bindFramebuffer(gl.FRAMEBUFFER, this.comp.f); gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, v.length / 7); gl.disable(gl.BLEND); gl.bindVertexArray(this.vaoMain ?? G.vao); gl.bindBuffer(gl.ARRAY_BUFFER, null); } }
    let src = this.comp; this.bl.forEach((t, i) => { G.draw(P.down, { t0: src.tx[0], uPx: [1 / src.w, 1 / src.h], uFirst: i ? 0 : 1 }, t); src = t; });
    const n = this.bl.length; let up = this.bl[n - 1]; for (let i = n - 2; i >= 0; i--) { G.draw(P.up, { t0: this.bl[i].tx[0], t1: up.tx[0], uPx: [1 / this.bl[i].w, 1 / this.bl[i].h], uW: 0.62 }, this.bu[i]); up = this.bu[i]; }
    let norm = 0; for (let i = 0; i < n; i++) norm += 0.62 ** i; this.bloomNorm = norm;
    const e0 = this.exp[this.expI], e1 = this.exp[1 - this.expI]; const mi = Math.max(0, this.bl.findIndex((t) => t.w <= 90)); G.draw(P.meter, { t0: this.bl[mi].tx[0], tPrev: e0.tx[0], uRate: cut || S.dt === 0 ? 1 : 1 - Math.exp(-(S.dt || 0.016) * 1.4), uKey: S.key ?? 0.17, uMin: S.evMin ?? 0.02, uMax: S.evMax ?? 30 }, e1); this.expI = 1 - this.expI;
    if (S.dt !== 0 || true) G.draw(P.final, { tC: this.comp.tx[0], tB: up.tx[0], tE: e1.tx[0], uRes: [W, H], uNorm: 1 / norm, uBloom: S.trueLight || S.noBloom ? 0 : (S.bloom ?? 0.05), uEV: S.ev || 0, uFade: S.fade ?? 1, uSeed: f % 997, uManual: S.trueLight ? 1.2 : (S.manual || 0) }, S.out || null);
  }
  readExposure() { const gl = this.gl, b = new Float32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.exp[this.expI].f); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, b); return b[0]; }
  readMap(k = 0) { const gl = this.gl, [W, H] = this.size, b = new Uint32Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.mapF.f); gl.readBuffer(gl.COLOR_ATTACHMENT0 + k); gl.readPixels(0, 0, W, H, gl.RGBA_INTEGER, gl.UNSIGNED_INT, b); gl.readBuffer(gl.COLOR_ATTACHMENT0); return b; }
}
