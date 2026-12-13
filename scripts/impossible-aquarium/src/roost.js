// One of the 68 polyps in the flowerpot colony carries a glass shrimp.
// Track the ends of the actual tentacles. Each little pad has a separate
// position and a load. The cap follows the pad
// exactly. Its motion is blended into the flexible stalk in forest.js.
import * as T from 'three';
import {v,unit,clamp,smooth,damp} from './base.js';
const {sin,cos}=Math;
export function roost(prim,index,origin){
 const {life,position,cup}=prim.geometry.attributes;
 const U=prim.material.uniforms;
 const seed=cup.getX(index),length=cup.getY(index);
 cup.setX(index,-seed);
 const matrix=new T.Matrix4();prim.getMatrixAt(index,matrix);
 const root=v().setFromMatrixPosition(matrix);
 const branch=root.clone().sub(origin);
 const radius=matrix.getMaxScaleOnAxis();
 const tips=Array.from({length:24},(_,i)=>({i,rest:v(),centre:v(),k:0,phase:0,load:0}));
 const q=v();
 for(let k=0;k<position.count;k++){
   if(life.getX(k)!==1||life.getY(k)!==1)continue;
   const pad=tips[life.getZ(k)];
   pad.rest.add(q.fromBufferAttribute(position,k));
   pad.k++;pad.phase=life.getW(k);
 }
 for(const tip of tips)tip.rest.divideScalar(tip.k);
 const offsets=tips.map(()=>v());
 U.cushion=unit(offsets);
 U.touched=unit(0);
 const centre=v(),flow=v(),delta=v(),stem=v();
 // Mean advection over a single flower, using the same eddies as the
 // water current in light.js. All points on one pad share the drift.
 function tide(e){
   const {x,y,z}=root;
   const a=z*1.63+y*.73+e*.64,b=x*1.77-z*1.19+e*.91;
   const lx=x+2,lz=z-.4,rx=x-2.1,rz=z+.9;
   const left=(.7/(.75+lx*lx+lz*lz))*sin(e*.45+.6);
   const right=(.57/(.42+rx*rx+rz*rz))*cos(e*.37);
   flow.set(.52-.96*U.surge.value+.16*sin(a)-lz*left+rz*right,.095*cos(a+b*.26),
     .16*sin(b)+.14*cos(a*.72)+lx*left-rx*right);
 }
 function update(t,e,dt,reset){
   const a=U.activeTouch.value;
   const tap=clamp(a.w*(1-smooth(.069,.38,root.distanceTo(a))),0,1);
   const touch=U.touched.value=reset?tap:damp(U.touched.value,tap,5.34,dt);
   const {x,z}=branch;
   const turn=e*.81+seed*29;
   const pass=t-255-46*(x+.064)-z*23;
   const zone=1-smooth(.026,.079,Math.abs(z+.21*x-.019));
   const shadow=smooth(.11,.83,pass-.36*seed)*(1-smooth(3.18+seed,11.7,pass))*zone;
   const reflex=smooth(.926,1,sin(e*.117+seed*98.1));
   const close=Math.max(shadow,touch,reflex*.18);
   const open=(1-close)*(1-.09*smooth(.064,.088,x)*smooth(.031,.054,z));
   const dusk=1-U.day.value;
   const stretch=(.974+.098*sin(turn*.57)+.226*dusk)*(.086+.914*open);
   tide(e);
   const pull=(.35+.35*cos(turn))*open;
   stem.set(.41*cup.getZ(index)+.32*sin(seed*21+e*.46)+flow.x*pull,
     length*stretch-.068*flow.length()*open,.41*cup.getW(index)+.39*cos(seed*21+e*.374)+flow.z*pull);
   centre.set(0,0,0);
   for(const pad of tips){
     const {phase:f,rest:p,i}=pad;
     const reach=(.957+.103*sin(seed*52+f*31))*(.56+.44*open);
     const curl=-close*.21/p.length();
     const x=p.x*reach+.104*cos(f*61+turn*.73)*(.56+.44*open);
     const z=p.z*reach+.104*sin(seed*39+f*19)*(.56+.44*open);
     delta.set(x+.62*flow.x+.131*sin(1.24*turn+f*6.28),
        p.y*(1.-.63*close+.19*dusk)+.132*sin(seed*65.1+f*9)+.117*cos(seed*19+f*5),
        z+.62*flow.z+.082*cos(e*2.04+p.x*2.6));
     delta.addScaledVector(p,curl).add(stem);
     // A loaded tentacle yields by up to three quarters of a millimetre.
     delta.y-=pad.load*.084*(.39+.61*open);
     delta.x+=p.x*.024*pad.load;
     delta.z+=p.z*.024*pad.load;
     offsets[i].copy(delta).sub(p);
     pad.centre.copy(delta).applyMatrix4(matrix);
     centre.add(pad.centre);
   }
   centre.divideScalar(tips.length);
   return open;
 }
 return {index,tips,centre,radius,root,matrix,update,offsets};
}
