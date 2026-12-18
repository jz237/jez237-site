// Navigate both notebook sections on a desktop and an emulated touch
// display. Check the live clocks, exits, photo mode and first droplet.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/closeups');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const expected=['surface','drop','wall','anemone','pair','offering','clam','urchin','comb','torch','shelves','mantle','spirals','fan','lace',
 'copperband','probe','goby','tang','cleaner','silver','black','yellow','graze','glass','polyps'];
const log={browser:b.version(),screens:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 for(const touch of o.devices||[false,true]){
   const sizes=touch?[[390,844],[320,568],[844,390],[390,844]]:[[1366,768],[801,650],[1476,902]];
   const d={touch,sizes:[],visits:[]};log.screens.push(d);
   const p=await b.newPage({viewport:{width:sizes[0][0],height:sizes[0][1]},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?1.7:1,
    reducedMotion:touch?'reduce':'no-preference'});
   p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1150))});
   await p.goto(url,{timeout:56000});
   await p.waitForSelector('[data-ready=yes]',{timeout:47000});
   const snap=id=>p.screenshot({path:dir+'/'+(touch?'m':'d')+id+'.jpg',quality:95});
   const hit=selector=>p[touch?'tap':'click'](selector,{timeout:4800});
   d.version=await p.evaluate(()=>reef.version);
   await hit('#notes');await hit('#details');
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height});await p.waitForTimeout(264);
     const s=await p.evaluate(()=>{
       const list=document.getElementById('observations'),rect=list.getBoundingClientRect();
       const buttons=Array.from(document.querySelectorAll('#pages button'));
       const imgs=buttons.map(b=>b.querySelector('img'));
       return {min:rect.top,max:rect.bottom,x:list.scrollWidth-list.clientWidth,
         cropped:buttons.filter(b=>b.scrollWidth>b.clientWidth+1).length,
         ready:imgs.filter(i=>i.complete&&i.naturalWidth>=178).length,unique:new Set(imgs.map(i=>i.src)).size,
         views:buttons.map(b=>b.dataset.visit),selected:document.getElementById('details').ariaPressed};
     });
     d.sizes.push({width,height,...s});await snap('-'+width);save();
     assert.deepEqual(s.views,expected);
     assert(s.ready===expected.length&&s.unique===expected.length&&s.cropped===0&&s.min>=0&&s.max<=height+.1&&s.x<=1&&s.selected==='true');
   }
   await hit('#places');assert.equal(await p.locator('#pages button').count(),8);
   await hit('#observations [data-close]');
   await p.evaluate(()=>reef.play(73.1,true));await p.waitForTimeout(1064);
   if(touch)await hit('#notes');else await p.keyboard.press('n');
   await hit('#details');
   for(const id of d.sizes[0].views){
     if(d.visits.length)await hit('#notes');
     await hit('[data-visit="'+id+'"]');await p.waitForTimeout(932);
     const read=()=>p.evaluate(()=>{
       const {app:a,engine:w}=reef;
       return {id:a.study?.id,t:a.t,e:a.e,note:a.note,mode:a.mode,pose:a.pose,gap:w.gap(a.pose.pos),
         fade:w.U.dissolve.value,panel:a.ui.panel,locked:a.guide.locked,preference:a.reduced,photo:a.photo.active};
     });
     const sample=await read();
     d.visits.push(sample);save();
     assert.equal(sample.id,id);assert.equal(sample.mode,'pause');assert.equal(sample.panel,null);
     assert.equal(sample.fade,0);assert.equal(sample.locked,false);assert.equal(sample.preference,touch);
     assert(sample.t>73.1&&sample.t<84&&sample.t===d.visits[0].t);
     if(id==='drop'){
       const active=await p.evaluate(()=>{
         const f=reef.engine.refreshSurface.flow.mesh;
         return {bridges:f.count,separation:Array.from({length:f.count},(_,j)=>f.geometry.attributes.neck.getY(j))};
       });
       assert(active.bridges>0);d.drop=active;
       await p.waitForTimeout(781);
     }
     await snap('-'+id);
     if(['goby','black','clam','urchin','comb','drop','polyps','wall','anemone','pair','offering','shelves','spirals','fan','lace','torch','graze','probe'].includes(id)){
       await hit('#photo');await p.waitForTimeout(205);
       const first=await read();
       assert.equal(first.photo,true);await p.waitForTimeout(573);
       const second=await read();assert.deepEqual(first,second);
       await p.keyboard.press('Escape');await p.waitForTimeout(331);
       const restored=await read();assert(restored.id===id&&!restored.photo&&restored.e>first.e);
     }
   }
   await hit('#play');await p.waitForTimeout(1750);
   const back=await p.evaluate(()=>{let a=reef.app;return [a.mode,a.t,a.note,a.study,a.w.U.dissolve.value]});
   d.back=back;save();
   assert(back[1]>d.visits[0].t+.97&&back[1]<d.visits[0].t+3.9);
   assert.deepEqual(back.filter((x,i)=>i!==1),['play',null,null,0]);
   await hit('#notes');await hit('[data-visit="surface"]');await p.waitForTimeout(825);
   await hit('#brush');const [width,height]=sizes.at(-1);
   await p.mouse.move(.36*width,.46*height);await p.mouse.down();
   for(let k=0;k<11;k++)await p.mouse.move((.36+.027*k)*width,.48*height);
   await p.mouse.up();await p.waitForTimeout(219);
   const result=await p.evaluate(()=>[reef.app.study,reef.app.draw,reef.engine.U.pulseCount.value,reef.engine.U.ejections.value.length,reef.app.mode]);
   assert(result[0]===null&&result[1]&&result[2]>0&&result[4]==='free');
   d.wave=result;save();
   console.log(d.version,'touch',touch,'views',d.visits.length,'resume',back,'brush',result);
   await p.close();
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await b.close()}
