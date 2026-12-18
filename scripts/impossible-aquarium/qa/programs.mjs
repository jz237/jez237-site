// Locate GPU programs created during playback and identify the visible materials.
// A program without a mapped material can belong to a pass such as the shadow map.
// Use journey.mjs for real-time frame measurements. This file seeks between cues.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/programs');
const root=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const issues=[];
try {
 const viewport={width:1920,height:1080};
 const page=await browser.newPage({viewport});
 page.on('pageerror',err=>issues.push(err.message));
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')issues.push(m.text().slice(-164))});
 await page.goto(root);await page.waitForSelector('[data-ready="yes"]',{timeout:30000});
 const [version,gpu]=await page.evaluate(()=>[reef.version,reef.gpu]);
 const {report,times}=await page.evaluate(()=>{
  const w=reef.engine,r=w.renderer,known=new Set(),results=[];
  function check(t,duration){
    const programs=r.info.programs.filter(p=>!known.has(p.id));
    if(!programs.length)return;
    for(const p of programs){
      let mats=new Map();
      known.add(p.id);
      w.scene.traverse(obj=>{
        const m=obj.material;
        if(!m)return;
        const ps=r.properties.get(m).programs;
        if(ps&&Array.from(ps.values()).includes(p)){
           if(mats.has(m.id))mats.get(m.id).count++;
           else mats.set(m.id,{name:obj.name||obj.parent?.name||obj.type,side:m.side,material:m.id,type:m.type,count:1,attributes:Object.keys(obj.geometry.attributes)});
        }
      });
      results.push({id:p.id,at:t,seekMS:duration,name:p.name,signature:p.cacheKey.slice(0,164),materials:[...mats.values()]});
    }
  }
  check(-1,0);
  const original=[0,.1,15,50,80,97,99.7,101,102.5,102.75,102.85,103,105,108,130,144,145.5,146,150,157,158.5,159,167,187,200,219,225,235,245,255,281,305,324,342,365,392,398,408,408.6,433,447,465,510,530,547,550.86,561,581,585,590,599];
  // A cut starts in the previous shot. Give the new camera a second to settle.
  const marks=reef.cuts.map(t=>Math.min(reef.end-1/60,t+1));
  const times=[...new Set(original.map(reef.runningTime).concat(marks))].sort((a,b)=>a-b);
  for(const t of times){
   const a=performance.now();
   reef.seek(t);
   check(t,+(performance.now()-a).toFixed(1));
  }
  return {report:results,times};
 });
 const initial=report.filter(p=>p.at===-1).length;
 console.log('Renderer',gpu,'Player',version);
 console.log('Startup programs',initial,'Total programs',report.length);
 for(const p of report){
  if(p.at<0)continue;
  const names=p.materials.map(m=>m.name).slice(0,5);
  console.log('Film second',p.at,'Program',p.id,names.join(', ')||'(render pass)');
 }
 writeFileSync(dir+'/shaders.json',JSON.stringify({version,gpu,initial,times,report,issues},null,2));
 assert.equal(issues.length,0,JSON.stringify(issues));
}finally{await browser.close()}
