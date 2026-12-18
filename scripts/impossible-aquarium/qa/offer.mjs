import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/offer');fs.mkdirSync(dir,{recursive:true});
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
// Compare the scene before and after a real photo link, including
// a missed catch when the visitor has startled the pair.
function sample(){
 const {app,engine:w}=reef;
 const {U,hosts:h}=w;
 const {food,tip,missed,grip,fold,anchor}=h.meal.state;
 const p=h.pair[0].p.clone().project(w.camera);
 const q=w.camera.position;
 return {e:app.e,mode:app.mode,photo:app.photo.active,view:app.study?.id,grip,fold,missed,
    pt:[innerWidth*.5*(1.+p.x)+7,innerHeight*.5*(1.-p.y)-8],
    solving:U.contactDetail?.value??0,
    tissue:Array.from(h.arms.packed),
    force:U.hearth.value.w,visible:food.visible,grasp:tip.distanceTo(food.position),
    gap:w.reef.distance(...q.toArray()),room:w.garden.room(q,.3),
    pose:[...food.position.toArray(),...food.quaternion.toArray(),food.scale.x,...anchor.toArray(),
      ...U.hearth.value.toArray(),...U.companions.value.flatMap(x=>x.toArray()),
      ...U.cradle.value.toArray(),...U.reaching.value.flatMap(x=>x.toArray())]};
}
const shot=(p,id)=>p.screenshot({path:dir+'/'+id+'.jpg',quality:97});
try{
 for(const touch of o.screens||[false,true]){
   for(const mode of o.cases||['carry','pass','startle']){
     const id=(touch?'narrow':'wide')+'-'+mode;
     const p=await open('?view=offering&clean&still',touch);
     const read=()=>p.evaluate(sample);
     const before=await read();
     const data={id,before};
     log.views.push(data);save();
     assert.equal(before.view,'offering');
     assert(before.gap>.05&&before.room>.028,'lens');
     await p.evaluate(()=>{reef.speed(.78);reef.freeze(false)});
     const until=e=>p.waitForFunction(t=>reef.app.e>t,e,{timeout:14000});
     if(mode==='startle'){
        await until(187.49);
        const a=await read();
        await p.keyboard.down('Shift');
        if(touch)await p.touchscreen.tap(...a.pt);
        else await p.mouse.click(...a.pt);
        await p.keyboard.up('Shift');
        await p.waitForTimeout(281);
        data.tapped=await read();save();
        assert(data.tapped.force>.001,'disturbed tentacles');
     }
     await until(mode==='pass'?189.65:188.52);
     await p.keyboard.press('p');
     await p.waitForTimeout(271);
     const a=data.from=await read();save();
     assert(a.photo&&a.visible);
     assert.equal(a.missed,mode==='startle');
     if(mode==='carry')assert(a.grip>.99&&a.grasp<.00005,'between lips');
     if(mode==='pass')assert(a.fold>.98,'handover');
     const link=await p.evaluate(()=>reef.app.photo.link());
     data.length=link.length;
     assert(data.length<2000);
     await shot(p,id+'-from');
     await p.close();
     const q=await open('#'+link.split('#')[1],touch);
     await q.waitForTimeout(228);
     const b=data.to=await q.evaluate(sample);
     data.delta=Math.max(...a.pose.map((x,i)=>Math.abs(x-b.pose[i])));
     data.motion=Math.max(...a.tissue.map((x,i)=>Math.abs(x-b.tissue[i])));
     data.sections=a.tissue.length/4;
     for(const v of [a,b,before,data.tapped])if(v)delete v.tissue;
     save();
     await shot(q,id+'-to');
     assert(b.photo&&b.visible);
     assert.equal(a.solving,1);
     assert.equal(b.solving,1);
     assert.equal(data.sections,1545);
     assert(data.motion<.0005,'restored bend');
     assert.equal(a.missed,b.missed);
     assert(data.delta<.00025,'reopened pose');
     await q.close();
     console.log(log.version,id,a.e,'grip',a.grip,'miss',a.missed,'force',a.force,'delta',data.delta);
   }
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
