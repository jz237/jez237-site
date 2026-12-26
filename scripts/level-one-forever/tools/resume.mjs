import {chromium} from 'playwright'
import {Journey} from '../source/world.js'
import {runPlayer} from './path.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [track='08-audio',slot='end']=process.argv.slice(2)
const root='qa/rounds/'+track+'/resume-'+slot
mkdirSync(root,{recursive:true})
// Make a real save using the public movement model, then exercise the browser's Continue path.
const s=new Journey(),plan=runPlayer(true)
s.start()
for(let i=0;i<120*143;i++){
  let {jump,axis,held,era}=plan(s)
  if(era!=null)s.setEra(era,era===-1?'auto':'dial')
  if(jump)s.jump()
  s.tick(1/120,axis,held)
  s.events.length=0
  if(slot==='flight'&&s.phase==='return'&&s.hero.x<110)break
  if(slot==='bridge'&&s.check.i===26)break
  if(s.phase==='end')break
}
let store=s.save()
assert.equal(store.phase,slot==='bridge'?'out':slot==='flight'?'return':'end')
const web=serve('build',0),c=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
try{
 let page=await c.newPage({viewport:{width:1280,height:720}})
 await page.addInitScript(({store,slot})=>{
   localStorage.setItem('lof.progress',JSON.stringify(store))
   window.long=[]
   if(slot==='mute')localStorage.setItem('lof.prefs',JSON.stringify({mute:true}))
   if(slot==='noclip')window.AudioContext=window.webkitAudioContext=undefined
   for(let type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type))
    new PerformanceObserver(entries=>window.long.push(...entries.getEntries().map(e=>e.toJSON()))).observe({type,buffered:true})
 },{store,slot})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:'+web.address().port+'/')
 await page.waitForFunction(()=>window.playtest?.ready)
 await page.locator('#resumeSave').click()
 await page.waitForFunction(()=>playtest.s.phase!=='start')
 const read=()=>page.evaluate(()=>({phase:playtest.s.phase,x:playtest.s.hero.x,y:playtest.s.hero.y,wheel:playtest.s.wheel,era:playtest.s.past,gates:playtest.s.gates,stars:playtest.s.stars,falls:playtest.s.falls}))
 const resumed=await read()
 console.log('Resume',slot,resumed)
 if(slot==='bridge'){
   assert.equal(resumed.phase,'out')
   assert.ok(resumed.wheel&&resumed.x>=181)
   await page.keyboard.down('ArrowRight')
   await page.waitForFunction(()=>playtest.s.hero.x>189)
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>playtest.s.hero.feet===10)
   await page.keyboard.up('ArrowRight')
 }else{
   if(slot==='flight'){
     assert.equal(resumed.phase,'return')
     assert.ok(Math.abs(resumed.x-s.hero.x)<4)
     await page.waitForFunction(()=>playtest.s.phase==='home')
   }
   await page.keyboard.down('ArrowLeft')
   await page.waitForFunction(()=>playtest.s.hero.x<7.03)
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>playtest.s.phase==='reveal')
   await page.keyboard.up('ArrowLeft')
   await page.waitForFunction(()=>playtest.s.phase==='end')
 }
 await page.waitForTimeout(835)
 const {rows,long,drawn}=await page.evaluate(()=>({rows:playtest.recent,drawn:playtest.r.history,long:window.long}))
 const end=await read()
 const idx=rows.findIndex(a=>a[4]==='end')
 console.log('Last',end,rows.slice(Math.max(0,idx-1),idx+4))
 writeFileSync(root+'/report.json',JSON.stringify({store,resumed,end,rows,long,drawn,errors},null,1))
 await page.screenshot({path:root+'/resumed.jpg',quality:92})
 assert.equal(errors.length,0)
 assert.equal(resumed.stars,store.stars)
 assert.equal(resumed.gates,store.gates)
 assert.equal(end.falls,0)
}finally{await c.close();web.close()}
