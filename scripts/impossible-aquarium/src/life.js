import {silverLane,lanesAhead} from './lanes.js';
import * as T from 'three';
import {inwardBound} from './surface.js';
import {v,up,TAU,PI,forward,smooth,clamp,mix,rng,key,gate,damp} from './base.js';
import {anticipate,separate,neighbours,nextBit} from './school.js';
import {browsing} from './forage.js';
import {perch} from './perch.js';
import {aimAt,bedSite,rollAt,scoopAt,sit} from './scoop.js';
import {propel} from './spine.js';
import {slipstream,tide,clinic,burst,planktonRun} from './current.js';
import {attend,part} from './temperament.js';
import {steer,travel} from './swimming.js';
import {buildFish,fishBatch} from './fish.js';
import {bed} from './geology.js';

import {clamTime,overhang} from './benthicClock.js';
export const names=['Silverside','Copperband','Regal tang','Diamond watchman goby','Lyretail anthias','Blue chromis','Cardinalfish','Yellow tang','Flashlight fish','Red-and-black anemonefish','Black tang'];
const euler=new T.Euler(),rot=new T.Quaternion(),turn=v(),c=v();
export function face(out,dir,bank=0){
 const yaw=Math.atan2(-dir.z,dir.x),pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
 out.setFromEuler(euler.set(bank,yaw,pitch,'YZX'));return out;
}
export const copperTrack=[
 [41,-1.33,.61,2.05],[50,-.54,.04,2.59],[60,-.43,-.82,3.78],[67,.04,-.59,4.55],[72,.26,-.39,4.97],
 [78,.53,-.26,5.27],[84,.91,-.11,5.41],[87,.978,-.14,5.39],[89,.994,-.15,5.28],[91,1.003,-.12,5.18],
 [94,.865,-.13,5.057],[98,.67,-.39,4.92],[103,.34,-.66,4.335],[108,-.08,-.94,3.81],
 [114,-.576,-1.32,3.42],[118,-.839,-1.02,3.92],[122,-1.61,-.46,4.67],
 [126,-2.097,-.187,5.29],[129,-1.733,-.323,5.328],[132,-.982,-.811,4.89],
 [135,-.29,-1.45,3.81],[142,.54,-1.95,2.56],[147,.623,-2.12,1.76],[152,-.33,-1.81,1.52],[162,-1.9,-1.95,1.73]
];
export const tangVisit=[
 [135,-2.1,-1.91,-1.42],[144,-2.16,-2.29,.51],[151,-1.8,-2.46,1.46],[156,-1.03,-2.61,1.91],
 [162,-.18,-2.38,1.78],[169,.65,-2.53,1.55],[174,.981,-2.608,1.468],[179,1.137,-2.614,1.441],
 [187,1.162,-2.612,1.44],[197,1.157,-2.619,1.44],[203,1.174,-2.603,1.45],[205,1.265,-2.583,1.51],
 [209,1.51,-2.421,2.21],[215,2.041,-2.1,2.91],[223,3.18,-1.66,2.94],[231,4.26,-.82,1.98]
];
// A deliberate last pass across the channel. The tang arrives back at
// the underside of the cleaning shelf, even if the film has been paused.
const bedTime=[
 [364,2.361,1.431,1.12],[370,.528,1.216,1.661],[375,-.587,.421,1.984],
 [380,.244,-.397,2.187],[384,1.197,-.93,2.128],
 [388,1.777,-1.412,2.171],[391,2.019,-1.842,2.438],
 [394,1.743,-2.216,2.371],[397,1.453,-2.485,1.743],
 [401,1.495,-2.513,1.235],[406,1.563,-2.512,1.029]
];
const returnSwim=[[446,-2.93,.72,1.82],[456,-2.01,.94,2.77],[467,-1.18,1.41,3.64],[482,-.86,1.25,4.45],[490,.03,1.37,4.76],[497,1.02,1.54,4.37],[507,2.12,1.18,3.13],[522,1.75,.64,2.38]];
export const silverTrack=[
 [0,-.607,-5.737,.927],[2,-.406,-5.726,.946],[4,-.12,-5.74,.944],[7,.263,-5.71,.958],[10,.588,-5.59,1.25],
 [14,1.1,-5.32,1.866],[20,1.38,-4.648,3.213],[22.8,1.312,-4.201,3.614],[26,1.18,-3.42,3.89],[35,-.61,-2.38,3.97],
 [45,-2.21,-.85,3.38],[56,-1.33,.48,2.87],[64,.12,.84,2.47],[75,1.12,1.18,1.73]];
export const tailFlick=[
 [414,-1.8,.46,1.8],[430,-2.5,-1.62,1.95],[437,-2.46,-2.074,1.748],[441,-1.87,-2.021,1.79],
 [442.88,-1.49,-1.962,1.907],[443.53,-1.17,-1.798,1.975],[446,-.73,-1.46,1.878],
 [449,-.832,-1.059,1.303],[452,-1.31,-.479,1.167],[456,-1.684,.14,1.577],[463,-.989,1.45,2.75],[468,1.07,1.716,2.1]];
