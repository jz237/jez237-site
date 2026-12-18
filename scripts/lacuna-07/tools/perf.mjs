import {browser,open} from './chrome.mjs'
const b=await browser()
try{
 const p=await open(b,'?qa',+(process.env.W||1440),+(process.env.H||900))
 await p.waitForFunction(()=>window.qa)
 await p.click('#enter');await p.waitForFunction(()=>qa.s)
 console.log(await p.evaluate(()=>[qa.w.renderer.info.programs.length,qa.w.renderer.info.memory]))
 const mode=process.env.MODE||'high'
 for(let k of process.argv.slice(2)){
  let r=await p.evaluate(async ([k,mode,n])=>{
   qa.seek(+k);qa.pace.mode=mode;qa.pace.resize();let ts=[],cs=[],start=0
   qa.w.renderer.info.autoReset=false
   let before=qa.w.draw.bind(qa.w)
   qa.w.draw=(...a)=>{qa.w.renderer.info.reset();let mark=performance.now();before(...a);cs.push(performance.now()-mark)}
   await new Promise(resolve=>{
    const frame=t=>{if(start)ts.push(t-start);start=t;if(ts.length<n+15)requestAnimationFrame(frame);else resolve()}
    requestAnimationFrame(frame)
   })
   qa.w.draw=before
   function calc(a){
    let b=a.slice(15).sort((a,b)=>a-b)
    return [b.reduce((a,b)=>a+b,0)/b.length,b[Math.floor(b.length/2)],b[Math.floor(b.length*.95)],b.at(-1)].map(v=>+v.toFixed(2))
   }
   return [calc(ts),calc(cs),qa.w.renderer.info.render.calls,qa.w.renderer.info.render.triangles,qa.w.renderer.info.memory,qa.w.renderer.domElement.width]
  },[k,mode,+(process.env.N||100)])
  console.log(k,JSON.stringify(r))
 }
}finally{await b.close()}
