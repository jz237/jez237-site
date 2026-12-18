// Project the actual mantle, foot and gills through a complete
// circuit. Check contact with the stone while camera detail changes.
import {nudibranch} from './src/doris.js';
import assert from 'node:assert/strict';
const Ledge=w.doris=nudibranch(w),g=Ledge.ledge;
const dt=Number(process.env.STEP||.5);
const end=Number(process.env.END||358);
const ratios=[.39,677/1114,.883,.892,1.28,16/9,2.62];
const cam=new T.PerspectiveCamera(40,1.4,.0012,25);
const flat=()=>({fill:1,extreme:0,edge:[0,0,0,0],at:[],times:new Set()});
const framing=ratios.map(flat);
const scratch=v(),normal=v(),q=v(),m=new T.Matrix4();
let closest=1,minimum=100.,highest=-1,lowest=1,crest=0,wet=1,room=1,stepSize=0,previous,steps=0,run=0;
let elapsed=0,bad=0,off=0,over=0;
let rim=1000,rimAt,nearest=10,tightest;
const plate=w.plants.list.filter(m=>[101,140].includes(m.userData.sheet?.site));
const ray=new T.Raycaster();
const lip=[],ground=v(-.234,-1.124,-.455);
for(const s of plate){
   s.updateMatrixWorld();
   const p=s.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
      scratch.fromBufferAttribute(p,i).applyMatrix4(s.matrixWorld);
      if(scratch.distanceToSquared(ground)<.174**2)lip.push(scratch.clone());
   }
   if(s.geometry.nearIndex)s.geometry.setIndex(s.geometry.nearIndex);
}
for(let t=0;t<=end;t+=dt){
   steps++;
   Ledge.update(t,true);
   const pos=Ledge.watch(t,1).pos;
   cam.position.copy(pos);
   if(previous){
      stepSize=Math.max(stepSize,previous.distanceTo(pos)/dt);
      run+=pos.distanceTo(previous);
   }
   previous=pos;
   wet=Math.min(wet,r.distance(pos.x,pos.y,pos.z));
   const free=w.garden.room(pos,.18);
   room=Math.min(room,free);
   w.U.low.value=+(t%7<2);r.detail(cam,false);
   const start=performance.now();
   Ledge.detail(cam,false);elapsed+=performance.now()-start;
   Ledge.mount.updateMatrixWorld(true);
   assert(Ledge.mount.visible&&Ledge.near);
   const {geometry,sole,mantle}=Ledge.models[1].skin;
   const {position:p,normal:n}=geometry.attributes;
   let lifted=0;
   for(let i=0;i<p.count;i++){
      if(i>=mantle.start&&i%2)continue;
      const a=scratch.fromBufferAttribute(p,i),l=normal.fromBufferAttribute(n,i).lengthSq();
      const h=g.stone(1000*a.x,1000*a.z);
      if(!Number.isFinite(h+l+a.y))throw Error('Invalid local height');
      if(l<.9||l>1.101)bad++;
      const gap=a.y*1000+1140-h;
      if(i>=mantle.start){minimum=Math.min(minimum,gap);continue}
      if(i%sole.k===sole.k/2){
         highest=Math.max(highest,gap);lowest=Math.min(lowest,gap);
         if(gap>.06)lifted++;
      }
      off+=+(gap< -1.67);
   }
   crest=Math.max(crest,lifted);
   if(t%1<dt){
      for(const {pos,up} of Ledge.anchors)for(const ratio of [.61,1.39]){
         const pose=Ledge.watch(t,ratio);
         cam.position.copy(pose.pos);
         room=Math.min(room,w.garden.room(pose.pos,.18));
         wet=Math.min(wet,r.distance(pose.pos.x,pose.pos.y,pose.pos.z));
         scratch.copy(pos).addScaledVector(up,.005);
         ray.ray.origin.copy(cam.position);ray.ray.direction.subVectors(scratch,cam.position).normalize();
         ray.far=cam.position.distanceTo(scratch);
         if(ray.intersectObjects(plate,false).length)over++;
         for(let j=1;j<12;j++){
            q.lerpVectors(cam.position,scratch,j/12);
            closest=Math.min(closest,w.garden.room(q,.11));
         }
      }
   }
   for(let k=0;k<ratios.length;k++){
      const aspect=ratios[k],a=framing[k],pose=Ledge.watch(t,aspect);
      cam.position.copy(pose.pos);cam.aspect=aspect;cam.fov=pose.fov;cam.lookAt(pose.aim);
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      const points=[];
      if(t%1<dt){
         const limit=pose.pos.distanceTo(pose.aim);
         const back=cam.matrixWorldInverse;
         for(let i=0;i<lip.length;i++){
            q.copy(lip[i]).applyMatrix4(back);
            if(q.z>-.0012||q.z< -limit)continue;
            q.applyMatrix4(cam.projectionMatrix);
            const h=Math.max(Math.abs(q.x),Math.abs(q.y));
            if(h<1.03)points.push(q.x,q.y);
            if(h<rim){rim=h;rimAt=[t,aspect,q.x,q.y]}
         }
      }
      let l=10,r=-10,d=10,h=-10,sum0=10,sum1=-10,sub0=10,sub1=-10;
      for(const [j,mesh] of Ledge.meshes.entries()){
         m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld);
         const p=mesh.geometry.attributes.position;
         const stride=j===0?11:j===1?49:31;
         for(let i=0;i<p.count;i+=stride){
            q.fromBufferAttribute(p,i).applyMatrix4(m);
            if(points.length){
               sum0=Math.min(sum0,q.x+q.y);sum1=Math.max(sum1,q.x+q.y);
               sub0=Math.min(sub0,q.x-q.y);sub1=Math.max(sub1,q.x-q.y);
            }
            l=Math.min(l,q.x);r=Math.max(r,q.x);d=Math.min(d,q.y);h=Math.max(h,q.y);
         }
      }
      // Also check the full projected outline against a near plate.
      // The corners can enter the frame as the slug goes under the lip.
      for(let i=0;i<points.length;i+=2){
         const x=points[i],y=points[i+1];
         const dist=Math.max(x-r,l-x,y-h,d-y,.707*Math.max(x+y-sum1,sum0-x-y,x-y-sub1,sub0-x+y));
         if(dist<nearest){nearest=dist;tightest=[t,aspect,x,y]}
      }
      const max=Math.max(-l,r,-d,h);
      if(max>a.extreme){a.extreme=max;a.at=[t,l,r,d,h];}
      if(max>1)a.times.add(Math.floor(t/10)*10);
      a.edge[0]=Math.min(a.edge[0],l);a.edge[1]=Math.max(a.edge[1],r);
      a.edge[2]=Math.min(a.edge[2],d);a.edge[3]=Math.max(a.edge[3],h);
      a.fill=Math.min(a.fill,.5*Math.max(r-l,h-d));
   }
}
console.log({nearest,tightest,rim,rimAt,lip:lip.length,length:g.length,steps,wet,room,closest,stepSize,run,highest,lowest,minimum,off,crest,bad,over,ms:elapsed/steps});
for(const a of framing)console.log(a.edge.map(round).join(' '),round(a.fill),'peak',a.at[0],[...a.times].join(','));

assert.equal(off+crest+bad+over,0,'Unsupported foot, invalid normal or plate in view');
assert(lip.length>0&&nearest>.08,'An edge of the plate passes in front of the animal');
assert(closest>.009&&room>.009&&wet>.02,'Lens intersects the reef');
assert(minimum>.35,'Skirt penetrates the rock');
assert(highest<=.05&&lowest>=-.6,'Foot lifted or sunken');
assert(framing.every(p=>p.extreme<1.&&p.fill>.302),'Out of frame');
