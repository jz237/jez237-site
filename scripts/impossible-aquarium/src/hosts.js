// The red-and-black pair live on opposite slopes of one anemone.
// Their patrols are expressed in the actual frame of the oral disc.
// That keeps the shelter, their resting places and the independent
// camera together even where the rock leans over the channel.
import * as T from 'three';
import {v,up,TAU,smooth,gate,mix,damp,clamp} from './base.js';
import {buildFish} from './fish.js';
import {propel} from './spine.js';
import {steer} from './swimming.js';
import {bedTime} from './current.js';
import {face} from './life.js';
import {cushions} from './ampullae.js';
import {bearing,provision} from './sharing.js';

export function partnership(w){
 const crowns=w.garden.patches[2],matrix=new T.Matrix4();
 const anchor=v(-.5615,-1.8515,-.0471),root=v(),test=v();
 let closest=Infinity,choice=0;
 for(let i=0;i<crowns.count;i++){
    const d=test.fromArray(crowns.full,i*16+12).distanceToSquared(anchor);
    if(d<closest){choice=i;closest=d}
 }
 matrix.fromArray(crowns.full,choice*16);
 root.setFromMatrixPosition(matrix);
 const normal=v().setFromMatrixColumn(matrix,1).normalize();
 const side=v().crossVectors(up,normal).normalize(),vertical=v().crossVectors(normal,side);
 const radius=crowns.centres[choice*4+3];
 const frame=(p,s,h,z)=>p.copy(root).addScaledVector(side,s).addScaledVector(vertical,h).addScaledVector(normal,z);
 const {actors,all}=w.life;
 const pair=[.122,.087].map((size,i)=>{
   const seed=i?.903:.172;
   const f=buildFish(w.fauna,w.U,9,size,seed);
   f.root.name=i?'Anemonefish • younger partner':'Anemonefish • larger partner';
   f.name='Red-and-black anemonefish';
   f.p=f.root.position;f.q=f.root.quaternion;
   f.heading=v(1);f.urge=v();f.vel=v();f.offset=v();f.paddle=f.phase=0;
   f.fright=0;f.startled=-12;f.facing=i?-1:1;
   all.push(f);
   return f;
 });
 // Keep the first eight slots compatible with older photograph links.
 const {black}=w.life;
 w.life.portraits=actors.filter(f=>f!==black).concat(pair,black);
 all.push(...all.splice(all.indexOf(black),1));
 const volume=w.U.companions.value;
 const wake=v(),here=v(),back=v(),ahead=v(),desired=v();

 // Two irregular ovals. The pair can turn at the ends without coming
 // to a dead stop. On slower passes one dips to brush its flank against
 // a shoulder of the anemone while its neighbour stays in the current.
 function coast(out,i,e,cover,dark,course=null){
    const sign=i?-1:1;
    const t=e*(i?1.124:1)+i*3.14;
    const z=bearing(t);
    const a=sign*z+.52+i*2.703;
    const day=1.-dark;
    const reach=(1.-.59*cover)*(1.-.482*dark);
    const excursion=gate((e+11.*i)%37.317,8.1,9.04,10.74,12.29)*day*(1-cover);
    const groom=w.ambient?gate(bedTime(e)-i*3,8,10,17,20)*(.51+.49*Math.sin(e*3.8)):0;
    const brush=Math.max(groom,gate((t+16.43*i)%23.502,2.26,3.61,5.11,6.59))*(1-cover);
    const span=(i?.112:.131)+.019*Math.cos(.253*t)+.038*excursion;
    const s=(span*Math.sin(a)+.03*Math.cos(.369*t+1.01))*reach+.024*sign;
    const h=sign*(.076+.014*Math.sin(a+1.01)+.012*Math.cos(.73*t+1.49)+.0023*Math.sin(t*3.86))+
      .015*Math.sin(.37*t)+.012*brush;
    const depth=mix(.202,.323,day)-.052*brush*day+.038*excursion+
       (.07*Math.cos(a)+.011*Math.cos(.424*t+.6)+.0032*Math.sin(2.51*t))*reach*(.76+.24*day);
    if(course){
       course.copy(side).multiplyScalar(sign*span*Math.cos(a)).addScaledVector(normal,-sign*.081*Math.sin(a))
          .addScaledVector(vertical,.014*Math.cos(a+1.)+.008*Math.cos(.73*t+1.49)*sign);
    }
    return frame(out,s,h,mix(depth,.157+.019*Math.cos(a),cover));
 }
 const future=v(),prior=v(),motion=v(),course=v(),transient=v();
 function estimate(t,p,q){
   const e=t-.073,f=pair[0];
   coast(p,0,t,0,0);
   coast(transient,0,e,0,0,course);
   coast(prior,0,e-.115,0,0);
   coast(future,0,e+.115,0,0);
   motion.subVectors(future,prior).multiplyScalar(1/.23);
   const gain=smooth(.027,.093,motion.length());
   course.normalize().lerp(motion.normalize(),.754*gain);
   course.y*=.934;course.normalize();
   const attention=Math.sin(e*2.814+f.seed*31.);
   const brush=.095*Math.cos(e*4.18)+.17*Math.sin(e*1.327);
   face(q,course,brush+.087*attention);
 }
 const meal=provision(w,{pair,root,side,vertical,normal,estimate,frame,crowns,choice,matrix});
 const arms=cushions(w,crowns,choice,meal);
 function contact(){
   for(let i=0;i<2;i++){
      const {p,heading,size}=pair[i];
      for(let j=0;j<2;j++){
        const spot=here.copy(p).addScaledVector(heading,(j===0?.271:-.263)*size);
        volume[i*2+j].set(spot.x,spot.y,spot.z,(j===0?.216:.17)*size);
      }
   }
 }
 function swim(e,dt,snap){
   const dark=1.-smooth(.016,.651,w.U.day.value);
   for(let i=0;i<2;i++){
     const f=pair[i],{seed,p,heading}=f;
     if(snap){
       f.fright=0;f.startled=e-12;f.urge.setScalar(0);
       f.phase=(e*10.613+seed*TAU)%TAU;f.paddle=(e*18.14+seed*42.)%TAU;
     }
     if(f.urge.lengthSq()>.0225&&e-f.startled>5.816){
       f.startled=e;
       f.facing=here.copy(p).sub(root).dot(side)<0?1:-1;
     }
     f.urge.multiplyScalar(Math.exp(-dt*7.28));
     // A startle turns the head a fraction before the body dives. Keep
     // the retreat shallow and let the smaller fish emerge last.
     const at=e-f.startled-i*.072;
     const retreat=t=>gate(t,.23,1.041,1.92+i*.47,4.91+i*.54);
     f.fright=retreat(at);
     const age=e*(i?1.021:1);
     coast(p,i,age,f.fright,dark,desired);
     const half=.115;
     coast(back,i,age-half,retreat(at-half),dark);
     coast(ahead,i,age+half,retreat(at+half),dark);
     f.vel.subVectors(ahead,back).multiplyScalar(.5/half);
     const hover=1.-smooth(.031,.131,f.vel.length());
     desired.normalize();
     const gain=smooth(.027,.093,f.vel.length());
     desired.lerp(wake.copy(f.vel).normalize(),.754*gain);
     if(at>=0&&at<5.862){
       // Lead the fast changes in depth. Turn toward the mouth,
       // and slow into shelter before choosing a new course.
       const lead=gate(at,.009,.237,1.013,1.246)+.821*gate(at,1.862+i*.47,2.36+i*.47,4.936+i*.54,5.186+i*.54);
       const aim=.092;
       coast(back,i,age+aim-half,retreat(at+aim-half),dark);
       coast(ahead,i,age+aim+half,retreat(at+aim+half),dark);
       wake.subVectors(ahead,back).normalize();
       desired.lerp(wake,.889*lead);
       desired.addScaledVector(side,lead*.094*f.facing);
     }
     if(desired.lengthSq()<1.e-5)desired.copy(heading);
     desired.y*=.934;
     desired.normalize();
     const attention=Math.sin(age*2.814+seed*31.);
     const brush=.095*Math.cos(age*4.18)+.17*Math.sin(age*1.327);
     const bend=steer(f,desired,brush+.082*attention,dt,snap);
     const speed=clamp(f.vel.length()/(f.size*2.28)+.14*hover+.344*f.fright,.075,1.);
     propel(f,e,dt,snap,speed,hover,bend);
   }
   contact();meal.update(e,snap);
 }
 return {swim,pair,root,normal,radius,side,vertical,frame,contact,meal,arms};
}
