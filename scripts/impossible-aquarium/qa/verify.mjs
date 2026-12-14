// Exercise both input schemes. All state checks read from the live player.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const options=JSON.parse(process.argv[2]||'{}');
const dir=resolve(options.dir||'qa/check');fs.mkdirSync(dir,{recursive:true});
const url=options.url||pathToFileURL(resolve(options.file||'build/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
let issues=[],events=[],results={};
async function run(touch){
 const viewport=touch?{width:390,height:844}:{width:1366,height:768};
 const {width:W,height:H}=viewport;
 let page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,reducedMotion:touch?'reduce':'no-preference',deviceScaleFactor:touch?2:1,acceptDownloads:true});
 const prefix=touch?'touch':'pointer';
 const consoleLog=(...args)=>console.log(prefix,...args);
 page.setDefaultTimeout(3900);
 page.on('pageerror',e=>issues.push(e.message));page.on('console',e=>{if(['error','warning'].includes(e.type()))issues.push(e.text().slice(-218))});
 let nav=Date.now();
 await page.goto(url,{timeout:30000,waitUntil:'domcontentloaded'});
 await page.waitForSelector('[data-ready="yes"]',{timeout:29000});
 const loaded=Date.now()-nav;
 const wait=dur=>page.waitForTimeout(dur);
 async function snap(name){await page.screenshot({path:dir+'/'+prefix+'-'+name+'.jpg',quality:91})}
 async function read(label){
   let a=await page.evaluate(()=>{
     let {app,engine:w}=reef;
     return {mode:app.mode,time:app.t,clock:app.e,ready:document.body.dataset.ready,fish:app.nav.buddy?.name,position:app.pose.pos.toArray(),d:app.pose.pos.length(),
      draw:!!app.draw,day:w.U.day.value,macro:app.nav.macro,history:w.plankton.history.length,
      waves:w.U.pulseCount.value,visible:!document.body.matches('.clean,.idle'),
      reduced:app.reduced,muted:app.sound.levels.muted,audio:app.sound.context?.state,
      camera:app.pose.fov,fps:reef.stats.fps,panel:app.ui.panel,faces:Array.from(document.fonts,x=>[x.family,x.status])};
   });events.push({prefix,label,...a});return a;
 }
 const press=key=>page.keyboard.press(key);
 async function click(id){
   if(!touch)await page.mouse.move(W*.61,62);
   else await page.evaluate(()=>reef.app.wake());
   const el=page.locator('#'+id);if(touch)await el.tap();else await el.click();
 }
 const setRange=async(id,k)=>{
   await page.locator('#'+id).focus();await press(k);
 };
 const point=async(x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
 const drag=async(x0,y0,x1,y1,n=12)=>{
   if(touch){
     let c=await page.context().newCDPSession(page);
     const send=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
     await send('touchStart',x0,y0);
     for(let i=1;i<=n;i++)await send('touchMove',x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);
     await send('touchEnd');await c.detach();
   }else{
     await page.mouse.move(x0,y0);await page.mouse.down();await page.mouse.move(x1,y1,{steps:n});await page.mouse.up();
   }
 };
 const overlap=async()=>page.evaluate(()=>{
   let rect=id=>document.getElementById(id).getBoundingClientRect();
   let candidates=Array.from(document.querySelectorAll('button,a,input')).filter(e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true}));
   let clipped=candidates.filter(e=>{let a=e.getBoundingClientRect();return a.x<-.2||a.right>innerWidth+.2||a.y<-.2||a.bottom>innerHeight+.2}).map(e=>e.id);
   return {clipped,overlap:rect('cover').bottom>rect('hint').top&&document.body.dataset.mode==='cover'};
 });
 await wait(1200);
 const init=await read('cover');
 const version=await page.evaluate(()=>reef.version);
 consoleLog('Loaded',version,loaded,'ms',init.faces);
 assert.equal(init.mode,'cover');assert.equal(init.reduced,touch);assert.equal(init.audio,undefined);
 assert(init.faces.every(f=>f[1]==='loaded'));
 await snap('cover');let layout=await overlap();results[prefix]={version,loaded,layout};
 assert.deepEqual(layout.clipped,[]);
 await click('help');assert.equal((await read('help')).panel,'guide');await snap('guide');
 await press('Escape');
 await click('watch');await wait(1600);
 let start=await read('play');
 assert(start.time>.45&&start.mode==='play'&&start.audio==='running');
 await snap('opening');
 await click('play');
 const pause=await read('pause');await wait(531);
 const wait0=await read('wait');
 assert.equal(wait0.mode,'pause');assert.equal(wait0.time,pause.time);assert(wait0.clock>pause.clock+.26);
 await click('acts');await snap('chapters');await page.locator('#chapterList button').nth(1).click();
 await wait(871);
 let dive=await read('butterfly');
 assert(dive.mode==='play'&&dive.time>70);
 await point(W*.5,H*.50);await wait(1320);
 let tracked=await read('follow');
 if(!touch)assert.equal(tracked.fish,'Copperband');
 await snap('follow');
 await click('macro');await wait(1080);assert((await read('macro')).macro);
 await click('config');await setRange('day','Home');await wait(1370);
 const dark=await read('night');
 assert(dark.day<.06);await snap('night');
 await setRange('score','Home');await setRange('ambient','End');
 assert.deepEqual(await page.evaluate(()=>[reef.app.sound.levels.score,reef.app.sound.levels.ambience]),[0,1]);
 await press('Escape');await click('brush');
 await drag(W*.36,H*.5,W*.79,H*.41);await wait(317);
 let painting=await read('brush');
 assert(painting.history>0&&painting.draw);await snap('painted');
 await click('brush');await click('auto');await wait(600);assert.equal((await read('drift')).mode,'drift');
 await drag(W*.45,H*.57,W*.62,H*.62);await wait(319);
 let free=await read('free');
 assert.equal(free.mode,'free');
 if(!touch){
   await page.mouse.wheel(0,-330);await page.keyboard.down('w');await wait(786);await page.keyboard.up('w');
   let moved=await read('move');assert(Math.abs(moved.d-free.d)>.11);
   await press('h');assert(!(await read('hidden')).visible);
   await press('Escape');assert((await read('restore')).visible);
   await press('f');await wait(480);
   let full=await page.evaluate(()=>!!document.fullscreenElement);
   if(full)await press('f');results[prefix].fullscreen=full;
   const saved=page.waitForEvent('download',{timeout:8800});
   await page.keyboard.press('Shift+S');const download=await saved;
   await download.saveAs(dir+'/capture-check.png');assert(fs.statSync(dir+'/capture-check.png').size>10000);
 }
 await click('sound');assert((await read('mute')).muted);
 await click('config');await click('sun');await press('Escape');
 await click('play');await wait(2700);
 let resumed=await read('resume');assert(resumed.mode==='play'&&resumed.time>free.time+1.);
 assert(resumed.day>.91);await snap('resume');
 await press('[');await wait(342);let prior=await read('previous');assert(prior.time<72);
 const n=await page.evaluate(()=>reef.chapters.length);
 for(let i=0;i<n;i++){
   await press(i<9?String(i+1):']');await wait(669);let state=await read('chapter '+i);
   let at=await page.evaluate(i=>reef.chapters[i][0],i);
   assert(state.time>=at&&state.time<at+2.1);
 }
 await press('7');await wait(418);await page.evaluate(()=>reef.play(reef.runningTime(489),true));await wait(910);await snap('memory');
 await page.evaluate(()=>reef.play(reef.end-2,true));await wait(2488);
 const finish=await read('end');assert(finish.mode==='free'&&finish.time===await page.evaluate(()=>reef.end));
 await snap('end');
 await click('play');await wait(711);
 assert((await read('replay')).time<2);
 await click('home');await wait(720);
 assert.equal((await read('home')).mode,'cover');
 await click('enter');await wait(550);
 assert.equal((await read('direct explore')).mode,'free');
 if(touch){
   await page.setViewportSize({width:844,height:390});await wait(890);
   await snap('landscape');results[prefix].landscape=await overlap();
 }
 await page.close();
 consoleLog('Checks complete',results[prefix]);
}
try{
 for(let touch of options.inputs||[false,true])await run(touch);
 if(issues.length){console.log(issues.slice(0,5));process.exitCode=1}
}finally{
 fs.writeFileSync(dir+'/results.json',JSON.stringify({results,events,issues},null,2));await browser.close();
}
