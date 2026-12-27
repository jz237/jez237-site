import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {startDisplay}=require('./display.cjs')
const busy=process.argv.includes('--busy')
const {glassPressure}=require('./zoom-pressure.cjs')
const {driveClose}=require('./lens-draw.cjs')
// Isolated browser, no screenshots. Count frames in Viz as well as
// submissions to the worker. A compositor swap is still not monitor scanout.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {serve} from './server.mjs'
import {fork} from 'node:child_process'
import {cpus} from 'node:os'
import assert from 'node:assert/strict'
const [track='25m',target='build',detail='high',browser='chrome']=process.argv.slice(2)
const live=target.startsWith('https://')
const root='qa/rounds/'+track+'/compositor/'
mkdirSync(root,{recursive:true})
const web=live?null:serve(target,0)
if(web&&!web.listening)await new Promise(go=>web.once('listening',go))
const url=live?target+'/demos/level-one-forever/':'http://127.0.0.1:'+web.address().port+'/'
const expected=readFileSync((live?'build':target)+'/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
const b=await chromium.launch({channel:browser,headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const scale=browser==='msedge'?1.5:1
const page=await b.newPage({viewport:{width:3840/scale,height:2160/scale},deviceScaleFactor:scale})
const errors=[],system=[]
let heat,timer,last
const measure=()=>{
 const usage=cpus().reduce((a,{times:t})=>[a[0]+t.idle,a[1]+t.idle+t.user+t.sys+t.nice+t.irq],[0,0])
 if(last&&usage[1]>last[1])system.push([Date.now(),Math.round(100-100*(usage[0]-last[0])/(usage[1]-last[1]))])
 last=usage
}
page.on('pageerror',e=>errors.push(e.message))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,115))})
try{
 await page.addInitScript(quality=>{
   if(quality==='high')localStorage.setItem('lof.prefs',JSON.stringify({quality:'fine'}))
   const o=window.watch={send:[],renders:[],errs:[]}
   let ready=false

   const send=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(m,...a){
     if(m?.op==='open')this.addEventListener('message',({data:d})=>{
       if(d.op==='ready')ready=true
       if(d.op==='drawn')o.renders.push([performance.now(),d.delta,performance.now()-d.stamp,d.width,d.height,d.outputPixels,'',-1,d.extra||0])
       if(d.op==='error')o.errs.push(d.error)
     })
     if(m?.op==='frame'){
       if(ready){o.s=m.state;o.lens=m.lens}
       if(o.active)o.send.push([performance.now(),m.state.hero.x])
     }
     return Reflect.apply(send,this,[m,...a])
   }
 },detail)
 await page.goto(url,{waitUntil:'domcontentloaded'})
 const bundle=await page.locator('script[src*="adventure.js"]').first().getAttribute('src')
 assert.ok(bundle.endsWith(expected))
 await page.waitForFunction(()=>watch.s&&!document.body.classList.contains('booting'),null,{timeout:56000})

 await page.keyboard.press('Enter');await page.keyboard.press('Digit5')
 await page.waitForFunction(()=>watch.s?.era===4)
 if(process.argv.includes('--pressure')){
   heat=fork(new URL('./pressure.mjs',import.meta.url),['60'],{windowsHide:true})
   timer=setInterval(measure,139)
   await page.waitForTimeout(1820)
 }
 const data=await (busy?glassPressure:driveClose)(page,await b.newBrowserCDPSession(),startDisplay)
 const report={url,bundle,detail,browser,errors,system,...data}
 if(system.length)console.log('Median CPU',system.map(v=>v[1]).sort((a,b)=>a-b)[system.length>>1])
 writeFileSync(root+(busy?'zoom-':'macro-')+browser+'-'+detail+'.json',JSON.stringify(report))
 console.log(bundle,detail,browser,'Camera swaps',data.summary,'edges',data.boundaries)
 if(busy)console.log('Camera replies',data.replies.length,'reversed',data.backsteps,'spans',data.count,'over 50',data.over50)
 console.log(data.spans.map(r=>[r[0],r.at(-1).join('/')]))
 assert.deepEqual(errors,[])
}finally{clearInterval(timer);if(heat?.connected)heat.send('stop');await b.close();web?.close()}
