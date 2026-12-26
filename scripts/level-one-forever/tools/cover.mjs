import {chromium} from 'playwright'
import {serve} from './server.mjs'
import fs from 'node:fs'
const web=serve('build',0)
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
const deep=process.argv.includes('--deep')
const out=deep?'qa/covers-deep':'qa/covers'
fs.mkdirSync(out,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:1680,height:1050}})
 const err=[]
 p.on('pageerror',e=>err.push(String(e)))
 await p.goto('http://127.0.0.1:'+web.address().port+'/')
 await p.waitForFunction(()=>window.playtest?.ready)
 if(deep){
   await p.locator('#pause').click()
   await p.locator('#prefsTab').click()
   await p.locator('#blur').uncheck()
   await p.locator('#continue').click()
 }
 await p.keyboard.down('ArrowRight')
 await p.waitForFunction(()=>playtest.s.hero.x>3.15)
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>playtest.s.hero.x>4.32)
 await p.keyboard.press('KeyC')
 await p.keyboard.up('ArrowRight')
 await p.keyboard.up('Space')
 await p.waitForTimeout(940)
 const capture=async(name)=>{
    const css=await p.addStyleTag({content:'main > :not(canvas){visibility:hidden!important}'})
    await p.waitForTimeout(125)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:94})
    await css.evaluate(n=>n.remove())
 }
 console.log(await p.evaluate(()=>[playtest.s.hero.x,playtest.s.hero.y,playtest.lens.width]))
 for(let zoom=0;zoom<4;zoom++){
  for(let left of [0,2]){
   await p.locator('#earlier').selectOption(String(left))
   for(let div of [.36,.391,.489]){
     await p.mouse.click(1680*div,453)
     await capture('jump-'+zoom+'-'+left+'-'+div)
   }
  }
  if(zoom===1){
    await p.locator('#compare').click()
    await p.keyboard.press('Digit5')
    await p.waitForTimeout(860);await capture('modern')
    await p.locator('#compare').click()
  }
  await p.locator('#lensLess').click()
  await p.waitForTimeout(690)
 }
 console.log('done',err)
}finally{await b.close();web.close()}
