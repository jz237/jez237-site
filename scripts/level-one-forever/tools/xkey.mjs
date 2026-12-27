// Public controls with virtually no delay between the era key and the camera key.
import {chromium} from 'playwright'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name='live4b',target='https://jez237.com']=process.argv.slice(2)
const root='qa/rounds/'+name+'/keys/'
mkdirSync(root,{recursive:true})
const web=target.startsWith('https')?null:serve(target,0)
if(web&&!web.listening)await new Promise(resolve=>web.once('listening',resolve))
const url=web?'http://127.0.0.1:'+web.address().port+'/':target+'/demos/level-one-forever/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11']})
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url,{waitUntil:'domcontentloaded'})
 const bundle=await p.locator('script[src*="adventure.js"]').getAttribute('src')
 assert.ok(bundle.endsWith(readFileSync('build/index.html','utf8').match(/adventure\.js\?v=\w+/)[0]))
 await p.waitForFunction(()=>!document.body.classList.contains('booting')&&document.querySelector('#sea').style.opacity==='0',null,{timeout:42000})
 const key=k=>p.keyboard.press(k)
 const show=()=>p.locator('#subjects').isVisible()
 await p.locator('#begin').click()
 await key('Digit5');await key('KeyX')
 await p.waitForTimeout(1600)
 const opened=await show()
 const focus=await p.evaluate(()=>document.activeElement?.dataset.pin)
 console.log('Rapid 5, X',opened,focus)
 if(!opened){await key('KeyX');await p.waitForTimeout(300)}
 const normal=await show()
 await key('Enter');await p.waitForTimeout(1830)
 const chosen=await p.locator('#macro').getAttribute('aria-pressed')
 await key('Escape');await key('Digit1');await p.waitForTimeout(1500)
 await key('Digit5');await key('KeyX');await key('Escape')
 await p.waitForTimeout(1700)
 const cancelled=!await show()&&!await p.locator('#glass').isVisible()
 const report={url,bundle,errors,opened,focus,normal,chosen,cancelled}
 writeFileSync(root+'test.json',JSON.stringify(report))
 console.log(report)
 if(!process.argv.includes('--before'))assert.ok(opened&&focus==='visor'&&normal&&cancelled&&chosen==='true'&&!errors.length)
}finally{await browser.close();web?.close()}
