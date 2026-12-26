// Fresh browser process per visit, with a normal, uninstrumented player.
// node tools/load-time.mjs [label] [rounds] [URL or .] [optional second build directory]
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {openBrowser,evidence,dist} from './browser.mjs'
import {serve} from './server.mjs'

const [label='startup',count='3',...paths]=process.argv.slice(2)
if(!paths.length)paths.push('.')
const runs=[],servers=[]
const median=a=>{
  const sorted=a.slice().sort((x,y)=>x-y)
  return (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2
}
mkdirSync(evidence,{recursive:true})
async function locationOf(path){
  if(/^https?:/.test(path))return path
  const [dir,query]=path.split('?')
  const srv=serve(0,dir==='.'?dist:resolve(dir))
  servers.push(srv)
  await new Promise(r=>srv.once('listening',r))
  return 'http://127.0.0.1:'+srv.address().port+'/'+(query?'?'+query:'')
}
async function visit(base,round){
  const w=+process.env.STUDY_WIDTH||1920
  const {browser,page,errors}=await openBrowser({w,h:w<630?844:Math.round(w*9/16),mobile:w<630})
  try{
    const cdp=await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
    const mbps=+process.env.THROTTLE_MBPS
    if(mbps>0)await cdp.send('Network.emulateNetworkConditions',{
      offline:false,latency:80,downloadThroughput:mbps*125000,uploadThroughput:125000
    })
    await page.addInitScript(()=>{
      const ms=()=>Math.round(performance.now())
      const timings=window.visit={}
      const observer=new MutationObserver(()=>{
        const body=document.body
        if(!body?.dataset.build)return
        if(body.classList.contains('chart'))timings.chart??=ms()
        if(!body.classList.contains('loading')){
          timings.ready??=ms()
          observer.disconnect()
        }
      })
      observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      // Wait for the first animated draw after a real click. Read just
      // one pixel in the same frame before the browser clears the canvas.
      addEventListener('click',e=>{
        if(!e.target.closest('#cinema,#short,#long'))return
        timings.play=ms()
        const gl=document.getElementById('sky').getContext('webgl2')
        requestAnimationFrame(()=>{
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
          timings.first=ms()-timings.play
          timings.intervals=[]
          let last=performance.now()
          function watch(){
            const t=performance.now()
            timings.intervals.push(+(t-last).toFixed(2))
            last=t
            if(timings.intervals.length<90)requestAnimationFrame(watch)
          }
          requestAnimationFrame(watch)
        })
      },true)
    })
    const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:120000})
    assert.equal(response.status(),200)
    await page.waitForFunction(()=>window.visit.ready>0,undefined,{timeout:150000})
    assert.equal(await page.locator('#failure').isVisible(),false)
    const title=await page.locator('body.title').count()>0
    if(title){
      await page.locator(process.env.PLAY_BUTTON||'#short').click()
      await page.waitForFunction(()=>window.visit.intervals?.length>=90,undefined,{timeout:45000})
      assert.equal(await page.locator('body.title').count(),0)
    }
    const data=await page.evaluate(()=>{
      const gl=document.getElementById('sky').getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const resources=performance.getEntriesByType('resource').map(x=>({
        file:new URL(x.name).pathname.split('/').pop(),start:Math.round(x.startTime),end:Math.round(x.responseEnd),bytes:x.transferSize
      }))
      return {id:document.body.dataset.build,device:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2',
        size:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError(),
        ttfb:Math.round(performance.getEntriesByType('navigation')[0].responseStart),
        ...window.visit,resources}
    })
    assert.equal(data.error,0)
    assert.ok(!data.resources.some(r=>r.file==='guide.mp3'),'dialogue must stay off the startup path')
    assert.deepEqual(errors,[])
    assert.ok(!/SwiftShader|llvmpipe/i.test(data.device))
    const record={base,round,chrome:browser.version(),...(mbps>0?{mbps,latency:80}:{}),...data}
    runs.push(record)
    writeFileSync(resolve(evidence,label+'.json'),JSON.stringify(runs,null,2)+'\n')
    console.log(round,data.id,data.size.join('x'),'chart',data.chart,'ready',data.ready,
      ...(title?['play',data.first,'max',Math.max(...data.intervals)]:['paused',new URL(base).search]))
  }finally{await browser.close()}
}
try{
  const locations=await Promise.all(paths.map(locationOf))
  for(let round=1;round<=Number(count);round++){
    if(round>1)locations.reverse()
    for(const url of locations)await visit(url,round)
  }
  const key=v=>v.id+new URL(v.base).search
  for(const id of new Set(runs.map(key))){
    const set=runs.filter(v=>key(v)===id)
    console.log(id,'median ms',median(set.map(v=>v.ready)),set[0].device)
  }
}finally{servers.forEach(s=>s.close())}
