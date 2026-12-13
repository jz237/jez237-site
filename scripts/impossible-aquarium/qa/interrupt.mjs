// Enter during a film, save a shared camera position on the swim, leave
// with the pointer, return to the film and reopen the picture on a phone.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/interrupt');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),steps:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const ready=async(p,query)=>{
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,460))});
 await p.goto(url+query,{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForSelector('[data-ready=yes]',{timeout:41000});
 await p.waitForTimeout(621);
};
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
async function check(p,id,print=true){
 const data=await p.evaluate(()=>{
    const {app:a,engine:w}=reef,g=a.guide;
    return {mode:a.mode,photo:a.photo.active,t:a.t,e:a.e,frame:a.note,state:g.state,locked:g.locked,
      asked:g.asked,age:g.age,sky:a.sky.mode,fade:w.U.dissolve.value,
      eye:w.camera.position.toArray(),q:w.camera.quaternion.toArray(),young:w.life.young.p.toArray()};
 });
 log.steps[id]=data;save();
 if(print)await p.screenshot({path:dir+'/'+id+'.jpg',quality:91});
 return data;
}
try{
 const p=await b.newPage({viewport:{width:1280,height:800}});
 await ready(p,'?t=90');log.version=await p.evaluate(()=>reef.version);
 const key=x=>p.keyboard.press(x);
 await key('n');await p.click('[data-visit="guide"]');
 const a=await check(p,'asking',false);
 assert(a.mode==='free'&&a.frame===600&&a.asked);
 await p.waitForTimeout(1260);await check(p,'entry');
 await p.waitForFunction(()=>reef.app.guide.locked&&reef.app.guide.age>6.72,null,{timeout:20000});
 await key('p');const held=await check(p,'studio');
 await p.waitForTimeout(690);
 const same=await check(p,'held',false);assert(same.photo&&held.e===same.e&&held.t===same.t&&held.locked);
 const fragment=await p.evaluate(()=>new URL(reef.app.photo.link()).hash);
 assert(fragment.startsWith('#photo='));
 await key('Escape');await p.waitForTimeout(473);
 const again=await check(p,'close');
 assert(!again.photo&&again.locked&&again.e>held.e);
 await p.mouse.move(487,376);await p.mouse.down();await p.mouse.move(699,391,{steps:17});await p.mouse.up();
 await p.waitForTimeout(1980);
 const release=await check(p,'drag');assert(!release.asked&&!release.locked&&release.mode==='free'&&release.t===a.t);
 await p.waitForTimeout(725);
 const steady=await check(p,'still',false);
 assert(dist(steady.eye,release.eye)<.001&&dist(steady.q,release.q)<.009);
 await key('g');await p.waitForTimeout(1301);
 assert((await check(p,'rejoin')).locked);
 await key('Escape');await p.waitForTimeout(480);
 const unhook=await check(p,'escape',false);assert(!unhook.locked&&!unhook.asked);
 await key('g');await p.waitForTimeout(550);
 await key('r');await p.waitForTimeout(1456);
 const drift=await check(p,'drift');assert(!drift.locked&&drift.mode==='drift'&&drift.sky==='local');
 await key('Space');await p.waitForTimeout(2207);
 const back=await check(p,'film');assert(back.mode==='play'&&back.t>a.t+1.26&&back.t<a.t+4&&back.sky==='film'&&back.frame==null);
 await key('g');await p.waitForTimeout(827);await key('Escape');
 const cancel=await check(p,'cancel',false);assert(!cancel.locked&&!cancel.asked);
 await p.close();
 const phone=await b.newPage({viewport:{width:414,height:876},isMobile:true,hasTouch:true});
 await ready(phone,fragment);
 const shared=await check(phone,'shared');
 assert(shared.photo&&dist(held.eye,shared.eye)<1e-5&&dist(held.young,shared.young)<1e-4);
 await phone.tap('#explorePhoto');await phone.waitForTimeout(320);
 const wet=await check(phone,'dive');assert(!wet.photo&&!wet.locked&&wet.mode==='free'&&wet.state==='rest');
 assert(dist(wet.young,shared.young)<.056&&dist(shared.eye,wet.eye)<.002);
 await phone.tap('#notes');await phone.tap('[data-visit=guide]');await phone.waitForTimeout(1010);
 const touch=await check(phone,'touch');assert(touch.asked&&touch.frame===600);
 await phone.touchscreen.tap(26,331);await phone.waitForTimeout(511);
 const free=await check(phone,'tap',false);assert(!free.asked&&!free.locked);
 assert.deepEqual(log.errors,[]);
 log.pass=true;
 console.log(log.version,Object.keys(log.steps).join(', '),'passed');
}finally{save();await b.close()}
