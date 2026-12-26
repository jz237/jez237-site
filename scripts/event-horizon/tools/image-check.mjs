// Check the published controls and the actual foreground attenuation.
// A deterministic draw with only four layers isolates the contribution
// of the fifth through the overlying gas. The override is test-only.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=resolve(evidence,process.argv[2]||'images')
mkdirSync(dir,{recursive:true})
const remote=process.argv[3]
const server=remote?null:serve(0)
if(server&&!server.listening)await new Promise(r=>server.once('listening',r))
const base=remote||'http://127.0.0.1:'+server.address().port+'/'
const report={base,devices:[]}
async function device(mobile){
  const {browser,page,errors}=await openBrowser(mobile?{w:390,h:844,mobile}:{w:1920,h:1080})
  const click=el=>mobile?el.tap():el.click()
  const load=async url=>{
    const u=new URL(url)
    u.searchParams.set('inspect','1')
    const response=await page.goto(u.href)
    assert.equal(response.status(),200)
    await page.waitForFunction(()=>window.ready,undefined,{timeout:90000})
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,
      value:{writeText:async t=>{window.copied=t}}}))
    if(mobile)await page.evaluate(()=>{player.quality='lite';player.rescale()})
  }
  const read=()=>page.evaluate(()=>{
    const a=player,v=a.v,cam=v.camera,deg=180/Math.PI
    const view=[cam.yaw*deg,cam.pitch*deg,cam.fov,cam.roll*deg]
    return {build:a.build,r:v.scene().F.r,mode:v.mode,view,t:v.t,playing:v.playing,
      config:a.config(),clock:document.getElementById('clock').textContent,gl:a.gpu.gl.getError()}
  })
  const menu=async()=>{
    if(mobile)await click(page.locator('#chapter'))
    else await page.keyboard.press('c')
    await page.locator('#chapters').waitFor({state:'visible'})
  }
  const data={mobile,views:[]}
  try{
    await load(base+'?mode=film&t=116')
    for(const name of ['Disk underside','Fifth image']){
      await menu()
      await click(page.locator('#bookmarks').getByText(name,{exact:true}))
      await page.waitForFunction(()=>!player.v.turn&&!player.v.playing)
      const snap=await read()
      if(report.build)assert.equal(report.build,snap.build)
      else report.build=snap.build
      assert.equal(snap.gl,0)
      if(name==='Disk underside'){
        assert.equal(snap.mode,'film')
        assert.ok(Math.abs(snap.t-610.5838351137936)<1.e-7)
        assert.ok(Math.abs(snap.view[1]+48.45782651757)<1.e-6)
      }else{
        assert.equal(snap.mode,'lab')
        assert.ok(Math.abs(snap.r-8)<1.e-6)
        assert.equal(snap.config.detail,1)
      }
      await menu()
      await click(page.locator('#link'))
      const url=new URL(await page.evaluate(()=>window.copied))
      assert.equal(url.origin+url.pathname,base)
      assert.ok(!url.searchParams.has('inspect'))
      await load(url.href)
      const again=await read()
      assert.equal(again.playing,false)
      assert.equal(again.mode,snap.mode)
      assert.equal(again.gl,0)
      for(let i=0;i<4;i++)assert.ok(Math.abs(again.view[i]-snap.view[i])<(snap.view[2]<1?1.e-7:.0001))
      const record={name,snap,url:url.href,again}
      const measure=({fifth,auto=false})=>{
        const a=player,v=a.v,gpu=a.gpu,gl=gpu.gl
        if(auto){a.quality='auto';a.rescale()}
        const illuminate=gpu.illuminate
        const photos=[]
        const capture=n=>{
          if(n===4)gpu.illuminate=function(mat,rt){
            if(mat===gpu.light)gpu.u.uLayers.value=4
            return illuminate.call(this,mat,rt)
          }
          a.draw(v.scene(),false) // Recompute both sides of the layer comparison.
          const image=new Uint8Array(a.w*a.h*4)
          gl.readPixels(0,0,a.w,a.h,gl.RGBA,gl.UNSIGNED_BYTE,image)
          if(!auto)photos.push(document.getElementById('sky').toDataURL('image/png'))
          return image
        }
        const full=capture()
        const layers=gpu.u.uLayers.value
        let changed=0,midline=0,peak=0
        try{
          if(fifth){
            const four=capture(4)
            for(let i=0;i<full.length;i+=4){
              const delta=(Math.abs(full[i]-four[i])+Math.abs(full[i+1]-four[i+1])+Math.abs(full[i+2]-four[i+2]))/3
              if(delta>18){
                changed++
                if(Math.floor(i/4/a.w)===Math.floor(a.h/2))midline++
              }
              peak=Math.max(peak,delta)
            }
          }
        }finally{gpu.illuminate=illuminate}
        return {photos,config:a.config(),stats:{layers,changed,midline,peak,gl:gl.getError()}}
      }
      const {photos,stats}=await page.evaluate(measure,{fifth:name==='Fifth image'})
      const key=(mobile?'small-':'')+(name==='Fifth image'?'fifth':'underside')
      photos.forEach((image,i)=>writeFileSync(resolve(dir,key+(i?'-four':'')+'.png'),Buffer.from(image.split(',')[1],'base64')))
      record.stats=stats
      data.views.push(record)
      assert.equal(stats.gl,0)
      console.log(key,snap.config,stats,url.href)
      if(name==='Fifth image'){
        assert.equal(stats.layers,5)
        assert.ok(stats.changed>100&&stats.peak>50&&stats.midline>=1)
        if(mobile){
          data.adaptive=[]
          for(const [width,height] of [[320,568],[390,844],[844,390]]){
            await page.setViewportSize({width,height})
            const {config,stats}=await page.evaluate(measure,{fifth:true,auto:true})
            data.adaptive.push({width,height,config,stats})
            console.log('Auto',width,height,config.w,config.h,stats)
            assert.equal(stats.layers,5)
            assert.equal(stats.gl,0)
            assert.ok(stats.changed>50&&stats.peak>35&&stats.midline>=1)
          }
        }
      }
    }
    assert.deepEqual(errors,[])
    report.devices.push(data)
  }finally{await browser.close()}
}
try{
  await device(false)
  await device(true)
  writeFileSync(resolve(dir,'images.json'),JSON.stringify(report,null,2))
}finally{server?.close()}
