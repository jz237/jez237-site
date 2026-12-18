// End-to-end exploration and movement across the waterline, with genuine input.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/explore');fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const url=opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href;
const issues=[],events=[];
async function load(touch=false,extra=''){
  const viewport=touch?{width:412,height:858}:{width:1300,height:812};
  const page=await browser.newPage({viewport,deviceScaleFactor:touch?1.5:1,isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'});
  page.on('pageerror',err=>issues.push(err.message));
  page.on('console',msg=>{if(['error','warning'].includes(msg.type()))issues.push(msg.text().slice(-219))});
  await page.goto(url+extra);await page.waitForSelector('[data-ready="yes"]',{timeout:30000});await page.waitForTimeout(1100);
  page.setDefaultTimeout(8900);
  await page.evaluate(()=>{
    const a=reef.app,w=reef.engine;
    window.survey={outside:0,inside:0,intersections:0,camera:null,visits:0,frames:0,dissolves:0,invalid:0,notable:[]};
    const S=survey;let across=null;
    function sample(){
      const pos=a.pose.pos;
      let outer=w.gap(pos)>=0;
      if(outer)S.outside++;else S.inside++;
      if(across!==null&&outer!==across)S.visits++;
      if(w.U.dissolve.value>.04&&w.U.dissolve.value<.96)S.dissolves++;
      across=outer;
      let d=w.reef.distance(pos.x,pos.y,pos.z),s=w.reef.sandGap(pos.x,pos.y,pos.z);
      if(d<0||s<-.01||pos.y< -6.16||pos.y>23||Math.abs(pos.x)>14.14||pos.z< -15.42||pos.z>21.5){
        if(S.intersections++<3)S.notable.push([a.mode,a.t,pos.toArray(),d,s]);
      }
      S.frames++;if(!Number.isFinite(pos.length()+a.pose.fov))S.invalid++;
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  return page;
}
async function state(page,label,shot=false){
 const data=await page.evaluate(()=>{
   const {app:a,engine:w}=reef,f=a.nav.buddy,cam=w.camera;
   return {t:a.t,clock:a.e,mode:a.mode,pos:a.pose.pos.toArray(),aim:a.pose.aim.toArray(),d:a.pose.pos.length(),fov:a.pose.fov,macro:a.nav.macro,
    wave:w.U.pulseCount.value,n:w.plankton.history.length,ver:w.plankton.version,ink:w.memory.recall.version,shine:w.U.day.value,
    buddy:f?.name,separation:f?a.pose.pos.distanceTo(f.p)/f.size:null,screen:f?.p.clone().project(cam).toArray(),speed:f?.vel.length(),roam:w.roam,
    draw:a.draw,music:a.sound.levels.score,levels:a.sound.context?.state,ui:document.body.className,loaded:reef.version,stats:survey};
 });
 events.push({label,...data});
 console.log(label,data.mode,data.d.toFixed(2),data.buddy||'',data.n,'samples',data.stats.intersections,'obstructions');
 if(shot)await page.screenshot({path:dir+'/'+label+'.jpg',quality:94,type:'jpeg'});
 return data;
}
async function desktop(){
 const p=await load(),m=p.mouse,k=p.keyboard;
 const check=(s,shot=false)=>state(p,s,shot);
 const wait=t=>p.waitForTimeout(t),key=q=>k.press(q);
 const click=async id=>{await m.move(910,75);await p.locator('#'+id).click()};
 const hold=async(q,t)=>{await k.down(q);await wait(t);await k.up(q)};
 await m.move(896,391);await m.down();await m.move(402,362,{steps:26});await m.up();await wait(1100);
 let a=await check('first-drag',true);
 assert.equal(a.mode,'free');assert(a.n>1&&a.wave>0&&a.pos[0]>6);
 await click('home');await wait(600);await click('enter');await wait(1460);
 let initial=await check('center',true);assert.equal(initial.mode,'free');
 await k.down('w');await p.waitForFunction(()=>reef.app.pose.pos.length()<5.61);await k.up('w');
 await wait(462);const inside=await check('inside',true);assert(inside.d<5.85);
 await hold('s',1190);await wait(260);
 const outside=await check('outside',true);assert(outside.d>6.03);
 await m.dblclick(679,344,{delay:55});await wait(1360);
 const close=await check('double-click',true);assert(close.d<outside.d-.36);
 await key('2');await wait(954);await m.click(650,406);await wait(1850);
 let fish=await check('follow',true);
 assert.equal(fish.buddy,'Copperband');assert(fish.separation>1.6&&fish.separation<4.4);
 await key('x');await wait(900);
 let macro=await check('follow-macro',true);assert(macro.macro&&macro.separation>1.2&&macro.fov<36);
 await m.move(671,411);await m.down();await m.move(879,385,{steps:18});await m.up();await wait(857);
 let orbit=await check('follow-orbit',true);assert.equal(orbit.buddy,fish.buddy);
 await hold('d',515);const unhooked=await check('release');assert.equal(unhooked.buddy,undefined);
 // The night chapter follows different numbers of daylight scenes in the two cuts.
 await key('c');
 await p.locator('#chapterList button').filter({hasText:'The ocean remembers'}).click();
 await wait(930);await key('b');
 await m.move(396,469);await m.down();
 for(let j=1;j<47;j++)await m.move(392+j*11,406+84*Math.sin(.264*j));
 await m.up();await wait(300);
 const brush=await check('brush',true);assert(brush.n>12&&brush.draw&&brush.shine<.12);
 // Drive the same ring buffer for more than its capacity without a long input recording.
 let recorded=await p.evaluate(()=>{
   const {app:a,engine:w}=reef;const q=w.plankton;
   let start=q.version;
   for(let j=0;j<720;j++){
     const stamp=a.e-(720-j)*.051;
     const p=a.pose.aim.clone().set(.9*Math.cos(j*.044),.17*Math.sin(j*.052),3+.492*Math.cos(j*.015));
     q.stop();q.touch(p,stamp,.51,true);
   }
   q.stop();
   return {start,len:q.history.length,delta:q.version-start};
 });
 assert.deepEqual([recorded.len,recorded.delta],[600,720]);
 await key('Space');await wait(1520);
 let resumed=await check('gesture-recall',true);assert.equal(resumed.ink,resumed.ver);assert.equal(resumed.mode,'play');
 await key('Space');await wait(360);assert.equal((await check('paused')).mode,'pause');
 await key('r');await wait(1690);
 let drift=await check('drift',true);assert.equal(drift.mode,'drift');
 await key('Space');await wait(840);
 let blend=await check('blend',true);assert(blend.stats.dissolves>20);
 await wait(1200);
 let done=await check('returned',true);assert.equal(done.mode,'play');assert(done.t>resumed.t);
 await key('3');await wait(760);await key('Space');
 const el=p.locator('#seek');await el.focus();await key('ArrowRight');
 const time=await check('scrub');assert.equal(time.mode,'pause');assert(time.t>140);
 await key('Escape');await key('Space');await wait(890);
 await key('h');await key('`');await wait(440);
 assert(await p.locator('#diagnostics').isHidden());
 await key('Escape');await wait(800);assert(await p.locator('#diagnostics').isVisible());await key('`');
 await p.evaluate(()=>reef.play(reef.end-1,true));await wait(1520);
 let end=await check('post-film',true);await wait(1780);
 let after=await check('post-film-stationary');
 assert.equal(after.mode,'free');assert.equal(after.t,await p.evaluate(()=>reef.end));assert.deepEqual(end.pos,after.pos);assert.equal(end.fov,after.fov);
 assert.equal(after.stats.intersections,0);assert.equal(after.stats.invalid,0);
 await p.close();
}
async function pinch(){
 const page=await load(true),c=await page.context().newCDPSession(page);
 const send=(type,span)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:206-span,y:434,id:1},{x:206+span,y:434,id:2}]});
 const pre=await state(page,'touch-before');
 await send('touchStart',38);
 for(let j=1;j<=21;j++)await send('touchMove',38+5.3*j);
 await send('touchEnd');await page.waitForTimeout(870);
 let during=await state(page,'touch-pinch',true);assert.equal(during.mode,'free');assert(during.d<pre.d-3.);
 await send('touchStart',156);for(let j=1;j<=20;j++)await send('touchMove',156-5.5*j);
 await send('touchEnd');await page.waitForTimeout(780);
 let post=await state(page,'touch-retreat',true);assert(post.d>during.d+.81);
 assert.equal(post.stats.intersections,0);await c.detach();await page.close();
}
try{
 if(opts.input!=='touch')await desktop();
 if(opts.input!=='mouse')await pinch();
 assert.equal(issues.length,0);
}finally{
 fs.writeFileSync(dir+'/explore.json',JSON.stringify({issues,events},null,2));await browser.close();
}
