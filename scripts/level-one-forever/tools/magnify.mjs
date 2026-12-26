// Exercise the inspector through Chrome touch events. The only state inspection
// here checks the angle, layer count, paused game clock and focus targets.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {serve} from './server.mjs'
import assert from 'node:assert/strict'
const root='qa/rounds/'+(process.argv[2]||'review')+'/magnifier'
mkdirSync(root,{recursive:true})
const host=serve('build',0)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const portrait={width:390,height:844},landscape={width:844,height:390}
const p=await browser.newPage({viewport:portrait,deviceScaleFactor:1.5,isMobile:true,hasTouch:true})
const cdp=await p.context().newCDPSession(p)
const errors=[],readings=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text().slice(0,340))})
const fire=(type,...xy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],i)=>({x,y,id:i+1}))})
const tap=s=>p.locator('#'+s).tap({timeout:3700})
const snap=async (id,layers=8)=>{
  await p.waitForTimeout(150)
  if(layers)await p.waitForFunction(n=>playtest.lens.settled&&playtest.r.layers>=n,layers,{timeout:6800})
  await p.waitForTimeout(340)
  const info=await p.evaluate(id=>{
    const {s,r,lens:v}=playtest
    return {id,layers:r.layers,t:s.time,scale:r.scale,blur:v.blur,manual:v.manualFocus,zoom:v.zoom,orb:v.orbit,x:v.peekX,y:v.peekY,quality:r.quality,settled:v.settled}
  },id)
  const out=await p.screenshot({path:root+'/'+id+'.jpg',quality:97})
  assert.ok(out.byteLength>14000)
  assert.equal(info.layers,layers)
  readings.push(info)
  return info
}
try{
  await p.goto('http://127.0.0.1:'+host.address().port+'/')
  await p.waitForFunction(()=>window.playtest?.ready)
  await tap('begin')
  await p.locator('.tick[data-id="4"]').tap()
  await p.waitForFunction(()=>playtest.s.era===4)
  await fire('touchStart',[181,319],[214,319])
  for(let i=1;i<=12;i++)await fire('touchMove',[181-i*12,319],[214+i*12,319])
  await fire('touchEnd')
  const close=await snap('pinch')
  assert.ok(Math.abs(close.zoom-14.7*844/390)<.02)
  await p.touchscreen.tap(185,397)
  const focused=await snap('focused')
  assert.ok(focused.manual)
  await p.setViewportSize(landscape)
  const rotated=await snap('landscape')
  assert.ok(Math.abs(rotated.zoom-15.9)<.005)
  await fire('touchStart',[567,182])
  for(let i=1;i<=23;i++)await fire('touchMove',[567-i*6,182-i])
  await fire('touchEnd')
  assert.ok((await snap('orbit')).orb>.61)
  await p.setViewportSize(portrait)
  const back=await snap('portrait')
  assert.ok(Math.abs(close.zoom-back.zoom)<.01)
  assert.equal(close.t,back.t)
  await tap('pause');await tap('prefsTab')
  await p.locator('#blur').uncheck()
  await tap('continue')
  assert.equal((await snap('sharp')).blur,false)
  await tap('pause');await tap('prefsTab')
  await p.locator('#quality').selectOption('light')
  await tap('continue')
  assert.equal((await snap('light',0)).layers,0)
  await tap('pause');await tap('prefsTab')
  await p.locator('#quality').selectOption('fine')
  await p.locator('#blur').check()
  await tap('continue')
  const fine=await snap('high')
  assert.ok(fine.blur&&fine.quality==='fine')
  await tap('lensBack')
  await p.waitForTimeout(1200)
  const resume=await snap('resume',0)
  assert.ok(resume.t>back.t&&resume.layers===0)
  await tap('inspect')
  const btn=await p.locator('#lensMore').boundingBox()
  await fire('touchStart',[btn.x+btn.width*.5,btn.y+btn.height*.5])
  await p.waitForTimeout(553)
  await fire('touchEnd')
  assert.equal((await snap('held')).zoom,close.zoom)
  await tap('lensBack')
  await p.keyboard.press('Shift+KeyZ')
  assert.equal((await snap('shortcut')).zoom,close.zoom)
  await tap('pan')
  for(const [a,b] of [[638,187],[622,217]]){
    await fire('touchStart',[200,a])
    for(let j=1;j<=18;j++)await fire('touchMove',[200,a+(b-a)*j/18])
    await fire('touchEnd')
  }
  const shoes=await snap('shoes')
  assert.ok(shoes.y<-.89&&shoes.y>-1.05&&shoes.zoom===close.zoom&&!shoes.manual)
  assert.equal(shoes.t,readings.find(x=>x.id==='shortcut').t)
  await tap('lensBack')
  assert.deepEqual(errors,[])
  console.log(readings.map(({id,layers,zoom})=>[id,layers,+zoom.toFixed(2)]))
}catch(e){
  console.log(errors)
  await p.screenshot({path:root+'/issue.jpg'})
  throw e
}finally{
  writeFileSync(root+'/focus.json',JSON.stringify({errors,readings},null,2))
  await browser.close();host.close()
}
