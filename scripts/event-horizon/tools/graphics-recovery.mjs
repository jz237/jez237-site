// Exercise repeated cuts, portrait/landscape changes and GPU recovery in
// an isolated browser. Losing the context affects only the test canvas.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const server=serve(0)
if(!server.listening)await new Promise(r=>server.once('listening',r))
const {browser,page,errors}=await openBrowser({w:1920,h:1080})
const report={history:[]}
try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:90000})
  report.build=await page.evaluate(()=>{
    const p=player,v=p.v,g=p.gpu,gl=g.gl
    p.frozen=true
    p.controls.sound(false)
    p.controls.run('cinema',108,false)
    p.quality='hd'
    p.rescale()
    v.paired=true
    v.playing=true
    // Count the optional odd-width column texture from the outset.
    if(g.pipeline)g.renderer.initRenderTarget(g.pipeline.columns)
    const frame=()=>new Promise(r=>requestAnimationFrame(r))
    const render=time=>{
      v.seek(time)
      v.updateLook(0)
      p.draw(v.scene(),false)
    }
    window.repeatCuts=async()=>{
      const history=[]
      for(let i=0;i<5;i++){
        for(const t of [10,23,109,109.2,109.3,109.5,109.6,109.7,110,110.5,110.99,111,120,128.99,129,134,149]){
          await frame()
          render(t)
        }
        p.flush()
        history.push({textures:g.renderer.info.memory.textures,programs:g.renderer.info.programs.length,
          w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,error:gl.getError()})
      }
      return history
    }
    const sample=()=>{
      render(120)
      const pixels=new Uint8Array(4*64*64)
      gl.readPixels(1180,340,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return pixels
    }
    const fault=gl.getExtension('WEBGL_lose_context')
    window.resetGraphics=async()=>{
      if(!fault)return null
      const before=sample()
      const canvas=gl.canvas
      const lost=new Promise(r=>canvas.addEventListener('webglcontextlost',r,{once:true}))
      const restored=new Promise(r=>canvas.addEventListener('webglcontextrestored',r,{once:true}))
      fault.loseContext()
      await lost
      await frame()
      fault.restoreContext()
      await restored
      while(p.lost&&document.getElementById('failure').hidden)await frame()
      if(p.lost)throw Error('Graphics did not recover')
      const after=sample()
      return {peak:after.reduce((m,x,i)=>Math.max(m,Math.abs(x-before[i])),0),error:gl.getError()}
    }
    return p.build
  })
  async function check(){
    const rows=await page.evaluate(()=>window.repeatCuts())
    report.history.push(rows)
    console.log(rows[0].w,rows[0].h,rows.map(q=>q.textures))
    for(const row of rows){
      assert.equal(row.error,0)
      assert.equal(row.textures,rows[0].textures)
      assert.equal(row.programs,rows[0].programs)
    }
  }
  for(const [width,height] of [[1920,1080],[1919,1079],[390,843],[1024,768],[1920,1080],[1919,1079],[1920,1080]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(({width,height})=>player.w===width&&player.h===height,{width,height})
    await check()
  }
  assert.deepEqual(report.history[0][0],report.history.at(-1).at(-1))
  report.reset=await page.evaluate(()=>Promise.race([
    window.resetGraphics(),
    new Promise((_,reject)=>setTimeout(()=>reject(Error('Graphics recovery timed out')),90000))
  ]))
  if(report.reset){
    console.log('Recovered image',report.reset)
    assert.equal(report.reset.error,0)
    assert.ok(report.reset.peak<=1)
    await check()
  }else console.log('No context-loss extension available')
  assert.deepEqual(errors,[])
  report.pass=true
}finally{
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'graphics-recovery.json'),JSON.stringify({...report,errors},null,2))
  await browser.close()
  server.close()
}
