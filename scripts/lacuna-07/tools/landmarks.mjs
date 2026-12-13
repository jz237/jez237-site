import assert from 'node:assert/strict'
import {T,V} from '../app/core.js'
import {Ribbon} from '../app/rig.js'
import {HEARTS} from '../app/organs.js'
import {section} from '../app/section.js'
import {conduct,memory} from '../app/director.js'
let rig=new Ribbon(),maxError=0,count=0
for(let t of [62,215,241,390,435]){
 rig.update(conduct(t,t,memory()))
 for(let pos of HEARTS){
  let b=rig.basis(...pos),mat=new T.Matrix4().makeBasis(b.x,b.y,b.z).scale(V(.08,.12,.066)).setPosition(b.p)
  for(let n of [V(0,0,1),V(1,0,0),V(.4,.6,.7).normalize()]){
   for(let k of [-.04,0,.04,.21]){
    const d=n.dot(b.p)+k,q=section(mat,n,d)
    assert.equal(!!q,k<.2)
    if(q)for(let p of q){let err=Math.abs(n.dot(p)-d)+Math.abs(p.clone().applyMatrix4(mat.clone().invert()).length()-1);maxError=Math.max(maxError,err);count++}
   }
  }
 }
}
console.log(count,'landmarks, maximum plane plus unit-radius error',maxError);assert(maxError<1e-6)
import {chamberShell,cutMesh} from '../app/cut.js'
let shells=[chamberShell(0),chamberShell(1)],tested=0,err=0
for(let type=0;type<2;type++)for(let time of [61,214,385,412]){
 rig.update(conduct(time,time,memory()))
 for(let heart of HEARTS){
  let {x,y,z,p}=rig.basis(...heart),matrix=new T.Matrix4().makeBasis(x,y,z).scale(V(.083,.122,.066)).setPosition(p)
  for(let n of [V(0,0,1),V(.13,.65,-.3).normalize(),V(1,0,0)]){
   for(let cutting of [-.048,0,.031,.25]){
    let d=p.dot(n)+cutting
    let count=cutMesh(shells[type],matrix,n,d,(a,b)=>{tested+=2;err=Math.max(err,Math.abs(a.dot(n)-d),Math.abs(b.dot(n)-d))})
    assert((count>0)===(cutting<.2))
   }
  }
 }
}
console.log('shared mesh endpoints',tested,'max error (m)',err);assert(err<1e-10)
