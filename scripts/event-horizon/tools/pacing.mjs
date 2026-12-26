// Compare the same moving shots at fixed HD, alternating the two builds.
// Run after the build, optionally passing a second directory as a baseline.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,dist,evidence} from './browser.mjs'
import {serve} from './server.mjs'

const [label='pacing',comparison,candidate=dist]=process.argv.slice(2)
const builds=comparison?[resolve(comparison),resolve(candidate)]:[dist]
const shots=[10,23,32,46,56,81,102,109,115,120,126,133,149,175,216,316,469,548,603,655,680]
const sessions=[],servers=[]
const {browser,page,errors}=await openBrowser({w:1920,h:1080})
const quantile=(values,f=.5)=>{
  const s=values.filter(Number.isFinite).sort((a,b)=>a-b)
  return s.length?+s[Math.floor((s.length-1)*f)].toFixed(3):null
}
const describe=rows=>({
  n:rows.length,
  submit:quantile(rows.map(r=>r.submit)),
  gpu:quantile(rows.map(r=>r.gpu)),
  p95:quantile(rows.map(r=>r.gpu),.95),
  overBudget:rows.every(r=>Number.isFinite(r.gpu))?rows.filter(r=>r.gpu>1000/60).length:null,
  draws:quantile(rows.map(r=>r.drawArrays)),
  resolves:quantile(rows.map(r=>r.blitFramebuffer)),
  reflections:quantile(rows.map(r=>r.generateMipmap))
})

async function init(root){
  const server=serve(0,root)
  servers.push(server)
  if(!server.listening)await new Promise(r=>server.once('listening',r))
  const tab=sessions.length?await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1}):page
  if(tab!==page){
    tab.on('pageerror',e=>errors.push(e.message))
    tab.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  }
  await tab.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
  await tab.waitForFunction(()=>window.ready,null,{timeout:120000})
  const info=await tab.evaluate(()=>{
    const p=player,v=p.v,gl=p.gpu.gl
    p.frozen=true
    p.quality='hd'
    p.rescale()
    p.controls.sound(false)
    const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const step=()=>new Promise(r=>requestAnimationFrame(r))
    let metrics
    for(const key of ['drawArrays','blitFramebuffer','generateMipmap','createTexture','deleteTexture']){
      const original=gl[key]
      gl[key]=function(...args){
        if(metrics)metrics[key]++
        return original.apply(this,args)
      }
    }
    const counters=()=>({drawArrays:0,blitFramebuffer:0,generateMipmap:0,createTexture:0,deleteTexture:0})
    window.checkCuts=async()=>{
      const rows=[]
      v.start('cinema',108)
      v.paired=true
      v.playing=true
      for(const time of [100,108,...Array.from({length:10},(_,i)=>109+i/60),110.99,111,120,128.99,129,129.01]){
        await step()
        v.seek(time)
        v.updateLook(0)
        metrics=counters()
        p.draw(v.scene(),false)
        rows.push({time,split:v.split,...metrics})
        metrics=null
      }
      return {rows,error:gl.getError()}
    }
    window.measure=async time=>{
      v.start(time<180?'cinema':'film',time)
      v.paired=true
      v.playing=true
      const rows=[],pending=[]
      for(let n=-8;n<36;n++){
        await step()
        v.seek(time+n/60)
        v.updateLook(0)
        const scene=v.scene()
        const q=n>=0&&ext&&gl.createQuery()
        metrics=counters()
        if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
        const a=performance.now()
        p.draw(scene,false)
        metrics.submit=performance.now()-a
        if(q){
          gl.endQuery(ext.TIME_ELAPSED_EXT)
          pending.push([q,metrics])
        }
        if(n>=0)rows.push(metrics)
        metrics=null
      }
      // Wait for completion outside the measured intervals.
      p.flush()
      if(ext)for(let i=0;i<10&&pending.length;i++){
        await step()
        while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
          const [q,row]=pending.shift()
          row.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6
          gl.deleteQuery(q)
        }
      }
      return {rows,missing:pending.length,disjoint:!!ext&&gl.getParameter(ext.GPU_DISJOINT_EXT),error:gl.getError()}
    }
    return {build:p.build,device:p.device,timers:!!ext,settings:p.config()}
  })
  assert.doesNotMatch(info.device,/swiftshader|llvmpipe/i)
  assert.deepEqual(info.settings,{w:1920,h:1080,detail:1,step:.15,limit:184})
  console.log(info)
  sessions.push({tab,info,data:[]})
}

try{
  for(const root of builds)await init(root)
  for(let round=0;round<2;round++)for(const [i,time] of shots.entries()){
    const order=(i+round)%2?[...sessions].reverse():sessions
    for(const {tab,info,data} of order){
      await tab.bringToFront()
      const {rows,missing,disjoint,error}=await tab.evaluate(t=>window.measure(t),time)
      assert.deepEqual(errors,[])
      assert.equal(error,0)
      assert.equal(missing,0)
      assert.equal(disjoint,false)
      const summary=describe(rows)
      console.log(info.build,round,time,summary.gpu,summary.p95,summary.draws)
      data.push({round,time,summary,rows})
    }
  }
  // Odd widths used to shrink the scratch space at the first cut.
  for(const session of sessions){
    const {tab}=session
    await tab.bringToFront()
    await tab.setViewportSize({width:1919,height:1080})
    await tab.waitForFunction(()=>player.w===1919&&player.h===1080)
    const {rows,error}=await tab.evaluate(()=>window.checkCuts())
    assert.deepEqual(errors,[])
    assert.equal(error,0)
    const cuts=rows.filter(r=>[111,129].includes(r.time))
    assert.deepEqual(cuts.map(r=>r.split),[true,false])
    if(session===sessions.at(-1)){
      for(const r of cuts)assert.equal(r.createTexture+r.deleteTexture,0,'Texture churn at '+r.time)
    }
    session.transition=rows
  }
  const reports=sessions.map(({info,data,transition})=>({
    info,transition,summary:describe(data.flatMap(r=>r.rows)),
    shots:shots.map(time=>({time,...describe(data.filter(s=>s.time===time).flatMap(s=>s.rows))})),data
  }))
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,label+'.json'),JSON.stringify(reports))
  console.table(reports.map(r=>({build:r.info.build,...r.summary})))
}finally{
  await browser.close()
  for(const server of servers)server.close()
}
