import {Ribbon} from '../app/rig.js'
import {Cuff} from '../app/cuff.js'
import {T} from '../app/core.js'
import {conduct,memory} from '../app/director.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const rig=new Ribbon(),c=new Cuff(new T.Group(),{mapBio:{value:null}},rig),m=memory()
const phases=[]
for(let chord of [[.52,.86],[.18,.18],[1.9,2.05]]){
 Object.assign(m,{chord,learned:true})
 let peak=0,ay=0,min=0,max=0,n=0,bad=0,maxStep=0,verts=null,frames=0
 const third=conduct(360,360,m).third
 for(let f=352.1;f<423.9;f+=Math.abs(third+1.4-f)<1.7?1/60:.42){
   let s=conduct(f,f,m);rig.update(s);c.update(s);frames++
   for(let x of [c.sleeve,c.strands.obj,c.veins.obj]){
     let pos=x.geometry.attributes.position
     for(let i=0;i<pos.count;i+=2){
       n++;let a=pos.getX(i),b=pos.getY(i),d=pos.getZ(i)
       peak=Math.max(peak,Math.hypot(a,d));ay=Math.max(ay,Math.abs(b));min=Math.min(min,d);max=Math.max(max,d);if(!Number.isFinite(a+b+d))bad++
     }
   }
   let arr=c.sleeve.geometry.attributes.position.array
   if(Math.abs(third+1.4-f)<1.68){
     if(verts)for(let k=0;k<arr.length;k+=27)maxStep=Math.max(maxStep,Math.hypot(arr[k]-verts[k],arr[k+1]-verts[k+1],arr[k+2]-verts[k+2]))
     verts=arr.slice()
   }
 }
 let q={chord,third,frames,n,peak,ay,min,max,bad,maxStep}
 phases.push(q);console.log(q)
 assert(peak<.885&&ay<.99&&min<-.32&&max>.32&&bad===0)
}
await writeFile('review/pressure.json',JSON.stringify(phases,null,2))
