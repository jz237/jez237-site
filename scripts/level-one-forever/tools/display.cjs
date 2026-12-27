// Optional full-route compositor timing for Playwright and Puppeteer.
// Keep only interval times and counts. No tracing data from other applications.
async function startDisplay(session,page,minSwaps=300){
 const draws=new Map()
 let begin,end,maxUse=0
 session.on('Tracing.bufferUsage',e=>{maxUse=Math.max(maxUse,e.percentFull||e.value||0)})
 session.on('Tracing.dataCollected',({value})=>{
   for(const e of value){
     if(e.name==='lof-trace-beg')begin=e.ts
     else if(e.name==='lof-trace-end')end=e.ts
     else if(e.name==='Display::DrawAndSwap'&&e.ph==='X'){
       let k=e.pid+'/'+e.tid
       if(!draws.has(k))draws.set(k,[])
       draws.get(k).push(e.ts)
     }
   }
 })
 await session.send('Tracing.start',{traceConfig:{includedCategories:['blink.user_timing','viz','benchmark'],recordMode:'recordContinuously',traceBufferSizeInKb:196608},bufferUsageReportingInterval:1000})
 const startTime=await page.evaluate(()=>performance.mark('lof-trace-beg').startTime)
 return async()=>{
   const endTime=await page.evaluate(()=>performance.mark('lof-trace-end').startTime)
   const info=await new Promise((yes,no)=>{
     session.once('Tracing.tracingComplete',yes)
     session.send('Tracing.end').catch(no)
   })
   if(info.dataLossOccurred||!(end>begin)||Math.abs((end-begin)*.001-endTime+startTime)>12)throw Error('Incomplete compositor measurement '+[begin,end,maxUse])
   const stamps=[...draws.values()].map(a=>a.filter(t=>t>=begin&&t<=end)).sort((a,b)=>b.length-a.length)[0]?.sort((a,b)=>a-b)
   if(!stamps||stamps.length<minSwaps)throw Error('Too few swaps '+(stamps?.length||0))
   const swaps=stamps.map(t=>Math.round((t-begin)*.01)*.1+startTime)
   const diffs=stamps.slice(1).map((t,i)=>(t-stamps[i])*.001)
   const late=[]
   diffs.forEach((d,j)=>{if(d>50)late.push([+swaps[j].toFixed(1),+d.toFixed(1)])})
   diffs.sort((a,b)=>a-b)
   const [p50,p95,p99,peak]=[.5,.95,.99,1].map(p=>+diffs[Math.floor((diffs.length-1)*p)].toFixed(2))
   const report={n:diffs.length,p50,p95,p99,peak,over50:late.length,over100:diffs.filter(t=>t>100).length}
   return {report,duration:endTime-startTime,startTime,endTime,late,maxUse,swaps:swaps.map(t=>+t.toFixed(1))}
 }
}
module.exports={startDisplay}
