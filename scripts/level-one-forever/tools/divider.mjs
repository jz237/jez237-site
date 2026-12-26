import {chromium} from 'playwright'
import {serve} from './server.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const track=process.argv[2]||'10-distance'
const base='qa/rounds/'+track+'/compare'
fs.mkdirSync(base,{recursive:true})
const web=serve('build',0)
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=d3d11']})
const errors=[],pairs=[],layouts=[]
try{
 for(const mobile of [false,true]){
  const sizes=mobile?[[390,844],[320,568],[740,360],[844,390]]:[[1440,900],[1024,768],[800,480],[640,375]]
  const [width,height]=sizes[0]
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  const action=async sel=>{if(mobile)await p.locator(sel).tap({timeout:2400});else await p.locator(sel).click({timeout:2400})}
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',e=>{if(['warning','error'].includes(e.type()))errors.push(e.text().slice(0,350))})
  const snap=name=>p.screenshot({path:base+'/'+width+'-'+name+'.jpg',quality:92})
  await p.goto('http://127.0.0.1:'+web.address().port+'/')
  await p.waitForFunction(()=>window.playtest?.ready)
  let finger=await p.context().newCDPSession(p)
  await action('#begin');await p.keyboard.down('ArrowRight')
  await p.waitForFunction(()=>playtest.s.hero.x>2.86)
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>playtest.s.hero.x>4.28)
  await action('#inspect')
  await p.keyboard.up('ArrowRight')
  const read=()=>p.evaluate(()=>{const {s,lens:v}=playtest;return {x:s.hero.x,y:s.hero.y,feet:s.hero.feet,carry:s.hero.carry,era:s.era,t:s.time,zoom:v.zoom,split:v.compare,divider:v.divider,left:v.sideL,right:v.sideR}})
  const old=await read()
  await action('#compare')
  await p.waitForTimeout(635)
  await snap('initial')
  const drag=async(to)=>{
    const points=Array.from({length:13},(_,i)=>({id:1,x:width*(.42+(to-.42)*i/12),y:height*.51}))
    if(mobile){
      for(let [i,q] of points.entries())await finger.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[q]})
      await finger.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await p.mouse.move(points[0].x,points[0].y);await p.mouse.down()
      await p.mouse.move(width*to,height*.51,{steps:14});await p.mouse.up()
    }
    const v=await read()
    assert.ok(Math.abs(v.divider-to)<.013,JSON.stringify(v))
  }
  await drag(.86);await snap('right');await drag(.18);await snap('left')
  await drag(.53)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    if(i===j)continue
    await p.locator('#earlier').selectOption(String(i))
    await p.locator('#later').selectOption(String(j))
    await p.waitForTimeout(105)
    let v=await read();assert.equal(v.left,i);assert.equal(v.right,j);assert.equal(v.t,old.t)
    pairs.push([width,i,j])
    if(i<3&&j===4)await snap('set-'+i+'-'+j)
  }
  await p.locator('#earlier').selectOption('0')
  await p.locator('#later').selectOption('4')
  await p.locator('#divider').focus()
  await p.keyboard.press('ArrowRight')
  assert.ok((await read()).divider>.54)
  for(const [w,h] of sizes){
    await p.setViewportSize({width:w,height:h})
    await p.waitForTimeout(425)
    const problems=await p.evaluate(()=>{
      const boxes=[...document.querySelectorAll('#hud button,#glass button,#pair select,#divider')].map(n=>[n.id,n.getBoundingClientRect()]).filter(([id,r])=>r.width&&r.height)
      const i=[]
      for(let [a,[id,b]] of boxes.entries()){
        if(b.x<-.1||b.y<-.1||b.right>innerWidth+.1||b.bottom>innerHeight+.1)i.push('Offscreen '+id)
        for(const [j,d] of boxes.slice(a+1))if(b.x<d.right&&d.x<b.right&&d.y<b.bottom&&b.y<d.bottom)i.push(id+' / '+j)
      }
      return i
    })
    layouts.push({w,h,problems});await snap('size-'+w)
  }
  await p.setViewportSize({width,height})
  await action('#timelineSwitch')
  assert.equal((await read()).split,false)
  await action('.tick[data-id="4"]')
  await p.waitForTimeout(550)
  await action('#compare');await snap('reopen')
  await action('#lensBack')
  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(()=>playtest.s.hero.feet===1||playtest.s.falls>0,null,{timeout:5800})
  await p.keyboard.up('ArrowRight')
  assert.equal((await read()).feet,1)
  await snap('landed')
  await p.close()
 }
 console.log('Tested pairs',pairs.length,'layout checks',layouts,'errors',errors)
 fs.writeFileSync(base+'/result.json',JSON.stringify({errors,pairs,layouts},null,1))
 assert.equal(errors.length,0)
 assert.ok(!layouts.some(a=>a.problems.length))
}finally{await browser.close();web.close()}
