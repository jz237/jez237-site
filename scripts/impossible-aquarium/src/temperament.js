import {v,clamp,smooth,gate} from './base.js';

const probe=v(),slip=v(),aim=v();
// Keep left/right preference through a split. Follow the tangent of the
// rock before the nose arrives, then gradually hand steering back to
// neighbours on the far side. The contact solver remains a last resort.
export function part(w,f,course,dt,snap){
 const speed=course.length(),p=f.p;
 const avoid=f.detour??=v();
 if(snap){avoid.setScalar(0);return}
 let cross=0;
 if(speed>.137){
   probe.copy(p).addScaledVector(course,Math.min(.56,(.23+.32*speed)/speed));
   const {x,y,z}=probe;
   const depth=w.reef.distance(x,y,z);
   cross=smooth(.26+.36*f.size,.012,depth);
   if(cross>0){
     const normal=w.reef.normal(x,y,z);
     const s=f.w<0?-1:1;
     slip.set(-course.z*s,.51*f.h*speed,course.x*s).normalize();
     slip.addScaledVector(normal,-slip.dot(normal)).normalize();
     const inward=Math.max(0,-course.dot(normal));
     aim.copy(normal).multiplyScalar(inward+.132).addScaledVector(slip,.27+.26*speed).multiplyScalar(cross);
   }
 }
 if(!cross)aim.setScalar(0);
 avoid.lerp(aim,1-Math.exp(-dt*(cross?9.4:2.9)));
 course.add(avoid);
}

// A passing fish draws a glance. A resident can advance from cover,
// brake as the intruder turns, then give up the chase at its boundary.
export function attend(w,f,course,e,dt,snap){
 const home=f.breed===4||f.breed===5;
 const cautious=f.kind===1||f.breed===4;
 const bold=f.kind===10||f.breed===2;
 const gaze=f.gaze??=v();
 if(snap)gaze.setScalar(0);
 let interest=0;
 if(w.roam>.16&&f.urge.lengthSq()<.003&&w.U.day.value>.14){
   const radius=home?.85:.48+.64*f.seed;
   let nearest=radius*radius,other;
   for(const fish of w.arrivals?.responders||w.life.portraits){
     if(fish===f||!fish.root.visible||fish.hidden)continue;
     const d=f.p.distanceToSquared(fish.p);
     if(d<nearest&&d>.012){other=fish;nearest=d}
   }
   if(other){
     const reach=Math.sqrt(nearest);
     aim.subVectors(other.p,f.p).multiplyScalar(1/reach);
     interest=smooth(radius,radius*.43,reach)*smooth(-.57,.32,aim.dot(f.heading))*
       (home?1:gate((e+f.seed*17)%7.63,0,.67,2.98,4.12))*w.roam;

     const intent=home?.28:(!w.ambient?.11:cautious?-.106:bold?.175:.076);
     aim.multiplyScalar(interest*intent*clamp(1.32-course.length(),.3,1));
   }
 }
 if(!interest)aim.setScalar(0);
 gaze.lerp(aim,1-Math.exp(-dt*(interest?6.2:2.8)));
 if(home||w.ambient&&f.kind!==3)f.p.addScaledVector(gaze,home?.224:.165);
 course.add(gaze);
}
