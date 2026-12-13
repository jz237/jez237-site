import {browser,open} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
const b=await browser()
try{
 const p=await open(b,'?qa',1280,800),timing=[]
 await p.click('#enter');await p.waitForFunction(()=>qa.s)
 await p.keyboard.press('h')
 for(let [name,start,step,rate] of [['ridge',30,1.4,1],['lid',145,1.9,1],['fold',380,1.3,1],['heave',402.35,.704,.25],['wall',479,1.08,1],['choice',573.25,.41,1]]){
   await p.evaluate(([start,rate])=>{qa.speed=rate;qa.seek(start);window.samples=[];window.capture=true
   let run=()=>{if(!window.capture)return
   const a=qa.w.eyes.hero.p;samples.push([qa.s.f,...a.toArray(),qa.s.ev,qa.s.light,qa.w.eyes.open]);requestAnimationFrame(run)};requestAnimationFrame(run)},[start,rate])
   for(let i=0;i<5;i++){
     await p.waitForFunction(k=>qa.s.f>=k,start+i*step)
     await p.screenshot({path:'production/m-'+name+i+'.jpg',quality:95})
   }
   const frames=await p.evaluate(()=>{window.capture=false;return samples})
   let moves=frames.slice(2).map((a,i)=>Math.hypot(...a.slice(1,4).map((x,k)=>x-frames[i+1][k+1])))
   const stats={name,rate,N:frames.length,start:frames[1][0],end:frames.at(-1)[0],maxSeamDelta:Math.max(...moves)}
   console.log(stats);timing.push(stats)
 }
 await writeFile('review/motion.json',JSON.stringify(timing,null,2))
}finally{await b.close()}
