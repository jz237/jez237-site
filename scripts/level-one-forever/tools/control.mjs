// Browser scheduling control. Use a single untextured canvas and a worker
// which does nothing except clear the surface. No game code is loaded.
import {chromium} from 'playwright'
import {startDisplay} from './display.cjs'
import {fork} from 'node:child_process'
import {cpus} from 'node:os'
import {mkdirSync,writeFileSync} from 'node:fs'
const [name='20-control',span='90000']=process.argv.slice(2)
const uhd=process.argv.includes('--uhd')
const base='qa/rounds/'+name
mkdirSync(base,{recursive:true})
const c=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
let sampling,heat
try{
 const p=await c.newPage({viewport:uhd?{width:3840,height:2160}:{width:1920,height:1080}})
 const cd=await c.newBrowserCDPSession()
 let prev
 const cpu=[]
 sampling=setInterval(async()=>{
   const sample=cpus().reduce(([idle,total],{times:v})=>[idle+v.idle,total+v.sys+v.nice+v.idle+v.user+v.irq],[0,0])
   try{
    const {processInfo}=await cd.send('SystemInfo.getProcessInfo')
    const t=Date.now(),used=processInfo.reduce((s,a)=>s+a.cpuTime,0)
    if(prev&&t>prev.t&&sample[1]>prev.sample[1])cpu.push([t,Math.round(100*(1-(sample[0]-prev.sample[0])/(sample[1]-prev.sample[1]))),+((used-prev.used)*1000/(t-prev.t)).toFixed(3)])
    prev={t,used,sample}
   }catch{}
 },155)
 if(process.argv.includes('--pressure')){
    heat=fork(new URL('./pressure.mjs',import.meta.url),[String(6+Math.ceil(+span/1000))],{windowsHide:true})
    await p.waitForTimeout(3600)
 }
 const capture=process.argv.includes('--viz')?await startDisplay(await c.newBrowserCDPSession(),p,60):null
 const row=await p.evaluate(time=>new Promise(resolve=>{
    const canvas=document.body.appendChild(document.createElement('canvas'))
    canvas.width=innerWidth;canvas.height=innerHeight
    const off=canvas.transferControlToOffscreen()
    function task(){
       let gl
       self.onmessage=({data:m})=>{
         if(m.canvas){gl=m.canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});postMessage('on');return}
         const now=performance.now()
         gl.clearColor(Math.sin(now*.001)*.1+.28,.14,.23,1)
         gl.clear(gl.COLOR_BUFFER_BIT)
         postMessage([now,performance.now()-now])
       }
    }
    const w=new Worker(URL.createObjectURL(new Blob(['('+task.toString()+')()'],{type:'text/javascript'})))
    const sent=[],done=[],raf=[]
    let start,busy=false
    function frame(){
       const now=performance.now()
       if(!start)start=now
       raf.push(now)
       if(!busy){busy=true;sent.push(now);w.postMessage(1)}
       if(now-start<time)requestAnimationFrame(frame)
       else resolve({raf,done,sent,origin:performance.timeOrigin})
    }
    w.onmessage=({data})=>{
      if(data==='on')requestAnimationFrame(frame)
      else {busy=false;done.push(performance.now())}
    }
    w.postMessage({canvas:off},[off])
  }),Number(span))
  const viz=capture?await capture():null
  writeFileSync(base+'/control.json',JSON.stringify({...row,cpu,viz}))
  if(capture)console.log('Blank 4K control',JSON.stringify(viz.report),'CPU median',cpu.map(a=>a[1]).sort((a,b)=>a-b)[cpu.length>>1])
  for(let name of ['raf','sent','done']){
    const data=row[name].slice(1).map((val,i)=>[val-row[name][i],val+row.origin]).sort((a,b)=>b[0]-a[0])
    console.log(name,data.length,'>50',data.filter(v=>v[0]>50).length,'p99',data[Math.floor(data.length*.01)][0].toFixed(1))
    for(const [elapsed,now] of data.slice(0,5))console.log([elapsed.toFixed(1),...cpu.find(a=>a[0]>=now-45)?.slice(1)||[]])
  }
}finally{if(heat?.connected)heat.send('stop');clearInterval(sampling);await c.close()}
