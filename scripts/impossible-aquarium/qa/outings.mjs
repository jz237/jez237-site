import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],frames=[];
try{
const p=await b.newPage({viewport:o.viewport||{width:960,height:580},isMobile:!!o.mobile,hasTouch:!!o.mobile});
p.on('pageerror',e=>{console.log(e.message.slice(-370));errors.push(e.message)});
p.on('console',m=>{if(m.type()==='error'){const s=m.text();errors.push(s);console.log(s.slice(0,500),s.slice(-250))}});
await p.goto((o.url||pathToFileURL(resolve(o.file||'build/index.html')).href)+'?still&view=tiny',{waitUntil:"commit"});
await p.waitForFunction(()=>document.body?.dataset.ready==='yes'||document.body?.dataset.error,undefined,{timeout:120000});
assert(await p.evaluate(()=>document.body.dataset.ready==='yes'));
console.log(await p.evaluate(()=>[reef.version,performance.now(),reef.gpu]));

const screen=async name=>p.screenshot({path:dir+'/'+name+'.png',timeout:30000});
const read=()=>p.evaluate(()=>reef.app.study?.subject);
assert.equal(await read(),'shelves');
await p.waitForTimeout(800);await screen('initial');
for(let shot=0;shot<10;shot++){
 for(const offset of [0,9,17]){
 const {png,...record}=await p.evaluate(({shot,offset})=>{
 const {app:a,engine:w}=reef,s=a.study;
 if(offset===0&&shot){s.next();s.cue(a.e)}
 const pose=a.pose=s.view(w.camera.aspect,a.e+offset,.03,false);
 w.U.dissolve.value=0;reef.draw();
 const q=pose.pos;
 return {name:s.subject+offset,eye:q.toArray(),rock:w.reef.distance(q.x,q.y,q.z),png:w.renderer.domElement.toDataURL()};
 },{shot,offset});
 fs.writeFileSync(dir+'/'+record.name+'.png',Buffer.from(png.split(',')[1],'base64'));frames.push(record);
 console.log(record.name,record.rock.toFixed(3));
 }
}
await p.evaluate(()=>{reef.cover()});
await p.waitForFunction(()=>document.body.dataset.mode==='cover');await p.waitForTimeout(650);
await screen('cover');
await p.locator('#endless').click();
await p.waitForFunction(()=>reef.app.study?.id==='endless'&&reef.engine.U.dissolve.value===0);
await screen('endless');
const first=await read();
await p.mouse.move(427,407);await p.locator('#outing').click();
await p.waitForFunction(old=>reef.app.study?.subject!==old,first);
const names=await p.evaluate(()=>{
 const {app:a,engine:w}=reef;reef.freeze();const s=a.study,all=[],cut=a.slowCut;
 // The previous click tested a real dissolve. Sample the sequence without drawing 50 extra textures.
 a.slowCut=()=>{};try{
 for(let i=0;i<50;i++){
   if(i){s.next();s.cue(a.e)}
   const pose=s.view(w.camera.aspect,a.e,.03,false);
   if(!Number.isFinite(pose.pos.length()+pose.aim.length()+pose.fov))throw Error('bad pose '+s.subject);
   all.push(s.subject);
 }
 return all;
 }finally{a.slowCut=cut}
});
console.log(names.join(' '));
assert.equal(new Set([first,...names.slice(0,32)]).size,33);
await p.keyboard.press('k');await p.waitForFunction(()=>reef.app.study?.id==='tiny');
await p.keyboard.press('Period');await p.waitForFunction(()=>reef.app.study?.subject==='branches');
await p.keyboard.press('Space');await p.waitForFunction(()=>reef.app.mode==='play'&&!reef.app.study);
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>reef.cover());
await p.waitForFunction(()=>document.body.dataset.mode==='cover');await p.waitForTimeout(1100);await screen('narrow');
await p.locator('#tiny').click();await p.waitForFunction(()=>reef.engine.U.dissolve.value===0);
await screen('small');
assert(!errors.length);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({errors,frames},null,1));await b.close()}
