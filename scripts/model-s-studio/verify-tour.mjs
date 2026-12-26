import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
const base=process.env.STUDIO_URL||'http://127.0.0.1:8768/demos/model-s-studio/';
const shots=process.env.STUDIO_SHOTS||path.join(tmpdir(),'model-s-tour-validation');await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const settled=async()=>{await page.waitForFunction(()=>!document.querySelector('#tour-play').disabled||!document.querySelector('#tour-error').hidden,null,{timeout:60000});assert.equal(await page.locator('#tour-error').isVisible(),false);};
const stationary=(a,b)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-8),'Camera moved during pause');
const state=()=>page.locator('#tour-frame').evaluate(f=>f.contentWindow.modelSStudio?.getState()||f.contentWindow.modelSCockpit?.getState());
try{
 await page.goto(new URL('tour',base).href);await settled();assert.equal((await state()).paint,'#aeb7c2');
 assert.equal(await page.locator('#tour-back').isDisabled(),true);assert.equal(await page.locator('#tour-play').getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('#tour-audio').evaluate(a=>a.currentSrc),'');
 const saved=await page.evaluate(()=>localStorage.getItem('model-s-studio.vehicle.v1'));
 for(let i=0;i<16;i++){
  await page.locator('#tour-step').selectOption(String(i));await settled();
  const s=await state();assert.equal(await page.locator('#tour-progress').getAttribute('value'),String(i+1));
  if(i===1){assert.equal(s.mode,'operate');assert.equal(s.motion.hood,1);assert.equal(s.motion.hatch,1)}
  if(i===2){assert.equal(s.target,1);assert.equal(s.visible,308);}
  if(i===3){assert.equal(s.system,'Battery');assert.equal(s.visible,11);}
  if(i>=4&&i<10){
   assert.equal(s.mode,'systems');assert.equal(s.engineering.mode,['drive','regen','charge','cooling','suspension','airflow'][i-4]);
   assert.equal(s.engineering.running,false);
  }
  if(i>=10)assert.equal(s.view,['driver','seats','door','pedals','console','display'][i-10]);
  assert.equal(await page.locator('#tour-frame').evaluate(f=>f.contentDocument.querySelector('.topbar').getBoundingClientRect().height),0);
  if([0,1,2,3,4,6,8,9,10,13,15].includes(i))await page.screenshot({path:path.join(shots,`stop-${i}.png`)});
 }
 assert.equal(await page.evaluate(()=>localStorage.getItem('model-s-studio.vehicle.v1')),saved);
 assert.equal(await page.locator('#tour-audio').evaluate(a=>a.currentSrc),'');
 await page.locator('#tour-display').click();assert.equal((await state()).screenOpen,true);
 const frame=page.frameLocator('#tour-frame');await frame.locator('#close-screen').click();
 await page.locator('#tour-next').click();await settled();assert.equal((await state()).system,'all');assert.equal((await state()).target,0);
 await page.locator('#tour-play').click();await page.waitForFunction(()=>document.querySelector('#tour-step').value==='1',null,{timeout:14000});await settled();
 await page.locator('#tour-play').click();assert.equal(await page.locator('#tour-play').getAttribute('aria-pressed'),'false');
 await page.locator('#tour-play').click();await frame.locator('canvas').click({position:{x:15,y:15}});assert.equal(await page.locator('#tour-play').getAttribute('aria-pressed'),'false');
 // Jump into the middle of the narration, pause the whole scene, then
 // switch back to captions without losing the playback position.
 await page.locator('#tour-step').selectOption('6');await settled();
 const beforeSpeech=await state();
 await page.locator('#tour-narration').click();
 await page.waitForFunction(()=>{const a=document.querySelector('#tour-audio');return !a.paused&&!a.seeking&&a.currentTime>60.7&&a.currentTime<70});
 assert.notDeepEqual((await state()).camera,beforeSpeech.camera);
 await page.locator('#tour-play').click();
 const paused=await state(),position=await page.locator('#tour-audio').evaluate(a=>a.currentTime);
 await page.waitForTimeout(350);
 stationary((await state()).camera,paused.camera);
 assert.equal((await state()).engineering.time,paused.engineering.time);
 assert.equal(await page.locator('#tour-audio').evaluate(a=>a.currentTime),position);
 await page.locator('#tour-play').click();
 await page.waitForFunction(t=>document.querySelector('#tour-audio').currentTime>t+.25,position);
 await page.locator('#tour-narration').click();
 assert.equal(await page.locator('#tour-audio').evaluate(a=>a.paused),true);
 assert.equal(await page.locator('#tour-play').getAttribute('aria-pressed'),'true');
 await page.locator('#tour-play').click();
 for(const [width,height] of [[667,375],[844,390],[320,568],[390,844]]){
  await page.setViewportSize({width,height});await page.locator('#tour-step').selectOption('4');await settled();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight>innerHeight+1),false);
  assert.equal(await page.locator('#tour-frame').evaluate(f=>f.contentDocument.querySelector('canvas').clientWidth),await page.locator('#tour-frame').evaluate(f=>f.clientWidth));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(shots,`tour-phone-${width}.png`),fullPage:true});
 }
 for(const view of ['seats','door','pedals','console']){
  await page.goto(new URL(`cockpit?view=${view}`,base).href);await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await page.evaluate(()=>modelSCockpit.getState().view),view);assert.equal(await page.locator(`[data-camera="${view}"]`).getAttribute('aria-pressed'),'true');
  const before=await page.evaluate(()=>modelSCockpit.getState());await page.locator('#cockpit-viewport').focus();await page.keyboard.press('ArrowLeft');
  const after=await page.evaluate(()=>modelSCockpit.getState());assert.deepEqual(after.camera,before.camera);assert.notDeepEqual(after.look,before.look);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.waitForTimeout(200);await page.screenshot({path:path.join(shots,`detail-${view}-phone.png`)});
 }
 await page.goto(new URL('tour?stop=console',base).href);await settled();assert.equal((await state()).view,'console');
 const reduced=await browser.newPage({reducedMotion:'reduce'});await reduced.goto(new URL('cockpit?view=door',base).href);await reduced.waitForFunction(()=>document.body.dataset.ready==='true');await reduced.locator('[data-camera="console"]').click();assert.deepEqual(await reduced.evaluate(()=>modelSCockpit.getState().camera),[.33,1.02,-.1]);await reduced.goto(new URL('tour?stop=drive',base).href);
 await reduced.waitForFunction(()=>!document.querySelector('#tour-play').disabled);
 const reducedState=()=>reduced.locator('#tour-frame').evaluate(f=>f.contentWindow.modelSStudio.getState());
 const still=await reducedState();await reduced.locator('#tour-play').click();await reduced.waitForTimeout(1000);
 stationary((await reducedState()).camera,still.camera);assert.equal((await reducedState()).engineering.time,still.engineering.time);
 await reduced.close();
 const noSound=await browser.newPage();
 await noSound.route('**/tour-narration.mp3*',route=>route.abort());
 await noSound.goto(new URL('tour?stop=exploded',base).href);
 await noSound.waitForFunction(()=>!document.querySelector('#tour-narration').disabled);
 await noSound.locator('#tour-narration').click();
 await noSound.locator('#audio-status').waitFor({state:'visible',timeout:15000});
 assert.equal(await noSound.locator('#tour-play').getAttribute('aria-pressed'),'true');
 await noSound.waitForFunction(()=>document.querySelector('#tour-frame').contentWindow.modelSStudio.getState().amount>.01);
 await noSound.close();
 const failed=await browser.newPage();await failed.route('**/model-s.glb*',r=>r.abort());await failed.goto(new URL('tour',base).href);await failed.locator('#tour-error').waitFor({state:'visible'});assert.ok(await failed.locator('#tour-error a').isVisible());await failed.unroute('**/model-s.glb*');await failed.locator('#tour-retry').click();await failed.waitForFunction(()=>!document.querySelector('#tour-play').disabled,null,{timeout:60000});assert.equal(await failed.locator('#tour-error').isVisible(),false);await failed.close();
 assert.deepEqual(errors,[]);
 console.log('PASS: 16 tour stops, narration sync and failure fallback, exterior/battery/cockpit transitions, play/pause/restart, interaction pause, touchscreen, deep links, four close-ups, keyboard, phone layouts and reduced motion. '+base+' Screenshots: '+shots);
}finally{await browser.close();}
