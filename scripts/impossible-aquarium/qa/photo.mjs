import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/photos');fs.mkdirSync(dir,{recursive:true});
const file=opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const checks={browser:browser.version(),errors:[],photos:[]};
const state=()=>{const {engine:w,app,version}=reef,{photo,sky}=app;
 const p=photo.active?photo.pose:app.pose,rd=sea.getBoundingClientRect();
 return {version,gpu:w.gpu,photo:photo.active,ev:photo.ev,p:p.pos.toArray(),a:p.aim.toArray(),fov:p.fov,focus:p.focus,iris:p.iris,shift:p.shift||0,
  uv:[rd.x,rd.y,rd.width,rd.height],aspect:w.camera.aspect,angle:w.U.sun.value.toArray(),amber:w.U.amber.value,moon:w.U.moon.value,time:sky.minutes,
  mode:app.mode,sky:sky.mode,t:app.t,e:app.e,day:w.U.day.value,sound:app.sound.context?.state,fish:w.life.copper.p.toArray(),hits:w.plankton.history.length,
  grid:!document.getElementById('thirds').hidden,preview:!!document.querySelector('#studio.preview')};
};
const phone={width:390,height:844},pc={width:1440,height:900};
const dist=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]));
async function pageFor(viewport,suffix,touch=false){
 const p=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true,timezoneId:'America/New_York'});
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>checks.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')checks.errors.push(m.text().slice(0,2000))});
 await p.goto(file+suffix,{waitUntil:'domcontentloaded',timeout:35000});
 await p.waitForSelector('[data-ready="yes"]',{timeout:40000});
 await p.waitForTimeout(1130);
 return p;
}
const shot=(p,name)=>p.screenshot({path:dir+'/'+name+'.jpg',quality:94});
const write=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(checks,null,2));
async function save(p,name,expected){
 const promise=p.waitForEvent('download',{timeout:18000});
 await p.locator('#downloadPhoto').click();
 let dl=await promise;
 const file=dir+'/'+name+'.png';await dl.saveAs(file);
 const bytes=fs.readFileSync(file),dims=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
 assert.equal(bytes.readUInt32BE(0),0x89504e47);assert.deepEqual(dims,expected);
 assert(bytes.length>400000);
 checks.photos.push({name,dims,bytes:bytes.length});
 console.log(name,dims,bytes.length);write();
}
async function linked(link,before,touch,name){
 const p=await pageFor(touch?phone:pc,new URL(link).hash,touch);
 const after=await p.evaluate(state);checks[name]=after;write();
 assert(after.photo);assert.equal(before.fov,after.fov);assert.equal(before.focus,after.focus);assert.equal(before.ev,after.ev);assert.equal(before.iris,after.iris);
 assert.equal(before.aspect,after.aspect);assert(dist(before.p,after.p)<1e-9);assert(dist(before.a,after.a)<1e-9);
 assert(dist(before.angle,after.angle)<.00001);assert(dist(before.fish,after.fish)<.00001);
 assert(Math.abs(after.uv[2]/after.uv[3]-before.aspect)<.0002);
 await shot(p,name);
 if(touch){
   await p.tap('#editPhoto');await p.touchscreen.tap(217,464);
   await p.waitForTimeout(240);await shot(p,name+'-edit');
   await p.tap('#exitPhoto');
 }else await p.click('#explorePhoto');
 await p.waitForTimeout(700);
 const free=await p.evaluate(state);assert(!free.photo);assert.equal(free.mode,'free');assert(free.e>after.e);
 assert(dist(after.p,free.p)<.001);
 assert.equal(await p.evaluate(()=>location.hash),'');await p.close();
}
try{
 const p=await pageFor(pc,'');
 const wait=t=>p.waitForTimeout(t),press=k=>p.keyboard.press(k),read=()=>p.evaluate(state);
 checks.initial=await read();await shot(p,'cover');
 await p.click('#glide');await wait(1990);checks.drift=await read();
 assert.equal(checks.drift.mode,'drift');assert.equal(checks.drift.sky,'local');
 assert(await p.evaluate(()=>Math.abs(reef.app.sky.minutes-new Date().getHours()*60-new Date().getMinutes())<1.05));
 await p.mouse.move(880,100);await p.click('#config');await p.click('#setHour');
 async function slider(id,value){await p.locator('#'+id).evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))},value)}
 for(let [name,time] of [['sunset',1080],['midnight',0],['noon',720]]){
   await slider('watchDial',time);await wait(1510);
   checks[name]=await read();assert.equal(checks[name].time,time);
   await shot(p,name);
 }
 assert(checks.sunset.amber>.96&&checks.midnight.moon>.96&&checks.noon.day>.96);
 assert(dist(checks.sunset.angle,checks.noon.angle)>.1);
 await p.click('#sync');assert.equal((await read()).sky,'local');
 await press('Escape');await press('2');await wait(1056);
 await press('p');await wait(223);checks.stopped=await read();assert(checks.stopped.photo);
 assert.equal(checks.stopped.sound,'suspended');
 await wait(520);let hold=await read();
 assert.equal(hold.e,checks.stopped.e);assert.equal(hold.t,checks.stopped.t);
 await press('Escape');await wait(348);let back=await read();assert(!back.photo&&back.mode==='play'&&back.t>hold.t&&back.sound==='running');
 await p.evaluate(()=>{reef.app.sky.use('set',1056);reef.seek(83);reef.app.ui.clean(false);reef.app.photo.open()});
 await wait(343);
 const before=await read();
 await p.mouse.move(640,478);await p.mouse.down();await p.mouse.move(678,468,{steps:6});await p.mouse.up();
 await p.mouse.wheel(0,-88);await wait(219);const zoomed=await read();
 assert(zoomed.fov<before.fov);assert(dist(zoomed.a,before.a)>.01);
 await p.click('#resetPhoto');await wait(122);
 const reset=await read();assert.equal(reset.fov,before.fov);assert.equal(dist(reset.a,before.a),0);
 await slider('glass',501);await slider('iris',228);await slider('expose',-.4);await slider('range',212);
 await wait(231);const lens=await read();assert(lens.ev===-.4&&lens.iris>before.iris&&lens.fov<before.fov&&lens.focus<before.focus);
 await p.mouse.click(855,431);await press('g');await wait(133);
 const shotState=checks.framed=await read();assert(shotState.grid);assert(shotState.focus>1&&shotState.focus<3);
 assert.equal(shotState.e,before.e);assert.equal(shotState.hits,before.hits);
 await shot(p,'focus');await press('h');await wait(125);assert((await read()).preview);
 await shot(p,'proof');await p.mouse.click(200,480);assert(!(await read()).preview);
 await p.click('#sharePhoto');await wait(300);
 const link=checks.link=await p.evaluate(()=>reef.app.photo.link());
 assert(link.startsWith('https://jez237.com/demos/impossible-aquarium/#photo=')&&link.length<2000);
 checks.copied=await p.evaluate(()=>document.getElementById('photoStatus').textContent==='View link copied'?'clipboard':document.getElementById('address').value===reef.app.photo.link()?'fallback':'failed');
 assert.notEqual(checks.copied,'failed');write();
 await save(p,'butterfly',[3840,2400]);assert.deepEqual((await read()).uv,before.uv);
 await p.close();
 await linked(link,shotState,false,'shared');
 await linked(link,shotState,true,'received');
 const q=await pageFor(phone,'?clock=17:58',true);
 const evening=await q.evaluate(state);assert.equal(evening.mode,'drift');assert(evening.amber>.93);
 await q.tap('#photo');await q.touchscreen.tap(196,414);await q.waitForTimeout(280);
 const mobile=checks.portrait=await q.evaluate(state);assert(mobile.photo);assert(mobile.focus>5);
 await shot(q,'portrait');await save(q,'phone',[Math.round(3840*390/844),3840]);
 const link2=await q.evaluate(()=>reef.app.photo.link());await q.tap('#exitPhoto');assert.equal((await q.evaluate(state)).mode,'drift');
 await q.close();await linked(link2,mobile,false,'portraitOnDesktop');
 const biteState=()=>{
   const {engine:w,app:a}=reef;
   const animal=w.foodStudy===7?w.life.lemon:w.life.copper;
   const m=animal.browse.info;
   return {study:a.study?.id,live:w.foodStudy,e:a.e,photo:a.photo.active,
     p:animal.p.toArray(),q:animal.q.toArray(),lip:m.tip.toArray(),site:m.site,age:m.time,
     nibble:animal.uniforms.nibble.value.toArray(),fan:animal.uniforms.fanReach.value,hist:[...m.history.value]};
 };
 checks.foraging=[];
 for(const id of ['probe','graze']){
   const target=await pageFor(pc,'?view='+id);
   await target.keyboard.press('p');await target.waitForTimeout(216);
   const bite=await target.evaluate(biteState);
   assert(bite.photo&&bite.study===id&&bite.live===(id==='probe'?1:7));
   const url=await target.evaluate(()=>reef.app.photo.link());
   assert(url&&url.length<2000);
   await shot(target,id+'-before');await target.close();
   const receive=await pageFor(pc,new URL(url).hash);
   const after=await receive.evaluate(biteState);
   checks.foraging.push({id,bite,after});write();
   assert(after.photo&&after.study===id&&after.site===bite.site);
   assert(Math.abs(bite.age-after.age)<.00002&&Math.abs(bite.fan-after.fan)<.0005);
   for(const key of ['p','q','lip','nibble','hist'])assert(dist(bite[key],after[key])<.0005);
   await shot(receive,id+'-after');await receive.close();
 }
 const bad=await pageFor(phone,'#photo=wrong123',true);assert(!(await bad.evaluate(state)).photo);await bad.close();
 assert.equal(checks.errors.length,0,checks.errors.join(' '));checks.pass=true;
 console.log('Scenes, touch, optics, local time, captures and matching links passed.');
}finally{write();await browser.close()}
