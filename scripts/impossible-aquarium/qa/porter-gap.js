// Verify the rig using the matrices the renderer actually received.
import {crab} from './src/porter.js';
const gapFloor=w.reef.sandSkin;
w.camera={position:v(0,-3.5,-.7)};
const {body,gait,roof,gear,update}=crab(w);
const last=[v(),v(),v(),v()],planted=[];
const tip=v(),joint=v(),end=v(),ref=v(),axis=v(),M=new T.Matrix4();
const stats={};
const at=Number(process.env.START)||0,samples=Math.round(60*Number(process.env.DURATION||264));
const failures=[],ray=new T.Raycaster(),normal=v(0,-1,0);
let contact=0,lift=0,beats=0;
function max(key,d,record){
 if(!Number.isFinite(d))throw Error(key);
 if(!stats[key]||stats[key].value<d)stats[key]={value:d,where:record};
}
for(let frame=0;frame<=samples;frame++){
 const e=frame/60+at;
 update(156,e);
 const hold=(e%132)>=64&&(e%132)<=70;
 let support=0;
 for(let i=0;i<8;i++){
   const at=[round(e),i];
   for(const [j,b] of gear.segments.entries()){
     b.getMatrixAt(i,M);joint.setFromMatrixPosition(M);
     if(j)max('seam',joint.distanceTo(tip),at);
     tip.set(0,1,0).applyMatrix4(M);
     const len=joint.distanceTo(tip);
     if(!j)axis.copy(joint);
     if(j===2&&i<4)max('span',axis.distanceTo(tip),at);
     if(j<2){
       const rest=i<4?[.0594,.0531][j]:[.0348,.0298][j];
       max(i<4?'stretch':'carry',Math.abs(len/rest-1.),at);
     }
   }
   if(i<4){
     tip.applyQuaternion(body.quaternion).add(body.position);
     const {stance}=gait.tracks[i],h=gapFloor(tip.x,tip.z);
     if(stance&&frame%338===0&&i===frame/338%4&&frame<40000){
       ray.set(ref.copy(tip).addScaledVector(normal,-.2),normal);
       const hit=ray.intersectObject(w.reef.sand,false)[0];
       if(!hit)throw Error("Missing sand");
       max('face',Math.abs(hit.point.y-h),at);
     }
     if(stance){
       contact++;support++;
       max('slack',Math.abs(tip.y-h+.000173),at);
       if(planted[i])max('skid',tip.distanceTo(last[i]),at);
     }else{
       max('stride',tip.y-h,at);
       lift++;
     }
     if(hold&&!stance)beats++;
     planted[i]=stance;last[i].copy(tip);
   }else{
     const {t,u}=gait.hands[i-4];
     roof.hold(t,u,ref);max('grip',ref.distanceTo(tip),at);
   }
 }
 if(support<2&&failures.length<8)failures.push([round(e),support]);
}
console.log(JSON.stringify({samples,stats,contact,lift,beats,failures}));
if(failures.length||beats||stats.stretch.value>.000004||stats.carry.value>.000004||stats.skid.value>.000002||stats.slack.value>.000002||stats.grip.value>.000002||stats.seam.value>.000002)process.exitCode=1;
