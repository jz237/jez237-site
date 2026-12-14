// Now and then the larger anemonefish brings a mouthful back to
// its shelter. Use the actual turn in the patrol to time the handover.
// The same meal can be seen from the wall, the anemone or a moving lens.
import * as T from 'three';
import {v,up,TAU,smooth,clamp,gate,mix} from './base.js';
import {morsel,spine} from './morsel.js';
import {plan} from './profiles.js';

export const offeringStart=186.392;
export const bearing=t=>t*.901+.37*Math.sin(1.036*t)+.119*Math.sin(1.792*t+1.8)+.023*Math.cos(t*3.168);

function crossing(k,phase){
 let l=(k*TAU+phase-.52)/.901-.633,h=l+1.266;
 for(let j=0;j<24;j++){
    const t=(l+h)*.5;
    if(bearing(t)+.52<k*TAU+phase)l=t;else h=t;
 }
 return (l+h)*.5;
}
// Intervals in complete circuits. A busy pair can stay near the
// anemone for a long time before the next piece comes into reach.
const turns=[0,17,36];
function roundAt(t){
 const which=Math.round((t*.901-.061)/TAU)-27;
 const slot=((which%53)+53)%53;
 let offset=0;
 for(const i of turns)if(Math.abs(i-slot)<Math.abs(offset-slot))offset=i;
 if(53-slot<Math.abs(offset-slot))offset=53;
 return 27+which+offset-slot;
}
export function nextMeal(e){
 const k=roundAt(e);
 if(e<crossing(k,.572)-1.104)return crossing(k,.572)-1.843;
 const slot=((k-27)%53+53)%53;
 return crossing(k+(slot===17?19:17),.572)-1.843;
}

// Endpoints from the actual nursery mesh. Tip motion evaluates the
// same current, gathering and travelling waves as the vertex shader.
function tentacles(host){
 const {crowns,choice,root,matrix}=host;
 const s=crowns.phase(choice);
 const {tissue,cord}=crowns.levels[4].m.geometry.attributes;
 const stems=[];
 let old=-1;
 for(let j=0;j<tissue.count;j++){
   const seed=tissue.getW(j);
   if(tissue.getX(j)!==2||tissue.getY(j)!==1||seed===old)continue;
   old=seed;
   stems.push({tip:v().fromBufferAttribute(cord,j),flex:tissue.getZ(j),seed});
 }
 const transform=new T.Matrix3().setFromMatrix4(matrix),inverse=transform.clone().transpose();
 const scale=v().setFromMatrixColumn(matrix,0).length(),stream=v(),q=v();
 const {x,y,z}=root,roll=s*8.2;
 const sin=Math.sin,cos=Math.cos;
 let shimmer,gather;
 function cycle(t,day,surge,stir){
   const a=z*1.63+y*.73+t*.64,b=x*1.77-z*1.19+t*.91;
   const lx=x+2,lz=z-.4,rx=x-2.1,rz=z+.9;
   const left=.7/(.75+lx*lx+lz*lz)*sin(t*.45+.6),right=.57/(.42+rx*rx+rz*rz)*cos(t*.37);
   stream.set(.52-.96*surge+.16*sin(a)-lz*left+rz*right,
      .095*cos(a+b*.26),.16*sin(b)+.14*cos(a*.72)+lx*left-rx*right)
      .applyMatrix3(inverse).multiplyScalar(1/scale);
   const tide=t*(1.07+.36*s)+8.79*s;
   shimmer=tide+.28*sin(t*1.47+13.79*s);
   gather=.081*(.5+.5*sin(tide*.49+x*1.87))+.197*(1-day)+.618*smooth(.147,.651,stir);
 }
 const moving=mix(1,.989,.43);
 function place(out,{tip,flex,seed},t,h=1){
    const tx=sin(shimmer-1.344*h+1.362*seed),tz=cos(shimmer*.831-1.137*h-1.237*seed);
    const bend=h===1?moving:mix(h,.989*h*(2.-h),.43)*smooth(.0,.716,h);
    const u=(.973*stream.x+.56*tx+.129*cos(2.9*t+31.*seed-4.166*h))*flex*bend;
    const b=(.973*stream.z+.56*tz+.129*sin(3.61*t-5.1*h+39.713*seed))*flex*bend;
    const rise=tip.y*(1.-.399*gather)-.283*(u*u+b*b)+.048*bend*sin(shimmer-3.75*h+seed*13.);
    q.set(tip.x*(1.-.423*gather)+u+.073*rise*cos(roll),rise,
          tip.z*(1.-.423*gather)+b+.073*rise*sin(roll));
    return out.copy(q).applyMatrix3(transform).add(root);
 }
 function mouth(out){
    const y=.35*(1.-.399*gather);
    return out.set(.073*y*cos(roll),y,.073*y*sin(roll)).applyMatrix3(transform).add(root);
 }
 return {cycle,tip:place,mouth,stems,scale};
}

