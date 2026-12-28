// Isolate slow transfers and GPU congestion in separate test tabs. Supply
// timing to the controller at delivery, after each real draw. Model a
// three ms draw followed by a 137 ms stall. Keep the worker, fences,
// camera, scene and player input intact. For unaltered timing use
// struggle.mjs or macro-trace.mjs.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name='25q',target='build']=process.argv.slice(2)
const root='qa/rounds/'+name+'/handoff/'
mkdirSync(root,{recursive:true})
const web=target.startsWith('https')?null:serve(target,0)
if(web&&!web.listening)await new Promise(resolve=>web.once('listening',resolve))
const url=web?'http://127.0.0.1:'+web.address().port+'/':target+'/demos/level-one-forever/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const errors=[],report=[]
const expected=readFileSync((web?target:'build')+'/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
try{
 for(const test of ['coverage','walk','debt','lens','still','high','one']){
   // Start below the threshold and resize so the cold-load transfer
   // probe is separate from these tests of recovery during play.
   const p=await browser.newPage({viewport:{width:1920,height:1080}})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(test=>{
     if(test==='high'||test==='coverage')localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'}))
     const NativeWorker=Worker
     const a=window.probe={disturbed:0,switched:0,armed:false,strained:0,fragments:[],seen:[],errors:[]}
     const walking=test==='walk'||test==='debt'||test==='coverage'
     let disrupt=false
     window.Worker=class extends NativeWorker{
       constructor(...args){
         super(...args)
         this.addEventListener('message',({data:d})=>{
           if(d.op==='ready'){a.ready=true;a.initial=d.limited}
           if(d.op==='error')a.errors.push(d.error)
           if(d.op==='drawn'){
             const delay=disrupt?137:0
             if(disrupt)d.delta=3
             d.blocked=d.debt=test==='debt'||test==='coverage'?delay:0
             d.stamp=performance.now()-d.delta-delay
             disrupt=false
             a.wh=[d.width,d.height,d.outputPixels]
             if(d.part)a.fragments.push(d.part.index)
             if(d.ink>=0){
               if(d.ink!==0||d.outputPixels!==331*186)a.errors.push('Unexpected opening pixel grid')
               a.pixel=true
             }else if(!a.seen.includes(d.outputPixels))a.seen.push(d.outputPixels)
           }
         })
       }
       postMessage(o,...args){
         if(o?.op==='size'){
           if(o.strain)a.strained++
           if(a.strained&&!o.strain)a.recovered=true
         }
         if(o?.op==='handoff')a.switched++
         if(o?.op==='frame'){
           const {lens:v,state:s}=o
           a.pose=[v.fixed,v.settled,v.primePreview,s.time,s.era]
           const relevant=walking?!v.fixed:test==='still'?v.fixed&&v.settled:v.fixed&&!v.settled&&!!v.pin
           if(a.armed&&relevant&&a.disturbed<(test==='one'?1:14)){
             disrupt=true;a.disturbed++
           }
         }
         return super.postMessage(o,...args)
       }
     }
   },test)
   try{
     await p.goto(url,{waitUntil:'domcontentloaded'})
     const bundle=await p.locator('script[src*="adventure.js"]').getAttribute('src')
     assert.ok(bundle.endsWith(expected))
     await p.waitForFunction(()=>probe.ready&&probe.wh&&!document.body.classList.contains('booting'),null,{timeout:41000})
     await p.setViewportSize({width:3840,height:2160})
     await p.waitForFunction(()=>probe.wh[2]===3840*2160||probe.pixel&&probe.wh[2]===331*186)
     const key=k=>p.keyboard.press(k)
     await p.locator('#begin').click()
     await key('Digit5')
     await p.waitForFunction(()=>probe.pose?.[4]===4&&probe.wh[2]===3840*2160)
     if(test==='coverage'||test==='debt'){
       // First allocate a full inspection, then test the return to it after a backlog.
       await key('KeyX');await p.click('[data-pin="visor"]')
       await p.waitForFunction(()=>probe.pose[0]&&probe.pose[1]&&probe.wh[0]===3840)
       await p.waitForTimeout(956)
       await key('Escape')
       await p.waitForFunction(()=>!probe.pose[0])
     }
     await p.evaluate(()=>probe.armed=true)
     if(test==='walk'||test==='debt'||test==='coverage'){
       await p.keyboard.down('ArrowRight')
       await p.waitForFunction(test=>test==='debt'||test==='coverage'
         ? probe.strained>0&&probe.wh[0]===(test==='coverage'?3840:1920)&&probe.wh[2]===3840*2160
         : probe.switched===1&&probe.wh[2]===1920*1080,test,{timeout:12000})
       await p.keyboard.up('ArrowRight')
     }
     await key('KeyX');await p.click('[data-pin="visor"]')
     if(test==='lens'||test==='high'){
       // Keep moving in the lens long enough to collect a full cluster
       // even when a busy machine delivers few frames per camera move.
       for(let move=0;move<8;move++){
         const done=await p.evaluate(()=>probe.disturbed>=14)
         if(done)break
         await key('KeyV')
         await p.waitForTimeout(231)
       }
       await p.waitForFunction(()=>probe.disturbed>=14,null,{timeout:5200})
       if(test==='lens')await p.waitForFunction(()=>probe.switched===1,null,{timeout:5500})
     }
     await p.waitForFunction(()=>probe.pose[0]&&probe.pose[1]&&probe.wh[0]===3840)
     const clock=await p.evaluate(()=>probe.pose[3])
     if(test==='walk'||test==='lens'){
       await p.waitForFunction(()=>document.querySelectorAll('#print canvas').length===4&&probe.pose[2])
       await p.waitForFunction(()=>!probe.pose[2])
       const fixed=await p.evaluate(()=>probe.pose[3])
       assert.equal(fixed,clock)
       await p.mouse.move(811,300)
       await p.waitForFunction(()=>probe.pose[2])
       await p.waitForFunction(()=>!probe.pose[2])
     }else{
       if(test==='still')await p.waitForFunction(()=>probe.disturbed===14)
       await p.waitForTimeout(910)
     }
     const snap=await p.evaluate(()=>({...probe,tiles:document.querySelectorAll('#print canvas').length}))
     assert.deepEqual(snap.wh,[3840,2160,8294400])
     assert.equal(snap.initial,false)
     assert.ok(!snap.errors.length&&snap.disturbed>0)
     assert.equal(snap.switched,test==='walk'||test==='lens'?1:0)
     assert.equal(!!snap.strained,test==='debt'||test==='coverage')
     if(test==='coverage')assert.deepEqual(snap.seen,[1920*1080,3840*2160])
     assert.equal(snap.tiles,4*snap.switched)
     if(test==='debt')assert.deepEqual(snap.seen,[1920*1080,3840*2160])
     await key('Escape')
     await p.waitForFunction(t=>!probe.pose[0]&&!probe.pose[2]&&probe.pose[3]>t&&document.querySelectorAll('#print canvas').length===0,clock)
     if(test==='coverage'){
       await p.waitForFunction(()=>probe.recovered,null,{timeout:16000})
       assert.deepEqual(await p.evaluate(()=>probe.wh),[3840,2160,8294400])
     }
     console.log(test,snap.disturbed,snap.switched,snap.tiles,snap.wh)
     report.push({test,...snap})
   }catch(error){
     const detail=await p.evaluate(()=>({...probe,tiles:document.querySelectorAll('#print canvas').length})).catch(()=>null)
     writeFileSync(root+test+'-issue.json',JSON.stringify({detail,errors}))
     console.error(test,detail)
     throw error
   }finally{await p.close()}
 }
 assert.deepEqual(errors,[])
 writeFileSync(root+'test.json',JSON.stringify({url,expected,report,errors}))
}finally{await browser.close();web?.close()}
