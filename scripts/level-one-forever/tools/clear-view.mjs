// Confirm a real input hides only the interface and that every pose resumes.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [track='25r',target='build']=process.argv.slice(2)
const path='qa/rounds/'+track+'/clear/'
mkdirSync(path,{recursive:true})
const server=target.startsWith('https:')?null:serve(target,0)
if(server&&!server.listening)await new Promise(r=>server.once('listening',r))
const url=server?'http://127.0.0.1:'+server.address().port+'/':target+'/demos/level-one-forever/'
const expected=readFileSync('build/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const errors=[],screens=[]
try{
 for(const [name,width,height,mobile] of [['desktop',3840,2160,false],['portrait',390,844,true],['landscape',844,390,true],['tiny',320,640,true]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
   const hit=s=>mobile?p.locator(s).tap():p.locator(s).click()
   const key=k=>p.keyboard.press(k)
   const wait=ms=>p.waitForTimeout(ms)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(()=>{
     const orig=Worker.prototype.postMessage
     const delivered=window.delivered={count:0,pixels:0}
     let last
     Worker.prototype.postMessage=function(q,...a){
       if(q?.op==='open')this.addEventListener('message',({data:d})=>{
         if(d.op!=='drawn'||!last)return
         const key=last.join('/')
         delivered.count=last[1]?(key===delivered.key?delivered.count+1:1):0
         delivered.key=key;delivered.pixels=d.outputPixels
       })
       if(q?.op==='frame')last=window.framing=[q.lens.pin?.key,q.lens.settled,q.lens.orbit,q.lens.pitch,q.lens.zoom,q.lens.manualFocus,q.state.time]
       return Reflect.apply(orig,this,[q,...a])
     }
   })
   await p.goto(url,{waitUntil:'domcontentloaded'})
   assert.ok((await p.locator('script[src*="adventure.js"]').getAttribute('src')).endsWith(expected))
   await p.waitForFunction(()=>window.framing&&!document.body.classList.contains('booting'),null,{timeout:57000})
   const snap=async label=>{
     const pic=await p.screenshot({path:path+name+'-'+label+'.jpg',quality:98})
     return createHash('sha256').update(pic).digest('hex')
   }
   const get=()=>p.evaluate(()=>window.framing)
   const visible=id=>p.locator(id).isVisible()
   assert.ok(!await visible('#clearView'))
   await hit('#begin')
   if(!mobile){
     await key('Digit5');await key('KeyX');await p.locator('#subjects').waitFor({timeout:4500})
     await key('Enter')
   }else{
     await hit('.tick[data-id="4"]');await wait(1348)
     await hit('#inspect');await hit('#macro');await hit('[data-pin="visor"]')
   }
   await p.waitForFunction(()=>framing[0]==='visor'&&framing[1])
   // Camera arrival precedes the exposure. Count actual worker replies
   // for this exact pose, including the probe, jitter passes and any
   // tiled transfer. A timer can expire part way through a busy exposure.
   await p.waitForFunction(mobile=>delivered.count>=30&&(mobile||delivered.pixels===3840*2160),mobile,{timeout:30000})
   await wait(101)
   const pose=await get()
   assert.ok(await visible('#clearView'))
   const bars=await p.evaluate(()=>{
     const [l,r]=['#leftHud','#rightHud'].map(id=>document.querySelector(id).getBoundingClientRect())
     return [l.left,r.left-l.right,innerWidth-r.right,document.querySelector('#clearView').getBoundingClientRect().width]
   })
   assert.ok(bars.every(n=>n>=0)&&bars[3]>=32)
   const tools=await snap('hud')
   if(mobile)await hit('#clearView');else await key('KeyH')
   await wait(350)
   assert.ok(await visible('#restoreView')&&!await visible('#glass')&&!await visible('#hud'))
   assert.equal(await p.locator('.shade').evaluate(el=>getComputedStyle(el).opacity),'0')
   const clean=await snap('clean')
   assert.notEqual(tools,clean)
   if(mobile)await p.touchscreen.tap(width*.67,height*.64);else await key('Escape')
   await wait(220)
   assert.ok(await visible('#glass')&&await visible('#clearView')&&!await visible('#restoreView'))
   assert.deepEqual(await get(),pose)
   await hit('#clearView');await wait(300)
   const again=await snap('again')
   assert.equal(clean,again)
   if(mobile)await p.touchscreen.tap(20,85)
   else await key('KeyH')
   assert.deepEqual(await get(),pose)
   await hit('#lensBack')
   await p.waitForFunction(t=>framing?.[6]>t,pose[6])
   assert.ok(!await visible('#clearView')&&!await visible('#restoreView'))
   screens.push({name,bars,pose,clean,again})
   console.log(name,bars,'same frame',clean===again,'resumed')
   await p.close()
 }
 assert.deepEqual(errors,[])
 writeFileSync(path+'report.json',JSON.stringify({url,expected,screens,errors}))
}finally{await b.close();server?.close()}
