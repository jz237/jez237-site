import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const track=process.argv[2]||'01-coast',mobile=process.argv[3]==='touch',small=process.argv[3]==='small'
const folder='qa/rounds/'+track+'/'+(small?'small':mobile?'touch':'manual')
mkdirSync(folder,{recursive:true})
const web=serve('build',0),browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=d3d11']})
try{
  let p=await browser.newPage({viewport:small?{width:320,height:568}:mobile?{width:740,height:360}:{width:1280,height:720},deviceScaleFactor:1,hasTouch:mobile||small,isMobile:mobile||small})
  let report=[],errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errors.push(m.text())})
  const snap=async(name,delay=150)=>{
    await p.waitForTimeout(delay)
    let result=await p.evaluate(()=>{
      let a=playtest,s=a.s,h=s.hero
      let boxes=[...document.querySelectorAll('#intro,#objective,#help,#over .active,#quote,#walk,#jump,#bottom,#finish,#showEnd,#glass,#word,#startActions')]
        .filter(el=>el.offsetHeight||el.getBoundingClientRect().height).map(el=>[el.id,el.getBoundingClientRect().toJSON()])
      const collisions=[]
      for(let [i,[name,x]] of boxes.entries())for(const [n,y] of boxes.slice(i+1)){
        if(name==='intro')continue
        if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top)collisions.push(name+' / '+n)
      }
      return {phase:s.phase,era:s.era,past:s.past,x:h.x,y:h.y,carry:h.carry,ground:h.feet,stars:s.stars,falls:s.falls,angle:a.lens.azimuth,zoom:a.lens.zoom,paused:a.paused,inspect:a.inspect,time:s.elapsed,collisions,boxes}
    })
    report.push({name,...result}); console.log(name,result.phase,result.era.toFixed(1),result.x.toFixed(2),result.y.toFixed(2),result.falls,result.collisions)
    await p.screenshot({path:folder+'/'+name+'.jpg',quality:92})
  }
  await p.goto('http://127.0.0.1:'+web.address().port)
  await p.waitForFunction(()=>window.playtest?.ready)
  await snap('initial')
  await p.locator('#begin').click()
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(450);await p.keyboard.press('Space')
  await p.waitForTimeout(164);await p.keyboard.press('Digit5')
  await snap('switch',382)
  await p.waitForTimeout(1530);await snap('landed',0)
  await p.keyboard.up('ArrowRight');await p.keyboard.press('Digit0')
  await p.keyboard.press('Escape');await snap('menu');await p.locator('#starTab').click();await snap('journal')
  await p.locator('#prefsTab').click();await snap('settings')
  await p.keyboard.press('Escape')
  await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>playtest.s.sink>0,null,{timeout:7000})
  await p.keyboard.up('ArrowRight');await snap('fallen',100);await snap('retry',750)
  await p.reload();await p.waitForFunction(()=>window.playtest?.ready);await snap('save')
  await p.locator('#resumeSave').click();await snap('resume')
  await p.keyboard.press('Digit5');await p.waitForTimeout(2140)
  await p.locator('#inspect').click();await snap('focus',733)
  await p.mouse.move(285,260);await p.mouse.down();await p.mouse.move(180,270,{steps:8});await p.mouse.up()
  await snap('rotate',733);await p.locator('#lensBack').click()
  await p.waitForTimeout(600)
  let r=await p.locator('#slider').boundingBox()
  await p.mouse.move(r.x+r.width*.94,r.y+17);await p.mouse.down();await p.mouse.move(r.x+r.width*.38,r.y+17,{steps:16});await p.mouse.up()
  await snap('slid')
  await p.locator('#sound').click();await snap('muted')
  console.log('errors',errors.slice(0,4))
  writeFileSync(folder+'/report.json',JSON.stringify({report,errors},null,2))
} finally{await browser.close();web.close()}
