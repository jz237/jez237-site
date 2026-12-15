// Geometry only. No network, audio, DOM, canvas or renderer in this worker.
import {composeBuffers,noiseMap} from './matter.js'
import {build} from './worlds.js'
noiseMap()
self.onmessage=({data:{token,row,trace}})=>{
 const packet=[]
 try{
   const w=composeBuffers(packet,()=>build(row,trace))
   const transfers=new Set()
   function add(x){
     if(ArrayBuffer.isView(x))transfers.add(x.buffer)
     else if(Array.isArray(x))x.forEach(add)
   }
   for(const part of packet)add(part.data)
   self.postMessage({token,packet},[...transfers])
   w.dispose()
 }catch{self.postMessage({token,packet:null})}
}
