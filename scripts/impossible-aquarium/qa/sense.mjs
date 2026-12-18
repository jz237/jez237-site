import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/sense');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const log={browser:browser.version(),views:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const open=async(suffix,touch)=>{
 const vp=touch?{width:677,height:1114}:{width:1264,height:790};
 const p=await browser.newPage({viewport:vp,isMobile:touch,hasTouch:touch});
 p.on('pageerror',err=>log.errors.push(err.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1000))});
 await p.goto(url+suffix,{waitUntil:'domcontentloaded',timeout:54000});
 await p.waitForSelector('[data-ready=yes]',{timeout:50000});
 log.version=await p.evaluate(()=>reef.version);
 return p;
};
function sample(){
 const {app:a,engine:w}=reef;
 const {anchors,drawIn,step,models,near,mount,colony}=w.doris;
 const pose=[];
 const targets=anchors.map(({pos,up,along})=>{
    const q=pos.clone().addScaledVector(up,.0054).project(w.camera);
    pose.push(...pos.toArray(),...up.toArray(),...along.toArray());
    return [innerWidth*(1+q.x)/2,innerHeight*(1-q.y)/2];
 });
 const {geometry,sole,mantle}=models[+near].skin;
 const axis=geometry.attributes.position.array;
 const p=w.camera.position;
 return {e:a.e,mode:a.mode,active:a.photo.active,study:a.study?.id,visible:mount.visible,near,targets,step,pose,
   closure:colony.field.toArray(),wafts:w.U.waftCount.value,draw:drawIn.toArray(),alive:w.doris.snapshot(a.e),access:w.garden.room(p,.082),
   geometry:Array.from(axis.filter((_,i)=>i%143===2)),count:axis.length/3,groups:colony.bundles.map(m=>m.count)};
}
function delta(a,b){
 assert.equal(a.length,b.length);
 return Math.max(...a.map((x,i)=>Math.abs(x-b[i])));
}
const shot=(p,name)=>p.screenshot({path:dir+'/'+name+'.jpg',quality:97});
try{
 for(const touch of o.screens||[false,true]){
    for(const trial of o.trials||['gills','feelers','opening']){
       const target=trial==='feelers'?1:0;
       const label=(touch?'touch':'wide')+'-'+trial;
       const p=await open('?view=mantle&clean&still',touch);
       const data={label,before:await p.evaluate(sample)};
       log.views.push(data);save();
       assert.equal(data.before.study,'mantle');
       assert(data.before.near&&data.before.visible&&data.before.access>.01);
       await p.evaluate(trial=>{reef.freeze(false);reef.speed(trial==='opening'?1.47:.533)},trial);
       await p.waitForTimeout(330);
       const [x,y]=(await p.evaluate(sample)).targets[target];
       if(touch)await p.touchscreen.tap(x,y);
       else await p.mouse.click(x,y);
       const first=await p.evaluate(()=>reef.app.e);
       await p.waitForFunction(t=>reef.app.e>=t,first+.44,{timeout:16000});
       data.folded=await p.evaluate(sample);save();
       assert.equal(data.folded.study,'mantle');
       assert(data.folded.draw[target]>.8,'A tap should retract the nearest organ');
       if(trial==='opening')await p.waitForFunction(t=>reef.app.e>t,first+4.15,{timeout:18000});
       await p.keyboard.press('p');
       await p.waitForTimeout(230);
       const from=data.from=await p.evaluate(sample);
       assert(from.visible&&from.near&&from.active);
       if(trial==='opening')assert(from.draw[0]>.1&&from.draw[0]<.731);
       const link=await p.evaluate(()=>reef.app.photo.link());
       data.length=link.length;assert(data.length<2000);
       await shot(p,label+'-from');save();
       const hash='#'+link.split('#')[1];
       await p.close();
       const q=await open(hash,touch);
       await q.waitForTimeout(285);
       const to=data.to=await q.evaluate(sample);
       data.pose=delta(from.pose,to.pose);
       data.geometry=delta(from.geometry,to.geometry);
       data.response=delta(from.draw,to.draw);
       data.closure=delta(from.closure,to.closure);
       assert(data.closure<.00001,'Restored local polyp closure');
       for(const r of [data.before,data.folded,from,to])delete r.geometry;
       await shot(q,label+'-to');save();
       assert(to.active&&to.visible&&to.near);
       assert(data.pose<.00031&&data.geometry<.000011&&data.response<.0001,'Restored anatomy');
       await q.close();
       console.log(log.version,label,data.length,'draw',from.draw.map(x=>x.toFixed(3)).join(' '),'max delta',data.geometry);
    }
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
