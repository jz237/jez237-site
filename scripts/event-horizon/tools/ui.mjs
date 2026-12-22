import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
const s=serve(0), dir=resolve(evidence,process.argv[2]||'player')
const sleep=t=>new Promise(res=>setTimeout(res,t))
mkdirSync(dir,{recursive:true})
for(const [w,h,mobile] of [[1440,900,false],[390,844,true],[844,390,true]]){
 const {page,browser,errors}=await openBrowser({w,h,mobile})
 try {
  const shot=async name=>{await sleep(270);await page.screenshot({path:resolve(dir,w+'-'+name+'.png')})}
  await page.goto('http://127.0.0.1:'+s.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready||!document.querySelector('#failure').hidden)
  await sleep(1040)
  await shot('home')
  if(errors.length)break
  await page.locator('#silent').click()
  await page.locator('#short').click()
  await sleep(540)
  await page.keyboard.press('Space')
  await page.keyboard.press('i')
  await shot('watch')
  await page.locator('#lab').click()
  await page.locator('[data-tab=physics]').click()
  await shot('lab')
  await page.locator('#close').click()
  await page.locator('[data-view=lamp]').click()
  await sleep(1840)
  await shot('lamp')
  if(!mobile){
    await page.keyboard.press('c')
    await shot('chapters')
    console.log(await page.evaluate(()=>({t:player.v.t,fold:player.v.camera,frames:player.stats.length,errors:universe.gl.getError()})))
  }
 }finally{await browser.close()}
}
s.close()
