import assert from 'node:assert/strict'
import {V} from '../app/core.js'
import {memory,touch,conduct,updateMind} from '../app/director.js'
import {Ribbon} from '../app/rig.js'
for(let chord of [[.31,.82],[.94,.21]]){
 let m=memory(),x=106
 for(let i=0;i<2;i++){
  for(let t of [x,x+chord[0],x+chord[0]+chord[1]])touch(m,t,t,.44,V())
  x+=2.68
 }
 const state=conduct(m.reply+.01,110,m)
 console.log('rhythm',m.chord,'chamber offsets',state.offsets,'impact',m.impact,'repeat',m.pattern)
 assert(m.pattern===1&&m.impact<.88)
 assert(Math.abs(state.offsets[1]-chord[0])<1e-6)
 assert(Math.abs(state.offsets[2]-chord[0]-chord[1])<1e-6)
 updateMind(m,15,m.last+21,true);assert(m.still===1)
 let rig=new Ribbon(),arrival=[]
 for(let step=0;step<100;step++){
  rig.update(conduct(m.last+step*.01,112,m))
  for(let [i,idx] of [18,32,52].entries())if(arrival[i]==null&&rig.data[2048+idx*4+3]>.2)arrival[i]=step*.01
 }
 console.log('wave arrival',arrival)
 assert(arrival[0]<arrival[1]&&arrival[1]<arrival[2])
}