const goodbye=[[559,-2.4,-.05,2.87],[569,-1.739,-2.7,3.814],[573,-1.428,-3.916,3.837],[575,-1.361,-4.53,3.423],[577,-1.245,-4.841,2.946],[584,-.98,-5.43,1.519],[590,-.61,-5.71,1.1],[595,-.34,-5.74,.86],[598,.071,-5.737,.93],[600,.224,-5.702,.944]];
function wander(t,kind,seed){
 const a=t*.22+seed;
 if(kind===0)return v(3.45*Math.cos(a),2.16+.386*Math.sin(t*.31),3.27*Math.sin(a));
 if(kind===1){
   // Repeated visits to a small crevice, never the same pause twice.
   let d=t*.235+seed+.24*Math.sin(.27*t);
   return v(-1.67+1.18*Math.sin(d),-.54+.52*Math.cos(1.09*d)+.32*Math.sin(2.0*d),2.01+.92*Math.cos(d)+.18*Math.sin(t*.41));
 }
 if(kind===2)return v(1.56+1.38*Math.cos(.91*a),-.69+.76*Math.sin(.33*t+seed),2.32+.72*Math.sin(.91*a));
 if(kind===3){
   const {dig,rear}=scoopAt(t);
   const reach=.008*dig-.005*rear;
   const x=bedSite.x+.034*Math.cos(t*.279)-reach,z=bedSite.z+.022*Math.cos(t*.396+1.22);
   return v(x,0,z+aimAt(t)*reach);
 }
 if(kind===10){
   // A long pass across the outside shoulder. The two turns have a
   // different width so the fish can coast around the nearer outcrop.
   const u=(t-326.81)*.1318+.084*Math.sin(.237*t+.591);
   const x=-.15+3.27*Math.sin(u);
   const z=2.369+1.146*Math.cos(u)+.473*Math.sin(.0876*t+.612);
   const lift=.517+.469*Math.cos(.1119*t+.6)+.205*Math.sin(u*2.1+.46);
   return v(x,lift+.358*smooth(.3,1.32,2.03-z),z);
 }
 if(kind===7)return v(.18+2.98*Math.cos(t*.152+seed),.41+.71*Math.sin(t*.24+seed),2.05+.69*Math.cos(t*.241));
 return v(3.75*Math.cos(a),1.34+.4*Math.sin(t*.32+seed),3.61*Math.sin(a));
}
// Separate routes for unscripted daylight. The feeding stations use
// exposed grazed faces on opposite islands, outside the directed close-ups.
const feeding=[
 null,
 {surface:v(-2.514,-.678,.98),perch:v(-2.410,-.584,1.184),period:63.7,duration:6.8,phase:8.2,route:[
  [0,-2.41,-.584,1.184],[4,-2.41,-.584,1.184],[6.8,-2.41,-.584,1.184],
  [10,-2.33,-.41,1.51],[14,-2.67,-.14,2.31],[20,-1.91,.15,3.43],[26,-.7,-.28,3.76],
  [32,.36,-.79,2.921],[40,.521,-1.42,1.49],[46,-.73,-.72,1.776],
  [53,-1.861,-.16,2.21],[59,-2.276,-.37,1.592],[63.7,-2.41,-.584,1.184]
 ]},
 {surface:v(.988,-2.066,1.596),perch:v(.857,-1.968,1.805),period:77.34,duration:8.36,phase:16.1,route:[
  [0,.857,-1.968,1.805],[4,.857,-1.968,1.805],[8.36,.857,-1.968,1.805],
  [13,.653,-1.566,2.2],[19,1.845,-1.264,3.027],[25,3.188,-.79,2.548],[31,3.627,-.31,.805],
  [38,2.939,.54,-.772],[44,1.161,.636,-1.24],[49,.127,.446,-.752],
  [57,-.264,-.451,.767],[66,.484,-1.242,2.486],[73,.713,-1.806,2.01],[77.34,.857,-1.968,1.805]
 ]},null,null,null,null,
 {surface:v(2.52,-.735,.54),perch:v(2.524,-.54,.638),period:83.66,duration:8.39,phase:7.64,route:[
  [0,2.524,-.54,.638],[4,2.524,-.54,.638],[8.39,2.524,-.54,.638],
  [12,2.622,-.26,.942],[18,3.09,.718,1.762],[22,2.758,.413,2.625],
  [27,1.06,.59,2.526],[33,-.464,.816,1.652],[41,-2.65,.38,2.376],
  [49,-2.599,1.071,2.145],[55,-1.165,.185,1.647],[61,.393,-.457,2.143],
  [67,1.98,.87,2.693],[74,2.41,.429,1.914],[80,2.485,-.179,1.019],[83.66,2.524,-.54,.638]
 ]}
];
function natural(w,fish,e,p){
 const {kind}=fish,dawn=w.U.day.value;
 const spot=feeding[kind];
 if(spot){
   const {perch,period,route,duration,phase}=spot;
   const elapsed=(e+phase)%period;
   const bite=gate(elapsed,0,.57,duration-.76,duration);
   const k=gate(elapsed,8.6,17.,period-9,period-1.42);
   p.set(...key(elapsed,route));
   p.y+=k*.195*Math.cos(.746*e);
   p.z+=k*.173*Math.cos(e*.416);
   // Slow at the ledge before the final approach to a particular stem.
   p.addScaledVector(c.subVectors(perch,spot.surface).normalize(),.039+.012*bite);
   p.x+=.014*bite*Math.sin(e*1.71);
 }
 if(kind===2&&w.ambient){
   const age=clinic(e);
   const hold=gate(age,1,6,16.4,21.5)*smooth(.6,.91,dawn);
   if(hold>0)p.lerp(c.set(1.16+.007*Math.cos(e),-2.615+.006*Math.sin(1.4*e),1.44),hold);
 }
 if(kind===7||kind===10||spot){
   const tuck=1-smooth(.078,.518,dawn);
   if(tuck>0){
     p.lerp(kind===1?v(-2.14,-2.51,-.76):kind===2?v(1.563,-2.512,1.029):kind===10?v(-2.35,-.65,2.65):v(-1.73,-2.21,.349),tuck);
     if(kind===2)p.z+=4.9*tuck*(1.-tuck);
   }
 }
 return p;
}
export function dig(w,p,e,dir){
 const az=aimAt(e),k=1/Math.hypot(1,az);
 const lip=w.reef.sandSkin(p.x-.113*k,p.z+.113*k*az);
 const {dig:feed,rear}=scoopAt(e);
 const tail=w.reef.sandSkin(p.x+.063*k,p.z-.063*k*az);
 const survey=.956*(lip-tail)/.176+.046+.068*rear+.014*Math.sin(1.924*e);
 return dir.set(-k,mix(survey,(lip-.0032-p.y)/.111,feed),az*k);
}
export function watchman(w,e){
 return storyPos(w,w.life.goby,e,e);
}
function storyPos(w,fish,t,e){
 const {kind,seed}=fish;
 // In the yellow tang's portrait it holds a place in the current.
 // Preserve the approach heading in the two look-ahead samples. The
 // full route takes over again as the observer leaves the study.
 const held=kind===7&&w.yellowPerch!=null;
 const at=held?w.yellowPerch+(t-w.U.film.value)+.116*Math.sin(e*.57)+.089*Math.sin(e*.33):e;
 let p=wander(at,kind,seed*TAU);
 if(kind===10&&w.benthos&&Math.abs(w.U.film.value-clamTime)<.0001)overhang(p,w.benthos.light,e);
 if(kind===0){
   if(t<74)p.lerp(v(...key(t,silverTrack)),1.-smooth(58,74,t));
   if(t>414&&t<468&&!fish.young)p.lerp(v(...key(t,tailFlick)),gate(t,414,435,456,468));
   if(t>559){
     p.lerp(v(...key(t,goodbye)),smooth(559,570,t));
     if(t<570)p.y+=1.63*gate(t,559,562.73,563.56,570);
   }
   if(t>=600&&w.finalSwim!==undefined){
     const elapsed=Math.max(0,e-w.finalSwim);
     let theta=elapsed*.217;
     p.x+=.691*Math.sin(theta);p.y+=.064*Math.sin(theta*1.78);
     p.z+=.263*(Math.cos(theta)-1.);
   }
   if(fish.young){p.add(v(-.367,-.076,.041));
     // Take the upper channel over the spurs. It has room for a long
     // horizontal escape arc without a collision correction.
     p.y+=.532*gate(t,51,73,403,428);p.x+=.036*Math.sin(e*1.92);p.y+=.031*Math.sin(e*1.73)}
 }else if(kind===1){
   const follow=gate(t,40,54,143,160);
   if(follow>0)p.lerp(v(...key(t,copperTrack)),follow);
   const sparks=gate(t,446,457,506,522);
   if(sparks>0)p.lerp(v(...key(t,returnSwim)),sparks);
 }else if(kind===2){
   const clean=gate(t,134,145,220,231);
   if(clean>0){
     p.lerp(v(...key(t,tangVisit)),clean);
     p.z+=.863*gate(t,134,139,141,145);
   }
 }
 if(!fish.young&&kind!==3&&kind!==0){
   const rest=Math.max(gate(t,382+5*seed,406+3*seed,442,461),gate(t,500,516,542,558));
   if(rest>0){
     p.lerp(kind===1?v(-2.14,-2.51,-.76):kind===2?v(1.563,-2.512,1.029):kind===10?v(-2.35,-.65,2.65):v(-1.73,-2.21,.349),rest);
     if(kind===2)p.z+=4.9*rest*(1.-rest);
     if(kind===1&&t>=500)p.z+=3.92*rest*(1.-rest);
   }
 }
 if(kind===2&&t>364&&t<411)p.lerp(v(...key(t,bedTime)),gate(t,364,376,406,411));
 if(kind===3){
   const x=p.x,z=p.z;
   const {dig,rear}=scoopAt(e);
   return p.set(x,w.reef.sandSkin(x,z)+.0203+.0012*(1-dig)+.0011*rear,z);
 }
 if(fish.young&&t>=30&&t<52){
   p.lerp(wander(e,0,2).multiplyScalar(.934),1-smooth(30,52,t));
   p.y+=1.43*gate(t,30,35.81,39.97,49);
 }
 if(w.roam>0&&!(kind===0&&(t<30||t>=574))){
   const wild=natural(w,fish,e,wander(e,kind,seed*TAU));
   if(fish.young){
     wild.multiplyScalar(.87);
     wild.y+=.704;
   }
   p.lerp(wild,w.roam);
 }
 const still=kind===2?gate(t,173,179,203,208):0;
 const amplitude=(kind===0?.011:.023)*(1.-.72*still)*(1.-.47*w.roam);
 p.y+=amplitude*(Math.sin(e*1.28+seed)+.49*Math.sin(e*1.94+1.));
 p.z+=amplitude*.44*Math.sin(.91*e+.31);
 return p;
}
export function projectToWater(p,eye,out=v()){
 const d=eye.length();if(d<=6)return out.copy(p);
 const k=6/d,z=p.dot(eye)/d,x=Math.sqrt(Math.max(.0,p.lengthSq()-z*z));
 if(x<.00001)return out.copy(p);
 const inv=1./mix(1,1.333,smooth(0,.64,d-6));
 let h=x/Math.max(.001,6*inv+z*(1.-inv-k));
 const r=Math.max(0,h-.77);h=Math.min(.999,h-r+r/(1+4.32*r));
 const l=p.distanceTo(eye);
 h=mix(x/l/k,h,.94*smooth(0,1.2,d-6)*(1.-.88*smooth(5.06,5.87,p.length())));
 const s=h*k;
 return out.copy(p).addScaledVector(eye,-z/d).multiplyScalar(l*s/x).addScaledVector(eye,1.-l*Math.sqrt(Math.max(0,1.-s*s))/d);
}


