// End-to-end checks for the full-film display path and transitions back
// to the live observer. Run after npm run build on a capable desktop GPU.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
const [label='full-film-controls',remote]=process.argv.slice(2)
const server=remote?null:serve(0)
if(server&&!server.listening)await new Promise(r=>server.once('listening',r))
const url=remote??'http://127.0.0.1:'+server.address().port+'/'
const {browser,page,errors}=await openBrowser({w:1280,h:720})
const report={url,errors,steps:[]}
mkdirSync(evidence,{recursive:true})
const until=fn=>page.waitForFunction(fn,null,{timeout:18000})
const tick=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const state=async (name,display)=>{
  await tick()
  const data=await page.evaluate(()=>{
    const p=player,v=p.v,s=document.getElementById('sky'),layer=document.getElementById('projection')
    return {t:v.t,mode:v.mode,playing:v.playing,free:v.free?.mode,grid:v.grid,light:v.trueLight,pair:v.split,
      epoch:p.projection.epoch,active:p.projection.visible??false,disabled:p.projection.disabled,
      liveOpacity:getComputedStyle(s).opacity,layerOpacity:layer?getComputedStyle(layer).opacity:'0',
      size:[s.width,s.height],over:layer&&[layer.width,layer.height],gl:p.gpu.gl.getError()}
  })
  report.steps.push({name,...data})
  console.log(name,data.mode,data.t.toFixed(3),data.epoch,data.active)
  if(display!=null){
    assert.equal(!!data.active,display)
    assert.equal(data.liveOpacity,display?'0':'1')
    assert.equal(data.layerOpacity,display?'1':'0')
    if(display)assert.deepEqual(data.size,data.over)
  }
  assert.equal(data.gl,0)
  return data
}
const buffered=async label=>{
  // Let the input reach the animation loop before checking the new take.
  await tick()
  await until(()=>player.projection.visible)
  return state(label,true)
}
const key=k=>page.keyboard.press(k)
try{
  await page.goto(url+'?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:100000})
  report.build=await page.getAttribute('body','data-build')
  assert.equal(await page.locator('#projection').count(),0)
  await page.locator('#long').click()
  await buffered('ordinary entry')
  // In this test tab only, block the main thread while the completed
  // pictures continue through the independent display clock.
  await until(()=>player.projection.through-player.last>340)
  report.interruption=await page.evaluate(async()=>{
    const before=performance.timeOrigin+performance.now()
    while(performance.timeOrigin+performance.now()-before<225){}
    const after=performance.timeOrigin+performance.now()
    const samples=player.projection.samples
    const end=performance.now()+2300
    while((samples.at(-1)?.[0]??0)<after&&performance.now()<end){
      await new Promise(r=>setTimeout(r,30))
    }
    const pictures=samples.filter(([stamp])=>stamp>=before&&stamp<=after)
    return {duration:after-before,pictures:pictures.length,
      filmAdvance:(pictures.at(-1)?.[1]-pictures[0]?.[1])*1000}
  })
  assert.ok(report.interruption.pictures>=4&&report.interruption.filmAdvance>100)
  await key('Space')
  const paused=await state('pause',false)
  await page.waitForTimeout(510)
  assert.equal((await state('hold',false)).t,paused.t)
  await key('Space')
  await buffered('resume')
  await page.mouse.move(600,350)
  await page.mouse.down()
  await page.mouse.move(795,371,{steps:5})
  await page.mouse.up()
  await state('drag',false)
  await key('r')
  await buffered('return from drag')
  for(const [k,name] of [['g','grid'],['l','true light'],['b','bloom']]){
    await key(k)
    await state(name+' changed',false)
    await buffered(name+' resumed')
    await key(k)
    await buffered(name+' reset')
  }
  await key('k')
  await state('labels',false)
  await key('k')
  await buffered('labels off')
  await page.evaluate(()=>{player.v.seek(610.58);player.controls.wake()})
  const seek=await state('disk seek',false)
  assert.ok(seek.t>=610.58&&seek.t<611.6)
  await buffered('disk')
  await page.setViewportSize({width:1343,height:771})
  await until(()=>player.w===1343&&player.projection.visible)
  assert.deepEqual((await state('odd width',true)).size,[1343,771])
  await page.evaluate(()=>{player.v.paired=true;player.controls.run('film',418.5)})
  await until(()=>player.v.split&&player.projection.visible)
  assert.equal((await state('witness',true)).pair,true)
  await page.evaluate(()=>player.controls.run('film',190))
  await buffered('chapter')
  await page.evaluate(()=>player.controls.travel('fall'))
  assert.equal((await state('manual fall',false)).free,'fall')
  await key('r')
  await buffered('return to film')
  await page.evaluate(()=>player.controls.home())
  await state('menu',false)
  await page.locator('#cinema').click()
  await page.waitForTimeout(670)
  await state('short edition',false)
  await page.evaluate(()=>player.controls.run('film',717.8))
  await buffered('station')
  await until(()=>player.v.ended)
  const end=await state('end',false)
  assert.equal(end.t,720)
  assert.equal(await page.locator('#end-paths button:visible').count(),3)
  await page.evaluate(()=>player.controls.run('film',168))
  await buffered('replay')
  // Reset only this test page’s WebGL context. No forward pictures may
  // keep playing while the observer is waiting for graphics recovery.
  const loss=await page.evaluate(()=>{
    window.resetTest=player.gpu.gl.getExtension('WEBGL_lose_context')
    if(!resetTest)return false
    resetTest.loseContext()
    return true
  })
  if(loss){
    await until(()=>player.lost)
    const frozen=await page.evaluate(()=>[player.v.t,player.projection.visible])
    assert.equal(frozen[1],false)
    await page.waitForTimeout(330)
    assert.equal(await page.evaluate(()=>player.v.t),frozen[0])
    await page.evaluate(()=>resetTest.restoreContext())
    await page.waitForFunction(()=>!player.lost,null,{timeout:110000})
    await buffered('graphics recovered')
  }
  report.recovery=loss
  await page.evaluate(()=>player.projection.fail())
  const fallback=await state('worker failure',false)
  assert.ok(fallback.disabled)
  assert.ok((await state('live fallback',false)).t>fallback.t)
  assert.deepEqual(errors,[])
  report.pass=true
}finally{
  writeFileSync(resolve(evidence,label+'.json'),JSON.stringify(report,null,2))
  await browser.close()
  server?.close()
}
