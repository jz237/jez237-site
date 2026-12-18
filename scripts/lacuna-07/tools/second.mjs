import {browser,root} from './chrome.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const url=process.env.LIVE||(process.env.LOCAL_FILE?pathToFileURL(resolve('Lacuna.html')).href:root)
const b=await browser(),errors=[],tested=[],layouts=[]
const prefix=process.env.LIVE?'live-':process.env.LOCAL_FILE?'offline-':''
async function testWindow(touch){
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
 p.setDefaultTimeout(13000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,256))})
 p.on('requestfailed',r=>{if(!r.url().startsWith('data:'))errors.push(r.url().slice(0,100))})
 const click=async id=>{const el=p.locator(id.startsWith('[')?id:'#'+id);return touch?el.tap():el.click()}
 const wait=fn=>p.waitForFunction(fn)
 const confirm=async (name,fn)=>{await wait(fn);tested.push((touch?'phone':'desktop')+': '+name)}
 const snapshot=async label=>{
  await p.waitForTimeout(240)
  const layout=await p.evaluate(()=>{
   const rect=el=>{const r=el.getBoundingClientRect();return [el.id,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}
   const check=[...document.querySelectorAll('[id]:is(button,select,[type=range])')].filter(b=>b.offsetWidth&&!b.closest('#drawer,#kitBody')).map(rect)
   return {w:innerWidth,h:innerHeight,scroll:document.documentElement.scrollWidth,over:check.filter(([id,x,y,w,h])=>x< -1||y< -1||y+h>innerHeight+1||x+w>innerWidth+1)}
  })
  layouts.push({label,...layout})
  await p.screenshot({path:'production/'+prefix+'second-'+label+'.jpg',quality:93})
 }
 const seek=async t=>{await p.evaluate(t=>qa.seek(t),t);await p.waitForFunction(t=>qa.s.f>=t,t)}
 const open=async q=>{await p.goto(url+'?qa&'+q);await wait(()=>window.qa&&document.querySelector('#enter:enabled'))}
 if(touch){
  await open('')
  for(const [width,height] of [[390,844],[844,390],[320,568]]){
   await p.setViewportSize({width,height});await snapshot('gate'+width)
  }
  await click('sequel')
 }else{
  await open('chapter=9');await snapshot('shortcut')
  assert.match(await p.innerText('#enter'),/After the birth/)
  assert.match(await p.innerText('#sequel'),/Full film/)
  await click('enter')
 }
 await confirm('entered continuation at 10:15',()=>qa.s?.act===8&&qa.s.f>=615&&qa.s.f<624&&!qa.lab&&qa.s.after)
 await confirm('audio',()=>Object.keys(qa.snd.bank).length===15&&!qa.snd.errors.length&&qa.snd.ctx.state==='running')
 assert.equal(await p.textContent('#duration'),'15:15')
 if(touch){
  await snapshot('entrySmall')
  await p.setViewportSize({width:390,height:844})
 }
 await click('chapters')
 assert.equal(await p.locator('[data-scene]:visible').count(),13)
 await snapshot(touch?'chaptersMobile':'chapters')
 await click('[data-scene="9"]')
 await confirm('scene jump',()=>qa.s.act===9)
 if(!touch){
  await p.keyboard.press(']')
  await confirm('chapter 11 by key',()=>qa.s.act===10)
  await p.keyboard.press('[')
  await confirm('previous chapter',()=>qa.s.act===9)
  await p.keyboard.press('9')
  await confirm('direct shortcut key',()=>qa.s.act===8)
 }
 await seek(692)
 await wait(()=>document.querySelector('#prompt').textContent.includes('call it'))
 if(touch)await p.touchscreen.tap(276,393)
 else await p.mouse.click(963,392)
 await confirm('lure',()=>qa.m.calls?.length>=1&&qa.s.after.call&&qa.s.after.target.x>0)
 if(touch)await p.touchscreen.tap(105,454)
 else await p.mouse.click(515,480)
 await confirm('redirect',()=>qa.m.calls?.length===2&&qa.s.after.target.x<-.019)
 await seek(711)
 await click('mode');await confirm('lab preserves time',()=>qa.lab&&qa.s.after.a>=96)
 await click('macro');await click('findYoung')
 await confirm('Daughter macro',()=>qa.pilot.lens==='young'&&qa.w.young.body.visible)
 if(touch){
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
   await p.setViewportSize({width,height});await snapshot('lens'+width)
  }
  await p.setViewportSize({width:390,height:844})
 }else await snapshot('lens')
 await click('unlens');await click('scan')
 await confirm('scanner found daughter',()=>qa.w.scanner.juvenileHits?.includes(-1))
 await snapshot(touch?'scanPhone':'scan')
 await click('freeze');await confirm('frozen',()=>qa.w.scanner.frozen)
 await click('stopScan');await click('mode')
 await confirm('smooth return',()=>!qa.lab&&!qa.pilot.lens&&qa.s.f>711)
 await seek(806.77)
 await confirm('second invitation',()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('beat?'))
 if(touch)await p.touchscreen.tap(193,336)
 else await p.keyboard.press('k')
 await confirm('reply',()=>qa.s.after.accept&&qa.m.gift>=192&&qa.m.gift<204)
 await seek(825);await confirm('restored',()=>qa.s.heatLoss<.001)
 await seek(886);await confirm('presence',()=>qa.w.nursery.g.visible&&qa.w.nursery.kin.body.visible&&qa.s.after.accept)
 await seek(890);await confirm('quiet nursery',()=>qa.w.nursery.open<.01)
 await seek(818.52)
 await seek(802);await confirm('rewind',()=>!qa.s.after.accept&&qa.m.gift==null)
 await seek(818.78)
 await confirm('unanswered',()=>qa.s.after.a>=204&&qa.s.heatLoss>.99&&qa.snd.events.some(e=>e[3]&&e[1]>819))
 await seek(890);await confirm('awake nursery',()=>qa.w.nursery.open>.95)
 await seek(914.73);await confirm('end',()=>qa.ended&&qa.s.f===915&&qa.lab&&qa.w.nursery.g.visible&&qa.w.young.body.visible)
 await p.evaluate(()=>{
   const q=qa
   q.tap(q.w.camera.position.clone().set(.88,.22,.18))
   q.speed=4
 })
 await confirm('post-film approach',()=>qa.w.young.rest?.hold>.77&&qa.w.young.body.position.x>.64)
 await p.evaluate(()=>qa.speed=1)
 await click('mode');await confirm('replay',()=>qa.s.f<5&&!qa.s.after&&!qa.w.nursery.g.visible&&!qa.w.young.body.visible&&qa.m.calls.length===0&&!qa.ended)
 await click('chapters');await click('cut')
 assert.equal(await p.locator('[data-scene]:visible').count(),8)
 assert.equal(await p.textContent('#duration'),'10:15')
 await seek(614.75)
 await confirm('original cut',()=>qa.s.f===615&&qa.lab&&qa.ended&&qa.s.act===7&&!qa.w.young.body.visible)
 await click('leave')
 await wait(()=>!document.querySelector('#gate').hidden)
 await click('sequel')
 await confirm('return after original cut',()=>qa.s.f>=615.03&&qa.s.f<620&&!qa.lab&&qa.s.after)
 await click('leave')
 await open('chapter=9')
 await click('sequel')
 await confirm('optional full film',()=>qa.s?.f<4&&!qa.s.after&&!qa.lab)
 await p.close()
 console.log(touch?'touch':'desktop','checks so far',tested.length)
}
try{
 await testWindow(false)
 await testWindow(true)
 console.log('errors',errors.slice(0,3),'layout',layouts.filter(x=>x.over.length||x.scroll>x.w))
 assert.deepEqual(errors,[])
 assert.deepEqual(layouts.filter(x=>x.over.length||x.scroll>x.w),[])
}finally{
 console.log('last success:',tested.at(-1))
 await writeFile('review/'+prefix+'sequel-checks.json',JSON.stringify({tested,errors,layouts},null,2))
 await b.close()
}
