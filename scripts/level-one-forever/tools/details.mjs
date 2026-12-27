// Operate a released build with real pointer, keyboard and touch events.
// The end route starts from an earlier completed save in an isolated profile.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name='25',where='build',mode='desktop',action='route']=process.argv.slice(2)
const end=action==='ending',direct=mode==='direct'
const closer=process.argv.find(s=>s.startsWith('--closer='))?.slice(9).split(',')||[]
const touch=['portrait','landscape','tiny'].includes(mode)
const [width,height]=({desktop:[1920,1080],uhd:[3840,2160],portrait:[390,844],landscape:[844,390],direct:[1440,900],tiny:[320,648]})[mode]
const server=where.startsWith('https://')?null:serve(where==='build'?'build':'site',0)
if(server&&!server.listening)await new Promise(done=>server.once('listening',done))
const url=(server?'http://127.0.0.1:'+server.address().port:where)+(where==='build'?'/':'/demos/level-one-forever/')
const file='qa/rounds/'+name+'/macro-'+mode+'-'+action+'/'
mkdirSync(file,{recursive:true})
const expected=readFileSync('build/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch})
const errors=[],records=[],wait=v=>p.waitForTimeout(v)
const snap=name=>p.screenshot({path:file+name+'.jpg',quality:98,timeout:14000})
const hit=async id=>touch?p.locator(id).tap({timeout:4900}):p.locator(id).click({timeout:4900})
const press=key=>p.keyboard.press(key)
const develop=async()=>{
 // Waiting for the zoom to arrive does not guarantee that the samples
 // and optional four-part 4K transfer have all been presented.
 await p.waitForFunction(native=>monitor.exposures>=30&&(!native||monitor.frames.at(-1)[3]===3840*2160),
   width===3840,{timeout:30000})
 await wait(110)
}
const measure=async label=>{
  const boxes=await p.locator('#glass button:visible').evaluateAll(buttons=>buttons.map(b=>{
     const {left:l,top:t,right:r,bottom:a,width:w,height:h}=b.getBoundingClientRect()
     return [b.id||b.dataset.pin,l,t,r,a,w,h]
  }))
  for(const [id,l,t,r,a,w,h] of boxes){
    assert.ok(l>=-.1&&r<=width+.1&&t>=0&&a<=height+.1&&w>23&&h>=30,label+' '+id+' '+[l,t,r,a,w,h])
  }
  return boxes
}
p.on('pageerror',e=>errors.push(String(e).slice(0,285)))
p.on('console',e=>{if(e.type()==='error'||e.text().includes('INVALID_OPERATION'))errors.push(e.text().slice(0,251))})
try{
 if(direct)await p.addInitScript(()=>{Object.defineProperty(window,'Worker',{value:undefined})})
 else await p.addInitScript(()=>{
   window.monitor={poses:[],frames:[],latest:{},problem:[],exposures:0}
   let submitted,prior
   const send=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(o,...args){
     if(o?.op==='open')this.addEventListener('message',({data:v})=>{
       if(v.op==='drawn'){
         monitor.frames.push([performance.now(),v.width,v.height,v.outputPixels])
         monitor.exposures=submitted?(prior===submitted?monitor.exposures+1:1):0
         prior=submitted
       }
       if(v.op==='error')monitor.problem.push(v.error)
     })
     if(o?.op==='frame'){
       const {state:s,lens:v}=o
       const old=monitor.latest,point=v.pin?.key
       submitted=v.settled&&v.fixed?[point,v.zoom,v.orbit,v.pitch,v.manualFocus,s.time,s.night].join('/'):null
       monitor.latest={time:s.time,night:s.night,zoom:v.zoom,point,phase:s.phase,locked:v.fixed,steady:v.settled,orbit:v.orbit,manual:v.manualFocus}
       if(old.point!==point&&point)monitor.poses.push([performance.now(),point])
     }
     return Reflect.apply(send,this,[o,...args])
   }
 })
 if(end){
   // Browser-generated five-star save from the tour preceding round 24.
   const base={"version":2,"wheel":true,"far":289.50974399999564,"gates":15,"stars":31,"check":{"i":0,"x":8.5},"phase":"end","wheelAngle":10.23150000000033,"auto":true,"goal":4,"borrowed":-1,"misses":[0,0,0,0],"time":97.70833333335716,"sayFlags":{"coast":true,"echo":true,"turn":true,"touch":true,"home":true,"stars":true},"falls":0,"elapsed":78.08333333334154,"jumps":28,"passed":true}
   assert.equal(base.stars,31)
   await p.addInitScript(data=>{if(!localStorage.getItem('lof.progress'))localStorage.setItem('lof.progress',JSON.stringify(data))},base)
 }
 const r=await p.goto(url,{waitUntil:'domcontentloaded'})
 assert.equal(r.status(),200)
 assert.ok((await p.locator('script[type=module][src*="adventure.js?v="]').getAttribute('src')).endsWith(expected))
 await p.waitForFunction(()=>!document.body.classList.contains('booting')&&document.getElementById('sea').style.opacity==='0',null,{timeout:49000})
 if(end){
   await hit('#resumeSave');await p.waitForFunction(()=>document.body.dataset.phase==='home')
   await p.keyboard.down('ArrowLeft');await wait(444);await press('Space')
   await p.waitForFunction(()=>document.body.dataset.phase==='reveal',null,{timeout:5400});await p.keyboard.up('ArrowLeft')
   await p.waitForFunction(()=>document.body.dataset.phase==='end',null,{timeout:31000})
   await hit('#ride');await hit('#lightSwitch');await wait(1150);await hit('#inspect')
 }else{
   await hit('#begin')
   if(touch)await hit('.tick[data-id="4"]')
   else await press('Digit5')
   if(!touch&&!direct){
     await press('KeyX')
     await p.locator('#subjects').waitFor({timeout:7000})
     assert.equal(await p.evaluate(()=>document.activeElement.dataset.pin),'visor')
     await press('Escape')
     assert.equal(await p.locator('#subjects').isVisible(),false)
   }else{
     await p.waitForFunction(()=>document.body.dataset.era==='4')
     await wait(1228)
     await hit('#inspect')
   }
 }
 await p.locator('#macro').waitFor({timeout:7000})
 await wait(900)
 await hit('#macro');await snap('menu');await measure('menu')
 const ids=await p.locator('#subjects button:visible').evaluateAll(a=>a.map(b=>b.dataset.pin))
 assert.equal(ids.length,end?10:6)
 const list=direct?['lamp','laces']:end?['iris','plate','bee','barnacle','gauge','badge']:ids
 for(const [j,key] of list.entries()){
   if(j)await hit('#macro')
   await hit('[data-pin="'+key+'"]')
   await p.waitForFunction(()=>document.getElementById('macro').getAttribute('aria-pressed')==='true')
   if(!direct){
     await p.waitForFunction(k=>monitor.latest.point===k&&monitor.latest.steady,key,{timeout:7000})
     await develop()
     const state=await p.evaluate(()=>[monitor.latest,monitor.frames.at(-1)])
     assert.ok(state[0].locked&&state[0].zoom>20)
     if(width===3840)assert.deepEqual(state[1].slice(1),[3840,2160,8294400])
     if(j)assert.equal(state[0].time,records[0][1].time)
     records.push([key,...state])
   }else{await wait(3100);records.push([key])}
   await snap(key)
   if(closer.includes('all')||closer.includes(key)){
     await measure('at '+key)
     const zoom=records.at(-1)[1]?.zoom
     const label=await p.locator('#closer').textContent()
     assert.equal(await p.locator('#closer').isVisible(),true,'second magnifier '+key)
     if(touch||j%3===0)await hit('#closer')
     else await press(j%3===1?'KeyV':'Shift+KeyZ')
     if(!direct){
       await p.waitForFunction(old=>monitor.latest.steady&&monitor.latest.zoom>1.14*old,zoom,{timeout:12000})
       await develop()
       const shot=await p.evaluate(()=>[monitor.latest,monitor.frames.at(-1)])
       assert.equal(shot[0].time,records[0][1].time)
       if(width===3840)assert.deepEqual(shot[1].slice(1),[3840,2160,8294400])
       records.at(-1).push({label,zoom:shot[0].zoom})
     }else await wait(3084)
     await measure('closer '+key)
     await snap(key+'-detail')
     await press('KeyH')
     await p.locator('#restoreView').waitFor({state:'visible'})
     await wait(120)
     await snap(key+'-clean')
     await press('KeyH')
     if(touch)await hit('#closer')
     else await press('KeyV')
     if(!direct)await p.waitForFunction(old=>monitor.latest.steady&&Math.abs(monitor.latest.zoom-old)<.003,zoom,{timeout:12000})
     else await wait(2375)
   }
   if(end&&key==='bee'){
     const prior=records.at(-1)[1]
     await hit('#lightSwitch')
     await p.waitForFunction(()=>monitor.latest.night>.999,null,{timeout:4800})
     await wait(1110);await snap('midnight')
     assert.equal(await p.evaluate(()=>monitor.latest.time),prior.time)
     await hit('#lightSwitch')
     await p.waitForFunction(()=>monitor.latest.night<.001,null,{timeout:4800})
     assert.equal(await p.evaluate(()=>monitor.latest.point),'bee')
     if(mode==='portrait'){
       await p.setViewportSize({width:height,height:width})
       await p.waitForFunction(old=>monitor.latest.steady&&Math.abs(monitor.latest.zoom-old)>1,prior.zoom)
       await wait(752);await snap('rotated')
       await p.setViewportSize({width,height})
       await p.waitForFunction(old=>monitor.latest.steady&&Math.abs(monitor.latest.zoom-old)<.01,prior.zoom)
       await wait(624);await snap('upright')
       assert.equal(await p.evaluate(()=>monitor.latest.time),prior.time)
     }
   }
   console.log(key,records.at(-1)[1]?.zoom,records.at(-1)[2]?.slice(1))
 }
 await hit('#macro');await measure('selected');await snap('selected')
 await hit('#macro')
 await hit('#lensLess');await wait(275)
 if(touch)await p.touchscreen.tap(width*.51,height*.477)
 else await p.mouse.click(width*.51,height*.477)
 await wait(433)
 if(!direct)assert.ok(await p.evaluate(()=>monitor.latest.manual))
 if(end){
   await hit('#subject');await wait(209)
   assert.equal(await p.locator('#macro').getAttribute('aria-pressed'),'false')
 }else{
   await hit('#compare');await wait(200)
   assert.equal(await p.locator('#macro').isVisible(),false)
   await hit('#compare')
 }
 await hit('#lensBack');await wait(550)
 assert.equal(await p.locator('#glass').isVisible(),false)
 if(!direct){
   const finish=await p.evaluate(()=>monitor)
   assert.equal(finish.latest.locked,false)
   assert.equal(finish.problem.length,0)
   if(!end)assert.ok(finish.latest.time>records[0][1].time)
 }
 assert.equal(errors.length,0)
 console.log('OK',url,mode,action,expected)
} catch(e){
 await snap('issue').catch(()=>{})
 console.error(errors.slice(0,2),await p.evaluate(()=>[document.body.dataset.phase,window.monitor?.latest,window.monitor?.problem]))
 throw e
} finally {
 writeFileSync(file+'test.json',JSON.stringify({errors,records,expected,url},null,2))
 await browser.close()
 server?.close()
}
