// Fault injection local to a test tab. Offset only the delivery timer used by
// Automatic. The graphics worker, the scene and all the input remain intact.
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
const expected=readFileSync('build/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
try{
 for(const test of ['walk','lens','still','high','one']){
   const p=await browser.newPage({viewport:{width:3840,height:2160}})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(test=>{
     if(test==='high')localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'}))
     const send=Worker.prototype.postMessage
     const a=window.probe={disturbed:0,switched:0,armed:false,fragments:[],seen:[],errors:[]}
     Worker.prototype.postMessage=function(o,...args){
       if(o?.op==='open')this.addEventListener('message',({data:d})=>{
         if(d.op==='ready'){a.ready=true;a.initial=d.limited}
         if(d.op==='error')a.errors.push(d.error)
         if(d.op==='drawn'){
           a.wh=[d.width,d.height,d.outputPixels]
           if(d.part)a.fragments.push(d.part.index)
           if(!a.seen.includes(d.outputPixels))a.seen.push(d.outputPixels)
         }
       })
       if(o?.op==='handoff')a.switched++
       if(o?.op==='frame'){
         const {lens:v,state:s}=o
         a.pose=[v.fixed,v.settled,v.primePreview,s.time,s.era]
         const relevant=test==='walk'?!v.fixed:test==='still'?v.fixed&&v.settled:v.fixed&&!v.settled
         if(a.armed&&relevant&&a.disturbed<(test==='one'?1:14)){
           o={...o,stamp:o.stamp-137};a.disturbed++
         }
       }
       return Reflect.apply(send,this,[o,...args])
     }
   },test)
   await p.goto(url,{waitUntil:'domcontentloaded'})
   const bundle=await p.locator('script[src*="adventure.js"]').getAttribute('src')
   assert.ok(bundle.endsWith(expected))
   await p.waitForFunction(()=>probe.ready&&probe.wh&&!document.body.classList.contains('booting'),null,{timeout:41000})
   const key=k=>p.keyboard.press(k)
   await p.locator('#begin').click()
   await key('Digit5')
   await p.waitForFunction(()=>probe.pose?.[4]===4)
   await p.evaluate(()=>probe.armed=true)
   if(test==='walk'){
     await p.keyboard.down('ArrowRight')
     await p.waitForFunction(()=>probe.switched===1&&probe.wh[2]===2073600,null,{timeout:5500})
     await p.keyboard.up('ArrowRight')
   }
   await key('KeyX');await p.click('[data-pin="visor"]')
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
   }else await p.waitForTimeout(910)
   const snap=await p.evaluate(()=>({...probe,tiles:document.querySelectorAll('#print canvas').length}))
   assert.deepEqual(snap.wh,[3840,2160,8294400])
   assert.equal(snap.initial,false)
   assert.ok(!snap.errors.length&&snap.disturbed>0)
   assert.equal(snap.switched,test==='walk'||test==='lens'?1:0)
   assert.equal(snap.tiles,4*snap.switched)
   await key('Escape')
   await p.waitForFunction(t=>!probe.pose[0]&&!probe.pose[2]&&probe.pose[3]>t&&document.querySelectorAll('#print canvas').length===0,clock)
   console.log(test,snap.disturbed,snap.switched,snap.tiles,snap.wh)
   report.push({test,...snap});await p.close()
 }
 assert.deepEqual(errors,[])
 writeFileSync(root+'test.json',JSON.stringify({url,expected,report,errors}))
}finally{await browser.close();web?.close()}
