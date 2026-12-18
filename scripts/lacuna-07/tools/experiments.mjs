import assert from 'node:assert/strict'
import {browser,open} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
const b=await browser()
try{
 const p=await open(b,'?qa',1280,800),summary={},errs=[]
 p.on('pageerror',err=>errs.push(err.message));p.on('console',msg=>{if(msg.type()==='error')errs.push(msg.text().slice(0,120))})
 await p.click('#enter');await p.waitForFunction(()=>qa.s)
 await p.mouse.move(507,404);await p.mouse.down();await p.mouse.move(726,375,{steps:14});await p.mouse.up()
 summary.wipe=await p.evaluate(()=>qa.m.wipePath.length)
 assert(summary.wipe>=3)
 await p.evaluate(()=>qa.seek(340));await p.waitForTimeout(190)
 await p.mouse.move(460,400);await p.mouse.down()
 await p.mouse.move(511,357,{steps:9});await p.mouse.move(542,491,{steps:17});await p.waitForTimeout(370);await p.mouse.move(755,332,{steps:24});await p.mouse.up()
 summary.mist=await p.evaluate(()=>{const path=qa.m.paths.at(-1);return {n:path.length,wait:Math.max(...path.slice(1).map((s,i)=>s[2]-path[i][2])),f:qa.s.f}})
 assert(summary.mist.n>9&&summary.mist.wait>.30)
 await p.screenshot({path:'production/mist.jpg'})
 await p.evaluate(()=>qa.seek(507.4));await p.waitForTimeout(260)
 await p.screenshot({path:'production/gesture.jpg'})
 await p.evaluate(()=>qa.seek(112));await p.click('#mode')
 const results=await p.evaluate(async()=>{
   let t=qa.s.t,r=qa.m
   const events=[0,.39,.97,2.02,2.41,2.99]
   for(let x of events){await new Promise(async ok=>{while(qa.s.t<t+x)await new Promise(requestAnimationFrame);qa.tap();ok()})}
   await new Promise(ok=>setTimeout(ok,360))
   r.light=qa.pilot.manual.a+Math.PI
   await new Promise(ok=>setTimeout(ok,200))
   let backlit=qa.w.discoveries.nodes.visible
   // Make the simulated observer stay still. The laboratory clock continues.
   r.lastMove=qa.s.t-19
   await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
   return {backlit,still:qa.w.discoveries.buds.visible,repeat:qa.w.discoveries.knots.visible,learned:r.chord,history:r.history.length}
 })
 Object.assign(summary,results)
 assert(results.backlit&&results.still&&results.repeat)
 await p.click('#more');await p.click('#reset');await p.click('#more')
 summary.reset=await p.evaluate(()=>!qa.m.paths.length&&!qa.m.wipePath.length&&!qa.m.history.length&&!qa.m.learned)
 assert(summary.reset)
 await p.click('#mode');await p.evaluate(()=>qa.seek(914.6));await p.waitForFunction(()=>qa.ended)
 await p.mouse.move(658,439);await p.mouse.down();await p.mouse.move(898,415,{steps:18});await p.mouse.up()
 summary.afterOrbit=await p.evaluate(()=>qa.lab&&!qa.pilot.walk&&Math.abs(qa.pilot.manual.a)>.85)
 assert(summary.afterOrbit)
 await p.click('#walk');await p.keyboard.down('KeyW');await p.waitForTimeout(520);await p.keyboard.up('KeyW')
 await p.click('#scan');await p.waitForTimeout(260)
 summary.afterScan=await p.evaluate(()=>qa.pilot.walk&&qa.w.scanner.station!=null&&qa.w.scanner.other?.length>20)
 assert(summary.afterScan)
 summary.errors=errs;assert(!errs.length);console.log(summary)
 await writeFile('review/interaction.json',JSON.stringify(summary,null,2))
}finally{await b.close()}
