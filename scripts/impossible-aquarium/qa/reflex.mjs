// Tap the rose shelf in the live scene. Verify the local withdrawal,
// its falloff across the plate, the recovery and the shared photo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/reflex');fs.mkdirSync(dir,{recursive:true});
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
function read(){
 const {app,engine:w}=reef;
 const {levels,model,reflex}=w.garden.shelves;
 const snapshot=reflex.value.flatMap(m=>m.toArray());
 const {pose}=app,c=w.camera,tip=c.position.clone();
 const smooth=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
 let nearest=1,root,force,seen=0,folded=0;
 for(const {m,ids} of levels){
   for(let j=0;j<m.count;j++){
     const i=ids[j];
     tip.fromArray(model.matrix,16*i+12).project(c);
     if(Math.abs(tip.x)>.97||Math.abs(tip.y)>.97||Math.abs(tip.z)>1)continue;
     const k=i*4,s=model.chart[k+2],bed=model.chart[k+3];
     if(bed!==1)continue;
     const x=Math.min(1,Math.max(-1,model.chart[k]*1.314));
     const y=Math.min(1,Math.max(-1,model.chart[k+1]*1.314));
     const support=t=>Math.max(0,1-Math.abs(t));
     let wave=0;
     for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        wave+=support(x-a)*support(y-b)*snapshot[9*bed+3*(a+1)+(b+1)];
     }
     const close=smooth((wave-.053-.143*s)/(.386+.179*s));
     const d=Math.hypot(tip.x,tip.y);
     if(d<nearest){nearest=d;root=i;force=wave}
     if(d<.671){
        seen++;
        if(close>.79)folded++;
     }
   }
 }
 const touch=tip.fromArray(w.U.activeTouch.value.toArray()).distanceTo(pose.aim);
 return {e:app.e,mode:app.mode,photo:app.photo.active,position:c.position.toArray(),focus:pose.focus,
   gap:w.reef.distance(...c.position.toArray()),contact:touch,root,force,seen,folded,
   snapshot,counts:levels.map(l=>l.m.count),triangles:w.renderer.info.render.triangles};
}
const shot=(p,id)=>p.screenshot({path:dir+'/'+id+'.jpg',quality:97});
try{
 for(const touch of o.screens||[false,true]){
    const name=touch?'narrow':'wide';
    const p=await open('?view=shelves&clean',touch);
    await p.waitForTimeout(1240);
    const before=await p.evaluate(read);
    const data={screen:name,before};
    log.views.push(data);save();
    await shot(p,name+'-open');
    assert(before.seen>3&&before.gap>.036);
    const {width,height}=p.viewportSize();
    if(touch)await p.touchscreen.tap(width/2,height/2);else await p.mouse.click(width/2,height/2);
    await p.waitForTimeout(417);
    data.hide=await p.evaluate(read);save();
    await p.keyboard.press('p');await p.waitForTimeout(281);
    data.from=await p.evaluate(read);
    const link=await p.evaluate(()=>reef.app.photo.link());
    data.length=link.length;save();
    assert(data.from.photo&&data.length<2000);
    await shot(p,name+'-from');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(747);
    data.waking=await p.evaluate(read);save();
    await shot(p,name+'-opening');
    await p.waitForTimeout(3419);
    data.out=await p.evaluate(read);save();
    await shot(p,name+'-out');
    await p.close();
    const other=await open('#'+link.split('#')[1],touch);
    await other.waitForTimeout(457);
    data.to=await other.evaluate(read);
    await shot(other,name+'-to');
    await other.close();
    data.delta=Math.max(...data.to.snapshot.map((x,i)=>Math.abs(x-data.from.snapshot[i])));
    save();
    console.log(log.version,name,'seen',data.hide.seen,'folded',data.hide.folded,'wave',data.hide.force,
       'brush offset',data.hide.contact,'delta',data.delta,'length',link.length);
 }
 for(const {before,hide,from,to,out,delta} of log.views){
    assert(before.folded===0&&before.seen>3);
    assert(hide.contact<.021&&hide.force>.3,'contact');
    assert(hide.folded>=hide.seen*.63,'withdrawal');
    assert(out.seen>3&&out.folded===0&&out.force<.01,'recovery');
    assert(to.photo&&delta<.00001,'link');
    assert(Math.max(...to.position.map((x,i)=>Math.abs(x-from.position[i])))<1.e-6,'picture');
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
