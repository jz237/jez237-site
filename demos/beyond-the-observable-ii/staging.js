// Missing module workers (and blocked workers) fall back to the same
// deterministic functions on the main thread, never to a proxy picture.
import {composeBuffers,noiseMap} from './matter.js'
import {build} from './worlds.js'
let worker,counter=0,disabled=false,queued=new Map()
function finish(token,packet){
 let job=queued.get(token)
 if(!job)return
 queued.delete(token);clearTimeout(job.timer);job.done(packet)
}
function offline(){
 disabled=true;worker?.terminate();worker=null
 for(let id of queued.keys())finish(id,null)
}
export function prepareBuffers(row,trace){
 if(disabled||!globalThis.Worker)return Promise.resolve(null)
 if(!worker){
   try{
     worker=new Worker(new URL('./weave.js',import.meta.url),{type:'module'})
     worker.onmessage=({data:{token,packet}})=>finish(token,packet)
     worker.onerror=e=>{e.preventDefault();offline()}
     worker.onmessageerror=offline
   }catch{offline();return Promise.resolve(null)}
 }
 return new Promise(done=>{
    let token=++counter
    queued.set(token,{done,timer:setTimeout(()=>finish(token,null),3900)})
    try{worker.postMessage({token,row,trace})}catch{offline()}
 })
}
export function assemble(row,trace,packet){
 noiseMap()
 if(packet?.length){
   try{
     const w=composeBuffers(packet,()=>build(row,trace));w.prepared=true;return w
   }catch{}
 }
 return build(row,trace)
}
