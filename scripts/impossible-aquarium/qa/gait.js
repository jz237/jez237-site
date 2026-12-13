// Exercise the actual orientation, live deformation and phase integrators.
// Sweep frame rates as well as the transitions to a rest, a turn and a startle.
import {propel,moveSection} from './src/spine.js';
const rates=[24,30,60,120,144];
let maxError=0,poses=0,turns=0,wraps=0,twist=0,displacement=0;
const records=[];
for(const [index,f] of L.actors.entries()){
 const a={fish:f.young?'Juvenile':f.name,slow:0,fast:0,hold:0,range:0,step:0};
 for(const hz of rates){
   const dt=1/hz;
   let last=0;
   f.urge.setScalar(0); f.phase=0; f.paddle=0;
   const U=f.uniforms;
   for(let i=0;i<hz*32;i++){
     const t=i*dt;
     const speed=.469-.458*Math.cos(t*.802);
     const hold=1.-speed;
     const yaw=.026*Math.sin(t*.68)*60*dt*speed;
     f.urge.x=Math.exp(-(((t-21.579)/.13)**2));
     const prev=U.finPhase.value;
     propel(f,t,dt,!i,speed,hold,yaw);
     const line=U.vertebrae.value;
     const angle=U.finPhase.value;
     if(angle<prev)wraps++;
     if(!Number.isFinite(angle+U.finBeat.value+U.bend.value+U.effort.value))throw Error(a.fish+' invalid phase');
     poses++;
     for(let j=1;j<line.length;j++){
       const A=line[j-1],B=line[j];
       const delta=Math.hypot(A.x-B.x,A.y-B.y);
       maxError=Math.max(maxError,Math.abs(1.-delta*32));
       if(!Number.isFinite(delta)||B.x>=A.x)throw Error(a.fish+' folded section '+j);
       twist=Math.max(twist,Math.abs(Math.atan2(B.w,B.z)));
       if(A.w*B.w<0)turns++;
     }
     const tip=moveSection(line,-.491,0,1);
     const span=Math.abs(tip);
     if(i)a.step=Math.max(a.step,Math.abs(tip-last)*hz);
     last=tip;
     if(speed<.02)a.hold=Math.max(a.hold,span);
     if(speed>.91)a.fast=Math.max(a.fast,span);
     if(speed>.34&&speed<.42)a.slow=Math.max(a.slow,span);
     a.range=Math.max(a.range,span);
     displacement=Math.max(displacement,Math.abs(moveSection(line,.214,0,1)));
   }
 }
 records.push(Object.fromEntries(Object.entries(a).map(([k,x])=>[k,typeof x==='number'?round(x):x])));
 if(a.step>4.3||a.range>.287||a.fast<.04)throw Error(JSON.stringify(a));
}
console.log(JSON.stringify({rates,poses,turns,wraps,twist,displacement,maxError,records},null,2));
if(maxError>1.e-10||!turns||!wraps||displacement>1.e-6)throw Error('Expected an inextensible midline and a rigid head');
