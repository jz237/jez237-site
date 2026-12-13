// Once the first visit is over the diver can be anywhere in the room.
// Rejoin the actual lens, offer a new swim and lead it through open water.
import {v,up,clamp} from './base.js';
import {frame,compose} from './film.js';
import {projectToWater} from './life.js';

const landing={
 den:v(-2.167,-2.511,2.439),
 crown:v(1.633,-1.308,-3.548),
 vault:v(-1.733,-1.57,.654),
 carrier:v(-.082,-3.578,-1.12)
};
const q=v(),p=v(),r=v(),axis=v(),side=v(),probe=v();

export function sitePose(w,name,aspect){
 if(name==='den')return w.encounters.den.viewpoint(aspect);
 const {shy,carrier,flame}=w.visitors;
 const crown=name==='crown',walk=name==='carrier';
 const pt=crown?shy.tip:walk?carrier.body.position:flame.root.position;
 const aim=walk?carrier.lookout():pt.clone().add(crown?v(0,.041,-.035):v(.002,-.068,.012));
 const eye=walk?carrier.vantage():pt.clone().add(crown?v(-.188,.166,-.287):v(.066,-.32,.167));
 return frame(eye,aim,clamp(37/aspect,38,86),crown?.486:.139,aim.distanceTo(eye));
}
function lineOfSight(w,a,b){
 const n=Math.ceil(a.distanceTo(b)/.071);
 for(let i=1;i<n;i++){
   const {x,y,z}=probe.lerpVectors(a,b,i/n);
   if(probe.lengthSq()<36&&(w.reef.sandGap(x,y,z)<-.019||w.reef.distance(x,y,z)<-.006))return false;
 }
 return true;
}
export function rendezvous(w,lanes){
 const c=w.camera,eye=c.position;
 c.getWorldDirection(axis);
 const b=-eye.dot(axis),h=b*b-eye.lengthSq()+5.71**2;
 // The eye can be on either side of the surface. For a dry lens,
 // meet the forward ray just inside the meniscus.
 const span=h>0?Math.sqrt(h):0;
 const t0=clamp(b-span,0,60);
 const primary=Math.max(.493,t0+.048);
 const ideal=q.copy(eye).addScaledVector(axis,primary).clampLength(0,5.774);
 side.crossVectors(axis,up).normalize();
 let best=null,cost=Infinity;
 const distant=eye.length()>6.01,down=eye.y< -5.92&&eye.z>1.9&&eye.z<5.6;
 const distances=distant?[0,.225,.422,.766,-.21]:[0,.212,-.193,.45,.76];
 for(let i=down?-1:0;i<distances.length;i++){
   for(let s of [0,1,-1]){
     const target=i===-1?p.set(.173,-5.747,1.134):p.copy(ideal).addScaledVector(axis,distances[i]).addScaledVector(side,s*.168);
     const pt=lanes.near(target);
     if(!pt||pt.distanceTo(eye)<.242)continue;
     const pointer=projectToWater(pt,eye,r).project(c);
     if(pointer.z>1||pointer.z<0||Math.abs(pointer.x)>.841||Math.abs(pointer.y)>.86)continue;
     const rank=Math.hypot(pointer.x,pointer.y)+pt.distanceTo(ideal)*.41;
     if(rank>=cost||!lineOfSight(w,eye,pt))continue;
     best=pt;cost=rank;
   }
   if(cost<.081)break;
 }
 return best;
}
// A single shoulder is not always available inside the swim-through.
// Sample camera bearings along the whole swim and choose them together.
// Price a change of bearing as well as a move of the lens. This avoids
// a sudden change of side or a flip through vertical at a blind bend.
const bearings=[],rows=5,cols=16;
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const a=i*Math.PI*2/cols,h=(j-2)*.473;
 const dir=v(Math.cos(a)*Math.cos(h),Math.sin(h),Math.sin(a)*Math.cos(h));
 const links=[];
 for(let y=Math.max(0,j-1);y<=Math.min(rows-1,j+1);y++){
   for(let x=-1;x<=1;x++)links.push(y*cols+(i+x+cols)%cols);
 }
 bearings.push({dir,links});
}
const offset=v(),goal=v(),mark=v(),reach=v(),lift=v(),tangent=v(),start=v(),end=v();
function roomForEye(lanes,at,d){
 let limit=0;
 for(let i=1;i<=7;i++){
   if(!lanes.room(reach.copy(at).addScaledVector(d,.117*i)))break;
   limit=i;
 }
 return limit*.117;
}
function softCamera(w,lanes,path){
 const n=Math.max(4,Math.ceil(path.length/.216)),step=path.length/n,K=bearings.length;
 const cost=new Float32Array(K*(n+1)),parent=new Uint8Array(cost.length);
 const lengths=new Float32Array(cost.length);
 const pts=[],aims=[];
 let winner=0;
 for(let i=0;i<=n;i++){
   const at=path.at(i*step);
   const preferred=tangent.subVectors(path.at(i*step-.684,start),path.at(i*step+.241,end)).normalize();
   goal.copy(preferred).addScaledVector(side.crossVectors(up,preferred),.48);
   goal.y+=.15;goal.normalize();
   let best=1e7;
   for(let k=0;k<K;k++){
     const {dir,links}=bearings[k],index=i*K+k;
     const d=lengths[index]=roomForEye(lanes,at,dir);
     let high=0,from=0;
     if(i){
       high=1e9;
       for(let other of links){
         const b=index-k+other-K,dr=d-lengths[b];
         let score=cost[b]+dr*dr*14.2+(1-dir.dot(bearings[other].dir))*23.4;
         if(score<high){high=score;from=other}
       }
     }
     parent[index]=from;
     const aim=1-dir.dot(goal);
     high+=aim*1.42+(.819-d)**2*3.84+(d<.32?120:d<.413?1.89:0);
     cost[index]=high;
     if(high<best){best=high;winner=k}
   }
 }
 for(let i=n;i>=0;i--){
   const ix=i*K+winner;
   if(lengths[ix]<.32)return null;
   pts[i]=bearings[winner].dir.clone().multiplyScalar(lengths[ix]-.029);
   aims[i]=path.at(step*i);
   winner=parent[ix];
 }
 // Smooth tangents and distance without pulling the camera into a wall.
 for(let j=0;j<9;j++){
   let last=pts[0];
   for(let i=0;i<=n;i++){
     const here=pts[i],next=pts[Math.min(n,i+1)];
     const a=offset.copy(last).add(next).multiplyScalar(.25).addScaledVector(here,.5);
     if(lanes.room(reach.copy(aims[i]).add(a))&&a.lengthSq()>.092&&
        lineOfSight(w,reach,aims[i]))pts[i]=a.clone();
     last=here;
   }
 }
 // Pre-filter the tiny virtual dolly and the subject separately so
 // a quick flick at a corner doesn't transfer through to the lens.
 for(let j=0;j<2;j++){
   let last=aims[0];
   for(let i=1;i<n;i++){
     const here=aims[i];
     const a=offset.copy(last).add(aims[i+1]).multiplyScalar(.25).addScaledVector(here,.5);
     if(a.distanceToSquared(path.at(i*step,mark))<.0058&&lanes.room(reach.copy(a).add(pts[i])))aims[i]=a.clone();
     last=here;
   }
 }
 function sample(list,u,i,out){
   const a=list[i],b=list[i+1];
   // Cubic Hermite with short handles at both ends.
   const t2=u*u,blend=t2*(3-2*u),ma=.5*u*(1-u)*(1-u),mb=.5*t2*(u-1);
   return out.copy(a).multiplyScalar(1-blend-mb).addScaledVector(b,blend+ma)
     .addScaledVector(list[i>0?i-1:0],-ma).addScaledVector(list[i<n-1?i+2:n],mb);
 }
 // The lower edge of the sediment varies more finely than the routing
 // grid. Give the lens a little extra clearance around the rim.
 const pad=(p)=>w.reef.sandGap(p.x,p.y,p.z);
 for(let i=0;i<=n;i++){
   const arm=pts[i],p=reach.copy(aims[i]).add(arm);
   for(let k=0;k<4&&arm.lengthSq()>.137&&pad(p)<.104;k++){
     arm.multiplyScalar(.964);p.copy(aims[i]).add(arm);
   }
 }
 function pose(s,pos,look){
   const u=clamp(s/step,0,n),i=Math.min(n-1,Math.floor(u));
   const centre=sample(aims,u-i,i,mark);
   const arm=sample(pts,u-i,i,lift);
   pos.copy(centre).add(arm);
   look.copy(centre).lerp(path.at(s+.064,probe),.38);
 }
 // Let the fish check its speed as it turns. Even if an unexpectedly
 // narrow slot requires full rudder the lens can keep a stable horizon.
 const count=Math.ceil(path.length/.033),ds=path.length/count,pace=new Float32Array(count+1);
 let yaw=0,pitch=0;
 for(let i=0;i<=count;i++){
   pose(i*ds,p,q);
   r.subVectors(q,p);
   const a=Math.atan2(r.x,r.z),b=Math.atan2(r.y,Math.hypot(r.x,r.z));
   if(i){
     const dx=Math.min(Math.abs(a-yaw),2*Math.PI-Math.abs(a-yaw));
     const omega=Math.hypot(dx,b-pitch)/ds;
     const travel=offset.distanceTo(p)/ds;
     pace[i]=Math.max(1,omega*.679,travel*.579);
   }
   offset.copy(p);yaw=a;pitch=b;
 }
 path.retime(pace);
 return function(t,aspect){
   const s=path.metres(t),pos=v(),look=v();
   pose(s,pos,look);
   return compose(frame(pos,look,47.2,.179,pos.distanceTo(path.at(s,probe))),aspect);
 };
}
// A visitor who prefers reduced motion sees a series of still views.
// Choose a perch with sight of the next few seconds of the swim, including
// the part that will dissolve into the next picture.
function stationary(w,path,lanes,shot,start,stop){
 const from=path.metres(start),to=path.metres(stop+.54);
 const points=Array.from({length:13},(_,i)=>path.at(from+(to-from)*i/12));
 const middle=points[6],sight=v(),gaze=v(),right=v(),vertical=v(),eye=v();
 let winner,best=Infinity;
 function consider(pos){
   gaze.setScalar(0);
   let near=9,far=0;
   for(let p of points){
     const d=sight.subVectors(p,pos).length();
     if(d<.295)return;
     near=Math.min(near,d);far=Math.max(far,d);
     gaze.add(sight.normalize());
   }
   gaze.normalize();
   if(Math.abs(gaze.y)>.96)return;
   right.crossVectors(gaze,up).normalize();vertical.crossVectors(right,gaze);
   let x=0,y=0;
   for(let p of points){
     sight.subVectors(p,pos);
     const z=sight.dot(gaze);
     if(z<.219)return;
     x=Math.max(x,Math.abs(sight.dot(right))/z);
     y=Math.max(y,Math.abs(sight.dot(vertical))/z);
   }
   let score=.313*far+.25*(far-near)+.221*Math.abs(gaze.y)+1.4*Math.abs(Math.max(x,y)-.44)+
      9.*Math.max(0,x-.54,y-.661);
   if(score>=best)return;
   for(let i=0;i<points.length;i+=2){
     if(!lineOfSight(w,pos,points[i]))score+=2.37;
     if(!lanes.clear(pos,points[i]))score+=.129;
     if(score>=best)return;
   }
   const aim=pos.clone().addScaledVector(gaze,(far+near)*.5);
   best=score;winner={pos:pos.clone(),aim,x,y,focus:pos.distanceTo(aim)};
 }
 for(let t of [start,start+.73,start-.91,stop+.89])consider(shot(t,1.6).pos);
 for(let k=0;k<bearings.length;k+=2){
   const {dir}=bearings[k];
   for(let d of [1.56,1.16,.848]){
     eye.copy(middle).addScaledVector(dir,d);
     if(lanes.room(eye))consider(eye);
   }
 }
 if(!winner)return aspect=>shot(.5*(start+stop),aspect);
 const {pos,aim,x,y,focus}=winner;
 return aspect=>frame(pos,aim,clamp(2*Math.atan(Math.max(y,x/aspect)/.784)*180/Math.PI,47,111),.081,focus);
}
export function nextSwim(w,lanes,from,where){
 const path=lanes.path(from,landing[where]);
 if(!path||path.length<.388)return null;
 const shot=softCamera(w,lanes,path);
 if(!shot)return null;
 const count=Math.ceil(path.duration/5.23),span=path.duration/count;
 let index=-1,station;
 function fixed(i,aspect){
   if(index!==i){
     index=i;station=stationary(w,path,lanes,shot,i*span,(i+1)*span);
   }
   return station(aspect);
 }
 return {path,where,shot,count,span,fixed};
}
export function swim(path,t,position,heading){
 const s=path.metres(t);
 path.at(s,position);
 const left=path.at(s-.112,p),right=path.at(s+.129,r);
 const power=path.metres(t+.18)-path.metres(t-.18);
 heading.subVectors(right,left).setLength(Math.max(.081,power/.36));
}
