// Measure normal playback of the three interactive experiments. Retain
// the control overlays so their layout and graph updates affect timing.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const server=serve(0), w=1920,h=1080
const {browser,page,errors}=await openBrowser({w,h})
try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:90000})
  const result=await page.evaluate(()=>{
    const p=player
    p.controls.sound(false)
    p.quality='hd'
    p.rescale()
    return {build:p.build,device:p.device,resolution:[p.w,p.h],quality:p.quality}
  })
  result.browser=browser.version()
  assert.deepEqual(result.resolution,[w,h])
  assert(!/software|swiftshader|llvmpipe/i.test(result.device))
  const views=[]
  for(const [name,mode,t] of [
    ['Two clocks at the crossing','dual',38.6],['Station and clock graph','dual',76],
    ['Seven altered launches','alignment',418.6],['Maximum outward thrust','escape',0]
  ]){
    const samples=await page.evaluate(({mode,t})=>new Promise(resolve=>{
      const p=player,c=p.controls,v=p.v
      c.run(mode,t,false)
      if(mode==='alignment'){
        v.test.reset()
        const offsets=[5,-5,4.5,-3,2,4.1,-3.3]
        offsets.forEach((a,i)=>v.test.adjust(i,a))
        v.target(null,true)
        c.sync()
      }
      v.updateLook(0)
      p.draw(v.scene())
      p.flush()
      let frame=0,start
      p.last=null
      if(mode==='escape')document.getElementById('sustain').click()
      else v.playing=true
      const collect=now=>{
        if(++frame===20){p.stats=[];start=now}
        if(frame<170){requestAnimationFrame(collect);return}
        v.playing=false
        const elapsed=mode==='escape'?v.free.elapsed:v.t-t
        const a=p.stats.slice().sort((a,b)=>a-b)
        resolve({p50:a[75],p95:a[142],max:a.at(-1),frames:a.length,fps:150000/(now-start),
          stalls50:a.filter(x=>x>50.1).length,gl:p.gpu.gl.getError(),elapsed,
          trial:document.body.dataset.trial,powered:!!c.trials.locked,
          gap:p.scene.angles?.meeting,station:p.scene.compare?.station})
      }
      requestAnimationFrame(collect)
    }),{mode,t})
    assert.equal(samples.frames,150)
    assert.equal(samples.gl,0)
    assert.equal(samples.trial,mode)
    assert.ok(samples.elapsed>=2)
    if(mode==='alignment')assert.ok(samples.gap>17)
    if(mode==='escape')assert.ok(samples.powered)
    if(mode==='dual')assert.ok(samples.station>0)
    assert.deepEqual(errors,[])
    console.log(name,samples.fps.toFixed(2),samples.p95.toFixed(2),samples.stalls50)
    views.push({name,mode,t,...samples})
  }
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'trial-frames.json'),JSON.stringify({...result,views},null,2))
}finally{await browser.close();server.close()}
