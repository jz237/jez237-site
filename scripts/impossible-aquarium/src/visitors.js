import * as T from 'three';
import {v,rng,col,put,TAU,PI,up,smooth,mix,damp,gate} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {crab} from './porter.js';
import {scallop} from './disco.js';
import {parchment} from './parchment.js';

const ivory=col(0xffe5b4),purple=col(0x3e2641);
const scratch=v();
function inhabitant(w,root,B,name,mat=colonyShader(w.U)){
 const mesh=put(root,B.make(),mat,name);
 mesh.frustumCulled=true;
 return mesh;
}
// Small mysids hold station in the eddy immediately above the tube. Individuals
// hover for different intervals and then flick their tails to catch up.
function mysids(w,root,tip){
 const N=17,B=new MeshBatch(),R=rng(7958);
 const shell=col(0x90bdb3),ember=col(0xe6b082),jet=col(0x041f30);
 B.tube([v(-.005,-.001,0),v(-.001,0,0),v(.002,.0003,0),v(.004,.0001,0)],
   [.00028,.00088,.001,.00058],shell,ember,6,0,8);
 for(const f of [-1,1]){
   B.oval(v(.00361,.00082,f*.00066),v(.00044,.00049,.00048),jet,7,.11,7,5);
   B.tube([v(-.0046,-.00088,0),v(-.0059,-.00137,.00056*f)],[.00019,.00047],ivory,shell,6,0,5);
   B.tube([v(.0038,.00023,f*.0003),v(.007,.00113,.0014*f)],[.00011,.000035],ivory,shell,2,0,4);
   for(let j=0;j<4;j++)B.tube([v(.0016-.001*j,0,0),v(.0006-.001*j,-.0017,.00062*f)],[.00014,.000034],shell,ivory,7,0,3);
 }
 const group=new T.InstancedMesh(B.make(),colonyShader(w.U),N);
 group.name='Mysids';group.frustumCulled=false;root.add(group);
 const occupants=Array.from({length:N},(_,i)=>[R(.54,1.18),R(-.063,.089),R(-.051,.063),R(0,6.28),R(.4,1.36),R(-.06,.06)]);
 const o=new T.Object3D();
 function update(still,t,open){
   let cycle=still%317.;
   let pass=cycle<129?0:cycle<202?1:2;
   let local=cycle-[60,145,253][pass],hand=pass===1?-1:1;
   group.visible=local>0&&local<41;
   if(!group.visible)return;
   for(let i=0;i<N;i++){
     let [size,height,depth,phase,speed,lateral]=occupants[i];
     let k=local-2-i*.34+.17*Math.sin(i*.15*t);
     let across=smooth(.0,9.,k)*.41+smooth(9.,22.,k)*.14+smooth(22.,31.,k)*.45;
     let flit=Math.sin(phase+t*speed*2.63+.39*Math.cos(6*t+i));
     let flee=gate(k,12,12.24,13.3,16.5)+.68*gate(k,18,18.15,19,20.1);
     o.position.copy(tip).add(scratch.set(
       hand*((across-.5)*.963+lateral+.019*flit+.043*flee),
       .108+height+.033*Math.sin(t*.93+phase)+.037*flee,
       -.104+depth+.029*Math.cos(t*.63+phase)-.017*flit));
     o.scale.setScalar(size*gate(k,0,3,27,31));
     o.rotation.set(.14*flit,pass===1?PI+.21*flit:.19*flit,.22*flit+.19*flee);
     o.updateMatrix();group.setMatrixAt(i,o.matrix);
   }
   group.instanceMatrix.needsUpdate=true;
 }
 return {group,update};
}
function fanWorm(w){
 // A pair of coiled crowns. Each radiole carries two rows of pinnae.
 const p0=w.reef.site(v(1.436,-1.538,-4.83),v(0,0,1));
 const tip=p0.p.clone().add(v(-.04,.113,-.134)),root=new T.Group(),crown=new T.Group();
 const plum=col(0xc52947),cream=col(0xffe6af),R=rng(573);
 const B=new MeshBatch(),tube=new MeshBatch();
 const cloud=mysids(w,root,tip);
 let n=v(-.091,.72,-.69).normalize();
 parchment(tube,p0.p,tip,n);
 inhabitant(w,root,tube,'Parchment tube');
 for(let s of [-1,1])for(let j=0;j<35;j++){
   let k=j/34,a=k*TAU*1.27;
   let start=v(s*.009,-.003,.004);
   let d=v(s*Math.cos(a)*.86,.85+1.16*k,Math.sin(a)).normalize();
   const side=v(-s*Math.sin(a),0,Math.cos(a));
   let len=R(.089,.11)*(1.-.29*k);
   let path=[],r=[];
   for(let l=0;l<=26;l++){
     let t=l/26;
     let h=start.clone().addScaledVector(d,t*len);
     h.y+=.009*Math.sin(t*2.5+1.3*k)*t;
     h.x+=s*.038*t*t;
     path.push(h);r.push(mix(.00147,.00041,t));
     if(l<3)continue;
     for(let f of [-1,1]){
       let P=h.clone().addScaledVector(side,f*(.0041+.0049*Math.sin(PI*t))).addScaledVector(d,.004);
       const bar=(l+Math.floor(3*k))%9;
       const pigment=bar<2?purple:bar<5?plum:cream;
       B.tube([h,P],[.00088,.00024],pigment,pigment.clone().lerp(cream,.44),2,.0059,4,k,t,t+.04);
     }
   }
   B.tube(path,r,plum,cream,2,.0059,6,k);
 }
 w.fauna.add(root);root.add(crown);crown.position.copy(tip);crown.quaternion.setFromUnitVectors(up,n);
 inhabitant(w,crown,B,'Christmas fan');
 let still=0,aperture=0;
 const previous=v(),view=v(),last=v();
 function update(t,e,dt,reset){
   let d=tip.distanceTo(w.camera.position);
   w.camera.getWorldDirection(view);
   const quiet=previous.distanceTo(w.camera.position)<Math.max(.0005,.012*dt)&&last.angleTo(view)<.0019;
   const touch=w.U.activeTouch.value;
   if(reset||d>2.78||!quiet||touch.w>.12&&scratch.set(touch.x,touch.y,touch.z).distanceTo(tip)<.89)still=0;
   else still+=dt;
   const seq=still%317;
   const hide=gate(seq,47,47.22,50.04,57.3)+gate(seq,80,80.21,85,94)+gate(seq,163,163.169,166,169)+gate(seq,218,218.29,234,239)+gate(seq,289,289.18,299,306);
   const open=smooth(4.9,10.8,still)*(1.-hide);
   aperture=reset?0:damp(aperture,open,open<aperture?22.:2.41,dt);
   root.visible=d<5.34;
   cloud.update(still,e,open);
   crown.quaternion.setFromUnitVectors(up,n);
   crown.rotateZ(.054*Math.sin(e*.67)+.027*Math.sin(e*1.341));
   crown.rotateX(.11*Math.sin(e*.416)+.041*Math.cos(1.28*e));
   crown.visible=aperture>.013;
   crown.scale.set(.14+.86*aperture,.097+.903*aperture,.14+.86*aperture);
   crown.position.copy(tip).addScaledVector(n,-.029*(1.-aperture));
   previous.copy(w.camera.position);last.copy(view);
 }
 return {tip,root,crown,cloud,update,get still(){return still}};
}

export function visitors(w){
 const shy=fanWorm(w),carrier=crab(w),flame=scallop(w);
 return {shy,carrier,flame,update(...a){shy.update(...a);carrier.update(...a);flame.update(...a)}};
}
