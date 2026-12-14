import * as T from 'three';
import {v,TAU,rng,smooth} from './base.js';
import {common,lens,marine} from './light.js';
import {plume} from './silt.js';
import {moveSection} from './spine.js';
import {receiver} from './penumbra.js';
import {settle,restAt} from './bed-follow.js';
import {perch} from './perch.js';
import {watchman,dig,face} from './life.js';
import {flank} from './fish.js';
import {arcAt,plan} from './profiles.js';

// A mouthful separates into chips as it leaves each operculum. In the
// first few centimetres the jet dies away. Gravity and a soft cross-
// current then take over. All distances here are metres in the room.
import {mouthful,preceding,rollAt,scoopAt} from './scoop.js';
const {mid,span}=plan(3).tissue;
const dust=common+lens+`
 attribute vec3 shell;
 varying vec3 P,N,C;
 void main(){
   // Abraded grains, limestone flakes and the occasional darker chip.
   float seed=dot(shell,vec3(23.417,12.434,3.776));
   float edge=fract(dot(position,vec3(7.3,5.711,4.17))+seed);
   vec3 q=position*(.826+.297*edge);
   q.z+=.166*q.x*q.x*(fract(seed*4.7)-.5);
   q.y-=(.146+.177*fract(seed))*q.z*q.x;
   P=(instanceMatrix*vec4(q,1.)).xyz;
   mat3 m=mat3(instanceMatrix);
   vec3 d=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(position/d));
   C=shell*(1.+.117*position.z+.208*(edge-.5));
   gl_Position=projectWet(P);
 }
`;
const shade=common+marine+receiver+`
 varying vec3 P,N,C;
 void main(){
   vec3 plane=cross(dFdx(P),dFdy(P));
   vec3 n=normalize(normalize(N)+.554*plane*inversesqrt(max(1.e-27,dot(plane,plane))));
   vec2 filterLight=shelterBelow(P);
   vec3 l=illumination(P,n,.824,.19,filterLight.x);
   vec3 h=normalize(sun+normalize(cameraPosition-P));
   float glint=pow(sat(dot(n,h)),41.);
   // Pale fragments scatter skylight internally, including in the shadow
   // of the fin. Their broken, flatter faces occasionally flash.
   float cool=.071+.124*sat(n.y+.33)+.037*sat(dot(n,sun));
   vec3 c=l*(C+glint*vec3(.35,.326,.281));
   c+=C*vec3(1.034,.971,.806)*cool*(.073+day);
   gl_FragColor=oceanColor(c*mix(1.,filterLight.y,.48),P);
 }
`;

