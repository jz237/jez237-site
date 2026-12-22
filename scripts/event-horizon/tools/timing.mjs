// Reduce recorded RAF samples and operating-system counters to a release table.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {evidence} from './browser.mjs'
import assert from 'node:assert/strict'
const folder=resolve(evidence,process.argv[2])
const opts=process.argv.slice(3)
const runs={}
const MiB=1048576
for(const key of opts.length?opts:['warm','cold']){
 const path=s=>resolve(folder,key,s),raw=JSON.parse(readFileSync(path('run.json')))
 const {build,t0,start,stop,wall,samples,marks,stats,readings}=raw
 assert.equal(raw.webgl,0)
 assert.deepEqual(raw.errors,[])
 const flag=seconds=>marks.find(m=>m.film>=seconds-1e-7)
 const begin=flag(420),end=flag(660)
 const duration=end&&begin?(end.at-begin.at)/1000:undefined
 const counters=existsSync(path('memory.csv'))?readFileSync(path('memory.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(row=>{
   const [ms,vram,shared,committed,gpuWorking]=row.split(',').map(Number)
   return {t:start+(ms-t0)/1000,vram:vram/MiB,shared:shared/MiB,committed:committed/MiB,gpuWorking:gpuWorking/MiB}
 }).filter(p=>p.t>=start&&p.t<=stop):[]
 const heap=marks.map(m=>({t:m.film,used:m.mem/MiB,tex:m.tex}))
 const peak=(set,k)=>set.reduce((a,b)=>!a||a[k]<b[k]?b:a,null)
 const nearby=t=>counters.reduce((a,b)=>!a||Math.abs(b.t-t)<Math.abs(a.t-t)?b:a,null)
 let t=start
 const stalls=[],bins=[]
 for(const ms of samples){
   t+=ms*.001
   if(ms>50.1)stalls.push({t,ms})
   const j=Math.floor((t-start)/5)
   if(!bins[j])bins[j]=[]
   bins[j].push(ms)
 }
 const windows=bins.map((x,i)=>{
   x.sort((a,b)=>a-b)
   return {t:start+i*5,n:x.length,mean:x.reduce((a,b)=>a+b,0)/x.length,p95:x[Math.floor(x.length*.95)],max:x.at(-1)}
 }).filter(x=>x.n>=90)
 const slowest=peak(windows,'mean')
 const peakMemory=peak(counters,'vram'),peakHeap=peak(heap,'used')
 const view=slowest?nearby(slowest.t+2.5):null
 const report={build,key,browser:raw.version,gpu:raw.gpu,config:raw.config,resolution:raw.drawBuffer,load:raw.load,
   wallSeconds:wall*.001,watchSeconds:duration,crossing:begin,inner:end,fps:stats.count*1000/wall,stats,
   stalls,peakMemory,peakHeap,atRim:nearby(374),atLamp:nearby(569),atMeeting:nearby(420),memorySamples:counters.length,
   partialHeapPeak:Math.max(...readings.map(x=>x.JSHeapUsedSize))/MiB,slowest,slowestMemory:view}
 runs[key]=report
 console.log(key,build,'elapsed',wall*.001,'inside',duration,'load',raw.load,'memory samples',counters.length)
 console.log('FPS',report.fps.toFixed(3),'frames',stats.count,'median/p95',stats.p50.toFixed(2),stats.p95.toFixed(2),'worst',stats.max.toFixed(2),'over 50ms',stalls.length)
 console.log('MiB peak GPU',peakMemory?.vram,'rim',report.atRim?.vram,'peak heap',peakHeap.used,'slowest five seconds',slowest)
 assert.ok(marks.every(m=>m.width===raw.drawBuffer[0]&&m.height===raw.drawBuffer[1]))
 assert.ok(Math.abs(wall*.001-stop+start)<.1,'duration')
 if(duration!=null)assert.ok(Math.abs(duration-240)<.1)
}
writeFileSync(resolve(folder,'timing.json'),JSON.stringify(runs,null,2))
