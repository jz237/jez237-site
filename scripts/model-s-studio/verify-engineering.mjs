import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';

const base=process.env.STUDIO_URL||'http://127.0.0.1:8768/demos/model-s-studio/';
const shots=process.env.STUDIO_SHOTS||path.join(tmpdir(),'model-s-engineering');
await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:720}});
const errors=[];
context.on('page',page=>{
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,400))});
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.url())});
});
const page=await context.newPage();
const state=()=>page.evaluate(()=>modelSStudio.getState());

const study=async()=> (await state()).engineering;
const select=k=>page.locator('[data-study="'+k+'"]').click();
const action=k=>page.locator('#flow-'+k).click();
try{
 await page.goto(new URL('?system=drive',base).href);
 await page.waitForFunction(()=>window.modelSStudio?.getState().engineering?.running);
 await action('toggle');
 const still=(await study()).time;
 await page.waitForTimeout(350);assert.equal((await study()).time,still);
 await action('step');assert.equal((await study()).time,still+.25);
 await page.locator('#flow-speed').press('End');assert.equal((await study()).speed,2);
 for(const k of ['drive','regen','charge','cooling','suspension','airflow']){
  await select(k);await page.waitForTimeout(1050);
  const s=await study();
  assert.equal(s.mode,k);assert.equal(s.motors,3);assert.equal(s.running,false);
  if(k==='drive')assert.equal(s.flow,'to motors');
  if(k==='regen')assert.equal(s.flow,'to pack');
  const labels=page.locator('.study-marker:not([hidden]) span');
  assert.ok(await labels.count()>=2,k+' has visible labels');
  if(k==='suspension'){
   for(let i=0;i<4;i++){
    await page.locator('[data-corner="'+i+'"]').click();
    await page.waitForFunction(i=>modelSStudio.getState().engineering.wheelTravel[i]>.11,i);
    const heights=(await study()).wheelTravel;
    assert.equal(heights.filter(v=>v>0).length,1);
    await action('step');
    await page.waitForFunction(i=>{
     const value=modelSStudio.getState().engineering.wheelTravel[i];
     return value>0&&value<.04;
    },i);
    await action('step');
    await page.waitForFunction(()=>modelSStudio.getState().engineering.wheelTravel.every(h=>h===0));
   }
  }
  await page.screenshot({path:path.join(shots,'systems-'+k+'.png')});
 }
 await action('toggle');
 const start=(await study()).time;
 await page.waitForFunction(t=>modelSStudio.getState().engineering.time>t+.1,start);
 await page.setViewportSize({width:390,height:844});await select('drive');await page.waitForTimeout(1100);
 await page.screenshot({path:path.join(shots,'systems-phone.png')});
 const fits=await page.locator('.study-marker:not([hidden]) span').evaluateAll(labels=>{
  const cameraBar=document.querySelector('.view-toolbar').getBoundingClientRect();
  return labels.length>=2&&labels.every(el=>{
   const rect=el.getBoundingClientRect();return rect.left>=0&&rect.right<=innerWidth&&rect.bottom<cameraBar.top;
  });
 });
 assert.ok(fits,'Phone labels stay on stage');
 await page.locator('button[data-mode=inspect]').click();
 assert.equal(await page.locator('#diagram').isVisible(),false);
 await page.locator('#all-parts').click();assert.equal((await state()).visible,308);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(new URL('?system=suspension',base).href);
 await page.waitForFunction(()=>window.modelSStudio?.getState().engineering?.mode==='suspension');
 assert.equal((await study()).running,false);await action('toggle');assert.equal((await study()).running,true);
 assert.deepEqual(errors,[]);
 console.log('PASS: six engineering views, motion, step, speed, direction, individual wheel travel, mobile labels, reduced motion at '+base);
}finally{await browser.close()}
