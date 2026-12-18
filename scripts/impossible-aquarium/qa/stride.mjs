// Measure the lateral excursion on the body, the tail and in a turn.
// Lengths are percentages of a fish's total length. Rates use seconds.
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
globalThis.location={search:''};
const base=process.argv[2]||'src';
const {chain,bendChain,moveSection,propel}=await import(pathToFileURL(resolve(base,'spine.js')));
const unit=value=>({value}),fixed=n=>+n.toFixed(3);
const checks=[];
for(const [kind,name] of [[0,'silver'],[1,'copper'],[2,'regal'],[3,'goby'],[7,'yellow'],[10,'black'],[9,'clown']]){
 const U=Object.fromEntries(['bend','speed','brake','effort','finPhase','finBeat','tailLag','time'].map(n=>[n,unit(0)]));
 U.vertebrae=unit(chain());
 const f={kind,uniforms:U,seed:.339,phase:.61,paddle:.452,urge:new Vector3()};
 const mid=x=>moveSection(U.vertebrae.value,x,0,1)*100;
 let strain=0,curvature=0,extra=0;
 const measure=()=>{
   const path=U.vertebrae.value;
   for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      strain=Math.max(strain,Math.abs(1-32*Math.hypot(a.x-b.x,a.y-b.y)));
      curvature=Math.max(curvature,32*Math.abs(a.z*b.w-a.w*b.z));
      extra=Math.max(extra,Math.abs(1-Math.hypot(a.z,a.w)));
   }
   assert.equal(mid(.22),0);
 };
 function excursion(load){
   U.effort.value=load;U.bend.value=U.tailLag.value=0;
   let cycle=[];
   for(let s=0;s<720;s++){
      U.finPhase.value=2*Math.PI*s/720;bendChain(f);measure();
      cycle.push([mid(-.112),mid(-.31),mid(-.493)]);
   }
   return cycle[0].map((x,i)=>{let m=cycle.map(q=>q[i]);return fixed(Math.max(...m)-Math.min(...m))});
 }
 const hover=excursion(.135),swim=excursion(.54),sprint=excursion(1.1);
 // Check recovery to the resting curve. The goby rests with a
 // lateral bend when propped on the sand.
 U.effort.value=0;bendChain(f);
 const rest=mid(-.493);
 function probe(hz){
   const values=[];
   for(let i=0;i<=hz*2;i++){
     const t=i/hz;
     const yaw=t>0&&t<=1?2:0;
     propel(f,t,1/hz,i===0,.41,0,yaw/hz);
     U.effort.value=0;bendChain(f);measure();
     if([.05,.1,.2,.5,1,1.05,1.1,1.2,1.5,2].some(x=>i===Math.round(x*hz)))values.push(fixed(rest-mid(-.493)));
   }
   return values;
 }
 const turn=probe(120);
 const response=probe(60),difference=Math.max(...turn.map((x,i)=>Math.abs(x-response[i])));
 for(const sign of [-1,1]){
   U.effort.value=1.1;U.bend.value=.735*sign;U.tailLag.value=.74*sign;
   for(let s=0;s<144;s++){U.finPhase.value=2*Math.PI*s/144;bendChain(f);measure()}
 }
 assert(strain<1e-12&&extra<1e-12&&sprint[2]<37&&curvature<15&&Math.abs(turn.at(-1))<.1&&difference<1.35,name);
 checks.push({name,hover,swim,sprint,turn,strain,curvature:fixed(curvature),difference:fixed(difference)});
}
console.log(JSON.stringify(checks,null,2));
