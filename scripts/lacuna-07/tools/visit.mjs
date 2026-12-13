import {browser,root} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await browser(),errors=[],results={}
try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
 p.on('console',e=>{if(['error','warning'].includes(e.type())){console.log(e.type(),e.text().slice(0,1280));errors.push(e.text().slice(0,1280))}})
 p.on('pageerror',e=>{if(errors.length<3)console.log('ERROR',e.stack);errors.push(e.message)})
 p.setDefaultTimeout(7300)
 const snap=async name=>{await p.waitForTimeout(250);await p.screenshot({path:'production/v-'+name+'.jpg',quality:94})}
 const click=sel=>p.click(sel)
 await p.goto((process.env.LIVE||root)+'?qa')
 await p.waitForFunction(()=>window.qa)
 await snap('gate');await click('#labStart');await p.waitForFunction(()=>qa.s)
 await click('#bench');await snap('tools')
 for(let b of [1,2,0]){await click('[data-band="'+b+'"]');await snap('band'+b)}
 await click('#slice');await p.fill('#sliceDepth','-13');await snap('cut');await click('#slice')
 await click('[data-kit="life"]')
 await click('#persist');await click('#feed');await click('#signal')
 await p.waitForTimeout(1600);await snap('life')
 assert(await p.evaluate(()=>qa.bench.line.saved))
 await click('[data-kit="sample"]')
 await p.fill('#force','87')
 for(let i=0;i<4;i++){
  await p.selectOption('#site',{index:i})
  await p.waitForTimeout(1050)
  await snap('site'+i)
  await click('#collect');await p.waitForTimeout(1210);await snap('press'+i)
  await p.waitForFunction(()=>!qa.bench.arm)
  await click('[data-sample="'+i+'"]');await snap('sem'+i)
  if(i===2){
   await click('#measure')
   await p.mouse.click(679,387);await p.mouse.click(755,522)
   const span=await p.innerText('#distance')
   assert.match(span,/µm/)
   await p.mouse.move(613,368);await p.mouse.down();await p.mouse.move(643,410,{steps:10});await p.mouse.up()
   await click('#scopePlus');await snap('dimensional')
   assert.equal(span,await p.innerText('#distance'))
   const actual=await p.evaluate(()=>{const [a,b]=qa.bench.landmarks;return a.distanceTo(b)*100})
   assert.ok(Math.abs(parseFloat(span)-actual)<.006)
   await click('#scopeZero')
  }
  await p.selectOption('#sensor',{index:1})
  await p.mouse.move(694,458);await p.mouse.down();await p.mouse.move(813,524,{steps:10});await p.mouse.up()
  await p.mouse.wheel(0,-261);await snap('rgb'+i)
  if(i===2){
   await p.selectOption('#sensor',{index:2});await snap('uv')
   const done=p.waitForEvent('download',{timeout:15000});await click('#scopeStill');let dl=await done;await dl.saveAs('production/sem-4k.png')
  }
  await click('#scopeBack')
 }
 await click('#parkArm');await click('[data-kit="life"]');await snap('return')
 const done=p.waitForEvent('download',{timeout:15000});await p.keyboard.press('g');let dl=await done;await dl.saveAs('production/tank-4k.png')
 results.life=await p.evaluate(()=>({d:qa.bench.line.d,slides:qa.bench.samples.size,pressure:qa.w.water.total,drops:qa.w.drops.merged,scars:qa.bench.pressure.marks,js:qa.pace.stats}))
 console.log('life',results.life)
 assert.equal(results.life.slides,4);assert.equal(results.life.scars.length,4)
 await click('[data-kit="alert"]');await click('#startIncident')
 await p.evaluate(()=>qa.speed=5)
 for(let t of [6,16,31,43,53,62,76,86,96,112,128,142,153,164]){
   await p.waitForFunction(t=>qa.bench.incident?.t>=t,t,{timeout:16000});await snap('return'+t)
   if(t===16||t===112)await click('#a0')
   if(t===53)await click('#a1')
 }
 results.incident=await p.evaluate(()=>({end:qa.bench.incident.end,choices:qa.bench.incident.choices,marks:qa.bench.line.d.endMask}))
 console.log('outcome',results.incident);assert.equal(results.incident.end,4)
 await click('#abort');await click('#foldKit');await p.evaluate(()=>qa.speed=1)
 await click('#mode');await snap('film');assert(await p.evaluate(()=>!qa.lab&&qa.s.f<4))
 await p.reload();await p.waitForFunction(()=>window.qa)
 assert.equal(await p.evaluate(()=>qa.bench.line.d.seed),results.life.d.seed)
 assert.equal(await p.evaluate(()=>qa.bench.pressure.marks.filter(m=>m.age>=40).length),4)
 assert.equal(await p.evaluate(()=>qa.bench.line.d.scarMask),15)
 assert(await p.evaluate(()=>!Object.keys(JSON.parse(localStorage.getItem('lacuna.07.garden.v2'))).some(k=>/point|path|chord|taps|interval|gesture/.test(k))))
 await click('#labStart');await click('#bench');await click('[data-kit="life"]')
 await click('#newSpecimen');await click('#newSpecimen')
 assert(await p.evaluate(()=>!qa.bench.line.saved&&!localStorage.getItem('lacuna.07.garden.v2')))
 results.errors=errors
 await writeFile('review/visit.json',JSON.stringify(results,null,2))
 assert.equal(errors.length,0)
}finally{await b.close()}
