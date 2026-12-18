// A mouthful contains both visible chips and finer grains. Group them
// by jet, then separate by settling speed as the jet rolls into the
// current. All origins are in world space, including on a cut or seek.
import * as T from 'three';
import {v,rng,TAU,smooth,blendAlpha} from './base.js';
import {common,marine,lens} from './light.js';
import {receiver} from './penumbra.js';

const vertex=common+marine+lens+receiver+/*glsl*/`
 uniform vec2 eyeSize;
 uniform float shotFocus,aperture;
 attribute vec3 suspension;
 varying vec4 fog;
 void main(){
   vec3 p=position;
   gl_Position=projectWet(p);
   float d=max(.015,distance(cameraPosition,p));
   float lensSize=eyeSize.y*projectionMatrix[1].y/d;
   float r=lensSize*suspension.x;
   float blur=.014*eyeSize.y*sat(aperture*abs(d-shotFocus)/d);
   gl_PointSize=clamp(sqrt(.89+r*r+blur*blur),1.,71.);
   float weight=min(1.,(r*r+.177)/(gl_PointSize*gl_PointSize));
   vec2 mask=shelterBelow(p);
   vec3 lamp=illumination(p,vec3(0.,1.,0.),.868,.314,mask.x);
   vec3 c=vec3(.867,.762,.614)*lamp*suspension.z;
   c+=vec3(.084,.126,.143)*day;
   c*=mix(1.,mask.y,.21);
   fog=vec4(wet(c,p),weight*suspension.y*(1.-smoothstep(.764,1.68,d)));
 }
`;
const fragment=/*glsl*/`
 varying vec4 fog;
 void main(){
   vec2 q=gl_PointCoord*2.-1.;
   float r=dot(q,q);
   gl_FragColor=vec4(fog.rgb,fog.a*max(.0,exp(-3.17*r)-.042));
 }
`;

export function plume(w,count){
 const rate=w.mobile?4:7,n=count*rate;
 const g=new T.BufferGeometry();
 const stream=name=>{
   const a=new T.BufferAttribute(new Float32Array(n*3),3);
   a.setUsage(T.DynamicDrawUsage);
   g.setAttribute(name,a);return a;
 };
 const pos=stream('position'),coat=stream('suspension');
 const mat=new T.ShaderMaterial(blendAlpha({uniforms:w.U,vertexShader:vertex,fragmentShader:fragment}));
 g.boundingSphere=new T.Sphere(v(),.265);
 const cloud=new T.Points(g,mat);
 cloud.frustumCulled=false;cloud.visible=false;
 cloud.renderOrder=4;cloud.name='Watchman · suspended aragonite';
 w.mist.add(cloud);
 const r=rng(1200423),pt=v();
 const flecks=Array.from({length:n},(_,k)=>{
   const fine=k%rate===0;
   const hue=r(.861,1.38),width=r(.000069,.000197);
   return {fine,width,hue,phase:r(0,TAU),turn:r(3.6,7.1),drag:r(.687,1.263),
     side:r(-.172,.514),age:r(.982,2.346),fall:r(.008,.029),lift:r(-.014,.048),
     scatter:r(.0022,.0091),open:r(.56,1.24),power:r(.4,.98)};
 });
 let used=0;
 function spill(p,t){
   const low=rate*p.i,speed=.012,tail=1.-Math.exp(-6.134*t);
   const vortex=p.phase+t*3.416;
   const x=speed*(1.-1.67*w.U.surge.value)*t+.0044*Math.sin(vortex)*tail;
   const z=(-.005+.0035*Math.sin(.68*w.U.time.value+p.org.x))*t+.0033*Math.cos(vortex)*tail;
   for(let j=0;j<rate;j++){
     const f=flecks[low+j];
     if(t>=f.age)continue;
     const damping=p.decay*f.drag;
     const impulse=damping*(1.-Math.exp(-t/damping));
     const a=t/f.age;
     const whorl=f.phase+f.turn*t,r=f.scatter*tail;
     pt.copy(p.org).addScaledVector(p.impulse,impulse);
     pt.x+=x+r*Math.sin(whorl);
     pt.z+=z+r*Math.cos(whorl)+p.impulse.z*impulse*f.side;
     pt.y+=impulse*f.lift-(t-impulse)*f.fall+r*.364*Math.sin(.7*whorl);
     const air=pt.y-w.reef.sandSkin(pt.x,pt.z);
     if(air<=.00001)continue;
     const radius=f.fine?(.0026+.0097*a)*f.open:f.width;
     const height=smooth(0,radius,air);
     const soft=smooth(0,.048,t)*smooth(1.,.331,a);
     const fade=height*soft*f.power;
     const opacity=f.fine?.022/(1.+a*1.71):.69;
     pos.setXYZ(used,pt.x,pt.y,pt.z);
     coat.setXYZ(used,radius,fade*opacity,f.hue);
     used++;
   }
 }
 function finish(){
   cloud.visible=!!used;
   g.setDrawRange(0,used);
   if(used){
     g.boundingSphere.center.copy(w.life.goby.p);
     pos.needsUpdate=coat.needsUpdate=true;
   }
   used=0;
 }
 return {spill,finish,cloud};
}
