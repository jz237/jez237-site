// Mouthfuls are placed on the same triangles seen by the roaming lens.
// The idle routes and the two close views share these animals and plants.
import * as T from 'three';
import {v,up,forward,gate,smooth,rng,unit} from './base.js';
import {plan} from './profiles.js';

export const mealViews={probe:55.64,graze:76.02};
export function mealAt(t){
 return t===mealViews.probe?1:t===mealViews.graze?7:0;
}
const tables={
 1:{stone:17854,way:[-.386,-.401,-.831],side:-1,reach:.024,wide:.106,
   first:mealViews.probe,interval:12.91,beats:[1.44,3.48,6.89,8.47,11.24]},
 2:{stone:43280,way:[.591,-.318,-.741],side:-1,reach:.024,wide:.081,
   first:61.24,interval:11.57,beats:[1.08,3.15,4.93,7.09,9.9]},
 7:{stone:59182,way:[-.019,-.809,-.588],side:1,reach:.023,wide:.095,
   first:mealViews.graze,interval:13.953,beats:[1.19,2.74,4.72,6.573,9.71,11.013,12.534]}
};
const vert=(q,i)=>v().fromArray(q,i*3);
const modulo=(x,n)=>x-n*Math.floor(x/n);
function heave(x){
 x=Math.min(1,Math.max(0,x));
 return x*x*x*(10+x*(6*x-15));
}

// Collect a small local set of triangles once. Intersect along the
// patch normal for each new tube or clump. Small roots reach into both
// the ordinary and the more rounded, close-range mesh.
export function feedingPatch(w,kind){
 const {reef}=w,table=tables[kind],{stone,way,side,wide}=table;
 const centre=vert(reef.pos,stone),N=vert(reef.normals,stone).normalize();
 const a=v().crossVectors(up,N).normalize(),b=v().crossVectors(N,a);
 const dir=v(...way).normalize(),across=v().crossVectors(dir,up).normalize().multiplyScalar(side);
 const high=v().crossVectors(across,dir).multiplyScalar(side);
 const idx=reef.geo.index.array;
 const triangles=[],limit=.328**2;
 const pos=reef.pos;
 for(let j=0;j<idx.length;j+=3){
   const k=idx[j]*3;
   if((pos[k]-centre.x)**2+(pos[k+1]-centre.y)**2+(pos[k+2]-centre.z)**2>limit)continue;
   const A=vert(pos,idx[j]),B=vert(pos,idx[j+1]),C=vert(pos,idx[j+2]);
   const n=new T.Triangle(A,B,C).getNormal(v());
   if(n.dot(N)>.23)triangles.push([A,B,C,n]);
 }
 const ray=new T.Ray(v(),N.clone().negate()),sample=v();
 function spot(x,y){
   ray.origin.copy(centre).addScaledVector(a,x).addScaledVector(b,y).addScaledVector(N,.169);
   let best=.4,here=null;
   for(const [A,B,C,n] of triangles){
     if(!ray.intersectTriangle(A,B,C,false,sample))continue;
     const d=sample.distanceTo(ray.origin);if(d>=best)continue;
     best=d;here={p:sample.clone(),n:n.clone().lerp(N,.339).normalize(),x,y};
   }
   return here;
 }
 const R=rng(512+67*kind);
 const plants=[];
 // Several different mouths of the crack, or small clumps of turf.
 for(let i=0;plants.length<7&&i<768;i++){
   const r=i?R(.017,wide*.645):.00011,t=2.39996323*i;
   const q=spot(r*Math.cos(t),r*Math.sin(t));if(!q)continue;
   if(q.n.dot(dir)>-.626||plants.some(h=>h.p.distanceToSquared(q.p)<.022**2))continue;
   const axis=q.n.clone().lerp(N,.343).normalize();
   const h=table.reach*R(.918,1.153);
   const point=q.p.clone().addScaledVector(axis,h);
   const test=reef.distance(...point.toArray());
   if(test<.009||point.distanceTo(centre)>.082)continue;
   plants.push({...q,axis,h,point,id:plants.length});
 }
 if(plants.length<3)throw new Error('No room to forage at the ledge');
 return {kind,table,centre,N,a,b,dir,across,high,plants,spot};
}

