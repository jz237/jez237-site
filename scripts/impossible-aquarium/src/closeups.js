// Keep the film's playhead where the visitor left it. These cameras
// watch the same reef as the film, with a separate live animal clock.
import {v,up,PI,clamp,smooth,mix} from './base.js';
import {plume} from './fan-current.js';
import {frame,director} from './film.js';
import {mealViews} from './forage.js';
import {offeringStart} from './sharing.js';
import {shoulder} from './crests.js';

import {clamTime} from './benthicClock.js';
import {tideViews} from './tidepools.js';
import {portraits} from './newcomers.js';
export const stations={...portraits,...tideViews,
 clam:clamTime,urchin:183.255,comb:459.26,
 surface:17.561,drop:shoulder.start+.082*shoulder.duration,
 copperband:106.6,goby:154.41,tang:188.3,cleaner:189.43,
 silver:56.46,black:326.81,yellow:179.5,glass:273.47,polyps:252.2,wall:15.78124,mantle:5.94,shelves:186.58,anemone:181.23,pair:187.968,torch:183.61,fan:15.891,lace:15.894,spirals:183.119,offering:offeringStart,...mealViews
};
// Position and point of interest in body lengths, then field of view,
// aperture and horizontal fit. A narrow display still sees the whole fish.
const lenses={
 silver:['silver',[.336,.087,1.085],[.021,.009,0],40,.446,1.45],
 copperband:['copper',[.265,.091,-1.283],[.011,.033,0],41,.917,1.37],
 tang:['tang',[.269,.147,1.154],[.031,.012,.0],39,.442,1.39],
 goby:['goby',[.744,.231,-.866],[.074,-.009,.019],40.43,.284,1.489],
 black:['black',[.227,.095,1.413],[.027,.002,0],40.3,.419,1.494],
 yellow:['lemon',[.361,.126,-1.277],[.034,.025,0],42,.58,1.31],
 glass:['tenant',[.269,.198,-1.106],[.03,-.003,0],42,.693,1.47]
};
function lens(pos,aim,fov,iris,fit,aspect){
 const span=Math.max(1,fit/aspect);
 const a=clamp(Math.atan(Math.tan(fov*PI/360)*span)*360/PI,22,116);
 return frame(pos,aim,a,iris,pos.distanceTo(aim));
}
const normal=v(...shoulder.direction).normalize();
const across=v().crossVectors(up,normal).normalize(),above=v().crossVectors(normal,across).normalize();
function rim(x,z,y){
 return normal.clone().multiplyScalar(6+x).addScaledVector(across,z).addScaledVector(above,y);
}

