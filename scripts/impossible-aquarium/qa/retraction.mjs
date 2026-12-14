// Tap a crown. Count the affected worms, test staggered returns,
// and take the actual state of a closing colony through a shared link.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/retraction');fs.mkdirSync(dir,{recursive:true});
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
function sample(id){
 const {app,engine:w}=reef;
 const s=w.garden.spirals,g=s.colonies[id];
 const aim=g.bases[id===1?1:0].centre.clone();
 const touch=aim.clone().fromArray(w.U.activeTouch.value.toArray());
 const p=aim.clone().project(w.camera);
 const flat=s.snapshot(app.e);
 const rows=[];
 for(const l of s.levels){
   for(let j=0;j<l.mesh.count;j++){
      const q=aim.clone().fromArray(l.mesh.instanceMatrix.array,16*j+12);
      const focus=g.bases.findIndex(x=>x.root.distanceTo(q)<.0001);
      if(focus>=0)rows.push([focus,l.filament.getW(j)]);
   }
 }
 return {e:app.e,group:g.bases.length,mode:app.mode,view:app.study?.id,photo:app.photo.active,
    pt:[innerWidth*.5*(1.+p.x),innerHeight*.5*(1.-p.y)],age:g.bases.map(a=>app.e-a.start),
    flat,triggered:flat.length/3,distance:touch.distanceTo(aim),clearance:w.garden.room(w.camera.position,.2),
    gap:w.reef.distance(...w.camera.position.toArray()),rows:rows.sort((a,b)=>a[0]-b[0])};
}
const shot=(p,id)=>p.screenshot({path:dir+'/'+id+'.jpg',quality:97});
try{
 for(const touch of o.screens||[false,true]){
    const name=touch?'narrow':'wide',view=o.view||'spirals';
    const which=o.which??(view==='spirals'?1:0);
    const p=await open('?view='+view+'&clean',touch);
    await p.waitForTimeout(741);
    const read=()=>p.evaluate(sample,which);
    const before=await read();
    const data={screen:name,before};
    log.views.push(data);save();
    await shot(p,name+'-open');
    assert(before.gap>.034&&before.clearance>.029,'room for lens');
    assert(before.rows.length>0&&before.rows.every(row=>row[1]>.99),'visible crowns');
    assert.equal(before.triggered,0);
    const press=async()=>{
       if(touch)await p.touchscreen.tap(...before.pt);
       else await p.mouse.click(...before.pt);
    };
    await press();await p.waitForTimeout(389);
    data.inside=await read();save();
    await shot(p,name+'-inside');
    assert(data.inside.distance<.164,'brush depth');
    assert.equal(data.inside.triggered,before.group);
    assert(data.inside.rows.every(row=>row[1]<.002),'fold');
    await p.keyboard.press('p');await p.waitForTimeout(280);
    data.from=await read();
    const link=await p.evaluate(()=>reef.app.photo.link());
    data.length=link.length;save();
    assert(data.from.photo&&data.length<2000);
    await shot(p,name+'-from');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(2412);
    data.waking=await read();
    await shot(p,name+'-opening');
    await p.waitForTimeout(4201);
    data.out=await read();save();
    await shot(p,name+'-out');
    assert(data.out.rows.length>0&&data.out.rows.every(row=>row[1]>.996),'return');
    await p.close();
    const other=await open('#'+link.split('#')[1],touch);
    await other.waitForTimeout(592);
    data.to=await other.evaluate(sample,which);save();
    await shot(other,name+'-to');
    assert(data.to.photo);
    assert.equal(data.to.triggered,before.group);
    data.delta=Math.max(...data.to.flat.map((x,i)=>Math.abs(x-data.from.flat[i])));
    assert(data.delta<.00001,'share link');
    assert.deepEqual(data.from.rows,data.to.rows,'visible on receipt');
    console.log(log.version,name,view,'triggered',data.inside.triggered,'clearance',before.clearance,
        'touch',data.inside.distance,'delta',data.delta,'length',link.length);
    await other.close();
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
