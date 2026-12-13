// Reuse the browser's actual geometry, pose and camera at 60 Hz.
globalThis.location={search:''};
const {manta}=await import('../src/manta.js');
import * as T from 'three';
const {v}=await import('../src/base.js');
const ray=manta({mobile:process.env.MOBILE==='1',fauna:new T.Group(),U:{visitor:{value:new T.Vector4()}}});
const g=ray.fish.geometry.attributes.position;
const test=new T.PerspectiveCamera(50,1.6,.012,177);
const probe=v();
let high=0,turn=0,acc=0,near=6,closest=[],worse={};
let last=null,dir=null,dt=1/60,ang=0;
const stride=Number(process.env.STRIDE||1);
const attr=ray.fish.geometry.attributes;
let first=0,rows=0;
while(Math.abs(attr.rest.getX(first))>1.e-7)first++;
while(Math.abs(attr.rest.getX(first+rows))<1.e-7)rows++;
const front=first+rows-11;
let minJaw=2,maxJaw=0,minGate=1,maxGate=0;
const slot=[];
for(let i=0;i<g.count;i++){
  if(attr.rest.getX(i)<.22||attr.cut.getW(i)!==0)continue;
  let j=0;while(j<rows&&attr.respire.getZ(i+j)<.86)j++;
  if(j<rows){
    let k=0;
    for(let r=i;r<i+rows;r++){
      const open=attr.respire.getZ(r)>.82;
      if(open&&!k)slot.push(r);
      k=open;
    }
    break;
  }
  i+=rows-1;
}
if(slot.length!==5)throw Error('Expect five gill openings at the sample span');
const snap=p=>p.toArray().map(f=>f.toFixed(2)).join(' ');
for(let f=0;f<=30.9/dt;f++){
 const t=f*dt;
 const {pos,aim}=ray.view(t,test.aspect);
 test.position.copy(pos);test.lookAt(aim);
 if(!Number.isFinite(aim.distanceTo(pos)))throw Error('Non-finite view');
 if(dir){
   let speed=last.distanceTo(pos)/dt;
   const deg=dir.angleTo(test.quaternion)*180/Math.PI/dt;
   const tic=Math.abs(deg-ang)/dt;
   if(deg>turn){turn=deg;worse.turn=t}
   if(tic>acc){acc=tic;worse.ang=t}
   ang=deg;
   high=Math.max(high,speed);
 }
 last=pos;dir=test.quaternion.clone();
 if(t<.14||t>30.67||f%stride)continue;
 ray.pose(t);
 const width=g.getY(first)-g.getY(front);
 minJaw=Math.min(minJaw,width);maxJaw=Math.max(maxJaw,width);
 // Distance between the two crests surrounding each deep gill fold.
 for(const k of slot){
   const span=g.getZ(k+2)-g.getZ(k-1);
   minGate=Math.min(minGate,span);maxGate=Math.max(maxGate,span);
 }
 const lp=ray.fish.worldToLocal(pos.clone());
 let a=8,j=0;
 for(let i=0;i<g.count;i++){
   const l=probe.fromBufferAttribute(g,i).distanceTo(lp);
   if(!Number.isFinite(l+attr.normal.getY(i)))throw Error('Invalid manta vertex');
   if(l<a){j=i;a=l}
 }
 if(a<near){near=a;closest=[t,j,snap(lp),snap(probe.fromBufferAttribute(g,j))]}
 if((a<.32&&!(f%6)||!(f%30))&&process.argv.includes('--trace'))console.log(t,a.toFixed(3),j,snap(lp),snap(probe.fromBufferAttribute(g,j)),ang.toFixed(1));
}
console.log({rows,slot,minJaw,maxJaw,minGate,maxGate,high,turn,acc,near,closest,worse});
if(minJaw<.025||maxJaw>.12||maxJaw-minJaw<.02||minGate<=.0001||maxGate-minGate<.0005)throw Error('Check jaw or gill motion');
if(near<.39||turn>67||high>1.2)throw Error('Check passing shot');
