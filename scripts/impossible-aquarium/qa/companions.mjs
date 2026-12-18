// A genuine input on the wall, then an ordinary photo link. Use a
// fresh page for the receiver, checking both poses, fins and the host.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/companions');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:browser.version(),views:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const open=async(suffix,touch)=>{
 const vp=touch?{width:390,height:844}:{width:1264,height:790};
 const p=await browser.newPage({viewport:vp,isMobile:touch,hasTouch:touch});
 p.on('pageerror',err=>log.errors.push(err.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1000))});
 await p.goto(url+suffix,{waitUntil:'domcontentloaded',timeout:54000});
 await p.waitForSelector('[data-ready=yes]',{timeout:50000});
 log.version=await p.evaluate(()=>reef.version);
 return p;
};
function sample(){
 const {engine:w,app:a}=reef,{hosts:h,camera:cam}=w;
 function loc(target){
   const s=target.clone().project(cam);
   return [innerWidth*.5*(1+s.x),innerHeight*.5*(1-s.y)];
 }
 return {e:a.e,t:a.t,study:a.study?.id,photo:a.photo.active,fov:a.pose.fov,focus:a.pose.focus,
   mode:a.mode,hit:w.U.activeTouch.value.toArray(),pearl:loc(h.root.clone().addScaledVector(h.normal,.203)),
   guests:h.pair.map(f=>{const point=loc(f.p);return {point,p:f.p.toArray(),q:f.q.toArray(),
     phase:f.uniforms.finPhase.value,beat:f.uniforms.finBeat.value,look:f.heading.toArray(),
     flight:f.fright,canSee:f===a.nav.selection(...point),height:f.p.clone().sub(h.root).dot(h.normal),chosen:a.nav.buddy===f}}),
   volume:w.U.companions.value.flatMap(f=>f.toArray())};
}
const picture=(p,id)=>p.screenshot({path:dir+'/'+id+'.jpg',quality:96});
const diff=(a,b)=>Math.max(...a.map((q,i)=>Math.abs(q-b[i])));
try{
 for(const touch of o.screens||[false,true]){
   const id=touch?'narrow':'wide';
   const p=await open('?view='+(o.view||'wall')+'&clean',touch);
   const wait=ms=>p.waitForTimeout(ms);
   const probe=()=>p.evaluate(sample);
   const press=async point=>{if(touch)await p.touchscreen.tap(...point);else await p.mouse.click(...point)};
   await wait(825);
   const before=await probe();
   const state={id,before};log.views.push(state);save();
   await picture(p,id+'-wall');
   await p.keyboard.down('Shift');
   await press(before.pearl);
   await p.keyboard.up('Shift');
   await wait(157);state.tap=await probe();save();
   state.contact=await p.evaluate(()=>{
      const w=reef.engine,h=w.hosts;
      const q=h.root.clone().fromArray(w.U.activeTouch.value.toArray());
      return {distance:q.distanceTo(h.root),room:w.garden.room(q,.18),stone:w.reef.distance(...q.toArray())};
   });
   await wait(1041);state.hidden=await probe();save();
   await picture(p,id+'-dive');
   assert(state.contact.distance<.485);
   assert(state.hidden.guests.every(f=>f.flight>.9&&f.height<.191),'retreat');
   await wait(4212);
   state.out=await probe();assert(state.out.guests.every(f=>f.flight<.155));
   await picture(p,id+'-return');
   await p.evaluate(()=>{reef.app.visit('pair');reef.freeze(false)});
   await wait(1711);
   await p.keyboard.press('p');await wait(471);
   state.from=await probe();assert(state.from.photo,'camera');save();
   const link=await p.evaluate(()=>reef.app.photo.link());
   state.length=link.length;assert(state.length<2000);
   await picture(p,id+'-from');
   await p.keyboard.press('Escape');await wait(643);
   await p.evaluate(()=>reef.freeze());
   const here=await probe(),animal=here.guests.find(g=>g.canSee&&g.point[1]>87);
   if(animal){
     await press(animal.point);
     await wait(1046);state.follow=await probe();save();
     assert(state.follow.guests.some(g=>g.chosen),'select');await picture(p,id+'-follow');
   }else throw Error('no fish centre in reach');
   await p.close();
   const other=await open('#'+link.split('#')[1],touch);
   await other.waitForTimeout(641);
   state.to=await other.evaluate(sample);await picture(other,id+'-to');
   const {from,to}=state;
   state.error=diff(from.volume,to.volume);
   for(let j=0;j<2;j++){
      const a=from.guests[j],b=to.guests[j];
      state.error=Math.max(state.error,diff(a.p,b.p),diff(a.q,b.q),Math.abs(a.phase-b.phase),Math.abs(a.beat-b.beat));
   }
   save();assert.ok(state.error<.000001);
   console.log(id,log.version,'touch',state.contact,'link',state.length,'difference',state.error);
   await other.close();
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