// Repel the body from the sampled limestone SDF, neighbouring colonies and the surface.
// A second pass accounts for the nose when an animal leans in to feed.
const flow=v(),push=v(),dir=v(),look=v(),home=v(),now=v(),goal=v(),bias=v(),rollQ=new T.Quaternion();
const westDen=v(-2.84,-2.61,2.17);
export function clearOfReef(w,p,r,flowers=true,approach=true){
 if(p.distanceToSquared(westDen)<(.37+r)**2){
   p.addScaledVector(push.subVectors(p,westDen).normalize(),.371+r-p.distanceTo(westDen));
 }
 if(p.x< -1.71&&p.y<-.16&&w.benthos){
   for(const {centre,radius} of w.benthos.obstacles){
      const reach=radius+r*.94;
      const d=p.distanceToSquared(centre);
      if(d<reach*reach)p.addScaledVector(push.subVectors(p,centre),reach/Math.sqrt(Math.max(1e-8,d))-1.);
   }
 }
 if(p.y<2.48){
   const D=w.reef.distance(p.x,p.y,p.z);
   if(D<r)p.addScaledVector(w.reef.normal(p.x,p.y,p.z),r-D);
   if(flowers){
     const {items,footprints}=w.plants;
     // Once pushed by a colony the new location may belong to another
     // bin. Resume the ordered scan immediately after that contact.
     let local=r<=.32&&footprints?footprints[(Math.floor(p.x)&15)|((Math.floor(p.z)&15)<<4)]:null;
     for(let j=0;j<(local||items).length;j++){
       const i=local?local[j]:j,item=items[i],range=item.r*.87+r*.87;
       const d=p.distanceToSquared(item.center);
       if(d>=range*range)continue;
       p.addScaledVector(push.subVectors(p,item.center),range/Math.max(.0001,Math.sqrt(d))-1);
       j=i;local=null;
     }
   }
   if(w.garden&&flowers&&D<r+.558){
     const pad=.87*r;
     const gap=w.garden.room(p,pad,push);
     if(gap<pad)p.addScaledVector(push,pad-gap);
   }
   p.y=Math.max(p.y,bed(p.x,p.z)+r);
   // Re-project after a coral has displaced a swimmer toward limestone.
   for(let j=0;j<3;j++){
     let gap=w.reef.distance(p.x,p.y,p.z);if(gap>=r*.99)break;
     let n=w.reef.normal(p.x,p.y,p.z);
     if(n.lengthSq()<.5)n.copy(up);
     p.addScaledVector(n,r-gap+.003);
   }
 }
 // Swim below the deepest possible trough. The small cushion near
 // the edge blends into the normal approach to avoid a sharp turn.
 const len=p.length();
 if(len>5.2){
   const edge=5.979-inwardBound(p.y/len)-r*1.132;
   // Only the waypoint needs easing. Reapplying it to the body on
   // every pass of the neighbour solver made fish recoil at the rim.
   if(approach&&len>edge-.153)p.setLength(edge-.153*Math.exp(-(len-edge+.153)/.153));
   else if(len>edge)p.setLength(edge);
 }
 return p;
}
function constrain(w,p,r){return clearOfReef(w,p,r,true,false)}
function locate(w,fish,t,e){
 const p=storyPos(w,fish,t,e);
 if(fish.kind===0&&(t<30||t>=568)){
   if(fish.young&&t<30)return wander(e,0,2).multiplyScalar(.934);
   return p.clampLength(0,5.904);
 }
 if(fish.kind===3)return p;
 return clearOfReef(w,p,fish.size*.435);
}
function startle(f,p,force){
 let dist=f.p.distanceTo(p),range=1.16+2.05*force;
 if(dist<range){
   const h=.21+.97*force;
   f.urge.addScaledVector(dir.subVectors(f.p,p).normalize(),h*(1-dist/range)).clampLength(0,1.44);
   f.urge.y+=.029;
 }
}
function spring(f,dt){
 const fade=Math.exp(-dt*2.6);
 f.offset.addScaledVector(f.urge,dt).multiplyScalar(Math.exp(-dt*.71));
 f.urge.multiplyScalar(fade);
}
export function residents(w){
 const R=rng(123),actors=[];
 function add(kind,size,seed){
   const f=buildFish(w.fauna,w.U,kind,size,seed);
   f.p=f.root.position;f.q=f.root.quaternion;f.name=names[kind];f.heading=v(1);f.urge=v();f.offset=v();
   f.vel=v();f.phase=seed*TAU;f.paddle=seed*36.87;f.wiggle=0;
   actors.push(f);return f;
 }
 const silver=add(0,.433,.21),copper=add(1,.486,.67),tang=add(2,.503,.43),goby=add(3,.236,.34),lemon=add(7,.376,.91);
 const young=add(0,.171,.91);young.young=true;
 const black=add(10,.496,.586);
 for(const f of actors)if(feeding[f.kind])f.browse=browsing(w,f,feeding[f.kind]);
 const groups=[];
 function school(kind,N,area){
   const batch=fishBatch(w.fauna,w.U,kind,N);
   const swimmers=Array.from({length:N},(_,i)=>{
     let wing=R()*TAU,tier=R()**.61;
     const size=R(.123,.217)*(kind===8?1.16:kind===6?.842:kind===0?1.062:.766);
     const f={i,kind,size,name:names[kind],p:v(),q:new T.Quaternion(),heading:v(1),seed:R(),vel:v(),phase:0,thrust:0,hold:0,steering:0,
       target:v(),urge:v(),offset:v(),lag:R(.014,.414),dl:R(-1,1),h:Math.sin(wing)*tier,w:Math.cos(wing)*tier};
     return f;
   });
   groups.push({swimmers,area,...batch,kind,grid:N>=96?neighbours(N):null});
 }
 school(0,w.mobile?164:259);
 school(4,19,[-2.23,1.05,1.65]);
 school(4,17,[1.129,.227,-.679]);
 school(5,21,[1.77,-.742,1.636]);
 school(5,16,[-1.936,-1.69,1.782]);
 school(6,11,[-1.819,-2.277,-.933]);
 school(8,14);
 // Keep previously shared fish indices in their original order.
 const all=actors.slice(0,-1).concat(...groups.map(g=>g.swimmers),black);
 const eddy=v(),run=new T.Matrix4(),scale=v(),tmpHeading=v(),start=v(),nv=v(),sep=v();
 // A moving water-space spine with fixed individual lanes. Fish aim at a small patch
 // ahead of the spine, sample nearby flockmates and turn with different latencies.
 let tracks;
 const rhythm=v();
 function shoalPoint(out,f,t,e,group){
   const {h,w:side,seed,dl,kind}=f;
   let d=e-f.lag;
   if(kind===0){
     if(!tracks?.sample(out,f.i,e))silverLane(out,f,e,smooth);
     if(t>300&&t<380&&w.roam<1){
       const k=gate(t,301,317,366,378)*(1-w.roam);
       let z=t+dl*(3.21-1.29*gate(t,313.5,318,322,327)-.844*gate(t,326,330,337,344))-f.lag;
       const inside=f.i%7<4;
       const path=key(z,inside?arch:around);
       const narrow=gate(z,320,327,339,346),fork=gate(z,312,315,323,327);
       home.set(...path);
       home.y+=h*(.83-.39*narrow-.326*fork);
       // Divert the inside files before the lip of the den. The broad
       // exit reopens only after they have cleared the urchin.
       const exit=inside?gate(z,332.33,335.69,337.79,341.41):0;
       home.x+=side*(.87-.4*narrow-.38*fork-.168*exit)+.442*exit;
       home.z+=seed*.37-.36*fork*side;
       out.lerp(home,k);
       // As the two streams reunite the heavier fish in the bottom
       // ranks still need room to clear the new fingers on the spur.
       const reef=1-smooth(.452,1.29,Math.hypot(out.x+2.56,out.z+.842));
       out.y+=gate(t,358,364,373,379)*reef*.894*(1-smooth(1.681,2.72,out.y));
     }
     if(t>488&&t<556&&w.roam<1){
       const k=gate(t,488,502,543,556)*(1-w.roam);
       let at=t+dl*4.63-f.lag;
       home.set(...key(at,highWater));
       home.x+=.41*side;
       home.y+=h*.61+.12*Math.cos(d*2.+seed*4.6);
       home.z+=side*.96+.31*Math.sin(at*.93);
       out.lerp(home,k);
     }
   }else if(kind===8){
     // A shoal of splitfins feeds up the sand channel after dusk.
     const u=.213*d+dl*.37+side*.067;
     const open=wU.moon.value;
     const jolt=.019*Math.sin(d*2.24+seed*37);
     if(w.subject==='lanterns'){
       // Spread along the open channel. The near file makes a slow
       // broadside pass before turning away to feed in the current.
       const t=d*.463+seed*6.28+.11*Math.sin(d*.84+dl*5);
       // Staggered lunges toward one moving patch of food.
       const hunt=gate((e+dl*.47+seed*.39)%10.73,2.17,3.55,4.03,6.42);
       const reach=.396+.121*h;
       out.set(.074+reach*Math.sin(t)+.11*side,
         -2.24+.239*h+.092*Math.sin(1.21*t+side)+jolt,
         2.22+.263*Math.cos(t)+.198*dl);
       out.x+=hunt*(.17*Math.cos(e*.741)-out.x*.43);
       out.y+=hunt*(.12+.036*side);
       out.z+=hunt*(.09+.067*Math.sin(e*.75));
       return;
     }
     // Swim the channel between the two fans. Narrow the formation at
     // the outcrop, then spread again above the sand as the tide changes.
     const z=.979+1.446*Math.cos(u)+.124*side-.094*(1-open);
     const widen=smooth(.732,1.947,z);
     const flank=(.142+.166*widen)*Math.sin(u)+(.144+.138*widen)*side;
     const center=.486-.14*smooth(-.26,.577,z)-.312*widen;
     const x=center+flank+.021*Math.cos(2.24*d+seed*37);
     const pinch=gate(z,.347,.66,.934,1.471);
     out.set(mix(x,.34+.205*Math.tanh((x-.34)*4.37),pinch),
             -2.17+.287*Math.cos(u*1.27)+.412*h+jolt+.062*Math.sin(e*.758+seed*48.)-.426*(1-open),z);
   }else{
     const s=kind===4?(group.area[0]<0?1.03:.699):kind===6?.591:.446;
     const u=d*(.67+seed*.17)+dl*2.84+side;
     const [x,y,z]=group.area;
     const energy=kind===6?1-wU.day.value:wU.day.value;
     const a=s*(.423+.577*energy);
     out.set(x+a*(.9*Math.cos(u)+.34*side),y+a*(.62*h+.22*Math.sin(u*2.01)+.21*Math.sin(.3*d)),z+a*(.49*Math.sin(u)+.43*side));
     if(w.ambient&&(kind===4||kind===5)){
       // Each pass has a different initiator. A neighbour rises slightly
       // later. The two lanes of chromis part and rejoin in their own time.
       const period=kind===4?34.2:27.6;
       const age=e+period*group.swimmers.length+(x>0?11.7:4);
       const tick=Math.floor(age/period),phase=age-tick*period;
       const rank=(f.i+group.swimmers.length-tick%group.swimmers.length)%group.swimmers.length;
       if(kind===4&&rank<2){
         const p=phase-.58*rank;
         const ride=gate(p,4,6.4,7.3,10.9)*energy;
         out.y+=ride*(.37-.14*rank);
         out.x+=ride*.124*Math.sin(1.97*p+rank);
         out.z+=ride*.126*Math.cos(1.97*p+rank);
       }else if(kind===5){
         const peel=gate(phase-f.lag-1.24*dl,3,6.2,8.14,13)*energy;
         out.x+=peel*.179*Math.tanh(side*5);
         out.y+=peel*(.079*h-.07);out.z+=peel*.098*dl;
       }
     }
     if(w.ambient&&kind===4&&x<0){
       const forage=burst(e)*energy;
       const bite=gate((e+seed*31.)%3.43,0,.55,.68,1.85);
       const h=forage*(.31+.46*bite);
       out.x+=(x+.18+.11*Math.sin(5*u)-out.x)*h;
       out.z+=(z+.17+.14*Math.cos(3*u)-out.z)*h;
       out.y+=(y+.12+.15*Math.sin(e*1.73+dl)-out.y)*h;
     }
     if(kind===6){
       // The cardinalfish follow the wall around its southern end.
       out.x+=1.121*smooth(.591,.982,energy)-.214*Math.sin(PI*energy);
       out.z+=2.561*energy+.087*Math.sin(PI*energy);out.y+=.092*Math.sin(energy*PI)-.088*energy;
     }else{
       const down=1-energy;
       if(kind===4&&x>0){out.z-=.281*down;out.y-=.946*down}
       else if(kind===5&&x>0){out.x-=.193*down;out.z+=.11*down;out.y-=.67*down}
       else if(kind===5){out.x-=.251*down;out.z-=.27*down;out.y-=.807*down}
       else out.y-=.59*down;
     }
   }
   if(kind!==0||!tracks?.sway(out,f.i,e)){
     out.y+=.026*Math.sin(d*2.15+seed*55.);
     out.x+=.059*Math.cos(d*1.52+seed*28.);
   }
   if(kind===0)w.encounters?.ray.yieldToRay(out,f.lag*.21);
   return clearOfReef(w,out,f.size*.48);
 }
 const wU=w.U;
 function flock(group,t,e,dt,snap,live,interpolate=false){
   const {swimmers,kind,body,info,uniforms,stroke,matrices,grid}=group;
   if(kind===0){
     if(!snap&&(w.ambient||w.touring)&&tracks===undefined)tracks=lanesAhead(swimmers);
     tracks?.advance(e,!snap&&!!(w.ambient||w.touring));
   }
   if(kind===8){
     const active=wU.moon.value>.003;
     if(active&&!body.visible)snap=true;
     body.visible=group.fins.visible=active;
     for(const f of swimmers)f.hidden=!active;
     if(!active)return;
   }
   let pairs=kind===0&&w.touring&&!snap?tracks?.nearby(e):null;
   const stride=(swimmers.length+31)>>5;
   const patchTime=w.ambient&&(kind===4||kind===5||kind===0)?planktonRun(e):100;
   uniforms.finPhase.value=e*(kind===0?10.1:12.3);
   for(const f of swimmers){
     shoalPoint(f.target,f,t,e,group);
     if(snap){f.p.copy(f.target);f.urge.setScalar(0);f.offset.setScalar(0)}
     grid?.update(f);
   }
   for(const f of swimmers){
     const {i,p,target,q,size,heading}=f;
     const predicted=kind===0&&tracks?.rhythm(rhythm,i,e);
     spring(f,dt);
     shoalPoint(start,f,t+(live?.074:0),e+.074,group);
     nv.subVectors(start,target).multiplyScalar(1/.074);
     let count=0;sep.setScalar(0);bias.setScalar(0);
     let alarm=0;
     if(w.ambient){
       nv.addScaledVector(tide(eddy,p,e,wU.surge.value),.038);
       const ray=w.encounters.ray;
       if(ray.fish.visible&&ray.center.y>p.y){
         const dx=p.x-ray.center.x,dz=p.z-ray.center.z;
         const shade=smooth(2.78,.2,dx*dx+.79*dz*dz);
         nv.y-=.39*shade;nv.x+=.33*shade*dx;
         // Pressure rises at the leading edge, then subsides as
         // the wings travel past. Each rank reacts at a different edge.
         const ripple=shade*(1.-shade)*(.74+.25*f.seed);
         nv.z+=ripple*dz*.42;
         nv.y-=.29*ripple;
         alarm=.54*shade+.68*ripple;
       }
       if(patchTime<36){
         const clock=patchTime-.39*p.x-.29*p.z-1.44*f.seed;
         if(kind!==0){
           const feed=gate(clock,2.,5.,17.,20.)*wU.day.value;
           const nip=gate((clock+4*f.seed)%2.74,.1,.36,.42,1.03);
           nv.y+=feed*(.26*nip-.049);
           nv.z+=feed*(.15*nip-.04);
         }
         const escape=gate(clock,21.,21.31,21.68,23.76);
         nv.x-=escape*.64;nv.y-=escape*.19;
         alarm=Math.max(alarm,escape);
       }
       // The night beam sweeps past each animal at a different time.
       if(wU.diveLight.value.w>0&&kind!==8){
         const beam=wU.diveLight.value;
         eddy.subVectors(p,w.camera.position);
         const depth=eddy.dot(beam);
         if(depth>0&&depth<2.4){
           eddy.addScaledVector(beam,-depth);
           const lit=smooth(.038+.036*depth*depth,.002,eddy.lengthSq());
           nv.addScaledVector(eddy,.81*lit);alarm=Math.max(alarm,.24*lit);
         }
       }
       const predator=w.pools.eel.group;
       if(predator.visible&&p.distanceToSquared(predator.position)<1.45){
         eddy.subVectors(p,predator.position);eddy.x-=.27;
         alarm=Math.max(alarm,smooth(.94,.22,eddy.length()));
         nv.addScaledVector(eddy.normalize(),alarm*.38);
       }
     }
     const countFish=swimmers.length,row=i*stride;
     for(let j=pairs?nextBit(pairs,row,0,countFish):grid?grid.next(p,0,countFish):0;
         j<countFish;
         j=pairs?nextBit(pairs,row,j+1,countFish):grid?grid.next(p,j+1,countFish):j+1){
       let other=swimmers[j];
       if(j===i||Math.abs(other.p.x-p.x)>.47)continue;
       let l=p.distanceToSquared(other.p);if(l>.214)continue;
       if(l<.026){
         const m=Math.max(.001,Math.sqrt(l));
         sep.addScaledVector(push.subVectors(p,other.p),(.161-m)*5.15/m);
       }
       if(!snap&&l<.115)anticipate(f,other,sep);
       if(w.ambient)alarm=Math.max(alarm,(other.signal||0)*.72);
       bias.add(other.heading);count++;
     }
     if(!snap)for(const hero of w.life.portraits||actors){
       if(hero.root.visible&&p.distanceToSquared(hero.p)<.433)anticipate(f,hero,sep);
     }
     // A warning travels to the next rank on the following water step.
     // Each neighbour first dodges and then returns to its own lane.
     if(w.ambient){
       alarm=Math.max(alarm,smooth(.103,.44,f.urge.length()));
       const last=f.signal||0;
       f.warning=snap?0:damp(last,alarm,alarm>last?12+17*f.seed:3.6,dt);
       nv.y+=.185*f.warning;
       nv.x+=.241*(f.w<0?-1:1)*f.warning;
     }
     if(count&&kind===0){
       // A compressed school aligns more closely. Stragglers accelerate
       // towards their own lane instead of snapping to a flock centre.
       nv.lerp(bias.setLength(nv.length()),.149+.172*smooth(1,10,count));
     }
     nv.add(sep).addScaledVector(f.urge,.83);
     goal.addVectors(target,f.offset).sub(p);
     nv.addScaledVector(goal,4.15).clampLength(0,kind===0?2.34:1.4);
     if(kind===0||kind===4||kind===5)part(w,f,nv,dt,snap);
     if(w.ambient&&kind===0){
       // A rolling startle moves along the school, with the near file
       // turning first. No instant change of direction at the rear.
       const crest=predicted?clamp(rhythm.z,0,1):gate((e+17)%49.6-1.18*f.dl-f.lag,2,2.28,2.43,3.68);
       nv.x+=crest*.74;nv.y+=crest*.41;
       f.warning=Math.max(f.warning,crest);
     }
     if(kind!==0&&!snap){
       // Give the nose the first part of a tight reversal. Paired fins
       // can brake a fish or shuffle it a short distance backwards.
       const along=heading.dot(nv)/Math.max(.032,nv.length());
       const reverse=smooth(.42,-.725,along)*smooth(.065,.246,nv.length());
       nv.multiplyScalar(1.-reverse*(.421+.132*f.seed));
     }
     if(snap)f.vel.copy(nv);else {
       // A separation request is a steering cue. Both the rate of
       // acceleration and the time to reach the new course are finite.
       const rate=1-Math.exp(-dt/(.073+f.lag*.126));
       const limit=(kind===0?6.91:kind===4?3.67:2.91)+2.6*f.urge.length();
       goal.subVectors(nv,f.vel).multiplyScalar(rate).clampLength(0,limit*dt);
       p.addScaledVector(f.vel,dt).addScaledVector(goal,.5*dt);
       f.vel.add(goal);
       start.copy(p);
       constrain(w,p,size*.37);
       // A reaction from rock also removes the component of velocity
       // directed into it, allowing the swimmer to glide along the face.
       if(dt>.00001&&start.distanceToSquared(p)>1.e-10){
         goal.subVectors(p,start).multiplyScalar(.58/dt).clampLength(0,.334);
         if(goal.dot(f.vel)<0)f.vel.add(goal);
       }
     }
     grid?.update(f);
     const effort=clamp(f.vel.length()/Math.max(size*4.36,.53),0,1);
     // The target leads the centre of mass. A limited prediction
     // lets the head turn into the next stroke, ahead of the body.
     goal.subVectors(nv,f.vel).clampLength(0,.061+f.vel.length()*.684);
     dir.copy(f.vel).addScaledVector(goal,kind===0?.354:.638);
     const authority=smooth(.042,.143,dir.length());
     const steering=steer(f,dir,predicted?rhythm.x:.106*Math.sin(e*1.2+f.seed*21),dt,snap,authority);
     const yaw=dt?clamp(steering*.191/dt,-.924,.924):0;
     const flash=kind===0&&w.roam<1?(1-w.roam)*Math.exp(-(((t-348.30+f.dl*2.29-f.lag)/.65)**2)):0;
     const night=kind===0?gate(t,502,509,521,529)*(1-w.roam):0;
     let shine=night&&(.49+.51*Math.cos(t*1.735+f.dl*4.68+f.seed*.72));
     if(kind===8){
       const hunting=gate((e+f.dl*.47+f.seed*.39)%10.73,1.94,3.17,4.28,6.17);
       const cycle=e*(4.31+1.16*f.seed)+f.seed*37+.59*Math.sin(e*1.371+f.i)+.49*Math.cos(e*2.351+f.dl*9);
       const chase=.5+.5*Math.sin(e*.894+f.dl*1.33);
       const pulse=smooth(-.576,-.123,Math.sin(cycle)+.283*chase-.152+hunting*(.463*Math.sin(8.51*e+f.dl)+.187));
       const turn=1.-smooth(.22,.76,1.-heading.dot(tmpHeading.copy(f.vel).normalize()));
       shine=smooth(.04,.77,wU.moon.value)*pulse*(.09+.91*turn);
     }
     // Tiny hover corrections give way to bursts and coasting. Keep
     // phase continuous when neighbours scatter or rejoin the school.
     const cycle=e*(1.563+.426*f.seed)+5.31*f.h+f.seed*47.2;
     const burst=predicted?clamp(rhythm.y,0,1):smooth(-.726,.416,Math.sin(cycle)+.321*Math.sin(cycle*2.338));
     const slip=clamp((nv.lengthSq()-f.vel.lengthSq())/(.13+f.vel.lengthSq()),-.8,1);
     const kick=.091+(.158+.752*effort)*(.31+.69*burst)+.24*Math.abs(yaw)+.139*Math.max(0,slip);
     const rate=(kind===0?13.1:kind===8?11.39:kind===6?9.3:14.46)*(.861+.284*f.seed);
     const slow=Math.min(1,1-smooth(.061,.72,effort)+.46*Math.max(0,-slip));
     f.thrust=snap?kick:damp(f.thrust,kick,kick>f.thrust?13.6:6.7,dt);
     f.steering=snap?yaw:damp(f.steering,yaw,9.131,dt);
     f.hold=snap?slow:damp(f.hold,slow,6.17,dt);
     f.phase=snap?(e*rate+f.seed*73.16+.137*Math.sin(cycle))%TAU:
        (f.phase+dt*rate*(.386+.524*f.thrust+.778*effort+.288*burst))%TAU;
     if(pairs&&tracks.moved(f))pairs=null;
     info.setXYZ(i,f.seed,flash,shine);
     if(interpolate)continue;
     stroke.setXYZW(i,f.phase,f.thrust,f.hold,f.steering);
     rollQ.copy(q).multiply(rot.setFromAxisAngle(forward,flash*1.19));
     run.compose(p,rollQ,scale.setScalar(size));
     run.toArray(matrices,16*i);
   }
   if(w.ambient)for(const f of swimmers)f.signal=f.warning;
   separate(w,group,w.life.portraits||actors,constrain,snap,interpolate,pairs,tracks);
 }
 // Alternate the silverside solve and the small reef schools on
 // opposite half steps. Evaluate body and fin poses every display
 // frame. The splitfins retain their live light and pursuit timing.
 const swimStep=1/30,blendQ=new T.Quaternion(),blendP=v();
 for(const g of groups){
   if(g.kind===8)continue;
   g.clock=-1;
   g.former=g.swimmers.map(()=>({p:v(),q:new T.Quaternion(),stroke:new Float32Array(4)}));
 }
 function snapshot(g){
   const former=g.former;
   for(const f of g.swimmers){
     const saved=former[f.i];
     saved.p.copy(f.p);saved.q.copy(f.q);
     saved.stroke[0]=f.phase;saved.stroke[1]=f.thrust;
     saved.stroke[2]=f.hold;saved.stroke[3]=f.steering;
   }
 }
 function schoolStep(g,t,e,dt,snap,live,display){
   if(!w.touring||g.kind===8){
     g.clock=-1;flock(g,t,e,dt,snap,live);return;
   }
   const former=g.former;
   if(snap||g.clock<0||e<g.clock||e-g.clock>.13){
     flock(g,t,e,dt,snap,live);
     g.clock=e;g.first=!!g.kind;snapshot(g);return;
   }
   // A half-length opening solve staggers the smaller schools.
   let step=g.first?swimStep*.5:swimStep;
   g.clock=Math.max(g.clock,e-2*swimStep);
   while(e-g.clock>=step-1e-8){
     snapshot(g);g.clock+=step;
     flock(g,t,g.clock,step,false,live,true);
     g.first=false;step=swimStep;
   }
   if(!display)return;
   const u=clamp((e-g.clock)/swimStep,0,1);
   for(const f of g.swimmers){
     const old=former[f.i],st=old.stroke;
     blendQ.slerpQuaternions(old.q,f.q,u);
     blendP.lerpVectors(old.p,f.p,u);
     run.compose(blendP,blendQ,scale.setScalar(f.size)).toArray(g.matrices,16*f.i);
     const phase=f.phase+(f.phase<st[0]-PI?TAU:0);
     g.stroke.setXYZW(f.i,mix(st[0],phase,u),mix(st[1],f.thrust,u),mix(st[2],f.hold,u),mix(st[3],f.steering,u));
   }
 }
 let lastStory=0;
 function update(t,e,dt,snap=false,live=true,display=true){
   w.hosts?.swim(e,dt,snap);
   const delta=.206;
   // A portrait may hold the old story clock while water time runs.
   // Only include a derivative of the track when that clock is moving.
   const storyRate=live&&!snap&&dt>0?clamp((t-lastStory)/dt,-1,1):live?1:0;
   lastStory=t;
   for(const f of actors){
     const {kind,seed,size,p,q,uniforms,heading}=f;
     if(snap){f.urge.setScalar(0);f.offset.setScalar(0);f.phase=(e*5.3+seed*TAU)%TAU;f.paddle=(e*8.369+seed*36.87)%TAU}
     spring(f,dt);
     const guiding=f.young&&w.guide?.active;
     if(guiding){
       f.offset.setScalar(0);f.urge.setScalar(0);
       now.copy(w.guide.pos);
     }else now.copy(locate(w,f,t,e)).add(f.offset);
     if(f.offset.lengthSq()>.00004&&kind!==3&&now.y>-4)clearOfReef(w,now,size*.39);
     const clean=kind===2?(w.ambient?gate(clinic(e),4,6.4,16,18)*smooth(.6,.91,wU.day.value):
       gate(t,169,177,202,206)*(1.-smooth(.0,.12,w.roam))):0;
     if(guiding||kind===3){
       if(!snap&&dt>0)f.vel.subVectors(now,p).multiplyScalar(1/dt);else f.vel.setScalar(0);
       p.copy(now);f.centre?.copy(now);dir.copy(f.vel);
     }else{
       const a=delta*(kind===7&&w.yellowPerch!=null?1:storyRate);
       flow.copy(locate(w,f,t+a,e+delta)).sub(locate(w,f,t-a,e-delta)).multiplyScalar(.5/delta);
       flow.addScaledVector(f.urge,.91).addScaledVector(f.offset,-.71);
       travel(f,now,flow,dt,snap);
       if(!snap&&p.distanceToSquared(now)>.000361&&!(kind===0&&(t<30||t>=568)))
          constrain(w,p,size*.349);
       dir.lerpVectors(f.vel,flow,.328);
     }
     if(kind===0&&(t<8||t>591)){
       dir.x=Math.max(.115,dir.x);dir.z*=.37;dir.y*=.195;
       if(w.finalSwim!==undefined&&t>=600){
         let a=Math.max(0,e-w.finalSwim)*.217;dir.set(Math.cos(a),.073*Math.sin(a),-.51*Math.sin(a));
       }
     }
     if(kind===1&&t>63&&t<135){
       let hover=gate(t,76,84,91,96);
       dir.y*=.71-.54*hover;
       const pitch=Math.hypot(dir.x,dir.z)*.68+.021;
       dir.y=clamp(dir.y,-pitch,pitch);
     }
     if(kind===3)dig(w,p,e,dir);
     let attending=0;
     if(w.roam>0&&kind!==3&&!(kind===0&&(t<30||t>=574))){
       if(f.vel.lengthSq()>.0008)dir.lerp(f.vel,.31*(1.-smooth(.08,.44,w.roam)));
       const spot=feeding[kind];
       if(spot&&w.U.day.value>.38){
         const k=smooth(.364,.133,p.distanceTo(spot.perch))*w.roam;
         if(k>0){
           attending=k;
           look.subVectors(spot.surface,p);look.y+=kind===2?.019:.012;
           const l=dir.length();
           dir.lerp(look.setLength(Math.max(.063,l)),k);
         }
       }
     }
     // A slow cross-current moves free swimmers together. They yaw
     // slightly upstream while the rest of the body follows the wake.
     if(w.roam>.01&&!guiding&&kind!==3&&now.y>-4){
       const free=w.roam*(1-attending)*(1-(f.browse?.info?.weight||0));
       slipstream(w,f,e,dir,free*(1-clean));
     }
     if(guiding)dir.copy(w.guide.direction);
     else if(kind!==3&&!clean&&!attending)attend(w,f,dir,e,dt,snap);
     let speed=kind===3?.096:Math.min(1,(f.vel.length()*.824+Math.min(1,dir.length())*.176)/(.27+size*.53));
     if(kind===0&&t>442&&t<444)speed=Math.max(speed,gate(t,442.35,442.86,443.24,443.84));
     let stand=Math.max(clean,1-smooth(.06,.38,speed));
     let bank=(kind===3?.014:.044)*Math.sin(e*1.32+seed*62)+clean*.35;
     if(clean)dir.lerp(look.set(1,.247,.016),clean);
     const authority=guiding||kind===3||kind===0&&(t<10||t>591)?1:
        Math.max(clean,attending,smooth(.035,.127,dir.length()));
     if(kind===3){
       // The rake of the substrate sets the angle of this fish. Keep
       // contact exact across frame rates, including when seeking.
       turn.copy(heading);face(q,dir,rollAt(e));
       heading.copy(forward).applyQuaternion(q);turn.cross(heading);
       if(snap)turn.y=0;
       sit(f,e);
     }else turn.y=steer(f,dir,bank,dt,snap,authority);
     if(w.roam>.12&&(kind===1||kind===2)){
       const lip=look.copy(p).addScaledVector(heading,f.size*.486);
       lip.y-=kind===2?.018:.011;
       const gap=w.reef.distance(lip.x,lip.y,lip.z);
       if(gap<.005)p.addScaledVector(w.reef.normal(lip.x,lip.y,lip.z),.005-gap);
     }
     if(kind===3)perch(w,p,q,e);
     if(f.browse){
       const amount=f.browse.update(e);
       if(amount>0){
         speed=mix(speed,f.browse.info.speed,amount);
         stand=mix(stand,.916,amount);
         turn.y*=1.-amount;
       }
     }
     propel(f,e,dt,snap,speed,stand,turn.y);
   }
   for(const g of groups)schoolStep(g,t,e,dt,snap,live,display);
 }
 return {actors,portraits:actors,groups,all,silver,copper,tang,goby,lemon,young,black,update,touch(p,force){
   for(const f of all)startle(f,p,force);
 }};
}
const arch=[
 [298,2.3,2.7,1.7],[310,1.5,2.42,-2.63],[316,-.638,.752,-3.636],[318.44,-.95,-.328,-3.914],[320.84,-1.46,-1.754,-3.826],
 [323.84,-1.964,-2.339,-3.213],[326,-2.17,-2.42,-2.58],[332,-2.16,-2.35,-.25],[337,-2.25,-2.23,2.1],[342,-1.39,-.143,3.59],
 [347,.74,1.83,3.44],[351,3.38,2.7,.67],[357,1.59,3.91,-2.71],[364,-2.46,2.53,-1.73],[379,-2,1.7,1.44]
];
const around=[
 [298,2.3,2.7,1.7],[310,1.5,2.42,-2.63],[316,-.638,.752,-3.636],[318.44,-1.214,.424,-3.723],[320.84,-2.107,.328,-3.617],
 // Give the lower ranks room to pass the coral at the outside elbow.
 [323.84,-2.87,.717,-3.033],[326,-3.24,.87,-2.63],[328.7,-4.132,1.061,-1.435],
 [332,-4.312,1.029,.23],[337,-3.7,.94,2.16],[342,-1.97,1.51,3.52],...arch.filter(p=>p[0]>=347)
];
const highWater=[
 [491,3.,2.,2.7],[498,-.1,2.73,-3.19],[503,-3.47,2.11,-2.76],[507,-3.91,2.33,-.14],
 [510,-3.43,2.33,1.68],[514,-2.108,2.624,2.23],[518,-.38,2.37,2.011],[521,1.27,2.77,1.816],
 [525,3.77,2.416,1.077],[529,2.797,2.743,-2.213],[536,-2.23,2.54,-2.77],[544,-3.24,2.226,1.817],[551,1.16,2.11,3.41]
];
