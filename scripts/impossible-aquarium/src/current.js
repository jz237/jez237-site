// Same field as current() in light.js. Water curls around the two piers.
import {v,smooth,gate} from './base.js';
import {Quaternion} from 'three';
export function tide(out,p,t,turn){
 const a=p.z*1.63+p.y*.73+t*.64,b=p.x*1.77-p.z*1.19+t*.91;
 const x=p.x+2,z=p.z-.4,r=p.x-2.1,s=p.z+.9;
 const l=.7*Math.sin(t*.45+.6)/(.75+x*x+z*z),h=.57*Math.cos(t*.37)/(.42+r*r+s*s);
 return out.set(.52-.96*turn+.16*Math.sin(a)-z*l+s*h,.095*Math.cos(a+b*.26),.16*Math.sin(b)+.14*Math.cos(a*.72)+x*l-r*h);
}
const flow=v(),target=v(),local=v(),inverse=new Quaternion();
export function slipstream(w,f,e,course,free){
 tide(flow,f.p,e,w.U.surge.value);
 const response=.031*free*(.7+.62*f.seed);
 // Hold the nose slightly up-current, allowing some bodily drift.
 course.addScaledVector(flow,-response);
 f.p.addScaledVector(flow,.029*free);
}
export function notice(w,e,dt,snap){
 const food=w.hosts.meal.state.food;
 for(const f of w.arrivals.responders){
   const u=f.uniforms,look=u.fixation.value;
   const reach=.31+f.size*1.92;
   let closest=reach*reach,which=null;
   if(!snap){
     for(const other of w.arrivals.responders){
       if(f===other||other.hidden||!other.root.visible)continue;
       const d=f.p.distanceToSquared(other.p);
       if(d<closest){which=other.p;closest=d}
     }
     if(food.visible&&f.p.distanceToSquared(food.position)<.61)which=food.position;
     const camera=w.camera.position;
     if(f.p.distanceToSquared(camera)<closest*.72&&Math.sin(e*1.16+f.seed*43)>.13)which=camera;
   }
   // Keep a short fixation through crossing paths. A food particle or
   // a much closer neighbour can interrupt it immediately.
   if(snap){f.watching=null;f.holdGaze=0}
   else if(f.watching&&e<f.holdGaze&&which!==food.position&&
     f.p.distanceToSquared(f.watching)<Math.min(reach*reach,closest*1.52))which=f.watching;
   if(which!==f.watching){
     f.watching=which;
     f.holdGaze=e+.158+.297*f.seed;
   }
   if(which){
     local.subVectors(which,f.p).normalize().applyQuaternion(inverse.copy(f.q).invert());
     target.copy(local).multiplyScalar(smooth(-.74,-.04,local.x));
   }else target.setScalar(0);
   if(f.browse?.info.weight>.2||f.kind===3&&w.U.scoop.value.x>.28)target.set(.54,-.83,0);
   if(snap)look.setScalar(0);
   else look.lerp(target,1-Math.exp(-dt*(which?18:5)));
 }
}

export function clinic(e){
 // The regal passes the ledge once per circuit. On alternate passes
 // it pauses beside the sponges and holds its right gill open.
 return (e+16.1+10)%154.68;
}
export function burst(e){return gate(e%173,51,56,69,78)}
export function bedTime(e){return (e+21)%192}
// A travelling plankton patch and a short escape cascade. Keep the
// two clocks incommensurate with both daylight and the ordinary shoal.
export function planktonRun(e){return (e+83)%1877}
export function eventScore(key,e){
 // Score the upcoming visit, including time to turn into the shot.
 if(key==='pass'||key==='blue')return 13*gate(planktonRun(e+12),0,3,20,27);
 if(key==='moray')return 3.6*gate((e+12)%311,2,6,17,21);
 if(key==='shoal')return 3.8*gate((e+11)%173,51,56,69,78);
 if(key==='cleaner')return 6*gate(clinic(e+15),.1,3,16,20);
 if(key==='offering'||key==='pair')return 4*gate(bedTime(e+15),7,10,23,30);
 return 0;
}
