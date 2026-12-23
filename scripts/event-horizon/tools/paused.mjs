// Test the actual pause cache. Only a readout change may reuse a frame.
// Repeated raw ray map reads exercise the same path as continuity.mjs.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'

const server=serve(0)
if(!server.listening)await new Promise(r=>server.once('listening',r))
const {page,browser,errors}=await openBrowser({w:1920,h:1080})
try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1&mode=lab&r=10')
  await page.waitForFunction(()=>window.ready,null,{timeout:100000})
  const result=await page.evaluate(async()=>{
    const a=player,v=a.v,g=a.gpu,gl=g.gl
    a.frozen=true
    a.quality='hd'
    a.rescale()
    v.view('in')
    v.updateLook(10)
    let draws=0
    const render=g.illuminate.bind(g)
    g.illuminate=(...args)=>{draws++;return render(...args)}
    const shot=async(cfg,still=true)=>{
      draws=0
      g.render({...cfg,...a.config(),still})
      const pix=new Uint8Array(a.w*a.h*4)
      gl.readPixels(0,0,a.w,a.h,gl.RGBA,gl.UNSIGNED_BYTE,pix)
      const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',pix))
      return {draws,hash:Array.from(hash).join('-'),error:gl.getError()}
    }
    const fixed=await shot(v.scene())
    const holds=[]
    for(let i=0;i<24;i++){
      v.setMass(i%2?74.4:744)
      const frame=await shot(v.scene())
      g.read(g.map,i%4)
      holds.push(frame)
    }
    const s=v.scene(),updates=[]
    for(const [name,change] of [
      ['camera',{camera:{...s.camera,yaw:s.camera.yaw+.05}}],
      ['exposure',{exposure:2.6}],['bloom',{bloom:0}],['grid',{grid:true}],
      ['spectrum',{trueLight:true}],['disk',{disk:false}],
      ['time',{F:{...s.F,t:s.F.t+1}}],['focus',{focus:.5,defocus:.6}],
      ['lamp',{lamps:[{d:[0,0,1],g:1,index:0}]}],['fade',{fade:.5}]
    ]){
      await shot(s)
      const cfg={...s,...change}
      const first=await shot(cfg)
      const second=await shot(cfg)
      updates.push({name,draws:first.draws,repeated:second.draws,same:first.hash===second.hash,
        changed:first.hash!==fixed.hash,error:first.error||second.error})
    }
    const playing=[await shot(s,false),await shot(s,false)]
    return {build:a.build,device:a.device,fixed,holds,updates,playing}
  })
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'paused.json'),JSON.stringify(result,null,2)+'\n')
  assert.deepEqual(errors,[])
  assert.ok(!/swiftshader|llvmpipe/i.test(result.device))
  assert.ok(result.holds.every(x=>!x.error&&!x.draws&&x.hash===result.fixed.hash))
  for(const x of result.updates){
    console.log(x.name,'redrawn',x.draws,'repeat',x.repeated,'changed',x.changed)
    assert.ok(x.draws>0&&!x.repeated&&x.same&&!x.error,x.name)
    assert.equal(x.changed,true,x.name)
  }
  assert.ok(result.playing.every(x=>x.draws>0&&!x.error))
  console.log(result.build,result.holds.length,'identical frames, all visual changes redrawn')
}finally{await browser.close();server.close()}
