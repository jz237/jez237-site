// Long, accelerated flights, including numerical conditions which are
// hard to reproduce by hand in a camera pointed through the horizon.
import {Voyage} from '../src/course.js'
import {readFileSync} from 'node:fs'
import {decodeTable} from '../src/tables.js'
import {unit} from '../src/kerr.js'
import assert from 'node:assert/strict'
const read=(p,n)=>{
 const b=readFileSync(new URL('../assets/'+p+'.f64',import.meta.url))
 return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),n)
}
const rows=read('geodesics')
const tables={approach:read('approach'),station:read('station',59)}
let failed=false
const checks=[
 [1.6001,'hover',350],[1.602,'hover',450],[1.73,'hover',620],[3,'orbit',960],
 [2.908,'orbit',1400],[11,'hover',2300],[1.53,'ship',240,[0,0,-1]],[1.12,'ship',210,[1,0,0]],
 [1.1,'ship',180,[0,.707,-.707],.99],[1.33,'ship',220,[1,0,0],.99],[1.53,'ship',160,[0,0,-1],.02],
 [1.52,'ship',250,[0,0,-1],0],[2.4,'ship',420,[0,0,-1]],[2.2,'ship',300,[0,1,0]],[10,'ship',360,[1,0,0]]
]
for(const [r,mode,N,burn,a=.8] of checks){
 const v=new Voyage(rows,tables)
 let world,step=0
 try{
   v.start('lab')
   if(a!==.8)v.setSpin(a)
   v.setMass(7.44)
   v.setRadius(r)
   v.fork(mode);v.speed=60;v.engine=5
   if(r>v.fall.marks.outer)v.addDrop()
   v.playing=true
   const durations=[]
   let firstMissing,missing=0,maxL=0,minL=8
   for(;step<N&&!v.ended;step++){
     let before=v.free.F
     const at=performance.now()
     v.advance(1/60,burn?unit(burn):null)
     world=v.scene()
     durations.push(performance.now()-at)
     const {F,lamps}=world
     if(!lamps.some(l=>l.n)&&v.customDrops.some(s=>!s.exhausted)){
       missing++
       firstMissing??=step
     }
     minL=Math.min(minL,lamps.length);maxL=Math.max(maxL,lamps.length)
     assert.ok([F.r,...F.u,...F.x,F.t,world.pg,...lamps.flatMap(l=>[l.g,...l.d])].every(Number.isFinite),'nonfinite result')
     assert.ok(Math.abs(F.m.inner(F.u,F.u)+1)<1e-4,'invalid clock')
     if(before.r<v.fall.marks.outer&&before.r>Math.max(.05,v.fall.marks.inner)+1e-8)assert.ok(F.r<before.r)
     if(durations.at(-1)>180){
       console.log('costly solve at',step,durations.at(-1).toFixed(1))
     }
   }
   durations.sort((a,b)=>a-b)
   console.log('r',r,'a',a,mode,'end',world.F.r.toFixed(4),'KS',world.F.t.toFixed(2),'frames',durations.length,'95th',durations[Math.floor(durations.length*.95)].toFixed(2),'lost',missing,'first',firstMissing,'lamps',minL,maxL,'cooled',v.customDrops.filter(s=>s.exhausted).length+v.free.sources.filter(s=>s.exhausted).length)
   assert.equal(missing,0,'missed a drop with light still in band')
 }catch(e){
   console.error('Failure at r',r,mode,'step',step,'observed',v.free?.F.r,e.message,e.stack.split('\n')[1])
   failed=true
 }
}
if(failed)process.exitCode=1