export function sift(w){
 const {goby:fish}=w.life,R=rng(114),N=w.mobile?138:246;
 const dusting=plume(w,N);
 const geometry=new T.IcosahedronGeometry(1,1);
 const coat=new T.InstancedBufferAttribute(new Float32Array(N*3),3);
 geometry.setAttribute('shell',coat);
 const material=new T.ShaderMaterial({uniforms:w.U,vertexShader:dust,fragmentShader:shade});
 const grains=new T.InstancedMesh(geometry,material,N);
 grains.name='Goby · settling sand';
 grains.instanceMatrix.setUsage(T.DynamicDrawUsage);grains.frustumCulled=false;
 grains.count=0;w.mist.add(grains);
 const particles=[],matrix=new T.Matrix4(),size=v(),spin=new T.Quaternion(),angle=new T.Euler();
 const at=v(),dir=v(),pose=new T.Quaternion(),current=v();
 for(let i=0;i<N;i++){
   const size=R(),large=size**1.895;
   const radius=.000194+.000566*large;
   const shade=R(.532,1.144)*(.998-.782*R()**4.284);
   const rust=R()**2.13,cool=.142*((i+4)%7===0?1:0);
   const burst=i%6;
   const launch=.197+burst*.083+R(0,.061)+R()**3*.058;
   particles.push({
     i,launch,side:i%2?1:-1,k:R(.209,.638),radius,
     width:R(.547,1.),height:R(.44,.867),
     coat:v(shade*(.935+.131*rust-cool),shade*(.819-.31*rust-.277*cool),shade*(.671-.467*rust+cool)),
     settle:.067+.061*size+.053*R(),jet:R(.064,.208),lift:R(-.039,.052),
     back:R(.079,.276),spin:R(5.,41.),turn:R(2.,29.),start:R(0,TAU),phase:R(0,TAU),
     turbulence:R(.00051,.0037),decay:R(.059,.142),hops:R(.079,.19),cycle:-Infinity,
     org:v(),impulse:v(),center:v(),land:v()
   });
 }
 function position(p,t,point){
   const torque=(1.-Math.exp(-t/p.decay))*p.decay;
   const sink=t-torque;
   const whorl=p.turbulence*torque*8.;
   point.copy(p.org).addScaledVector(p.impulse,torque);
   point.x+=.012*sink+whorl*Math.sin(p.phase+4.21*t);
   point.y-=p.settle*sink;
   point.z-=.007*sink+whorl*Math.cos(p.phase+6.34*t);
   return point;
 }
 function gap(p,age){
   const {x,y,z}=position(p,age,at);
   return y-w.reef.sandSkin(x,z)-p.radius*.61;
 }
 function begin(p,cycle,now,age){
   p.cycle=cycle;
   const birth=now-age;
   const impulse=scoopAt(birth);
   if(age<.04){
     current.copy(fish.p);
     pose.copy(fish.q);
   }else{
     // A cut to a shot can land midway through a mouthful. Reconstruct
     // where the slit was so already-emitted grains stay in the world.
     current.copy(watchman(w,birth));
     dig(w,current,birth,dir);
     face(pose,dir,rollAt(birth));
     perch(w,current,pose,birth);
   }
   // Only the upper part of the gill slit can discharge on the uphill
   // side when a scoop puts the bottom of the cheek against the sand.
   for(let i=0;i<8;i++){
     const slot=p.k+i*.061;
     const y=(mid+span*(slot-.51))*fish.size,x=arcAt(3,slot)*fish.size;
     const fan=Math.pow(Math.max(0,Math.sin(Math.PI*slot)),.73);
     const gapSize=(.0041+.0128*impulse.blow+.0067*impulse.fill)*fan;
     const z=flank(fish,x,y)+.00069+fish.size*gapSize;
     p.org.set(x-.00039,y,p.side*z).applyQuaternion(pose).add(current);
     if(p.org.y>w.reef.sandSkin(p.org.x,p.org.z)+p.radius+.00071)break;
   }
   const thrust=.92+.22*Math.sin(1.71*cycle+p.start);
   p.impulse.set(-p.back*thrust,p.lift,p.jet*thrust*p.side).applyQuaternion(pose);
   let lo=0,hi=.064;
   while(hi<1.826&&gap(p,hi)>0){lo=hi;hi*=1.48}
   for(let i=0;i<13;i++){
     const t=(lo+hi)*.5;
     if(gap(p,t)>0)lo=t;else hi=t;
   }
   p.landing=(lo+hi)*.5;
   position(p,p.landing,p.land);
   p.live=gap(p,0)>0&&p.landing<1.94;
 }
 let last=-Infinity;
 // The low sun-shadow map cannot resolve a jaw just above the sand.
 // Sweep the underside in world space for the bed's contact shadow.
 const keel=[[-.261,-.041,.039],[-.076,-.073,.067],[.167,-.084,.082],[.346,-.076,.079],[.477,-.038,.04]];
 function update(){
   const e=w.U.time.value;
   const cut=e<last||e-last>.205;
   last=e;
   settle(w,fish);
   const markers=w.U.watchman.value;
   for(let j=0;j<keel.length;j++){
     const [x,y,r]=keel[j];
     const chain=fish.uniforms.vertebrae.value;
     at.set(moveSection(chain,x,0,0),y+restAt(w.U.spineLift.value,x),moveSection(chain,x,0,1)).multiplyScalar(fish.size).applyQuaternion(fish.q).add(fish.p);
     markers[j].set(at.x,at.y,at.z,r*fish.size);
   }
   const range=w.camera.position.distanceToSquared(fish.p);
   grains.visible=range<13.69;
   if(!grains.visible){dusting.finish();return}
   let count=0;
   const batch=preceding(e),start=mouthful(batch),prior=mouthful(batch-1);
   for(const p of particles){
     const cycle=e-p.launch>=start?batch:batch-1;
     const age=e-p.launch-(cycle===batch?start:prior);
     if(age>2.35)continue;
     if(p.cycle!==cycle||cut)begin(p,cycle,e,age);
     if(!p.live)continue;
     if(range<3.45)dusting.spill(p,age);
     const landed=age-p.landing;
     if(landed>p.hops+.37)continue;
     const a=age<=p.landing?age:p.landing;
     position(p,a,p.center);
     let roll=0;
     if(landed>0){
       const t=Math.min(1,landed/p.hops),hop=t*(2-t);
       roll=hop*(.712+.026*p.spin);
       p.center.x+=hop*p.radius*Math.cos(p.phase)*2.14;
       p.center.z+=hop*p.radius*Math.sin(p.phase)*1.66;
       const bed=w.reef.sandSkin(p.center.x,p.center.z);
       p.center.y=bed+p.radius*(.61+4.6*t*(1-t)-1.61*smooth(p.hops,p.hops+.37,landed));
     }
     const turn=Math.log(1.+a*5.69)/5.69;
     angle.set(p.start+p.spin*turn+roll,p.phase+.68*turn*p.spin,p.turn*turn-.37*roll);
     spin.setFromEuler(angle);
     size.set(1,p.width,p.height).multiplyScalar(p.radius);
     matrix.compose(p.center,spin,size);grains.setMatrixAt(count,matrix);
     coat.setXYZ(count,p.coat.x,p.coat.y,p.coat.z);
     count++;
   }
   coat.needsUpdate=grains.instanceMatrix.needsUpdate=true;
   grains.count=count;grains.visible=count>0;
   dusting.finish();
 }
 return Object.assign(update,{grains,particles,position,cloud:dusting.cloud});
}
