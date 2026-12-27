// Bounded QA-only background load. Run below normal priority and immediately
// back off if the machine is busy. No changes to the browser or other tasks.
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {cpus,constants,setPriority} from 'node:os'
if(isMainThread){
  setPriority(0,constants.priority.PRIORITY_BELOW_NORMAL)
  const seconds=Math.max(1,Math.min(115,+process.argv[2]||22))
  const t1=Date.now()+1000*seconds
  const n=Math.min(27,Math.floor(.86*cpus().length))
  const mem=new SharedArrayBuffer(8)
  const v=new Int32Array(mem)
  const pool=Array.from({length:n},(_,id)=>new Worker(new URL(import.meta.url),{workerData:{mem,t1,id,n}}))
  let last
  const sample=()=>{
    const a=cpus().reduce((s,{times:t})=>[s[0]+t.idle,s[1]+t.idle+t.user+t.sys+t.irq+t.nice],[0,0])
    if(last&&a[1]>last[1]){
      const use=100*(1-(a[0]-last[0])/(a[1]-last[1]))
      const duty=Atomics.load(v,0)
      const aim=89-use
      const step=use>98?-13:Math.min(6,Math.max(-13,Math.round(.7*aim)))
      Atomics.store(v,0,Math.max(0,Math.min(100,duty+step)))
    }
    last=a
    if(Date.now()>=t1||!process.connected)stop()
  }
  const timer=setInterval(sample,145)
  const stop=()=>{
    clearInterval(timer);Atomics.store(v,1,1)
    for(const w of pool)w.terminate()
    if(process.connected)process.disconnect()
  }
  process.once('disconnect',()=>{clearInterval(timer);Atomics.store(v,1,1)})
  process.on('message',m=>{if(m==='stop')stop()})
  sample()
}else{
  const {mem,id,t1}=workerData,v=new Int32Array(mem)
  let x=31
  Atomics.wait(v,1,0,id*19%43)
  while(!Atomics.load(v,1)&&Date.now()<t1){
    const duty=Atomics.load(v,0)
    const start=performance.now()
    while(performance.now()-start<duty*.22){
       for(let j=0;j<2800;j++)x=Math.sqrt(x+.14+j)
    }
    const idle=22-(performance.now()-start)
    if(idle>.25)Atomics.wait(v,1,0,idle)
  }
  if(!Number.isFinite(x))throw new Error('Arithmetic failed')
}
