import {browser,root} from './chrome.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await browser(),errors=[],data=[]
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>{if(errors.length<4)console.log(e.stack);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,800));errors.push(m.text().slice(0,200))}})
 await p.goto((process.env.LIVE||root)+'?qa')
 await p.waitForFunction(()=>window.qa)
 if(process.env.REDUCED)await p.check('#reduced')
 await p.click('#labStart');await p.waitForFunction(()=>qa.s)
 const shot=async name=>{
  await p.waitForTimeout(136)
  await p.screenshot({path:'production/'+(process.env.REDUCED?'still-':'q-')+name+'.jpg',quality:93})
 }
 if(!process.env.CASEONLY){
  for(let i=0;i<4;i++){
   await p.evaluate(i=>{
    const c=qa.bench
    c.slot=i;c.show('sample')
    qa.speed=0;c.pinAt=qa.s.t-2;c.approach=1;qa.render()
   },i)
   await shot('site'+i)
   data.push(await p.evaluate(()=>{
    const c=qa.bench;c.operate(false);c.arm.time=1.405;c.arm.force=.93;qa.render()
    return {dist:qa.w.probe.tip.distanceTo(qa.w.probe.target),angle:c.slot}
   }))
   await shot('touch'+i)
   await p.evaluate(()=>{
    const c=qa.bench;c.arm.time=3.4;qa.render();c.close();qa.render()
   })
   await shot('bruise'+i)
   await p.evaluate(()=>{qa.bench.pressure.marks[0].age=44;qa.render()})
   await shot('heal'+i)
  }
  console.log(data)
  await p.evaluate(()=>{let c=qa.bench;c.unpin();qa.pilot.reset();qa.pilot.orbit(qa.s.t,true);Object.assign(qa.pilot.manual,{a:0,r:2.83,fov:38});c.line.d.ring=c.line.d.branch=c.line.d.crown=c.line.d.age=1;c.line.turn=3;c.line.ghost=1;qa.render()})
  await shot('adult')
 }
 await p.evaluate(()=>{qa.speed=0;qa.bench.start()})
 const times=process.argv.length>2?process.argv.slice(2).map(Number):[4,30,43,52,64,78,85,92,102,116,126,135]
 for(let t of times){
  await p.evaluate(t=>{let c=qa.bench.incident;while(c.t<t)c.advance(Math.min(t-c.t,.08));qa.render()},t)
  await shot('case'+t)
 }
 for(let i=0;i<6;i++){
  await p.evaluate(i=>{
    let c=qa.bench.incident;c.t=135;c.end=i;c.choices=[[0,0,1],[1,1,1],[-1,-1,-1],[0,0,0],[0,1,0],[0,0,0]][i]
    c.moments=[24,64,125];while(c.t<164)c.advance(.064)
    qa.render();qa.bench.caseUI();document.getElementById('decision').hidden=true
  },i)
  await shot('end'+i)
 }
 if(!process.env.CASEONLY)await writeFile('review/angles.json',JSON.stringify({data,errors}))
 assert(!errors.length)
}finally{await b.close()}
