import assert from 'node:assert/strict'
import {browser,root} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
import {Lineage,KEY,DAY,Pressure} from '../app/lineage.js'
const start=1728000000000
const d=new Map(),storage={getItem:k=>d.get(k),setItem:(k,v)=>d.set(k,v),removeItem:k=>d.delete(k)}
const l=new Lineage(storage,start,52173)
assert.equal(d.size,0);assert(l.enable(start))
const tomorrow=l.preview(1);assert.equal(l.d.hours,0)
const second=new Lineage(storage,start+DAY)
assert.deepEqual(tomorrow,second.traits);assert(second.d.hours===24)
const third=new Lineage(storage,start-1000)
assert.deepEqual(third.traits,tomorrow)
third.forget(start);assert.equal(d.size,0)
let blocked=new Lineage({getItem(){throw Error()},setItem(){throw Error()}});assert(!blocked.enable())
d.set(KEY,'{"v":2,"x":"broken"}')
const failed=new Lineage(storage,start,875);assert(!failed.saved)
const cells=new Pressure();cells.impulse(1,1)
for(let i=0;i<45;i++)cells.step(1/60)
assert(cells.p.some(x=>Math.abs(x)>.005))
for(let i=0;i<600;i++)cells.step(1/60)
assert(cells.p.every(x=>Math.abs(x)<.001))
// The growth law must be independent of how often the save was opened.
const a1=new Lineage(null,start,235623),a2=new Lineage(null,start,235623)
for(const line of [a1,a2]){
 line.contact(.92);line.d.probes=1;line.d.light=2;line.d.song=2
}
a1.ageTo(start+DAY)
for(let i=1;i<=24;i++)a2.ageTo(start+i*DAY/24)
assert(a1.traits.every((v,i)=>Math.abs(v-a2.traits[i])<1e-9))
assert(a1.signal([.37,.65]));assert.deepEqual(a1.voices.slice(3),[.65,.37])
assert.equal(a1.signal([.76,.84]),false)
const b=await browser(),errors=[],report={}
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1100));errors.push(m.text().slice(0,500))}})
 const snap=async name=>{await p.waitForTimeout(295);await p.screenshot({path:'production/g-'+name+'.jpg',quality:93})}
 const url=(process.env.LIVE||root)+'?qa'
 await p.goto(url);await p.click('#labStart');await p.click('#bench');await p.click('[data-kit="life"]')
 assert(!await p.evaluate(k=>localStorage.getItem(k),KEY))
 await p.click('#feed');await p.waitForTimeout(250);await snap('baby')
 await p.click('#persist')
 const val=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
 for(let k of ['history','paths','taps','point','chord','gesture','x','y','pattern'])assert(!(k in val))
 await p.fill('#future','1')
 await snap('day1')
 report.day=await p.evaluate(()=>qa.s.traits)
 await p.fill('#future','7');await snap('day7')
 for(let i=0;i<3;i++){await p.click('[data-organ="'+i+'"]');await p.waitForTimeout(1000);await snap('detail'+i)}
 await p.click('[data-organ="2"]')
 assert(await p.evaluate(()=>qa.bench.line.d.hours<1))
 await p.reload();await p.waitForFunction(()=>window.qa)
 await p.addInitScript(day=>{const clock=Date.now;Date.now=()=>clock()+day},DAY)
 await p.reload();await p.waitForFunction(()=>window.qa)
 report.next=await p.evaluate(()=>qa.bench.line.traits)
 console.log(report.day,report.next);assert(report.next.every((v,i)=>Math.abs(v-report.day[i])<.0002))
 await p.click('#labStart');await p.click('#bench');await p.click('[data-kit="life"]');await snap('tomorrow')
 await p.click('#persist');assert(!await p.evaluate(k=>localStorage.getItem(k),KEY))
 await p.reload();await p.waitForFunction(()=>window.qa)
 assert(!await p.evaluate(()=>qa.bench.line.saved))
 await p.click('#labStart');await p.click('#bench');await p.click('[data-kit="life"]')
 await p.click('#rest');await p.waitForTimeout(4700)
 report.feign=await p.evaluate(()=>qa.s.feign);assert(report.feign>.85)
 await p.click('#foldKit');await p.click('#walk')
 await p.mouse.move(230,372);await p.mouse.down();await p.mouse.move(1263,405,{steps:20});await p.mouse.up()
 await p.waitForTimeout(410);await snap('away')
 report.turn=await p.evaluate(()=>qa.bench.line.turn)
 await p.evaluate(()=>{qa.pilot.reset();qa.pilot.orbit(qa.s.t,true);Object.assign(qa.pilot.manual,{a:0,r:3,fov:35});qa.bench.line.ghost=.91})
 await snap('visitor')
 report.rare=await p.evaluate(()=>{
  const c=qa.bench,l=c.line
  const a=[]
  for(let i=0;i<128;i++){
    l.later=-1;l.intensity=1;qa.render();if(!a.includes(l.rare))a.push(l.rare)
    if(a.length===4)break
  }
  return a
 })
 assert.equal(report.rare.length,4);assert.equal(errors.length,0)
 await writeFile('review/growth.json',JSON.stringify({...report,errors},null,2))
 console.log(report)
}finally{await b.close()}
