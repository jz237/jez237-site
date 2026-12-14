// Test the first presented frame of each automatic resolution change.
// Timestamps are synthetic. This tests presentation, not rendering speed.
import {chromium,firefox,webkit} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}'),dir=resolve(o.dir||'qa/scales');
const base=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const key=o.browser||'chromium',br={chromium,firefox,webkit}[key];
fs.mkdirSync(dir,{recursive:true});
const settings=key==='chromium'?{executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 args:['--enable-gpu','--use-angle=gl','--disable-dev-shm-usage','--ignore-gpu-blocklist','--mute-audio']}:
 key==='firefox'?{firefoxUserPrefs:{'media.volume_scale':'0.0','webgl.force-enabled':true,'gfx.webrender.all':true},
 env:{...process.env,MOZ_WEBRENDER:'1',MOZ_ENABLE_WAYLAND:'0'}}:{env:{...process.env,PULSE_SERVER:'none'}};
const browser=await br.launch({...settings,headless:true});
const report={engine:key,browser:browser.version(),warnings:[],errors:[],checks:[]};
try{
 const page=await browser.newPage({viewport:{width:896,height:560},deviceScaleFactor:1,reducedMotion:'no-preference'});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',e=>{if(['warning','error'].includes(e.type()))report.warnings.push(e.text().slice(0,240))});
 await page.addInitScript(()=>{
   let pending=new Map(),seq=0;
   window.requestAnimationFrame=fn=>{pending.set(++seq,fn);return seq};
   window.cancelAnimationFrame=id=>pending.delete(id);
   window.frameAt=now=>{const list=pending;pending=new Map();for(const fn of list.values())fn(now)};
 });
 await page.goto(base+'?t=1689.32&clean',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.reef&&document.body.dataset.ready==='yes',null,{polling:90,timeout:50000});
 Object.assign(report,await page.evaluate(()=>{
   const {app,engine:w}=reef,c=w.renderer.domElement;
   let now=performance.now();
   Object.defineProperty(performance,'now',{value:()=>now,configurable:true});
   // Twelve samples on one side of the quality threshold. A gap above
   // one second advances hysteresis without contributing to that average.
   const step=span=>{now+=span;frameAt(now)};
   const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   ctx.canvas.width=160;ctx.canvas.height=100;
   const scale=x=>+x.toFixed(3);
   const pix=()=>{
     ctx.clearRect(0,0,160,100);ctx.drawImage(c,0,0,160,100);
     const data=ctx.getImageData(0,0,160,100).data;
     let n=0,hi=0,lo=255;
     for(let i=0;i<data.length;i+=4){
       const v=Math.max(data[i],data[i+1],data[i+2]);
       n+=v;hi=Math.max(hi,v);lo=Math.min(lo,v);
     }
     return {mean:+(n/16000).toFixed(3),range:hi-lo};
   };
   const sample=(fall)=>{
     for(let j=0;j<12;j++)step(fall?40:1000/60);
     const a=scale(w.scale),before=pix();
     step(fall?4125:13125);
     const hit=pix(),b=scale(w.scale),t=app.t;
     const jpeg=c.toDataURL('image/jpeg',.92).split(',')[1];
     // Start the next sampling window with a fast frame. One 40 ms tail
     // would keep its p95 above the recovery threshold in this short test.
     step(1000/60);
     const after=pix();
     return {a,b,t,before,hit,after,jpeg};
   };
   window.probe=sample;
   window.sustained=()=>{
     const state=()=>({detail:w.conserve,scale:scale(w.scale),range:pix().range});
     app.quality('auto');
     const out=[];
     // A single pause cannot trip the very slow device fallback.
     for(let i=0;i<12;i++)step(1000/60);
     step(5300);out.push(state());
     for(let i=0;i<5;i++)step(725);
     out.push(state());
     for(let i=0;i<5;i++)step(725);
     out.push(state());
     // Simulate an extremely slow driver returning to a fast one.
     for(let i=0;i<5;i++)step(1100);
     out.push(state());
     for(let i=0;i<12;i++)step(1000/60);
     step(13250);out.push(state());
     app.quality('high');step(1000/60);out.push(state());
     return out;
   };
   return {version:reef.version,driver:reef.gpu};
 }));
 for(const fall of [true,true,true,false,false,false,false,false,false]){
   const row=await page.evaluate(k=>probe(k),fall);
   fs.writeFileSync(dir+'/change-'+report.checks.length+'.jpg',Buffer.from(row.jpeg,'base64'));delete row.jpeg;
   report.checks.push(row);
 }
 const fail=report.checks.filter((r,j)=>!(j<3?r.b<r.a:r.b>r.a)||r.hit.range<15||r.hit.mean<.28*Math.min(r.before.mean,r.after.mean));
 console.log(key,report.browser,report.version,report.driver,'scales',report.checks.map(x=>x.b),'mean signal',report.checks.map(x=>x.hit.mean),'failures',fail.length,'warnings',report.warnings.length,'issues',report.errors.length);
 report.failures=fail.length;
 assert.deepEqual(report.errors,[]);
 if(!o.baseline)assert(!fail.length,'A resolution transition did not present a complete frame.');
 if(o.baseline)assert(fail.length===9&&report.checks.every(x=>x.hit.range===0&&x.a!==x.b));
 if(!o.baseline){
   const slow=report.sustained=await page.evaluate(()=>sustained());
   assert.deepEqual(slow.map(x=>x.detail),[false,false,true,true,false,false]);
   assert.deepEqual(slow.map(x=>x.scale),[1,.64,.64,.64,.7,1]);
   assert(slow.every(x=>x.range>15));
   assert.deepEqual(report.errors,[]);
 }
 report.pass=!fail.length;
}finally{
 fs.writeFileSync(dir+'/results.json',JSON.stringify(report,null,2));
 await browser.close();
}
