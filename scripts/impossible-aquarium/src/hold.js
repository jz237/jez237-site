// The tenant braces its walking legs between reaches of the
// paired claws. Each toe unloads one tentacle and finds its neighbour.
// Pick the step from the absolute reef clock so a seek works in midair.
import * as T from 'three';
import {v,PI,smooth} from './base.js';
import {walking} from './cleaning.js';
const {sin,cos}=Math;
const stepPeriod=j=>j===4?.936:j===3?1.193:2.327;
export function grip(shrimp){
 const {legs,mesh,fit,flush}=walking(shrimp,shrimp.thin,true);
 const {p,q}=shrimp,scale=shrimp.root.scale.x;
 const tmp=v(),toeWorld=v(),axis=v(),bend=v(),centre=v(),load=v();
 const inv=new T.Quaternion(),rot=new T.Euler(0,0,0,'YXZ');
 for(const leg of legs){
   const {j,side}=leg;
   leg.a=side<0?[15,17,19,22,0][j]:[11,9,7,5,3][j];
   leg.b=side<0?leg.a+1:leg.a-1;
   leg.period=stepPeriod(j);
   leg.offset=[.037,.372,.704,.414,.04][j]+(side===1?.5:0);
 }
 function update(home,t,e,dt,reset){
   const {tips}=home;
   for(const pad of tips)pad.load=0;
   for(const leg of legs){
     const {front,period,offset,a,b}=leg;
     const phase=e/period+offset+.071*sin(e*.947)+.082*cos(e*.427);
     const n=Math.floor(phase);
     const u=smooth(front?.47:.836,.993,phase-n);
     const step=n%2===0?u:1-u;
     const up=sin(PI*u);
     const force=(1.-up)*(front?.61:1);
     tips[a].load+=force*(1-step);tips[b].load+=force*step;
     leg.step=step;
     leg.lift=up*(front?.079:.044);
   }
   const open=home.update(t,e,dt,reset);
   // Follow the yielding crown and make smaller balancing movements.
   centre.copy(home.centre);
   const depth=(.182+.047*open+.01*sin(e*1.83)+.005*sin(e*3.04))*scale;
   const turn=.084*sin(e*.716)+.049*sin(e*.39+.21);
   const pitch=-.083+.052*sin(1.279*e)+.018*cos(3.14*e);
   const roll=-.076+.043*sin(e*1.24)-.024*sin(e*2.231);
   rot.set(roll,2.89+turn,pitch);
   q.setFromEuler(rot);
   inv.copy(q).invert();
   load.set(-.138+.028*sin(e*.876),0,.017*sin(1.51*e));
   p.copy(centre).addScaledVector(load.applyQuaternion(q),scale);p.y+=depth;
   for(const leg of legs){
     const {j,side,front,points,step,a,b,lift,seed}=leg;
     const reach=j/4;
     const [hip,elbow,knee,foot,toe]=points;
     const x=.044+.213*reach;
     hip.set(x,-.011,side*.032);
     // The outside of the claw skims the tissue while the foot is loaded.
     toeWorld.lerpVectors(tips[a].centre,tips[b].centre,step);
     toe.copy(toeWorld).sub(p).applyQuaternion(inv).multiplyScalar(1/scale);
     toe.y+=lift*smooth(.052,.173,-toe.y);
     toe.x+=.309*lift*(front?-1:1);
     toe.z+=side*lift*.31;
     foot.copy(toe);
     foot.add(tmp.set((front?-.014:.019)+.012*sin(5.1*e+seed*14.),.037+.003*reach,side*.016).normalize().multiplyScalar(front?.049:.043));
     // Proximal leg, outward knee, slender lower leg and hooked digit.
     // Solve in a plane through the planted digit and coxa. The plane
     // can rotate so a folded pair does not scissor through the chest.
     axis.subVectors(foot,hip).normalize();
     tmp.set(-.049+.1*reach,-.033+.013*reach,side*.049);
     elbow.copy(hip).addScaledVector(tmp.addScaledVector(axis,.053).normalize(),.091-.014*reach);
     // Keep the open end of the plane facing down while the polyp
     // contracts and the two targets come very close to each other.
     const lower=foot.y-elbow.y+.026;
     elbow.y+=.5*(lower+Math.sqrt(lower*lower+.000156));
     axis.subVectors(foot,elbow);
     const d=Math.max(.000001,axis.length());axis.divideScalar(d);
     const r=front?.161:.174;
     const h=Math.sqrt(Math.max(.000086,r*r-.25*d*d));
     // Build the plane from its horizontal spread. Projecting a pole
     // onto a nearly parallel leg could flip the knee through the chest.
     const splay=.54*(2*reach-1)+.049*cos(17*seed+e);
     bend.set(-splay*axis.y,splay*axis.x+side*axis.z,-side*axis.y).normalize();
     knee.lerpVectors(elbow,foot,.5).addScaledVector(bend,h);
     fit(leg);
   }
   flush();
   return open;
 }
 return {legs,mesh,update};
}
