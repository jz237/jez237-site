// Hands off: no seek, no virtual clock. Fixture samples do not move the cursor after the start gesture.
import {browser} from './chrome.mjs'
import {writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const b=await browser(),errors=[],observations=[]
try{
 const sha256=createHash('sha256').update(await readFile('Lacuna.html')).digest('hex')
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Performance.enable')
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External network request')})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url().slice(0,80)))
 p.on('console',e=>{if(['error','warning'].includes(e.type()))errors.push(e.text().slice(0,200))})
 await p.context().setOffline(true)
 const uri=pathToFileURL(resolve('Lacuna.html'))
 const info=(await(await b.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes
 await p.goto(uri.href+'?qa');await p.waitForFunction(()=>window.qa)
 const nav=await p.evaluate(()=>performance.now())
 await p.click('#enter');await p.waitForFunction(()=>qa.s)
 await p.evaluate(()=>{
   const q=window.qa
   let timestamps=[],stalls=[],start=performance.now(),last=0,sound=q.snd.analyser,arr=new Float32Array(sound.fftSize),peak=0,sum=0,N=0,chapterData=[],seen=-1,maxNodes=0
   const tick=now=>{
    let f=q.s.f
    if(last&&!q.ended){timestamps.push(now-last);if(now-last>33.5&&stalls.length<120)stalls.push({second:f,ms:now-last})}
    if(q.s.act!==seen){seen=q.s.act;chapterData.push([seen,f,(now-start)*.001])}
    if(timestamps.length%6===0){
     sound.getFloatTimeDomainData(arr)
     for(let x of arr){sum+=x*x;peak=Math.max(peak,Math.abs(x));N++}
     maxNodes=Math.max(maxNodes,q.snd.nodes.size)
    }
    last=now
    if(!q.ended||performance.now()-q.wall[1]<2400)requestAnimationFrame(tick)
    else window.finished=true
   }
   window.report=()=>{
    let frames=timestamps.slice().sort((a,b)=>a-b),L=frames.length
    let ms=frames.reduce((a,b)=>a+b,0)/L
    return {f:q.s.f,stalls,lab:q.lab,ended:q.ended,stamp:(q.wall[1]||performance.now())-q.wall[0],chapters:chapterData,
     fps:1e3/ms,p50:frames[Math.floor(L*.5)],p95:frames[Math.floor(L*.95)],p99:frames[Math.floor(L*.99)],worst:frames.at(-1),over33:frames.filter(x=>x>33.5).length,over50:frames.filter(x=>x>50.1).length,frames:L,
     peak:20*Math.log10(peak),rms:10*Math.log10(sum/N),events:q.snd.events,maxNodes,
     answer:q.m.answer,refused:q.s.refuse,buffers:Object.keys(q.snd.bank).length,soundErrors:q.snd.errors,
     canvas:[q.w.renderer.domElement.width,q.w.renderer.domElement.height],geometry:q.w.renderer.info.memory.geometries,textures:q.w.renderer.info.memory.textures,programs:q.w.renderer.info.programs.length,
     jsMiB:performance.memory?.usedJSHeapSize/1048576}
   }
   requestAnimationFrame(tick)
 })
 const start=Date.now()
 while(Date.now()-start<965000){
  let done=await p.waitForFunction(()=>window.finished,null,{timeout:20000,polling:300}).then(()=>true,e=>false)
  let {f,stamp,fps,p95,geometry,textures,jsMiB,canvas}=await p.evaluate(()=>report())
  const metrics=(await cdp.send('Performance.getMetrics')).metrics
  const value=(name)=>metrics.find(m=>m.name===name)?.value||0
  observations.push({f,stamp,fps,p95,geometry,textures,jsMiB,canvas,cdpHeapMiB:value('JSHeapUsedSize')/1048576,documents:value('Documents'),listeners:value('JSEventListeners')})
  console.log('runtime',f.toFixed(2),fps.toFixed(2),p95.toFixed(2),geometry,textures,Math.round(jsMiB),errors.length)
  await writeFile('production/progress.json',JSON.stringify(observations))
  if(done)break
 }
 const q=await p.evaluate(()=>report())
 const out={file:'Lacuna.html',sha256,browser:b.version(),renderer:info.glRenderer,nav,errors,observations,...q}
 await writeFile('review/runtime.json',JSON.stringify(out,null,2))
 console.log('DONE',JSON.stringify({...q,events:q.events.slice(-9)}))
 if(q.chapters.length!==13||q.f!==915||q.soundErrors.length||errors.length||!q.ended||!q.lab||!q.refused||q.buffers!==15||!q.events.some(e=>e[1]>=582&&e[3]))throw Error(JSON.stringify(errors.slice(0,4))+' full run failed')
}finally{await b.close()}