export function closeUp(app,id,direct,filmed=false){
 const {w}=app;
 if(!direct&&id==='drop'){
   // Enter a fraction before the next natural break on this shoulder.
   // Advancing the reef clock also keeps saved photographs reproducible.
   const phase=(stations.drop-app.e)%shoulder.cycle;
   app.e+=phase<0?phase+shoulder.cycle:phase;
 }
 const feed=id==='graze'||id==='probe';
 if(feed&&!direct){
   const {first,interval}=(id==='graze'?w.life.lemon:w.life.copper).browse.patch.table;
   const shift=(first-app.e)%interval;
   app.e+=shift<-.000001?shift+interval:shift;
 }
 // A repeatable angle on one of the larger fish's many trips.
 // Do not rewind the film when returning to this particular pass.
 if(id==='offering'&&!filmed)app.e=offeringStart;
 if(id==='clam'&&!filmed)app.e=clamTime;
 if(id==='comb'&&!filmed)app.e=1349.25;
 let start=app.e;
 const dry=id==='surface'||id==='drop';
 const fixed=id==='polyps'||id==='cleaner';
 let subject,eye,look,centre,heading;
 function view(aspect,e,dt,reduced){
   const elapsed=e-start;
   if(Object.hasOwn(tideViews,id))return w.pools.view(id,aspect,e);
   if(Object.hasOwn(portraits,id))return w.arrivals.view(id,aspect,e);
   if(id==='surface'){
     return lens(v(3.04,-2.747,20.81),v(0,-.183,0),43.5,0,.91,aspect);
   }
   if(id==='drop')return lens(rim(.79,-2.104,.092),rim(.379,0,.015),37,.216,.959,aspect);
   // Across the channel, the two plate corals make the west wall
   // easy to recognise. The closer cameras stay outside the moving tips.
   if(id==='wall')return lens(v(1.36,-.0314,.0081),v(-.6916,-1.582,-.4347),64,.042,.612,aspect);
   if(id==='comb')return lens(...w.jellies.view(e,.696),aspect);
   if(id==='clam'||id==='urchin')return lens(...w.benthos.view(id,id==='clam'?.786:.657),aspect);
   if(id==='mantle')return w.doris.watch(e,aspect);
   if(id==='lace'){
     // Match the branch's travel with the lens. The two plates across
     // the channel stay visible between neighbouring arms.
     const slide=reduced?.81:mix(.288,1.,smooth(-.56,13.52,elapsed));
     const home=plume(v(),w.U);
     const pulse=w.U.frill.value.elements[4];
     const aim=home.clone().add(v(.00493-.00219*pulse,.00102,-.00047));
     const pos=home.add(v(.02576-.00635*slide,.01344-.00547*slide,.00718-.00421*slide));
     const pose=lens(pos,aim,34.16,.463,.973,aspect);
     pose.focus*=.975;
     return pose;
   }
   if(id==='shelves'){
     // Cross five millimetres of the rose shelf, following the mouths
     // between ridges. Let a finger interrupt the shot at any point.
     const slide=reduced?1.:smooth(-.93,10.739,elapsed);
     const pos=v(-.2579209,-1.00953531-.0013*slide,-.45112348+.0054*slide);
     const aim=v(-.2358913,-1.00136266-.0013*slide,-.44610615+.003*slide);
     const pose=lens(pos,aim,40,.537,.877,aspect);
     pose.focus*=.89-.037*slide;
     return pose;
   }
   if(id==='torch')return lens(v(-.129,-.617,.132),v(-.471,-.731,.004),46,.123,1.052,aspect);
   if(id==='offering'){
     const {frame,pair,meal:{state}}=w.hosts;
     const whole=frame(v(),.028,-.038,.883),disc=frame(v(),0,0,.234);
     if(reduced||elapsed>10.6||w.U.day.value<.521)return lens(whole,disc,48.9,.091,1.034,aspect);
     // Look across the jaw on approach, then slide towards the
     // shoulder of the host so the fish does not hide the handover.
     const turn=filmed?smooth(1.369,3.716,elapsed):smooth(1.672,3.581,elapsed);
     const wide=smooth(4.747,10.6,elapsed);
     const track=1.-smooth(-.45,2.814,elapsed);
     const pos=frame(v(),mix(.227,-.046,turn)+.016*track,mix(-.134,-.093,turn)+.005*track,
         mix(.493,.544,turn)+.013*track).lerp(whole,wide);
     const follow=smooth(.241,1.52,elapsed);
     const release=smooth(2.567,3.766,elapsed);
     const aim=pair[0].p.clone().lerp(state.tip,mix(.223,.597,follow))
       .lerp(frame(v(),.135,.105,.37),.114*follow)
       .lerp(frame(v(),.065,.071,.247),release).lerp(disc,wide);
     const d=pos.distanceTo(aim);
     const height=mix(mix(.098,.071,follow),.069,release);
     const pose=lens(pos,aim,mix(Math.atan(height/d)*360/PI,48.9,wide),
       mix(.182,.091,wide),mix(1.389,1.034,wide),aspect);
     const focus=state.food.visible?pos.distanceTo(state.food.position):d;
     pose.focus=mix(d,focus,.774*follow*(1.-smooth(3.943,5.161,elapsed)));
     return pose;
   }
   if(id==='anemone'||id==='pair'){
     const {frame}=w.hosts;
     if(id==='anemone'||reduced)return lens(frame(v(),.028,-.038,.883),frame(v(),.0,.0,.234),48.9,.091,1.034,aspect);
     // Track the larger fish with a short delay. The turn of the
     // camera is gentler than the changes in the fish's own bearing.
     const fish=w.hosts.pair[0],home=frame(v(),.0,.067,.318);
     if(!centre)centre=fish.p.clone();
     centre.lerp(fish.p,1.-Math.exp(-dt*5.74));
     const aim=home.clone().lerp(centre,.907);
     const offset=centre.clone().sub(home);
     const pos=frame(v(),.019,-.089,.69).addScaledVector(offset,.394);
     const pose=lens(pos,aim,29.81,.169,1.611,aspect);
     pose.focus=mix(pose.focus,pos.distanceTo(fish.p),.61);
     return pose;
   }
   if(id==='spirals'){
     // Look just over the lip of the honeycomb coral, with the two
     // nearer worms in sharp focus and the far edge of the reef behind.
     const eye=v(-0.613739,-2.609697,-1.03825),aim=v(-0.557356,-2.703122,-0.991775);
     const pose=lens(eye,aim,49.71,.531,1.264,aspect);
     const {bases}=w.garden.spirals.colonies[1];
     pose.focus=.5*(eye.distanceTo(bases[1].centre)+eye.distanceTo(bases[2].centre));
     return pose;
   }
   if(id==='fan')return lens(v(1.38,-.118,.012),v(1.193,-.18,-.221),51,.182,1.14,aspect);
   if(feed){
     const copper=id==='probe',fish=copper?w.life.copper:w.life.lemon;
     const {centre,across,high,N,dir}=fish.browse.patch;
     const target=centre.clone().addScaledVector(dir,copper?-.094:-.077).addScaledVector(high,copper?.053:.071);
     const p=target.clone().addScaledVector(across,copper?.324:.356)
       .addScaledVector(N,copper?.122:.14).addScaledVector(high,.039);
     const pose=lens(p,target,copper?42.43:44.63,.269,1.326,aspect);
     pose.focus=mix(p.distanceTo(centre),pose.focus,.718);
     return pose;
   }
   if(fixed){
     const shrimp=id==='cleaner';
     const pose=director(w,shrimp?stations.cleaner:259.4,1.68);
     if(shrimp&&w.moult>=0){
       const cast=w.station.cast.husk;
       const aim=w.station.cleaner.p.clone();
       if(cast.visible)aim.lerp(cast.position,.46);
       pose.aim.lerp(aim,.95);
       pose.pos.lerp(pose.aim,.118*smooth(0,7,elapsed));
       pose.iris=.163;
     }else if(shrimp)pose.aim.lerp(w.station.cleaner.p,.356);
     return lens(pose.pos,pose.aim,pose.fov*(shrimp?1.082:1.113),shrimp?pose.iris:.831,shrimp?1.32:.94,aspect);
   }
   const [key,from,towards,fov,iris,fit]=lenses[id];
   if(!subject){
     subject=w.life[key]||w.station[key];
     const scale=subject.size??subject.root.scale.x;
     centre=subject.p.clone();heading=subject.q.clone();
     eye=v(...from).multiplyScalar(scale);look=v(...towards).multiplyScalar(scale);
   }
   // Follow the mean position only. The animal can breathe and dip its
   // head without dragging the whole gallery up and down with it.
   const amount=1-Math.exp(-dt*(id==='goby'?3.214:1.39));
   centre.lerp(subject.p,amount);
   if(id==='black'){
     // Follow the broadside of the fish, staying slightly ahead of
     // its centre of mass on long traverses.
     centre.lerp(subject.p,1-Math.exp(-dt*4.3));
     heading.slerp(subject.q,1-Math.exp(-dt*2.59));
   }
   const gain=reduced?0:smooth(.0,4.,elapsed);
   const arc=gain*(.164*Math.sin(.157*elapsed)+.089*Math.sin(.23*elapsed));
   const pos=eye.clone().applyQuaternion(heading).applyAxisAngle(up,arc).add(centre);
   const aim=look.clone().applyQuaternion(heading).add(centre);
   return lens(pos,aim,fov,iris,fit,aspect);
 }
 // Keep the lens over one patch through the complete withdrawal and
 // recovery. The shrimp returns to the open colony after the shadow.
 function cue(e){return id==='polyps'?Math.min(273.86,stations.polyps+e-start):stations[id]}
 return {id,start,view,cue,dry,perch:!dry,begin(e){start=e;centre=heading=subject=undefined}};
}
