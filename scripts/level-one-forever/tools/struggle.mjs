// Measure Chrome display events while a human would steer through the first two challenges.
// Runs completely outside the release. Use desktop Chrome and a 4K viewport.
import {chromium} from 'playwright'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fork} from 'node:child_process'
import {cpus} from 'node:os'
import {serve} from './server.mjs'
import {runPlayer} from './path.mjs'
import {startDisplay} from './display.cjs'
import assert from 'node:assert/strict'
const [track='heat',source='build',variant='block',detail='high',channel='chrome']=process.argv.slice(2)
const folder='qa/rounds/'+track+'/stress/'
const basename=folder+channel+'-'+detail+'-'+variant
mkdirSync(folder,{recursive:true})
const publicSite=source.startsWith('https://')
const web=publicSite?null:serve(source,0)
if(web&&!web.listening)await new Promise(go=>web.once('listening',go))
const link=publicSite?source+'/demos/level-one-forever/':'http://127.0.0.1:'+web.address().port+'/'
const expected=readFileSync((publicSite?'build':source)+'/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
const b=await chromium.launch({channel,headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const meter=[],errors=[]
let heat
let old,ms=0
function sample(){
 const v=cpus().reduce(([idle,sum],{times})=>[idle+times.idle,sum+Object.values(times).reduce((a,n)=>a+n,0)],[0,0])
 if(old&&v[1]!==old[1])meter.push([Date.now(),Math.round(100-100*(v[0]-old[0])/(v[1]-old[1]))])
 old=v
}
const scale=channel==='msedge'?1.5:1
let timer
try{
 const p=await b.newPage({viewport:{width:3840/scale,height:2160/scale},deviceScaleFactor:scale})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,144))})
 await p.addInitScript(({variant,detail})=>{
   if(detail==='high')localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'}))
   const watch=window.capture={ready:false,begin:false,launch:[],entry:[],blocks:[],runs:[],returns:[],bridges:[],issues:[]}
   // Each pair is a marker on the route and a foreground CPU task in milliseconds.
   const todo=variant.startsWith('block')?[[1.15,75],[5.55,164],[12.87,250],[17.55,110],[23,375],[29.52,135],[36.2,310],[42.5,223],[48,156],[55.55,730],[61.3,175],[67.4,420]]:[]
   if(variant.startsWith('storm'))for(let i=0;i<56;i++)todo.push([1.67+i*1.24,[92,74,137,89,103,215][i%6]])
   const send=Worker.prototype.postMessage
   let queued=false
   const startCpu=duration=>{
      const t=performance.now()
      let n=0,x=17
      do{
        for(let k=0;k<600;k++)x=Math.sqrt(x+1.5*k)
        n++
      }while(performance.now()<t+duration)
      watch.blocks.push([t,performance.now(),duration,n,x])
      queued=false
   }
   Worker.prototype.postMessage=function(m,...args){
    if(m?.op==='open')this.addEventListener('message',({data:d})=>{
      if(d.op==='progress'||d.op==='ready')watch.launch.push([d.n||d.op,Math.round(performance.now()),d.limited])
      if(d.op==='ready')watch.ready=true
      if(!watch.begin&&watch.ready&&watch.entry.length<195)watch.entry.push([Math.round(performance.now()),d.op,Math.round(d.delta||0),Math.round(d.debt||0),d.observe||d.steps,d.width])
      if(d.op==='error'||d.op==='lost')watch.issues.push(d.op)
      if(d.op==='drawn'&&watch.begin)watch.returns.push([performance.now(),d.delta,performance.now()-d.stamp,d.width,d.height,d.outputPixels,d.extra||0,d.observe||d.monitor||null,d.debt||0])
      if(d.op==='motion')watch.bridges.push([performance.now(),d.stamp,d.start,d.steps])
    })
    if(!watch.begin&&watch.ready&&watch.entry.length<195)watch.entry.push([Math.round(performance.now()),m.op,m.state?.phase,m.state?.era,m.stamp])
    if(m?.op==='frame'){
      const u=m.state
      watch.state={time:u.time,hero:{...u.hero},era:u.era,past:u.past,phase:u.phase,borrowed:u.borrowed,wheel:u.wheel,gates:u.gates,sink:u.sink,stars:u.stars,falls:u.falls}
      if(watch.begin){
        const x=u.hero.x
        watch.runs.push([performance.now(),u.time,x,u.hero.y,u.hero.feet,u.hero.jumps,u.falls,m.stamp])
        if(!queued&&todo.length&&x>=todo[0][0]){
           queued=true
           const [,duration]=todo.shift()
           setTimeout(()=>startCpu(duration),5)
        }
      }
    }
    return Reflect.apply(send,this,[m,...args])
   }
 },{variant,detail})
 if(variant.includes('fence')){
   assert.ok(!publicSite)
   const gauge=readFileSync('tools/gpu-meter.js','utf8')
   await p.route('**/studio.js*',r=>r.fulfill({contentType:'text/javascript',
     body:gauge+'\n'+readFileSync(source+'/studio.js','utf8')}))
 }
 const head=await p.goto(link,{waitUntil:'domcontentloaded'})
 assert.equal(head.status(),200)
 const bundle=await p.locator('script[src*="adventure.js"]').first().getAttribute('src')
 assert.ok(bundle.endsWith(expected))
 await p.waitForFunction(()=>capture.ready&&capture.state&&!document.body.classList.contains('booting'),null,{timeout:95000}).catch(async err=>{console.error('loading',await p.evaluate(()=>capture.launch));throw err})
 console.log('launch ms',await p.evaluate(()=>capture.launch))
 await p.keyboard.press('Enter')
 await p.keyboard.press('Digit5')
 await p.waitForFunction(()=>capture.state?.era===4,null,{timeout:37000}).catch(async err=>{
   const log=await p.evaluate(()=>[capture.state?.phase,capture.state?.era,capture.issues,Math.round(performance.now()),capture.entry])
   writeFileSync(basename+'-start.json',JSON.stringify(log))
   console.log('Modern',JSON.stringify(log).slice(-820),errors.slice(-2));throw err})
 await p.waitForTimeout(570)
 const pageCDP=await p.context().newCDPSession(p)
 if(variant.startsWith('throttle'))await pageCDP.send('Emulation.setCPUThrottlingRate',{rate:Number(variant.slice(8))})
 const read=()=>p.evaluate(()=>capture.state)
 if(variant.endsWith('load')){
   heat=fork(new URL('./pressure.mjs',import.meta.url),['30'],{windowsHide:true})
   await p.waitForTimeout(3473)
 }
 const input=runPlayer(false,true)
 const pressed=new Set()
 const key=async(k,on)=>{if(pressed.has(k)===!!on)return;if(on){pressed.add(k);await p.keyboard.down(k)}else{pressed.delete(k);await p.keyboard.up(k)}}
 const capture=await startDisplay(await b.newBrowserCDPSession(),p,variant.includes('fence')?3:300)
 const epoch=await p.evaluate(()=>{window.capture.begin=true;return performance.timeOrigin})
 timer=setInterval(sample,134)
 const start=Date.now()
 let lastJump=-1,result
 const target=71
 while(Date.now()-start<63000){
   const s=result=await read()
   if(s.hero.x>=target||s.falls>=3)break
   const g=input(s.borrowed>=0?{...s,past:s.borrowed}:s)
   if(g.era!=null)await p.keyboard.press('KeyB')
   const jump=g.jump&&s.time-lastJump>=.09
   await key('ArrowRight',!s.sink&&g.axis>0)
   await key('Space',!s.sink&&(jump||g.held))
   if(jump)lastJump=s.time
   await p.waitForTimeout(13)
 }
 const data=await capture()
 await key('ArrowRight',false)
 await key('Space',false)
 clearInterval(timer)
 const watch=await p.evaluate(()=>{window.capture.begin=false;return window.capture})
 const {blocks,runs,returns}=watch
 const obs=blocks.map(([t,e,d])=>{
   const covered=data.swaps.filter(k=>k>=t-20&&k<=e+40)
   const gaps=data.swaps.slice(1).map((x,i)=>[data.swaps[i],x,x-data.swaps[i]]).filter(([a,b])=>a<=e+34&&b>=t-8).map(a=>a[2])
   const pre=runs.findLast(q=>q[0]<=t),post=runs.find(q=>q[0]>=e)
   return [d,+(e-t).toFixed(1),covered.length,+Math.max(0,...gaps).toFixed(1),gaps.filter(g=>g>50).length,pre&&post?+(post[2]-pre[2]).toFixed(3):null]
 })
 const summary={link,bundle,launch:watch.launch,variant,channel,detail,falls:result.falls,x:+result.hero.x.toFixed(2),ms:Math.round(data.duration),display:data.report,extra:returns.reduce((n,a)=>n+a[6],0),obs,errors,issues:watch.issues}
 writeFileSync(basename+'.json',JSON.stringify({summary,data,watch,epoch,meter}))
 if(returns[0]?.[7]){
   const bins={}
   for(const r of returns){
     const n=r[7]?.[0]||0
     bins[n]=(bins[n]||0)+1
   }
   console.log('GPU markers remaining',bins,'largest wait',Math.max(...returns.map(a=>a[7]?.[1]||0)))
 }
 console.log(JSON.stringify({...summary,obs:obs.filter(a=>a[4]),bursts:obs.length,cpuMedian:meter.map(a=>a[1]).sort((a,b)=>a-b)[meter.length>>1]}))
 assert.ok(data.report.n>=299,'Short display trace for diagnosis only')
 assert.equal(result.hero.x>=target,true)
 assert.deepEqual(errors,[]);assert.deepEqual(watch.issues,[])
}finally{clearInterval(timer);if(heat?.connected)heat.send('stop');await b.close();web?.close()}
