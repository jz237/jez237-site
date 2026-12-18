// Save actual, clean camera frames from the WebGL player.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const opt=JSON.parse(process.argv[2]||'{}');
const dest=resolve(opt.dir||'qa/Captures');fs.mkdirSync(dest,{recursive:true});
const list=JSON.parse(fs.readFileSync(opt.list||'qa/captures.json','utf8'));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const issues=[],rows=[];
try{
 const page=await browser.newPage({viewport:{width:opt.w||1680,height:opt.h||1050},deviceScaleFactor:1,reducedMotion:'no-preference'});
 page.on('pageerror',e=>issues.push(e.message));
 page.on('console',e=>{if(['warning','error'].includes(e.type()))issues.push(e.text().slice(-252))});
 await page.goto((opt.url||pathToFileURL(resolve(opt.file||'build/index.html')).href)+'?still&clean');
 await page.waitForSelector('[data-ready="yes"]',{timeout:30000});
 await page.evaluate(async()=>{await document.fonts.ready;reef.app.quality('high')});
 await page.waitForTimeout(980);
 for(const shot of list){
   const {time,name}=shot;
   const info=await page.evaluate(t=>{
     reef.seek(t);
     const w=reef.engine,c=w.renderer.domElement,p=reef.pose().pos,r=w.renderer.info.render;
     return {time:reef.app.t,width:c.width,height:c.height,eye:p.toArray(),calls:r.calls,faces:r.triangles,mode:document.body.className,version:reef.version};
   },time);
   assert.equal(info.time,time);assert(info.mode.includes('clean'));
   rows.push(info);
   await page.screenshot({path:dest+'/'+name+'.jpg',type:'jpeg',quality:opt.quality||97});
 }
 fs.writeFileSync(dest+'/frames.json',JSON.stringify({issues,rows},null,2));
 console.log(rows.length,'frames',rows[0].version,'errors',issues.length);assert.equal(issues.length,0);
}finally{await browser.close()}
