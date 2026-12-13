// The same sampled path exists in three spaces: fan sheet, limbus, final bridge.
// Samples have their own times; a long hold is not spread over the next segment.
import {Batch,U,T,V} from './fiber.js'
import {smooth,clamp,mix} from './memory.js'
export function chart(m,u){
 let i=clamp(m.beats.findLastIndex(t=>t<=u),0,m.beats.length-2)
 return (i+clamp((u-m.beats[i])/(m.beats[i+1]-m.beats[i]||1)))/(m.beats.length-1)
}
export function imprint(scene,m){
 let root=new T.Group();scene.add(root);let b=new Batch(root)
 let data=m.shape
 // Tissue follows the chart, not an arbitrary set of screen coordinates.
 for(let j=0;j<3;j++){
 let pts=data.map(([x,y,z],i)=>{
 let u=i/(data.length-1)
 if(j===0)return [4+x*1.68,1.15+y*1.1,.17+.33*z]
 if(j===1){
 let a=1.38-.49*x,rad=16.7+y*4
 return [rad*Math.cos(a),-20+rad*Math.sin(a),3.7+z*2]
 }
 return [-.091+.182*u,.023*y*Math.sin(u*Math.PI),.013*x*Math.sin(u*Math.PI)]
 })
 for(let k=0;k<12;k++){
 let s=[.024,.17,.0028][j],r=k===0?0:s*1.27,a=k*2.4
 b.tube(pts.map(([x,y,z],i)=>[x,y+r*Math.sin(a+i*.7),z+r*Math.cos(a+i*.7)]),s*(k?.18:1),25+j,8,Math.max(92,pts.length*4),7,k/12,.15)
 }
 }
 b.flush()
 return {dispose(){b.dispose();scene.remove(root)},step(t,sim,o){
 let u=t>=550?(t-550)/8:t>=520?(t-520)/6:((t-120)%15)/7
 let strength=(t>=120&&t<190?smooth(120,124,t)*smooth(183,177,t):t>=520&&t<559?smooth(520,522,t)*smooth(559,557,t):0)
 let age=sim-m.bridge
 if(t>=610&&m.bridge>=0){u=age%5/4;strength=smooth(0,1.4,age)}
 if(t>=120&&t<190&&U.answer.value.x>0.)u=U.answer.value.y
 root.visible=!!strength&&!o.compare;U.ink.value.set(chart(m,u),strength,clamp(1.17-u,0,1),m.user?1:0)
 }}
}
