import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/moon');fs.mkdirSync(dir,{recursive:true});
const file=opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const summary={errors:[],frames:{}};
try{
 const p=await b.newPage({viewport:opts.viewport||{width:1280,height:780},timezoneId:'America/New_York'});
 p.on('pageerror',e=>summary.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')summary.errors.push(c.text().slice(0,300))});
 const hour=s=>p.clock.setFixedTime(new Date('2026-12-12T'+s+':00-05:00'));
 async function load(query){
   await p.goto(file+query,{timeout:45000,waitUntil:'domcontentloaded'});
   await p.waitForSelector('[data-ready="yes"]',{timeout:45000});await p.waitForTimeout(1420);
 }
 async function sample(id,picture=true){
   let s=await p.evaluate(()=>{
     const {engine:w,app,stats,version}=reef;
     const group=w.life.groups.find(g=>g.kind===8);
     return {version,app:app.mode,time:app.sky.minutes,source:app.sky.mode,world:app.e,day:w.U.day.value,amber:w.U.amber.value,
      moon:w.U.moon.value,sun:w.U.sun.value.toArray(),shadow:w.U.sunMat.value.toArray(),n:group.swimmers.filter(f=>!f.hidden).length,
      shine:group.swimmers.map((f,i)=>group.info.getZ(i)),pos:group.swimmers[0].p.toArray(),fps:stats.fps};
   });
   if(picture)await p.screenshot({path:dir+'/'+id+'.jpg',quality:92});
   summary.frames[id]=s;console.log(id,s.source,s.time,s.n,s.day.toFixed(3),s.moon.toFixed(3));return s;
 }
 await hour('12:00');await load('?drift');
 const noon=await sample('noon');
 assert.equal(noon.source,'local');assert.equal(noon.time,720);assert.equal(noon.n,0);assert.equal(noon.day,1);
 await hour('18:00');await p.waitForTimeout(1580);const set=await sample('golden');assert(set.amber>.98);assert.notDeepEqual(noon.shadow,set.shadow);
 await hour('23:59');await p.waitForTimeout(1630);const pm=await sample('night');assert.equal(pm.n,14);assert(pm.moon>.98);
 assert(Math.max(...pm.shine)-Math.min(...pm.shine)>.54);
 await hour('00:00');await p.waitForTimeout(700);const midnight=await sample('midnight');assert.equal(midnight.time,0);
 assert(midnight.moon>.99&&Math.abs(midnight.sun[0]-pm.sun[0])<.003);assert.notDeepEqual(midnight.pos,pm.pos);assert.notDeepEqual(midnight.shine,pm.shine);
 await hour('06:35');await p.waitForTimeout(2190);const dawn=await sample('dawn');assert(dawn.day>.57&&dawn.day<.751);assert.equal(dawn.n,0);
 await p.keyboard.press('Space');await p.waitForTimeout(1630);const film=await sample('film');assert.equal(film.source,'film');assert(film.day>.97);
 await load('?view=lanterns');let lanterns=await sample('channel');assert.equal(lanterns.n,14);assert.equal(lanterns.source,'set');
 await p.evaluate(()=>reef.app.nav.follow(reef.engine.life.groups.find(g=>g.kind===8).swimmers[3]));
 await p.waitForTimeout(2200);await sample('tracking');
 await p.keyboard.press('l');await p.click('#sun');await p.keyboard.press('Escape');await p.waitForTimeout(2080);
 assert(await p.evaluate(()=>!reef.app.nav.buddy));
 await sample('released');assert.deepEqual(summary.errors,[]);summary.pass=true;
}finally{fs.writeFileSync(dir+'/moon.json',JSON.stringify(summary,null,2));await b.close()}
