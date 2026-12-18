// Use the real controls to reach every chapter in both running times.
// Follow links from disk too, where a relative query must preserve index.html.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const o=JSON.parse(process.argv[2]||'{}');
const dir=o.dir||'qa/cuts';
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--mute-audio']});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const log={version:'',browser:b.version(),runs:[],issues:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const viewports=o.sizes||[[1366,768],[677,1114],[393,852],[320,545],[740,360],[1024,512],[1744,992]];
try{
 const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true,reducedMotion:o.reduced?'reduce':'no-preference'});
 const $=sel=>p.locator('#'+sel);
 const shot=async name=>p.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:92});
 p.on('pageerror',e=>log.issues.push(e.message));
 p.on('console',m=>{if(m.type()==='error')log.issues.push(m.text().slice(0,520))});
 const ready=async()=>{
   await p.waitForSelector('[data-ready=yes]',{timeout:50000});
   log.version=await p.evaluate(()=>reef.version);
 };
 const open=async()=>{
   if(!await $('chapters').isVisible()){
     await p.evaluate(()=>reef.app.wake());
     await $('acts').click({timeout:5000});
   }
   await $('chapters').waitFor({state:'visible',timeout:3000});
 };
 await p.goto(url,{waitUntil:'domcontentloaded'});
 for(const n of [30,10]){
   await ready();
   const d=n*60;
   const study={minutes:n,sizes:[],jumps:[]};
   log.runs.push(study);
   const details=await p.evaluate(()=>({end:reef.end,chapters:reef.chapters,feature:reef.feature,max:+document.getElementById('seek').max}));
   study.details=details;
   assert.equal(details.max,d);assert.equal(details.end,d);assert.equal(details.feature,n===30);
   assert.equal(await $('length').innerText(),n+':00');
   assert.equal(await $('chapterList button').count(),n===30?18:8);
   await $('watch').click();
   await p.waitForFunction(()=>reef.app.t>.71);
   await open();await p.waitForTimeout(300);
   assert.equal(await $('lengths [aria-current=true]').getAttribute('data-min'),String(n));
   for(const [width,height] of viewports){
     await p.setViewportSize({width,height});
     await p.waitForTimeout(234);
     const data=await p.evaluate(()=>{
       const box=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
       const q=sel=>document.querySelector(sel);
       const h=q('#chapters');
       const wide=Array.from(h.querySelectorAll('a,button,button span')).filter(b=>b.offsetWidth>0&&b.scrollWidth-b.clientWidth>1);
       return {panel:box(h),bar:box(q('#lengths')),content:[h.scrollWidth,h.scrollHeight],tall:h.scrollHeight-h.clientHeight,
         frame:[innerWidth,innerHeight],scroll:h.scrollWidth-h.clientWidth,documentWidth:document.documentElement.scrollWidth,
         wide:wide.map(e=>e.innerText)};
     });
     study.sizes.push(data);save();
     await shot('panel-'+n+'-'+width);
   }
   await p.setViewportSize({width:677,height:1114});
   for(let i=0;i<details.chapters.length;i++){
     if(o.brief&&i>0&&i!==details.chapters.length-1)continue;
     await open();
     const [at,name]=details.chapters[i];
     const item=$('chapterList button').nth(i);
     await item.scrollIntoViewIfNeeded();await item.click();
     await p.waitForFunction(at=>reef.app.t>=at+.136&&reef.app.t<at+3&&reef.app.mode==='play',at,{timeout:4000});
     const [t,e,label,now]=await p.evaluate(()=>[reef.app.t,reef.app.e,document.getElementById('chapter').innerText,
       document.querySelector('#chapterList [aria-current=true] span')?.innerText]);
     study.jumps.push({at,t,e,name,label,now});save();
     assert.equal(now.toLowerCase(),name.toLowerCase());assert(t-at<2);
     assert.deepEqual(log.issues,[]);
   }
   await p.evaluate(()=>reef.app.jump(reef.end-.52));
   await p.waitForFunction(()=>reef.app.mode==='free'&&reef.app.t===reef.end,null,{timeout:4500});
   study.free=true;save();
   await p.keyboard.press('Space');
   await p.waitForFunction(()=>reef.app.mode==='play'&&reef.app.t<2,null,{timeout:4500});
   study.replay=true;
   await open();
   const choice=$('lengths a[href]');
   const target=(n===30?10:30);
   assert.equal(await choice.getAttribute('data-min'),String(target));
   await choice.click();await p.waitForURL('**/*?cut='+(target===30?'full':'short'),{timeout:38000});
   save();
 }
 await ready();
 assert.equal(await p.evaluate(()=>reef.end),1800);
 assert.deepEqual(log.issues,[]);
 log.pass=true;console.log(log.version,log.runs.map(v=>[v.minutes,v.jumps.length,v.sizes.length,v.free,v.replay]));
}finally{save();await b.close()}
