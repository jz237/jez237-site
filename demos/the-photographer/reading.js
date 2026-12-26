import * as T from 'three';
import {smooth} from './grain.js';

const {sin,cos,sqrt,PI}=Math;
const V=T.Vector3,Q=T.Quaternion;
const down=new V(0,-1,0),forward=new V(1,0,0),up=new V(0,1,0),across=new V(0,0,1);
const elbow=new V(),to=new V(),forearm=new V(),wrist=new V(),pos=new V();
const inverse=new Q(),sleeve=new Q(),turn=new Q(),tip=new Q(),give=new Q();
const rise=(t,a,b,c,d)=>smooth(a,b,t)-smooth(c,d,t);
const edge=.216,half=.552;

// The wrist target is on the paper, not in the observer’s view. Solve in
// the parent of the shoulder. Bending the spine won't separate the hands.
function reach(b,which,target,orientation){
 const arm=b[which+'arm'],fore=b[which+'fore'],hand=b[which+'hand'];
 inverse.copy(b.back.quaternion).invert();
 to.copy(target).sub(b.back.userData.origin).applyQuaternion(inverse).sub(arm.userData.rest);
 const l=-fore.userData.rest.y,r=-hand.userData.rest.y,d=to.length();
 const u=Math.min(l,(l*l-r*r+d*d)/(2*d));
 forearm.copy(to).multiplyScalar(1/d);
 elbow.set(-.29,-1,which==='r'?.287:-.287);
 elbow.addScaledVector(forearm,-elbow.dot(forearm)).normalize();
 elbow.multiplyScalar(sqrt(Math.max(0,l*l-u*u))).addScaledVector(forearm,u);
 forearm.copy(to).sub(elbow).normalize();
 arm.quaternion.setFromUnitVectors(down,elbow.normalize());
 sleeve.setFromUnitVectors(down,forearm);
 fore.quaternion.copy(arm.quaternion).invert().multiply(sleeve);
 hand.quaternion.copy(sleeve).invert().multiply(inverse).multiply(orientation)
}

export function readTogether(pair,page,time){
 const t=time%15.79,listen=rise(t,3.47,4.61,7.16,9.19);
 const him=rise(t,2.86,3.82,7.17,8.24);
 const her=rise(t,4.18,5.09,8.47,9.33);
 const grief=rise(t,3.96,5.17,9.63,11.32);
 const breathe=sin(time*1.81),ripple=sin(time*2.175);
 const tilt=.56-.124*listen+.024*ripple;
 const high=1.217-.062*listen+.005*breathe;
 page.position.set(-.009*listen,high,0);
 page.rotation.x=tilt-PI/2;
 if(page.morphTargetInfluences){
  page.morphTargetInfluences[0]=.64*listen+.219*breathe-.08*ripple;
  page.morphTargetInfluences[1]=smooth(.245,.922,grief)
 }
 if(pair[1].mesh.morphTargetInfluences)pair[1].mesh.morphTargetInfluences[0]=smooth(.283,.957,grief);
 for(let i=0;i<2;i++){
  const b=pair[i].pivot,a=i?-1:1;
  const meeting=i?her:him;
  const bow=-(i?.117:.121)+.089*meeting+.007*sin(time*1.417+i*3);
  const gaze=sin(time*1.289+i);
  b.back.rotation.z=bow;
  b.head.rotation.set(.033*gaze-.052*meeting,
    .06*sin(time*.984)+.072*a*(1-meeting),
    (i?-.527:-.669)+(i?.602:.539)*meeting+.019*gaze-bow);
  const blink=(time+(i?3.13:1.07))%(i?4.537:5.208);
  pair[i].lid.value=rise(blink,0,.078,.117,.227);
  const q=i?.865:1;
  for(const which of ['r','l']){
   const z=which==='r'?.106:-.106;
   turn.setFromAxisAngle(forward,tilt*a);
   wrist.set(-.109*q,-.009*q,z).applyQuaternion(turn);
   wrist.x+=half-edge+page.position.x*a;
   wrist.y+=high;
   if(i===1&&which==='l'&&grief>0){
    // Keep the fingers underneath until the long one is fully clear.
    const slide=smooth(0,.207,grief);
    const gather=smooth(.192,.983,grief);
    const swing=4*gather*(1-gather);
    wrist.x-=.066*slide;
    const rest=b.back.userData.origin;
    pos.set(.14992,1.216+.0012*breathe,-.069);
    pos.sub(rest).applyQuaternion(b.back.quaternion).add(rest);
    wrist.lerp(pos,gather);
    wrist.x+=.014*swing;
    wrist.z-=.085*swing;
    give.setFromAxisAngle(across,2.095+.009*breathe);
    tip.setFromAxisAngle(up,-.581);
    give.multiply(tip).premultiply(b.back.quaternion);turn.slerp(give,gather)
   }
   reach(b,which,wrist,turn)
  }
 }
}
