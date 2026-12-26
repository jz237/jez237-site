import * as T from './three.module.min.js';
import {mesh,vec,step} from './shapes.js';
import {dress} from './skins.js';
import {nap} from './coat.js';
import {exchangeGLSL,radiation} from './exchange.js';
import {fitted} from './saddlery.js';
import {glowLevel,sensitivity} from './optics.js';

const skinVS=`
attribute float fibre;
uniform vec4 wake;
${fitted}
varying vec3 pigment,n,point,bindAt,restNormal;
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
   float turn=joint(position);
   p=shoulders(p,position,neck,living,swing);
   float pressure=collarZone(position);
   // Short coat crushed by the webbing. The two roots stay attached.
   p-=N*(.0019+.006*max(fibre,0.))*pressure;
   if(fibre>.5){
     float wave=sin(wake.x+47.*position.z+19.*position.y);
     float weight=smoothstep(.036,.207,position.y)*(1.-pressure);
     vec3 drift=vec3(wake.z, .58*wave*wake.y + wake.w,-.93*wake.y);
     p+=weight*.0038*(drift-.54*N*dot(drift,N));
     N+=weight*.11*drift;
   }
   N=mix(N,mat3(neck)*N,turn);
 #else
   if(fibre>.5){
     float cheek=smoothstep(.025,.066,abs(p.x));
     p+=.00145*cheek*vec3(wake.z,wake.w+wake.y*sin(wake.x+p.x*23.),-wake.y);
   }
 #endif
 pigment=color;
 strand=fibre;
 bindAt=position;restNormal=normal;
 point=(modelMatrix*vec4(p,1.)).xyz;
 n=normalize(mat3(modelMatrix)*N);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;
const skinFS=`
${exchangeGLSL}
uniform sampler2D nap;
uniform float embers,exposure;
varying vec3 pigment,n,point,bindAt,restNormal;
varying float strand;
void main(){
 vec3 N=normalize(n);
 vec3 V=normalize(cameraPosition-point);
 vec3 p=bindAt;
 float blade=smoothstep(.0,1.,strand);
 // Mipped undercoat with two strand lengths. Use rest space so the
 // markings, highlights and fine guard hairs never swim over the skin.
 vec3 m=abs(restNormal);m*=m;m*=m;m/=max(.01,m.x+m.y+m.z);
 vec3 q=p+vec3(.0015*sin(p.z*86.+p.y*13.),.002*sin(68.*p.z+p.x*66.),.0017*cos(38.*p.x+33.*p.y));
 #ifdef trunk
   float f=smoothstep(.11,.244,p.y);
   vec2 A=vec2((q.y*f-q.z*(1.-f*.72)),q.z*f+q.y*(1.-f)),B=vec2(q.x+.11*q.z,q.z),C=vec2(q.x+.043*q.y,q.y);
 #else
   vec2 A=vec2(q.y-.22*q.z,q.z),B=vec2(q.x+.24*q.z*sign(q.x),q.z),C=vec2(q.x*(1.+q.y*4.8),q.y);
 #endif
 vec3 prime=vec3(texture2D(nap,A*vec2(8.,1.29)).r,texture2D(nap,B*vec2(8.,1.334)).r,texture2D(nap,C*vec2(8.,1.46)).r);
 float thread=dot(m,prime)-.5;
 // The underfur turns with the animal; only its sheen follows the lamp.
 float tuft=texture2D(nap,(A+B*.763+C*.81)*vec2(4.17,1.14)).r-.5;
 thread=.843*thread+.322*tuft;
 #ifndef trunk
   vec2 pad=vec2(abs(p.x)-.016,p.y+.024);
   float cheek=smoothstep(.062,.088,p.z)*(1.-smoothstep(-.009,.014,p.y));
   float shortHair=texture2D(nap,vec2(p.x*2.6,(p.y-.25*abs(p.x)-9.*pad.x*pad.x)*12.)).x;
   thread=mix(thread,shortHair-.5,cheek*.85);
 #endif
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
 float lay=clamp(.942+thread*1.087+soft*.374+blade*.261,.29,1.72);
 vec4 fill=indirectAt(point,N,embers);
 vec3 reflected=fill.rgb+dyedWool(point,N);
 vec3 result=lay*(pigment*light+gloss*mix(.72,1.28,blade));
 result*=mix(.561,1.026,fill.a);
 result+=(.029+.541*pigment)*reflected*lay;
 #ifdef trunk
   result*=.61+.39*smoothstep(.004,.112,p.y);
   float throat=length((p-vec3(.0,.237,.209))*vec3(13.,26.,18.));
   result*=1.-.376*exp(-throat*throat);
 #else
   vec2 socket=(vec2(abs(p.x),p.y)-vec2(.0325,.007))/vec2(.021,.016);
   result*=1.-.411*exp(-.85*dot(socket,socket));
   float padLight=exp(-1570.*dot(pad,pad))*cheek;
   result+=padLight*vec3(.015,.013,.009)*max(.13,.72+thread+soft);
   // A few offset rows of whisker follicles only resolve up close.
   vec2 parts=vec2(abs(p.x),p.y+.196*abs(p.x)) / vec2(.0069,.0052);
   parts.x+=floor(parts.y)*.34;
   float roots=1.-smoothstep(.06,.229,length(fract(parts)-.5));
   result*=1.-.69*roots*padLight*smoothstep(.012,.022,abs(p.x));
 #endif
 gl_FragColor=vec4(result*exposure,1.);
 #include <colorspace_fragment>
}`;
export function mantle(id,hip,head,legs){
  const paws=Array.from({length:4},()=>new T.Matrix4());
  const shin=Array.from({length:4},()=>new T.Matrix4());
  const swing=new T.Vector4(),neck=new T.Matrix4(),living=vec();
  const shader={vertexColors:true,side:T.DoubleSide,vertexShader:skinVS,fragmentShader:skinFS};
  const wake=new T.Vector4();
  const fields={...radiation,wake:{value:wake},nap:{value:nap},embers:glowLevel,exposure:sensitivity};
  const coat=mesh(hip,dress(id,false),new T.ShaderMaterial({...shader,defines:{trunk:1},uniforms:{...fields,
      paws:{value:paws},shin:{value:shin},swing:{value:swing},neck:{value:neck},living:{value:living}}}));
  const face=mesh(head,dress(id,true),new T.ShaderMaterial({...shader,uniforms:fields}));
  coat.name='Mantle';face.name='Ruff';
  // The legs still carry the same physical contact points for the glass.
  const bind=legs.map((_,i)=>new T.Matrix4().makeTranslation(i<2?.06:-.06,-.17,i%2?-.139:.139));
  const collar=new T.Matrix4().makeTranslation(-head.position.x,-head.position.y,-head.position.z);
  function settle(cycle,breath,flow){
    wake.copy(flow);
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
