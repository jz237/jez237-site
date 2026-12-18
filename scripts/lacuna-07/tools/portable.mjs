import {browser,root} from './chrome.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await browser(),errors=[],sizes=[]
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));errors.push(m.text().slice(0,260))}})
 const url=process.env.LIVE||root
 await p.goto(url);await p.waitForSelector('#enter:enabled')
 const snap=async label=>{
  await p.waitForTimeout(220)
  const info=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,[...document.querySelectorAll('button,select')].filter(b=>{
   const r=b.getBoundingClientRect()
   if(!r.width||b.closest('#kitBody')||b.closest('#drawer'))return false
   return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5
  }).map(b=>b.id)])
  sizes.push([label,...info])
  await p.screenshot({path:'production/phone-'+label+'.jpg',quality:92})
 }
 const tap=s=>p.locator('#'+s).tap({timeout:4200})
 const tab=n=>p.locator('[data-kit="'+n+'"]').tap()
 await snap('gate');await tap('labStart');await tap('bench')
 await snap('kit');await tab('life')
 await p.fill('#future','2');await snap('life');await p.locator('[data-organ="0"]').tap()
 await p.waitForTimeout(950);await snap('focus');await tab('sample')
 await p.selectOption('#site',{index:2});await p.waitForTimeout(1122);await snap('probe');await tap('collect')
 await p.waitForSelector('[data-sample="2"]');await p.locator('[data-sample="2"]').tap();await snap('slide')
 await tap('scopePlus');await tap('measure')
 await p.touchscreen.tap(183,404);await p.touchscreen.tap(208,453);await snap('pins')
 assert.match(await p.innerText('#distance'),/µm/)
 await tap('measure');await tap('scopePan');await p.touchscreen.tap(216,398)
 await p.setViewportSize({width:320,height:568});await snap('slideS');await tap('scopeBack');await snap('back')
 await tab('life');await snap('lifeS')
 await p.setViewportSize({width:844,height:390});await snap('lifeW')
 await tab('sample');await snap('probeW');await tap('parkArm');await tap('foldKit')
 await tap('mode');await tap('leave')
 await snap('gateW');await p.setViewportSize({width:320,height:568});await snap('gateS');await tap('night');await snap('nightS')
 await p.waitForTimeout(12200);await snap('choice');await tap('a0')
 await tap('abort');await tap('foldKit');await tap('leave')
 console.log('issues',sizes.filter(r=>r[1]!==r[3]||r[4].length),errors)
 await writeFile('review/phone.json',JSON.stringify({sizes,errors},null,2))
 assert.equal(errors.length,0)
}finally{await b.close()}
