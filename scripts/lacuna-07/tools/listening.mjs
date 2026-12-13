import {browser,open} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await browser()
try{
 const p=await open(b,'?qa'),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.click('#labStart');await p.waitForFunction(()=>qa.s)
 await p.click('#sound');await p.check('#hydro');await p.click('#induce')
 await p.waitForTimeout(350)
 const result=await p.evaluate(async()=>{
   let r=qa.snd,stems=[]
   for(let k of ['lungs','air','valves','chamber','all']){
    r.settings.isolate=k;r.apply()
    await new Promise(ok=>setTimeout(ok,270))
    let live=[...r.nodes].filter(x=>x.pan.gate.gain.value>.1)
    stems.push([k,[...new Set(live.map(x=>x.pan.stem))],r.ctx.state,qa.s.inflate])
   }
   const positions=[...r.nodes].filter(n=>n.pan.panningModel).map(n=>[n.pan.panningModel,n.pan.positionX.value,n.pan.positionY.value,n.pan.positionZ.value])
   let q=qa.w.camera.position,dir=q.clone();qa.w.camera.getWorldDirection(dir)
   let back=r.space.source('tap2','room',0,true,581.1,'behind')
   return {stems,positions,behind:dir.dot(back.sub(q)),errors:r.errors}
 })
 assert(result.behind<-.5&&result.positions.length>=2)
 for(let [k,active,state] of result.stems)assert(state==='running'&&(k==='all'||active.length===1&&active[0]===k))
 await p.click('#sound');await p.click('#play');await p.waitForTimeout(280)
 const paused=await p.evaluate(()=>qa.snd.ctx.currentTime);await p.waitForTimeout(390)
 assert.equal(paused,await p.evaluate(()=>qa.snd.ctx.currentTime))
 await p.click('#play');await p.waitForTimeout(350)
 assert(paused<await p.evaluate(()=>qa.snd.ctx.currentTime))
 result.pause=true;result.pageErrors=errors;console.log(result);assert(!errors.length&&!result.errors.length)
 await writeFile('review/routing.json',JSON.stringify(result,null,2))
}finally{await b.close()}