// Event times come from the reef clock, so pausing or scrubbing the
// film never advances a jaw without its corresponding piece of algae.
export function browsing(w,f,route){
 const kind=f.kind,probe=kind===1;
 const patch=feedingPatch(w,kind);
 const {table,plants,dir,across,high}=patch;
 const {first,interval,beats}=table;
 const {rows,muzzle}=plan(kind);
 const lip=v(rows.at(-1)[0]+muzzle[3],muzzle[1],0);
 const target=v(),tip=v(),heading=v(),axis=v(),offset=v(),q=new T.Quaternion();
 const angle=new T.Euler();
 const place=unit(new T.Vector4()),take=unit(new T.Vector4());
 const history=unit(new Float32Array(7).fill(-20));
 const info={history,site:-1,time:0,grip:0,speed:0,weight:0,plant:null,offset:v(),point:v(),tip,place,take,lip};
 const mouth=f.uniforms.nibble.value;
 const choice=i=>plants[modulo(i*3+Math.floor(i/4)+kind,plants.length)];
 function update(e){
   const close=w.foodStudy===kind;
   const start=e+route.phase;
   const visit=modulo(start+1,route.period)-1;
   const day=smooth(.451,.682,w.U.day.value);
   const active=gate(visit,-.769,.494,route.duration-.407,route.duration+.652);
   const alarm=smooth(.002,.119,f.offset.length());
   // If the visitor takes the camera, keep the fish at this site.
   // Back away from a disturbance along the open side of the ledge.
   const weight=close?1:active*day*smooth(.91,.997,w.roam)*(1.-alarm);
   info.weight=weight;
   if(weight<.00001){
     mouth.set(0,0,0,0);place.value.w=0;take.value.w=0;
     info.site=-1;info.grip=0;info.speed=0;
     return 0;
   }
   const t=close?modulo(e-first,interval):visit;
   const visitNumber=close?Math.floor((e-first)/interval):Math.floor((start+1)/route.period);
   let j=0;
   while(j<beats.length&&t>=beats[j])j++;
   const lo=j?beats[j-1]:beats.at(-1)-interval;
   const hi=j<beats.length?beats[j]:beats[0]+interval;
   const k=visitNumber*beats.length+j;
   // Each tube has an independent recovery time. The last few
   // events can be recovered from the reef clock after a seek.
   const ages=history.value;ages.fill(-20);
   for(let i=close?-beats.length:0;i<beats.length;i++){
     const when=beats[modulo(i,beats.length)]+(i<0?-interval:0);
     if(!close&&when>route.duration-.348)break;
     const age=t-when;
     if(age>=-.513&&age<7.1)ages[choice(k+i-j).id]=age;
   }
   const last=choice(k-1),next=choice(k);
   const phase=smooth(lo+.281,hi-.418,t);
   const recent=t-lo<hi-t;
   const plant=recent?last:next;
   const z=recent?t-lo:t-hi;
   const seed=(recent?k-1:k)*1.8676547;
   const left=(Math.sin(17.461*seed+.373)>0?1:-1);
   const ready=1.-alarm;
   const bite=gate(z,-.611,-.054,.036,.521)*ready;
   const hold=gate(z,-.268,-.063,.146,.424)*ready;
   const pull=gate(z,.013,.132,.153,.393)*ready;
   // A sharp nip at the lip, then the weight of the body takes up the
   // pull. Leave more time for a steeply inclined grazer to roll back.
   const reach=(kind===7?.169:probe?.123:.134)+.008*Math.sin(2.714*seed);
   const flick=heave((z-.004)/reach)*heave((.455-z)/(.422-reach))*left*ready;
   const retract=gate(z,.047,.214,.321,.651)*ready;
   const dart=gate(z,-.214,-.014,.014,.109)*ready;
   const fix=gate(z,-.618,-.457,.216,.423);
   const open=gate(z,-.194,-.068,-.054,.018);
   const transfer=gate(z,.087,.159,.178,.296);
   const gape=.0011+(probe?.0149:.0204)*open+.00871*transfer;
   const advance=(probe?.0098:.0059)*dart+.0014*transfer;
   mouth.set(ready*weight*gate(z,-.363,-.21,.322,.484),gape,advance,ready*weight*fix);
   target.lerpVectors(last.point,next.point,phase);
   axis.lerpVectors(last.axis,next.axis,phase).normalize();
   const drift=1.-hold;
   const scan=.021*Math.sin(e*1.756)+.009*Math.cos(e*2.783);
   const pitch=.081*Math.sin(e*1.526+.5)+.036*Math.cos(e*2.284);
   heading.copy(dir).lerp(offset.copy(axis).negate(),(probe?.16:.27)*bite);
   heading.addScaledVector(across,.051*Math.sin(seed*.993)*hold+scan*drift+flick*(probe?.027:.078));
   heading.addScaledVector(high,pitch*drift+.047*pull).normalize();
   const roll=.113*Math.sin(e*1.414)+.039*Math.sin(4.527*e)+.071*flick;
   q.setFromEuler(angle.set(roll,Math.atan2(-heading.z,heading.x),Math.asin(heading.y),'YZX'));
   const settle=(probe?.054:.042)+.017*Math.sin(e*2.104)+.009*Math.cos(e*3.689);
   const hesitate=gate(z,-1.18,-.91,-.756,-.442)*smooth(.12,.83,Math.sin(3.13*seed));
   const reverse=(settle+.0092*hesitate)*(1.-bite)+retract*.013+(1.-dart)*bite*.009+.094*alarm;
   const sway=.008*Math.sin(e*3.349)*drift+flick*(probe?.0036:.0127);
   target.addScaledVector(axis,reverse).addScaledVector(across,sway).addScaledVector(high,.006*Math.sin(e*2.41)*drift+.004*pull);
   // Invert the animation of the midline between the two lip rims.
   offset.copy(lip);
   offset.x+=advance-.177*gape;offset.y-=.26*gape;
   offset.multiplyScalar(f.size).applyQuaternion(q);
   f.p.lerp(target.sub(offset),weight);
   f.q.slerp(q,weight);f.heading.copy(forward).applyQuaternion(f.q);
   tip.copy(lip);tip.x+=advance-.177*gape;tip.y-=.26*gape;
   tip.multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
   info.site=plant.id;info.time=z;info.plant=plant;info.point.copy(plant.point);info.offset.subVectors(tip,plant.point);
   info.grip=gate(z,-.041,.011,.082,.133)*weight*ready;
   info.speed=.026+.261*dart+.41*pull+.267*retract;
   place.value.set(tip.x,tip.y,tip.z,weight);
   take.value.set(plant.id,z,info.grip,weight*ready);
   return weight;
 }
 return {patch,info,update};
}
