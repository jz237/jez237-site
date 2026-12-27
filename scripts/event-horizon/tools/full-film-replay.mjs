// Replay the locations and durations of the fourteen long refreshes from
// a full 60 Hz title-screen viewing of fce2e4a26dfe. This blocks only the
// private test page. It cannot reproduce a whole-machine or driver freeze.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,dist,evidence} from './browser.mjs'
import {serve} from './server.mjs'

const [label='full-film-replay',source,shot]=process.argv.slice(2)
const cases=[
  [234,248,[[244.8912,133.3]]],
  [385,415,[[396.1535,100],[412.2381,66.7]]],
  [493,524,[[504.7122,66.7],[521.1136,116.6]]],
  [592,629,[[603.1702,333.3],[603.5368,333.4],[603.9035,283.5],[611.0874,133.4],[625.972,233.4]]],
  [647,662,[[658.3413,200],[658.8246,133.4],[659.1080,100]]],
  [684,699,[[695.861,66.6]]]
]
const local=!/^https?:/.test(source)
const server=local?serve(0,source&&source!=='.'?resolve(source):dist):null
if(server&&!server.listening)await new Promise(r=>server.once('listening',r))
const url=server?'http://127.0.0.1:'+server.address().port+'/':source
const {browser,page,errors}=await openBrowser({w:1920,h:1080,extra:['--autoplay-policy=no-user-gesture-required']})
const report={url,errors,version:browser.version(),shots:[]}
const folder=resolve(evidence,label)
mkdirSync(folder,{recursive:true})
const rounded=n=>+n.toFixed(2)
function stats(times,start=-Infinity,end=Infinity){
  const dt=times.slice(1).map((t,i)=>times[i]<end&&t>start?t-times[i]:null).filter(x=>x!==null)
  const valid=times.filter(t=>t>=start&&t<end)
  return {count:valid.length,over50:dt.filter(ms=>ms>50.1).length,max:dt.length?rounded(Math.max(...dt)):null}
}

try{
  await page.goto(url+'?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:100000})
  const cdp=await page.context().newCDPSession(page)
  Object.assign(report,await page.evaluate(async()=>{
    const p=player
    p.quality='hd'
    p.controls.sound(true)
    await p.audio.start()
    p.voice.enabled=true
    p.voice.load()
    await p.voice.job
    if(!p.voice.buffer)throw Error('Narration unavailable')
    return {build:p.build,device:p.device,projector:!!p.projection}
  }))
  for(const [i,spec] of cases.entries()){
    if(shot!=null&&+shot!==i)continue
    const displayed=[]
    let anchor
    const collect=({value})=>{
      for(const e of value){
        if(e.name==='projection-start')anchor=e.ts
        if(e.name==='Display::FrameDisplayed')displayed.push(e.ts)
      }
    }
    cdp.on('Tracing.dataCollected',collect)
    await cdp.send('Tracing.start',{categories:'-*,disabled-by-default-display.framedisplayed,blink.user_timing'})
    const run=await page.evaluate(([start,end,interruptions])=>new Promise(resolve=>{
      const p=player,pr=p.projection,v=p.v
      const ticks=[],holds=[],sizes=[]
      if(pr)pr.samples.length=0
      p.controls.run('film',start)
      const now=()=>performance.timeOrigin+performance.now()
      const mark=performance.timeOrigin+performance.mark('projection-start').startTime
      function frame(t){
        ticks.push(performance.timeOrigin+t)
        const size=p.w+'x'+p.h
        if(sizes.at(-1)!==size)sizes.push(size)
        if(interruptions.length&&v.t>=interruptions[0][0]){
          const [at,ms]=interruptions.shift()
          setTimeout(()=>{
            const a=now()
            while(now()-a<ms){}
            holds.push({at,ms,a,b:now()})
          },3)
        }
        if(v.t<end){requestAnimationFrame(frame);return}
        v.playing=false
        pr?.stop()
        setTimeout(()=>resolve({mark,ticks,sizes,holds,gl:p.gpu.gl.getError(),frames:pr?.samples||[]}),180)
      }
      requestAnimationFrame(frame)
    }),spec)
    const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r))
    await cdp.send('Tracing.end')
    const {dataLossOccurred}=await done
    cdp.off('Tracing.dataCollected',collect)
    assert.ok(!dataLossOccurred&&anchor&&displayed.length,'Missing browser presentation trace')
    const display=displayed.map(t=>run.mark+(t-anchor)/1000).sort((a,b)=>a-b)
    const {sizes,ticks,frames,holds,gl}=run
    const pictures=report.projector?frames.map(x=>x[0]):ticks
    const measurements=(a,b)=>({page:stats(ticks,a,b),film:stats(pictures,a,b),display:stats(display,a,b)})
    const result={start:spec[0],end:spec[1],sizes,gl,...measurements(run.mark+500,ticks.at(-1)),
      holds:holds.map(({at,ms,a,b})=>({at,ms,busy:rounded(b-a),...measurements(a,b)}))}
    report.shots.push(result)
    writeFileSync(resolve(folder,'shot-'+i+'.json'),JSON.stringify({...run,display}))
    console.log('From',result.start,'s, film and compositor counts and longest gaps')
    console.table(result.holds.map(({at,busy,film,display})=>({at,busy,film:film.count,frames:display.count,gap:film.max,displayGap:display.max})))
    assert.equal(gl,0)
    assert.deepEqual(sizes,['1920x1080'])
    assert.equal(holds.length,spec[2].length)
    assert.ok(pictures.length>0)
  }
  assert.ok(report.shots.length>0)
  assert.deepEqual(errors,[])
  report.pass=true
}finally{
  writeFileSync(resolve(folder,'report.json'),JSON.stringify(report,null,2))
  await browser.close()
  server?.close()
}