export function provision(w,host){
 const {U}=w;
 const {pair:[fish],root,side,vertical,normal,estimate,frame}=host;
 const food=morsel(w),crown=tentacles(host);
 const {rows,muzzle}=plan(9);
 const edge=rows.at(-1)[0]+muzzle[3],level=muzzle[1];
 const nibble=fish.uniforms.nibble.value;
 const poseQ=new T.Quaternion(),poseP=v();
 const start=v(),finish=v(),spot=v(),goal=v(),reach=v(),lip=v(),cup=v(),anchor=v();
 const tangent=v(),flank=v(),dodge=v(),route=v();
 const lift=v(),cross=v(),axis=v(),mat=new T.Matrix4(),orient=new T.Quaternion(),turn=new T.Quaternion();
 const curl=v(),dropQ=new T.Quaternion(),pickQ=new T.Quaternion();
 const lean=up.clone().addScaledVector(side,.51).normalize();
 const fingers=[],catching=U.reaching.value;
 let lost=NaN;
 const state={missed:false,round:NaN,grab:0,release:0,grip:0,fold:0,tip:lip,food,crown,fingers,start,finish,point:cup,anchor,carry:0};
 function mouth(out,p,q,gape,advance){
    return out.set(edge+advance-.177*gape,level-.26*gape,0).multiplyScalar(fish.size).applyQuaternion(q).add(p);
 }
 // Orient the exposed tail across the jaw. The soft segment at the
 // grip stays put as the tail fans out in the opposite direction.
 function hanging(out,q,clock){
   lift.set(.0,-.934,.357).normalize().applyQuaternion(q);
   axis.set(1,0,0).applyQuaternion(q);
   cross.crossVectors(lift,axis).normalize();
   axis.crossVectors(cross,lift);
   out.setFromRotationMatrix(mat.makeBasis(lift,axis,cross));
   turn.setFromAxisAngle(axis,.138*Math.sin(clock*4.5));
   return out.premultiply(turn);
 }
 function approach(out,t,grip=false){
   estimate(t,poseP,poseQ);
   return mouth(out,poseP,poseQ,grip?.026:.029,.008);
 }
 function locate(k){
   const grab=crossing(k,.572);
   const last=crossing(k,2.77);
   let best=Infinity,release=last;
   frame(goal,.068,.079,.244);
   for(let i=0;i<=24;i++){
     const t=mix(grab+.953,Math.max(last,grab+1.21),i/24);
     approach(spot,t);
     const d=spot.distanceToSquared(goal)+.000057*(t-grab-1.69)**2;
     if(d<best){best=d;release=t}
   }
   approach(start,grab,true);hanging(pickQ,poseQ,grab);
   approach(finish,release);hanging(dropQ,poseQ,release);
   crown.cycle(release,1,0,0);
   fingers.length=0;
   // Give a little preference to the robust stems shared with the
   // next mesh level. The same tentacles catch and then curl inward.
   const order=crown.stems.map((stem,i)=>({stem,cost:crown.tip(spot,stem,release).distanceTo(finish)+(i>=74?.017:0)}));
   order.sort((a,b)=>a.cost-b.cost);
   for(let j=0;j<4;j++)fingers.push(order[j].stem);
   state.round=k;state.grab=grab;state.release=release;
 }
 // Once free of the jaw, let a passing cheek deflect the food
 // towards the anemone. This also handles a fish diving before the
 // pickup and turning underneath the drift of the shell.
 function part(pos,gate,rotation){
   if(gate<=0)return;
   const [nose,end]=U.companions.value;
   tangent.subVectors(nose,end);
   const line=tangent.lengthSq();
   if(line<.000001)return;
   spine(7.4,route).multiplyScalar(.001).applyQuaternion(rotation).add(pos);
   flank.set(end.x,end.y,end.z);
   const u=clamp(dodge.subVectors(route,flank).dot(tangent)/line,0,1);
   flank.addScaledVector(tangent,u);
   dodge.subVectors(route,flank);
   const dist=dodge.length();
   const gap=dist-mix(end.w,nose.w,u);
   if(gap>.052)return;
   // The current carries a free fragment under the belly. Keeping
   // one side of the fish avoids a sudden flip across the backbone.
   dodge.addScaledVector(vertical,-Math.max(0,dodge.dot(vertical)+.027)).normalize();
   const support=Math.max(dodge.dot(nose)+nose.w,dodge.dot(end)+end.w);
   const depth=Math.max(.0,support+.013-dodge.dot(route));
   const drift=1.-smooth(.012,.052,gap);
   pos.addScaledVector(dodge,gate*depth*drift);
 }
 function update(t,snap=false,replayMiss=null){
   if(snap)lost=NaN;
   state.missed=false;
   const k=roundAt(t),diff=t-(k*TAU+.06)/.901;
   U.cradle.value.w=0;state.fold=state.grip=state.carry=0;
   nibble.set(0,0,0,0);food.visible=false;
   if(diff< -5.2||diff>11.2||U.day.value<=.462)return;
   if(k!==state.round)locate(k);
   const {grab,release}=state;
   const a=t-grab,z=t-release;
   if(a< -4.86||z>4.34)return;
   const daylight=smooth(.462,.714,U.day.value);
   const pressure=U.hearth.value.w;
   crown.cycle(t,U.day.value,U.surge.value,pressure);
   // A second tap after the food has passed cannot retroactively
   // turn a missed catch into a successful one.
   if(fish.startled>grab-4.83&&fish.startled<grab-.214)lost=k;
   if(replayMiss!==null)lost=replayMiss?k:NaN;
   const miss=state.missed=lost===k;
   const grip=gate(a,-.202,-.018,release-grab,release-grab+.213)*(miss?0:1);
   const carry=gate(a,-.433,-.331,release-grab+.114,release-grab+.278)*(miss?0:1);
   const gape=.0169+.017*gate(a,-.391,-.125,-.029,.142)+.021*gate(z,-.119,.027,.056,.291);
   const advance=.0069+.00781*gate(a,-.281,-.059,.014,.196)+.0042*gate(z,-.174,.031,.111,.273);
   nibble.set(carry*daylight,gape,advance,.0);
   mouth(lip,fish.p,fish.q,gape,advance);
   food.visible=true;
   const pos=food.position,rotation=food.quaternion;
   const hand=1.-smooth(-.179,.084,a);
   const pass=smooth(.0,.397,z);
   const channel=smooth(-.18,release-grab+.331,a);
   const loose=miss?smooth(-.113,release-grab+.233,a):0;
   const flight=clamp(-a,0,4.76);
   spot.copy(start).addScaledVector(side,.063*flight+.0085*Math.sin(2.91*flight))
      .addScaledVector(vertical,.012*flight+.009*Math.sin(flight*1.73))
      .addScaledVector(normal,.078*flight+.007*flight*flight+.013*Math.sin(flight*1.926));
   pos.copy(spot);
   rotation.copy(pickQ);
   if(miss){
      pos.lerp(finish,loose).addScaledVector(vertical,.019*Math.sin(Math.PI*loose));
      rotation.slerp(dropQ,channel);
   }else{
      pos.lerp(lip,1.-hand).lerp(finish,pass);
      rotation.slerp(hanging(orient,fish.q,t),1.-hand).slerp(dropQ,pass);
      if(z>.0&&z<.38){
        // Push the shell out past the lip, then down. Work in the
        // jaw's frame since the fish may turn as the mouth opens.
        pos.add(lift.set(.017*gate(z,0,.111,.161,.31),-.013*gate(z,.014,.16,.21,.38),0)
           .applyQuaternion(fish.q));
      }
   }
   if(a<0){
      turn.setFromAxisAngle(lean,-.69*flight+.45*Math.sin(flight*3.32));
      rotation.premultiply(turn);
   }
   const take=smooth(.078,2.657,z);
   crown.mouth(cup);
   const arc=Math.sin(take*Math.PI);
   pos.lerp(cup,take).addScaledVector(normal,.021*arc).addScaledVector(side,.013*arc);
   if(z>0){
     turn.setFromAxisAngle(side,1.094*take);
     rotation.premultiply(turn);
   }
   part(pos,miss?smooth(-.42,-.1,a):smooth(.061,.39,z),rotation);
   const fold=gate(z,miss?-.064:-.379,miss?.426:-.015,1.844,3.947)*daylight;
   const size=gate(a,-4.86,-4.21,2.089+release-grab,2.664+release-grab)*daylight;
   food.scale.setScalar(Math.max(.0001,size));food.visible=size>.003;
   state.grip=grip*daylight;state.fold=fold;state.carry=carry;
   // The nearest finger contacts a point on the shell, seven
   // millimetres along its curve. Other tips wrap from the sides.
   spine(7.4,anchor).multiplyScalar(size*.001).applyQuaternion(rotation).add(pos);
   if(fold<=0)return;
   U.cradle.value.set(root.x,root.y,root.z,fold);
   for(let j=0;j<4;j++){
      const finger=fingers[j],angle=j*2.39996+.15;
      crown.tip(reach,finger,t);
      const radius=j===0?.00142:.0049+j*.00341;
      goal.copy(anchor).addScaledVector(side,Math.cos(angle)*radius)
         .addScaledVector(vertical,Math.sin(angle)*radius).addScaledVector(normal,.003*j-.0004);
      const gain=gate(z,(miss?-.064:-.379)+j*.061,(miss?.411:-.031)+j*.097,1.981+j*.054,3.33+j*.217);
      curl.subVectors(goal,reach);
      const amount=Math.min(1.,.216/Math.max(.001,curl.length()));
      curl.multiplyScalar(gain*amount*daylight);
      catching[j].set(curl.x,curl.y,curl.z,finger.seed);
   }
 }
 return {state,update,locate};
}
