import {chromium} from 'playwright';
import {resolve} from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]),dir=o.dir;
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const errors=[],rows=[];
try{
 const p=await b.newPage({viewport:{width:1050,height:632}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-340))}});
 await p.goto(o.url||'file://'+resolve('build/index.html'),{waitUntil:'commit'});
 await p.waitForSelector('[data-ready=yes]',{timeout:150000});
 console.log('loaded',await p.evaluate(()=>reef.version));
 await p.waitForTimeout(1100);
 await p.screenshot({path:dir+'/cover.png'});
 for(const [width,height] of [[390,844],[677,1114],[800,390],[1440,900]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(380);
  await p.screenshot({path:dir+'/cover'+width+'.png'});
 }
 await p.setViewportSize({width:1050,height:632});
 for(const id of ['night','tiny','endless','saver']){
   const count=await p.evaluate(id=>{
      reef.app.visit(id);reef.freeze();
      return reef.app.study?.size;
   },id);
   console.log(id,count);
   assert(count>0);
   if(id==='saver'){
     assert(await p.evaluate(()=>document.body.classList.contains('clean')));
     await p.keyboard.press('Escape');await p.waitForTimeout(150);
     assert(!await p.evaluate(()=>document.body.classList.contains('clean')));
     continue;
   }
   const list=[];
   for(let i=0;i<count;i++){
     const {img,...row}=await p.evaluate(({id,i})=>{
       const {engine:w,app:a}=reef,s=a.study;
       if(i){s.next();s.cue(a.e)}
       const pose=a.pose=s.view(w.camera.aspect,a.e,.03,false);
       w.U.dissolve.value=0;w.view(pose);w.pools.small.update(a.e,true);
       w.encounters.update(a.t,a.e,0,true,true);
       if(s.subject==='den')w.encounters.den.setWatch(159);
       if(s.beam)s.beam(pose,0,true);
       const snap=id!=='endless'||i<3;
       if(snap)reef.draw();
       return {id,i,subject:s.subject,pos:pose.pos.toArray(),gap:w.reef.distance(...pose.pos.toArray()),img:snap?w.renderer.domElement.toDataURL('image/webp',.89).split(',')[1]:null};
     },{id,i});
     assert(row.subject&&row.pos.every(Number.isFinite));
     if(img)fs.writeFileSync(dir+'/'+id+'-'+row.subject+'.webp',Buffer.from(img,'base64'));
     rows.push(row);list.push(row.subject);
   }
   console.log(list.join(' '));assert.equal(new Set(list).size,count);
 }
 assert.deepEqual(errors,[]);
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({rows,errors}));await b.close()}
