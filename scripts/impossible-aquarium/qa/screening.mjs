// Advance the real player and capture a two-frame-per-second proxy.
// Keep all of the behavioural updates between frames. This also checks
// for frozen frames and holes in the film clock after each transition.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const o=JSON.parse(process.argv[2]||'{}');
const dir=o.dir||'qa/screening',file=o.file||'build/index.html';
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling',
 '--disable-dev-shm-usage','--disable-renderer-backgrounding','--mute-audio']});
const data={browser:b.version(),sha:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),frames:0,errors:[],repeated:[],rows:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(data));
try{
 const p=await b.newPage({viewport:o.viewport||{width:512,height:288},deviceScaleFactor:1,isMobile:!!o.touch,hasTouch:!!o.touch});
 p.on('pageerror',e=>data.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error')data.errors.push(c.text().slice(0,1280))});
 await p.addInitScript(()=>{
   let q=new Map(),seq=0;
   window.requestAnimationFrame=cb=>{q.set(++seq,cb);return seq};
   window.cancelAnimationFrame=id=>q.delete(id);
   window.step=ms=>{const list=q;q=new Map();for(const fn of list.values())fn(ms)};
 });
 await p.goto(pathToFileURL(resolve(file)).href+'?still&clean',{timeout:55000});
 await p.waitForFunction(()=>window.reef&&document.body.dataset.ready==='yes',null,{polling:120,timeout:53000});
 Object.assign(data,await p.evaluate(hz=>{
   const {engine:w,app:a}=reef;
   let now=performance.now();
   Object.defineProperty(performance,'now',{value:()=>now,configurable:true});
   a.quality('high');
   const run=w.render;
   const tiny=document.createElement('canvas');
   tiny.width=88;tiny.height=50;
   const ctx=tiny.getContext('2d',{willReadFrequently:true});
   ctx.imageSmoothingQuality='high';
   let frame=0;
   reef.play(0,true);
   window.sampleBlock=count=>{
     const found=[];
     for(let i=0;i<count;i++){
        if(frame===0)reef.draw();
        else for(let n=0;n<hz/2;n++){
           w.render=n===hz/2-1?run:()=>{
             // The nudibranch repositions its antennae at close range.
             if(a.t>629&&a.t<670)w.doris.detail(w.camera,false);
           };
           now+=1000/hz;step(now);
        }
        w.render=run;
        const t=frame*.5;
        if(Math.abs(a.t-t)>.0002)throw Error('Clock '+a.t+' at '+t);
        const picture=w.renderer.domElement;
        const eye=a.pose.pos;
        const gap=w.reef.sandGap(eye.x,eye.y,eye.z),dist=w.reef.distance(eye.x,eye.y,eye.z);
        const name=frame;
        ctx.drawImage(picture,0,0,88,50);
        const pix=ctx.getImageData(0,0,88,50).data;
        let rgb='';
        for(let j=0;j<pix.length;j+=4)rgb+=String.fromCharCode(pix[j],pix[j+1],pix[j+2]);
        found.push({name,t,eye:eye.toArray(),target:a.pose.aim.toArray(),gap,dist,light:w.U.day.value,
          fading:w.U.dissolve.value,jpg:picture.toDataURL('image/jpeg',.892).split(',')[1],rgb:btoa(rgb)});
        frame++;
     }
     return found;
   };
   return {end:reef.end,version:reef.version,gpu:reef.gpu,hz};
 },o.hz||30));
 const seen=new Map(),n=data.end*2;
 fs.writeFileSync(dir+'/screen.rgb','');
 for(let i=0;i<n;i+=20){
    const batch=await p.evaluate(count=>sampleBlock(count),Math.min(20,n-i));
    for(let {jpg,rgb,...row} of batch){
       const bytes=Buffer.from(jpg,'base64'),h=createHash('sha256').update(bytes).digest('hex');
       if(seen.has(h))data.repeated.push([seen.get(h),row.t]);else seen.set(h,row.t);
       fs.writeFileSync(dir+'/frame-'+row.name+'.jpg',bytes);
       fs.appendFileSync(dir+'/screen.rgb',Buffer.from(rgb,'base64'));
       data.rows.push(row);data.frames++;
    }
    if(i%200===0){save();console.log(data.version,data.frames,n,new Date().toISOString())}
 }
 assert.equal(data.frames,n);assert.deepEqual(data.errors,[]);assert.deepEqual(data.repeated,[]);
 data.pass=true;console.log(data.frames,'individual exposures');
}finally{save();await b.close()}
