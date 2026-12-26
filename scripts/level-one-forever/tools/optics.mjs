// Exercise an actual zoom, orbit, focus tap and exit. No image captures
// or changes to the code under test, so capture costs stay out of timings.
import {chromium} from 'playwright'
import {cpus} from 'node:os'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [track='20-before',where='build',device='desktop']=process.argv.slice(2)
const touch=device==='phone'||device==='landscape'
const dpi=touch?3:Number(process.argv.find(f=>f.startsWith('--dpi='))?.slice(6)||1)
const [width,height]=device==='phone'?[390,844]:device==='landscape'?[844,390]:device==='4k'?[3840/dpi,2160/dpi]:[1920,1080]
const dir='qa/rounds/'+track+'/inspector'+(device==='desktop'?'':'-'+device)+'/'
mkdirSync(dir,{recursive:true})
const live=where.startsWith('https://')
const w=live?null:serve(where,0)
if(w&&!w.listening)await new Promise(done=>w.once('listening',done))
const url=live?where+'/demos/level-one-forever/':'http://127.0.0.1:'+w.address().port+'/'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':'chrome',headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:dpi})
const cdp=await p.context().newCDPSession(p)
const finger=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i+1}))})
const errors=[]
const load=[]
let previous
function sample(){
 const point=cpus().reduce(([idle,total],{times:t})=>[idle+t.idle,total+t.idle+t.user+t.sys+t.nice+t.irq],[0,0])
 if(previous&&point[1]>previous[1])load.push([Date.now(),Math.round(100*(1-(point[0]-previous[0])/(point[1]-previous[1])))])
 previous=point
}
sample()
const timer=setInterval(sample,173)
timer.unref()
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,160))})
try{
 await p.addInitScript(()=>{
   let prev=0,frame=0
   const obs=window.trace={phase:'boot',data:[],raf:[],max:0}
   const raw=Worker.prototype.postMessage
   const animate=ts=>{if(frame)obs.raf.push([obs.phase,ts-frame]);frame=ts;requestAnimationFrame(animate)}
   requestAnimationFrame(animate)
   Worker.prototype.postMessage=function(msg,...args){
     if(msg?.op==='open')this.addEventListener('message',({data})=>{
       if(data.op==='ready')obs.ready=true
       if(data.op==='drawn'){
         const now=performance.now()
         obs.data.push([obs.phase,prev?now-prev:0,data.delta,now-data.stamp,data.layers,data.width,data.height,now,data.outputPixels])
         prev=now
       }
     })
     if(msg?.op==='frame'){
       const {zoom,settled,fixed,manualFocus,orbit}=msg.lens
       Object.assign(obs,{time:msg.state.time,zoom,settled,fixed,manualFocus,orbit,era:msg.state.era})
     }
     return Reflect.apply(raw,this,[msg,...args])
   }
 })
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>trace.ready&&trace.zoom&&!document.body.classList.contains('booting'),null,{timeout:32000})
 const mark=phase=>p.evaluate(ph=>trace.phase=ph,phase)
 const wait=ms=>p.waitForTimeout(ms)
 const idle=()=>p.waitForFunction(()=>trace.settled,null,{timeout:5500})
 const press=k=>p.keyboard.press(k)
 const results=[]
 await mark('start')
 await press('Enter');await press('Digit5')
 await p.waitForFunction(()=>trace.era===4)
 await wait(490)
 for(let j=0;j<3;j++){
   await mark('zoom'+j)
   if(touch){
     await p.locator('#inspect').tap()
     const b=await p.locator('#lensMore').boundingBox()
     await finger('touchStart',[[b.x+b.width*.5,b.y+b.height*.5]]);await wait(555)
     await finger('touchEnd',[])
   }else{
     await press('KeyZ')
     await p.mouse.move(.452*width,.412*height)
     for(let i=0;i<6;i++){await p.mouse.wheel(0,-400);await wait(44)}
   }
   await idle();await mark('settle'+j)
   const current=await p.evaluate(()=>({zoom:trace.zoom,time:trace.time}))
   assert.ok(Math.abs(current.zoom-Math.max(15.9,14.7*height/width))<.01)
   await wait(733)
   await mark('orbit'+j)
   if(touch){
     await finger('touchStart',[[.68*width,height*.45]])
     for(let i=1;i<=15;i++)await finger('touchMove',[[.68*width-i*8,height*.45+i*2]])
     await finger('touchEnd',[])
   }else{await p.mouse.down();await p.mouse.move(.452*width-227,.412*height+102,{steps:20});await p.mouse.up()}
   await idle();await wait(550)
   await mark('focus'+j)
   if(touch)await p.touchscreen.tap(.478*width,.436*height)
   else await p.mouse.click(.478*width,.436*height)
   await wait(650)
   const pose=await p.evaluate(()=>[trace.time,trace.manualFocus,trace.orbit,trace.fixed])
   assert.ok(pose[0]===current.time&&pose[1]&&Math.abs(pose[2])>.022&&pose[3])
   await mark('exit'+j)
   if(touch)await p.locator('#lensBack').tap()
   else await press('KeyZ')
   await wait(633)
   const resumed=await p.evaluate(()=>[trace.fixed,trace.time])
   assert.ok(!resumed[0]&&resumed[1]>pose[0]);results.push({current,pose,resumed})
 }
 const record=await p.evaluate(()=>({data:trace.data,raf:trace.raf,origin:performance.timeOrigin,build:document.querySelector('script[type=module]').src}))
 writeFileSync(dir+'timings.json',JSON.stringify({...record,errors,results,load}))
 const stats=a=>{
   const v=a.sort((x,y)=>x-y),f=t=>+(v[Math.floor(t*(v.length-1))]||0).toFixed(1)
   return [v.length,f(.95),f(1),v.filter(t=>t>50).length].join(' ')
 }
 console.log('stage | rAF | worker messages | renderer CPU | latency (count p95 maximum >50)')
 for(const ph of new Set(record.raf.map(a=>a[0]))){
   const a=record.data.filter(v=>v[0]===ph)
   console.log(ph,stats(record.raf.filter(v=>v[0]===ph).map(v=>v[1])),'|',...[1,2,3].map(j=>stats(a.map(v=>v[j]))))
 }
 const sizes=new Set(record.data.map(v=>v[5]+' × '+v[6]))
 console.log(record.build,[...sizes],errors)
 if(device==='4k'){
   const held=record.data.filter(v=>v[0].startsWith('settle'))
   assert.ok(held.length>30&&held.every(v=>v[5]===3840&&v[6]===2160))
 }
 assert.equal(errors.length,0)
}finally{clearInterval(timer);await browser.close();w?.close()}
