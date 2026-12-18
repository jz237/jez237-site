import {browser} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await browser(),results=[],errors=[]
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable')
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')})
 await p.goto(pathToFileURL(resolve(process.argv[2]||'Lacuna.html')).href+'?qa')
 await p.locator('#enter').click({timeout:18000});await p.waitForFunction(()=>qa.s)
 await p.evaluate(()=>{qa.speed=1;qa.seek(570)})
 const pulse=await p.evaluate(async()=>{
   const from=qa.snd.events.length
   while(qa.s.f<575.1)await new Promise(requestAnimationFrame)
   qa.tap()
   while(qa.s.f<582.3)await new Promise(requestAnimationFrame)
   return {events:qa.snd.events.slice(from),closed:qa.s.relief===1&&qa.s.collapse===1,answer:qa.s.answer}
 })
 console.log(pulse);assert(pulse.closed);assert(!pulse.events.some(e=>e[3]&&e[1]>=582))
 await p.evaluate(()=>{qa.seek(902);qa.speed=8})
 await p.waitForFunction(()=>qa.ended)
 assert(await p.evaluate(()=>qa.lab&&qa.m.answer!==null))
 for(let j=0;j<3;j++){
  await p.evaluate(async()=>{
   qa.speed=1;qa.seek(0,true)
   for(let f of [0,37,58,81,129,152,181,207,225,245,262,284,324,385,428,476,489,528,543,575,606,641,684,734,789,854,886,907]){
    qa.seek(f);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
   }
   qa.seek(65)
  })
  await p.waitForTimeout(800)
  await cdp.send('HeapProfiler.collectGarbage')
  const metrics=await cdp.send('Performance.getMetrics')
  let sample=await p.evaluate(()=>({mem:{...qa.w.renderer.info.memory},programs:qa.w.renderer.info.programs.length,clips:Object.keys(qa.snd.bank).length,voices:qa.snd.nodes.size,css:[...document.fonts].map(font=>font.status)}))
  sample.heapMiB=metrics.metrics.find(m=>m.name==='JSHeapUsedSize').value/(1024*1024)
  results.push(sample);console.log(sample)
 }
 console.log(errors.slice(0,6))
 await writeFile('review/replay.json',JSON.stringify({pulse,results,errors},null,2))
 assert(!errors.length&&results.at(-1).clips===15)
}finally{await b.close()}
