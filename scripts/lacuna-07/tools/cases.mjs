import {browser,root} from './chrome.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await browser(),errors=[],results=[]
try{
 const p=await b.newPage({viewport:{width:1344,height:840}})
 p.setDefaultTimeout(11500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto((process.env.LIVE||root)+'?qa');await p.waitForFunction(()=>window.qa)
 const click=k=>p.click('#'+k)
 await click('night')
 await p.waitForFunction(()=>qa.bench.incident?.t>.12)
 await click('holdCase')
 let paused=await p.evaluate(()=>qa.bench.incident.t)
 await p.waitForTimeout(260)
 assert.equal(await p.evaluate(()=>qa.bench.incident.t),paused)
 await click('holdCase')
 if(process.env.REAL){
  await p.waitForFunction(()=>qa.bench.incident.t>=164,null,{timeout:192000})
  results.push(await p.evaluate(()=>({t:qa.bench.incident.t,answer:qa.bench.incident.end,options:qa.bench.incident.choices,html:document.getElementById('question').textContent})))
  assert.equal(results[0].answer,2)
  await click('a1')
 }
 await p.evaluate(()=>qa.speed=0)
 const step=async t=>p.evaluate(t=>{
  const c=qa.bench.incident
  // Fast-forward the clock only. Suppress simultaneous cue attacks during long seeks.
  const audio=c.snd
  c.snd={sample(){},knock(){}}
  try{while(c.t<t)c.advance(Math.min(t-c.t,.083))}finally{c.snd=audio}
  qa.render();qa.bench.caseUI()
 },t)
 const tests=[[0,[0,0,1]],[1,[1,1,1]],[2,[-1,-1,-1]],[3,[0,1,0]],[5,[0,0,'k']],[4,[0,1,0]]]
 for(let [expected,route] of tests){
  if(expected===4){
   await click('abort')
   await p.click('[data-kit="sample"]')
   for(let i of [0,1,2]){
    await p.selectOption('#site',{index:i})
    await click('collect')
    await p.evaluate(()=>{for(let t of [1.25,2.26,3.12]){qa.bench.arm.time=t;qa.render()}})
   }
   assert.equal(await p.evaluate(()=>qa.bench.samples.size),3)
   await p.click('[data-kit="alert"]');await click('startIncident')
  }
  for(let i=0;i<3;i++){
   await step([17,52,112][i]);await p.waitForSelector('#decision')
   if(route[i]==='k'){
    for(let t of [112,112.6,113.2]){await step(t);await p.keyboard.press('k')}
   }else if(route[i]>=0){await click('a'+route[i])}
  }
  await step(164)
  const row=await p.evaluate(()=>({end:qa.bench.incident.end,route:qa.bench.incident.choices,knocks:qa.bench.incident.knocks,msg:document.getElementById('question').innerText,mask:qa.bench.line.d.endMask}))
  console.log(row.end,row.route,row.knocks,row.msg.split('\n')[0])
  results.push(row);assert.equal(row.end,expected);assert.ok(row.mask&(1<<expected))
  assert.equal(await p.isVisible('#fromCase'),expected===4)
  if(expected!==4)await click('a1')
  else{
    assert.equal(row.mask,63)
    await click('a0')
    assert.equal(await p.isVisible('#decision'),false)
    await p.keyboard.down('w');await p.waitForTimeout(131);await p.keyboard.up('w')
    await p.evaluate(()=>{qa.bench.selection=null;qa.bench.caseUI()})
    await click('fromCase')
    await p.waitForFunction(()=>qa.s.after&&qa.s.f>=615&&!qa.lab&&!qa.bench.incident)
    await click('leave');await p.waitForSelector('#gate')
  }
 }
 await writeFile('review/'+(process.env.REAL?'duration-':'')+'cases.json',JSON.stringify({results,errors},null,2))
 assert.deepEqual(errors,[])
}finally{await b.close()}
