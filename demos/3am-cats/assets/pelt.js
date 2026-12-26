import * as T from './three.module.min.js';
import {mesh,vec,step} from './shapes.js';
import {dress} from './skins.js';
import {nap} from './coat.js';
import {glowLevel,sensitivity} from './optics.js';

const skinVS=`
attribute float fibre;
varying vec3 pigment,n,point,bindAt;
varying float strand;
#ifdef trunk
 uniform mat4 paws[4],shin[4],neck;
 uniform vec4 swing;
 uniform vec3 living;
#endif
void main(){
 vec3 p=position,N=normal;
 #ifdef trunk
   bool front=p.z>0.;
   int k=(p.x<0.?0:2)+(front?1:0);
   float leg=(1.-smoothstep(.093,.215,p.y))*smoothstep(.028,.106,abs(p.z))*smoothstep(.006,.033,abs(p.x));
   float carpal=smoothstep(.034,.098,p.y);
   mat4 bone=paws[k]*(1.-carpal)+shin[k]*carpal;
   vec3 planted=(bone*vec4(p,1.)).xyz;
   leg=max(leg,1.-carpal);
   // Bent carpal, stifle and raised heel are part of one continuous surface.
   float elbow=1.-smoothstep(.002,.061,abs(p.y-(front?.094:.076)));
   planted.z-=(front?.009:.016)*elbow*abs(swing[k]);
   p=mix(p,planted,leg);
   N=mix(N,mat3(bone)*N,leg);
   float blade=smoothstep(.12,.213,position.y)*smoothstep(.015,.061,abs(position.z))*
     (1.-smoothstep(.143,.219,abs(position.z)))*smoothstep(.009,.058,abs(position.x));
   float lift=swing[k]*blade;
   p.y+=lift*(front?.016:.011);
   p.x+=sign(p.x)*abs(lift)*.006;
   p.z-=lift*.018;
   float chest=(1.-smoothstep(.0,.172,abs(p.z-.025)))*smoothstep(.09,.20,p.y);
   p.x*=1.+living.x*.034*chest;
   p.y+=living.x*.0036*chest;
   p.x+=living.y*.0063*chest;
   p.y+=.00165*living.z*blade;
   float turn=smoothstep(.169,.316,position.y)*smoothstep(.064,.189,position.z);
   p=mix(p,(neck*vec4(p,1.)).xyz,turn);
   N=mix(N,mat3(neck)*N,turn);
 #endif
 pigment=color;
 strand=fibre;
 bindAt=position;
 point=(modelMatrix*vec4(p,1.)).xyz;
 n=normalize(mat3(modelMatrix)*N);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;
const skinFS=`
uniform sampler2D nap;
uniform float embers,exposure;
varying vec3 pigment,n,point,bindAt;
varying float strand;
void main(){
 vec3 N=normalize(n);
 vec3 V=normalize(cameraPosition-point);
 vec3 p=bindAt;
 float blade=smoothstep(.0,1.,strand);
 // Mipped undercoat with two strand lengths. Use rest space so the
 // markings, highlights and fine guard hairs never swim over the skin.
 vec3 m=abs(N);m*=m;m*=m;m/=max(.01,m.x+m.y+m.z);
 vec3 q=p+vec3(.0015*sin(p.z*86.+p.y*13.),.002*sin(68.*p.z+p.x*66.),.0017*cos(38.*p.x+33.*p.y));
 #ifdef trunk
   float f=smoothstep(.11,.244,p.y);
   vec2 A=vec2((q.y*f-q.z*(1.-f*.72)),q.z*f+q.y*(1.-f)),B=vec2(q.x+.11*q.z,q.z),C=vec2(q.x+.043*q.y,q.y);
 #else
   vec2 A=vec2(q.y-.22*q.z,q.z),B=vec2(q.x+.24*q.z*sign(q.x),q.z),C=vec2(q.x*(1.+q.y*4.8),q.y);
 #endif
 vec3 prime=vec3(texture2D(nap,A*vec2(8.,1.29)).r,texture2D(nap,B*vec2(8.,1.334)).r,texture2D(nap,C*vec2(8.,1.46)).r);
 float thread=dot(m,prime)-.5;
 float soft=texture2D(nap,(A+B+C)*vec2(1.8,.627)).r-.5;
 vec3 windowLight=point.x< -3.8?vec3(-7.98,1.91,-2.99):point.z>0.?vec3(3.65,1.8,3.11):vec3(.38,1.89,-5.472);
 vec3 L=normalize(windowLight-point);
 vec3 lamp=normalize(vec3(-.75,1.65,1.08));
 vec3 hearth=vec3(3.108,.459,-2.55)-point;
 float heat=embers*4.15/(2.14+dot(hearth,hearth));
 if(point.x< -3.79||point.z>0.)heat*=.065;
 float key=max(0.,dot(N,lamp)*.66+.34);
 float cool=max(.0,dot(L,N)*.69+.31);
 float orange=max(0.,dot(N,normalize(hearth)));
 float rim=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.27);
 vec3 light=vec3(.372,.413,.491)*(.68+.28*N.y)+
   vec3(.64,.537,.409)*key+vec3(.53,.72,1.05)*cool+vec3(1.72,.59,.186)*heat*orange;
 vec3 gloss=vec3(.047,.102,.183)*(.19+.81*cool)*rim+
   vec3(.172,.065,.016)*heat*orange*(.16+.84*rim);
 gloss+=vec3(.021,.029,.055)*pow(max(0.,dot(N,normalize(V+L))),12.);
 float lay=clamp(.942+thread*1.12+soft*.374+blade*.32,.29,1.8);
 vec3 result=lay*(pigment*light+gloss*mix(.72,1.28,blade));
 #ifdef trunk
   result*=.61+.39*smoothstep(.004,.112,p.y);
   float throat=length((p-vec3(.0,.237,.209))*vec3(13.,26.,18.));
   result*=1.-.376*exp(-throat*throat);
 #else
   vec2 socket=(vec2(abs(p.x),p.y)-vec2(.035,.009))/vec2(.024,.018);
   result*=1.-.371*exp(-.85*dot(socket,socket));
 #endif
 gl_FragColor=vec4(result*exposure,1.);
 #include <colorspace_fragment>
}`;
export function mantle(id,hip,head,legs){
  const paws=Array.from({length:4},()=>new T.Matrix4());
  const shin=Array.from({length:4},()=>new T.Matrix4());
  const swing=new T.Vector4(),neck=new T.Matrix4(),living=vec();
  const shader={vertexColors:true,side:T.DoubleSide,vertexShader:skinVS,fragmentShader:skinFS};
  const fields={nap:{value:nap},embers:glowLevel,exposure:sensitivity};
  const coat=mesh(hip,dress(id,false),new T.ShaderMaterial({...shader,defines:{trunk:1},uniforms:{...fields,
      paws:{value:paws},shin:{value:shin},swing:{value:swing},neck:{value:neck},living:{value:living}}}));
  const face=mesh(head,dress(id,true),new T.ShaderMaterial({...shader,uniforms:fields}));
  coat.name='Mantle';face.name='Ruff';
  // The legs still carry the same physical contact points for the glass.
  const bind=legs.map((_,i)=>new T.Matrix4().makeTranslation(i<2?.06:-.06,-.17,i%2?-.139:.139));
  const collar=new T.Matrix4().makeTranslation(-head.position.x,-head.position.y,-head.position.z);
  function settle(cycle,breath){
    for(let i=0;i<4;i++){
      const b=legs[i];b.updateMatrix();shin[i].multiplyMatrices(b.matrix,bind[i]);
      const {sole,grip}=b.userData;
      const src=shin[i].elements,dst=paws[i].elements;
      for(let k=0;k<16;k++)dst[k]=src[k]+grip*(sole.elements[k]-src[k]);
      swing.setComponent(i,Math.max(-1,Math.min(1,-b.rotation.x*1.85)));
    }
    neck.makeRotationFromQuaternion(head.quaternion).setPosition(head.position).multiply(collar);
    living.set(breath,cycle,Math.sin(11*cycle+breath));
  }
  return settle;
}
