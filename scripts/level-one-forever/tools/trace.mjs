// A short fresh-load trace. Drive the controls, store aggregate activity over
// missed frames only. No screenshots or page data in the trace.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const [track='16-before',mode='cold',origin='build']=process.argv.slice(2)
const base='qa/rounds/'+track+'/'+mode
mkdirSync(base,{recursive:true})
const web=serve(origin,0)
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const p=await b.newPage({viewport:{width:1920,height:1080}})
try{
 const client=await b.newBrowserCDPSession(),events=[]
 client.on('Tracing.dataCollected',({value})=>{for(let e of value)events.push(e)})
 p.on('pageerror',err=>console.log(err.message))
 await p.addInitScript(()=>{
   window.hiccups=[];window.durations=[]
   let start=0,made=false,ready=false,oldStamp=0,paint=0
   const original=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(o,...a){
     if(o?.op==='open')this.addEventListener('message',({data:d})=>{
       if(d?.op==='drawn'){
         const tick=performance.now()
         if(start&&tick-paint>37)hiccups.push([paint,tick,'arrived',x,d.delta])
         paint=tick
       }else if(d?.op==='ready')ready=true
     })
     if(o?.op==='frame'){
       const now=performance.now()
       if(o.state.phase==='start'&&ready)window.running=true
       if(o.state.phase==='out'){
         if(!start){performance.mark('gameout');start=now}
         if(now-oldStamp>37)hiccups.push([oldStamp,now,'submitted',o.state.hero.x])
         durations.push(now-oldStamp)
       }
       oldStamp=now;window.x=o.state.hero.x
     }
     return Reflect.apply(original,this,[o,...a])
   }
 })
 const styles={
  'noshade':'#game .shade{display:none!important}',
  'dot':'#ticks .tick:before{border-radius:0!important;box-shadow:none!important}',
  'glaze':'#game .shade{opacity:.001}#ticks .tick.borrowed::before{box-shadow:none!important}',
  'faint':'.booting #game .shade{opacity:.01}.tick.borrowed::before{box-shadow:none!important;transform:translateX(-50%) scale(1.6)}',
  'square':'#timeline,#auto,.keyHint kbd{border-radius:0!important}#ticks .tick:before{border-radius:0!important}',
  'panels':'#help,#bottom,#over,#quote{visibility:hidden!important}',
  'labels':'#help,#over,#quote{visibility:hidden!important}',
  'corners':'#game *:not(svg),#game *:before{border-radius:0!important;box-shadow:none!important;outline:none!important}',
  'hud':'#game>*:not(canvas){visibility:hidden!important}',
  'grad':'#game .shade,#bottom{display:none!important}',
  'shadow':'#game *{filter:none!important;backdrop-filter:none!important;text-shadow:none!important}',
  'noborrow':'#help{visibility:hidden!important}.tick.borrowed::before{box-shadow:none!important}'
 }
 if(styles[mode])await p.route('**/tide.css*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+'\n'+styles[mode]})})
 if(mode.includes('flat'))await p.route('**/tide.css*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+'\n*{box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important;filter:none!important}#thumb{outline:0}#help,#borrow{border:none}'} )})
 if(mode.includes('quiet'))await p.route('**/tide.css*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+'\nbody[data-phase=out]>:not(canvas){display:none!important}'} )})
 await p.goto('http://127.0.0.1:'+web.address().port+'/')
 await p.waitForFunction(()=>window.running&&!document.body.classList.contains('booting'))
 await client.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,v8,blink_gc,disabled-by-default-v8.gc,gpu,viz,toplevel,renderer.scheduler',options:'record-until-full'})
 await p.waitForTimeout(420)
 await p.evaluate(()=>{performance.mark('traceSync');window.sync=performance.getEntriesByName('traceSync')[0].startTime})
 await p.keyboard.press('Enter')
 await p.keyboard.press('Digit5');await p.waitForTimeout(543)
 await p.keyboard.down('ArrowRight')
 for(const [x,code] of [[2.83,'Space'],[8.98,'Space'],[15.35,'KeyB'],[20.24,'Space']]){
    await p.waitForFunction(x=>window.x>=x,x,{timeout:4700})
    await p.keyboard.press(code)
 }
 await p.waitForTimeout(1640);await p.keyboard.up('ArrowRight')
 await new Promise(resolve=>{client.once('Tracing.tracingComplete',resolve);client.send('Tracing.end')})
 const obs=await p.evaluate(()=>({hiccups,sync,x,durations}))
 const mark=events.find(e=>e.name==='traceSync')
 if(!mark)throw Error('Missing synchronization')
 const names=new Map()
 for(let e of events)if(e.name==='thread_name')names.set(e.tid,e.args.name)
 const offset=mark.ts/1e3-obs.sync
 const dur=events.filter(e=>e.dur>1650&&e.ph==='X').map(e=>({t:e.ts/1e3-offset,duration:e.dur/1e3,thread:names.get(e.tid),name:e.name}))
 let info=obs.hiccups.map(([prev,ts,why,x,delta])=>{
   const acts=dur.filter(e=>e.t<ts+1&&e.t+e.duration>prev&&e.duration<1560&&e.duration>3).sort((a,b)=>b.duration-a.duration)
   const counted=new Set()
   return [Math.round(prev-obs.sync),+(ts-prev).toFixed(1),why,+x.toFixed(2),+delta?.toFixed(2),...acts.filter(e=>{
     if(!e.thread||['ThreadControllerImpl::RunTask','ThreadPool_RunTask','ThreadPool_RunTaskWithPriority','RunTask','SimpleWatcher::OnHandleReady','RunLoop::Run','ThreadControllerImpl::DoWork'].includes(e.name))return false
     const id=e.name+e.thread
     if(counted.has(id))return false
     counted.add(id);return true
   }).slice(0,10).map(e=>e.thread+':'+e.name+':'+e.duration.toFixed(1))]
 })
 console.log('Final X',obs.x,'frames',obs.durations.length,'events',events.length,'times',info.length)
 console.log(info.filter(e=>e[2]==='submitted').slice(0,6))
 writeFileSync(base+'/cpu.json',JSON.stringify({obs,info,dur}))
}finally{await b.close();web.close()}
