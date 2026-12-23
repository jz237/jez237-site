// Static reviews of composed experiments. Interaction tests use real inputs.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server=process.env.URL?null:serve(0)
const dir=resolve(evidence,process.argv[2]||'layout')
const sizes=JSON.parse(process.argv[3]||'[[1440,900],[390,844],[844,390],[320,568],[568,320],[1024,768],[768,1024]]')
const {browser,page,errors}=await openBrowser()
mkdirSync(dir,{recursive:true})
const report=[]
try{
  await page.goto((process.env.URL||'http://127.0.0.1:'+server.address().port+'/')+'?inspect=1')
  await page.waitForFunction(()=>window.ready||!document.querySelector('#failure').hidden,undefined,{timeout:90000})
  assert.deepEqual(errors,[])
  const info=await page.evaluate(()=>{
    player.controls.sound(false)
    player.controls.wake()
    player.quality='hd'
    return {build:player.build,device:player.device}
  })
  console.log(info)
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    const shot=async(name,mode,t,opt={})=>{
      const boxes=await page.evaluate(async({mode,t,opt})=>{
        const p=player,u=p.controls,v=p.v
        u.open(null)
        if(!mode){u.home();if(opt.menu)u.open('experiments')}
        else{
          u.run(mode,t,false)
          if(mode==='alignment'){
            v.test.reset()
            if(opt.angle)v.test.adjust(0,opt.angle)
            v.target(null,true)
            u.sync()
          }
          if(mode==='escape'&&opt.burn){
            v.playing=true
            for(let j=0;j<opt.burn*20&&!v.ended;j++)v.advance(.05,[0,0,-1])
            v.playing=false
          }
        }
        p.rescale()
        if(!p.title){
          v.updateLook(0)
          p.draw(v.scene());u.update(v.scene(),performance.now())
        }
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        const selected=[...document.querySelectorAll('button, input, .watch,.transmission,#after-fall,.instrument-strip,#inward,.editor')]
        return selected.filter(e=>!e.closest('#panel')&&e.checkVisibility()).map(e=>{
          const {x,y,width:w,height:h}=e.getBoundingClientRect()
          return [e.id||e.innerText||e.className,...[x,y,w,h].map(Math.round)]
        })
      },{mode,t,opt})
      const clipped=boxes.filter(([,x,y,w,h])=>x< -2||x+w>width+2||y< -2||y+h>height+2)
      if(clipped.length)console.warn(width,height,name,clipped)
      report.push({width,height,name,boxes,clipped})
      await page.screenshot({path:resolve(dir,width+'-'+name+'.png'),animations:'disabled'})
    }
    await shot('title')
    await shot('menu',null,0,{menu:true})
    await shot('dual','dual',40)
    await shot('tail','dual',68)
    await shot('lost','dual',90)
    await shot('nominal','alignment',390)
    await shot('align','alignment',420,{angle:5})
    await shot('ready','escape')
    await shot('speed','escape',null,{burn:9})
    await shot('end','escape',null,{burn:28})
    console.log('reviewed',width,height)
    writeFileSync(resolve(dir,'layout.json'),JSON.stringify({...info,report},null,2))
    assert.deepEqual(errors,[])
  }
}finally{await browser.close();server?.close()}
