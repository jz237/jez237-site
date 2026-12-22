import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const dir=resolve(evidence,process.argv[2]||'test')
mkdirSync(dir,{recursive:true})
const s=serve(0)
const {browser,page,errors}=await openBrowser()
try{
 await page.goto('http://127.0.0.1:'+s.address().port+'/?inspect=1')
 await page.waitForFunction(()=>window.ready,undefined,{timeout:30000})
 await page.evaluate(()=>{player.frozen=true})
 const shots=process.argv[3]?JSON.parse(process.argv[3]):{
   in:{yaw:0,fov:92},around:{yaw:60,pitch:4},out:{yaw:180,fov:65},left:{yaw:-65},far:{r:10,fov:52},macro:{r:3,fov:83}}
 for(const [id,cfg] of Object.entries(shots)){
   const start=Date.now()
   const uri=await page.evaluate(c=>shot(c),cfg)
   if(errors.length)throw Error('Render failed')
   writeFileSync(resolve(dir,id+'.png'),Buffer.from(uri.split(',')[1],'base64'))
   console.log(id,Date.now()-start)
 }
}finally{await browser.close();s.close()}
