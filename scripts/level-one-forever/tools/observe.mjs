// Add a frame recorder to a disposable local worker bundle. The release build
// never imports it. Three counters include draw calls for reflections and shadows.
import {readFileSync} from 'node:fs'
import {cpus} from 'node:os'
export async function measure(page){
 const records={system:[],frames:[],active:[]}
 const browser=page.context().browser(),cdp=await browser.newBrowserCDPSession()
 let reference,pending=false
 const sample=async()=>{
   if(pending)return
   pending=true
   try{
     const {processInfo}=await cdp.send('SystemInfo.getProcessInfo')
     const now=Date.now(),sum=processInfo.reduce((s,row)=>s+row.cpuTime,0)
     if(reference&&sum>=reference.sum&&now>reference.now){
       records.active.push([now,+((sum-reference.sum)*1000/(now-reference.now)).toFixed(2)])
     }
     reference={now,sum}
   }catch{}finally{pending=false}
 }
 let old=null
 const timer=setInterval(()=>{
   const sum=cpus().reduce((t,{times:c})=>[t[0]+c.idle,t[1]+c.sys+c.nice+c.idle+c.irq+c.user],[0,0])
   if(old)records.system.push([Date.now(),Math.round((1-(sum[0]-old[0])/(sum[1]-old[1]))*100)])
   old=sum;sample()
 },210)
 timer.unref()
 const src=readFileSync('build/studio.js','utf-8')
 if(!src.includes('scene.draw(data.state, null)'))throw Error('Expected QA studio.js')
 let code=src.replace('scene.draw(data.state, null)',"const measureRow = meter(scene, data, t);")
   .replaceAll('layers: scene.still.count','profile:measureRow,layers: scene.still.count')
 code+='\n'+meter.toString()+'\n'
 if(!code.includes("profile:measureRow"))throw Error('Expected QA renderer')
 await page.route('**/studio.js*',route=>route.fulfill({contentType:'text/javascript',body:code}))
 await page.addInitScript(()=>{
   window.measured=[]
   const original=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(m,...args){
    if(m?.op==='open')this.addEventListener('message',({data})=>{
      if(data.op==='drawn')window.measured.push([data.stamp,performance.now(),data.delta,...data.profile])
    })
    return Reflect.apply(original,this,[m,...args])
   }
 })
 return async ()=>{
  clearInterval(timer);await cdp.detach()
  const result=await page.evaluate(()=>({frames:measured,origin:performance.timeOrigin}))
  return {...result,system:records.system,active:records.active}
 }
}
function meter(d,data,stamp){
  const r=d.r,gl=r.getContext(),i=r.info
  if(!d.meters){
    i.autoReset=false
    const perf=d.meters={current:[],banks:[],passed:0}
    for(const [owner,name] of [[d.stages[4],'update'],[d.mirror,'paint'],[r,'render'],[d.negative,'expose']]){
      const original=owner[name]
      owner[name]=function(...args){
        const t=performance.now()
        const prev=i.render.calls
        const out=original.apply(this,args)
        perf.current.push([name+(name==='render'?args[0]===d.stages[4].scene?(args[1]===d.mirror.camera?'Reflection':'Main'):args[0]===d.scene?'Film':'Other':''),+(performance.now()-t).toFixed(2),i.render.calls-prev])
        return out
      }
    }
  }
  const perf=d.meters
  perf.current=[]
  let pending=0
  while(perf.banks.length){
    if(gl.clientWaitSync(perf.banks[0],0,0)===gl.TIMEOUT_EXPIRED)break
    gl.deleteSync(perf.banks.shift())
  }
  pending=perf.banks.length
  i.reset()
  d.draw(data.state,null)
  if(pending<8)perf.banks.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0))
  const a=data.state
  return [a.phase,+a.hero.x.toFixed(3),+a.era.toFixed(2),d.scale,i.memory.geometries,i.memory.textures,i.programs.length,i.render.calls,i.render.triangles,pending,perf.current]
}
