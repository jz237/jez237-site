// Test a real sideways drag during the invitation. Do not inject mouse poses
// into the renderer; only the initial position in the film is selected.
import assert from 'node:assert/strict'
import {browser,open} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
const b=await browser()
try{
 const p=await open(b,'?qa&shot=156',1280,800),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,170))})
 await p.click('#enter');await p.waitForFunction(()=>qa.s)
 const where=()=>p.evaluate(()=>{
   const e=qa.w.eyes.hero,cam=qa.w.camera
   return {ndc:e.p.clone().addScaledVector(e.z,.05).project(cam).toArray().slice(0,2),position:cam.position.toArray(),pin:qa.pilot.manual?.pin}
 })
 const start=await where()
 await p.mouse.move(625,404);await p.mouse.down();await p.mouse.move(715,390,{steps:20});await p.mouse.up()
 await p.waitForTimeout(190)
 const after=await where(),travel=Math.hypot(...after.position.map((q,i)=>q-start.position[i]))
 assert(travel>.29&&after.pin==='seam'&&Math.hypot(...after.ndc)<.12)
 await p.screenshot({path:'production/drag-eye.jpg',quality:94})
 await p.keyboard.press('KeyE');await p.waitForFunction(()=>qa.lab)
 await p.click('#lamp');await p.locator('#lampRange').fill('113')
 await p.locator('#lampRange').focus();await p.keyboard.press('KeyK')
 await p.waitForTimeout(220)
 const adjusted=await p.evaluate(()=>({f:qa.s.f,k:qa.m.history.length,l:qa.s.light}))
 assert(adjusted.k===1&&Math.abs(adjusted.l-113*Math.PI/180)<.005)
 await p.keyboard.press('KeyE')
 await p.waitForFunction(()=>!qa.lab)
 const comeback=await p.evaluate(async()=>{
   let d=[],clock=qa.s.t
   while(qa.s.t-clock<2.38){d.push(qa.s.light);await new Promise(requestAnimationFrame)}
   const step=d.slice(1).map((v,i)=>Math.abs(Math.atan2(Math.sin(v-d[i]),Math.cos(v-d[i]))))
   return {steps:d.length,max:Math.max(...step),lightOverride:qa.m.light,manual:!!qa.pilot.manual,t:qa.s.f}
 })
 assert(comeback.max<.21&&comeback.lightOverride==null&&!comeback.manual&&comeback.t>adjusted.f+1.9)
 console.log({start,after,travel,adjusted,comeback,errors});assert(!errors.length)
 await writeFile('review/attention.json',JSON.stringify({start,after,travel,adjusted,comeback,errors},null,2))
}finally{await b.close()}
