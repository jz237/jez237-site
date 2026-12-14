// Fixed-step capture of the unmodified WebGL canvas in the one-file edition.
// The only time source supplied to the scene is a synthetic 60 Hz frame clock.
// Music is mixed from the same full-length stereo Web Audio render in a second pass.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync,appendFileSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/video');
mkdirSync(dir,{recursive:true});
const W=1920,H=1080,scale=o.scale||2,F=60;
const end=o.short?600:1800;
const total=Math.round(F*(o.duration||end)),start=o.start||0,part=10;
assert(total>0&&start>=0&&total+F*start<=end*F&&total%(10*F)===0,'Choose a duration in ten-second steps within the chosen film.');
assert(scale===1||scale===2,'Choose scale 1 for 1080p or 2 for a downsampled 4K render.');
const file=resolve(o.file||'build/index.html');
const version=createHash('sha256').update(readFileSync(file)).digest('hex');
console.log('Source SHA-256',version);
const record=(...s)=>{const t=new Date().toISOString()+' '+s.join(' ');console.log(t);appendFileSync(dir+'/events.log',t+'\n')};
const driver=process.env.CHROME||'/usr/bin/google-chrome';
const browser=await chromium.launch({executablePath:driver,headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--mute-audio']});
const page=await browser.newPage({viewport:{width:W,height:H},deviceScaleFactor:scale,reducedMotion:'no-preference'});
const errors=[],samples=[];
page.on('pageerror',e=>{errors.push(e.message.slice(-414));record('error',errors.at(-1))});
page.on('console',m=>{if(['warning','error'].includes(m.type())&&errors.length<25){errors.push(m.text().slice(-414));record('console',errors.at(-1))}});
const began=Date.now();
const width=W*scale,height=H*scale;
let video,exit,writeError=false;
try{
 await page.addInitScript(()=>{
   let q=new Map(),k=0;
   window.requestAnimationFrame=fn=>{q.set(++k,fn);return k};
   window.cancelAnimationFrame=id=>q.delete(id);
   window.frameStep=ts=>{let a=q;q=new Map();for(const fn of a.values())fn(ts)};
 });
 await page.goto(pathToFileURL(file).href+'?t='+start+'&clean'+(o.short?'&cut=short':''),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.reef&&document.body.dataset.ready==='yes',null,{polling:100,timeout:40000});
 const config=await page.evaluate(({W,H,F,start,scale})=>{
   const app=reef.app,w=reef.engine;
   app.quality('high');
   let now=performance.now();
   const base=now;
   Object.defineProperty(window.performance,'now',{value:()=>now,configurable:true});
   reef.freeze(false);
   const canvas=document.getElementById('sea');
   const out=document.createElement('canvas');out.width=W;out.height=H;
   const cc=out.getContext('2d',{alpha:false,colorSpace:'srgb'});
   cc.imageSmoothingEnabled=true;cc.imageSmoothingQuality='low';
   window.emitFrame=(i,quality)=>{
     now=base+1000*i/F;
     frameStep(now);
     const expected=start+i/F;
     if(Math.abs(app.t-expected)>0.0002||app.mode!=='play'||!Number.isFinite(app.pose.pos.length())||!Number.isFinite(app.pose.fov)||canvas.width!==W*scale||canvas.height!==H*scale||document.body.dataset.ready!=='yes')throw new Error('Capture lost sync at '+i+': '+app.t+' '+app.mode);
     let src=canvas;
     if(scale!==1){cc.drawImage(canvas,0,0,W,H);src=out}
     const jpeg=src.toDataURL('image/jpeg',quality).split(',')[1];
     const info=i%F===0?[i,+app.t.toFixed(5),...app.pose.pos.toArray(),app.pose.fov,w.scale,Math.round(performance.memory.usedJSHeapSize/1048576)]:null;
     return {jpeg,info};
   };
   return {gpu:w.gpu,version:reef.version,end:reef.end,width:canvas.width,height:canvas.height,F,start,scale};
 },{W,H,F,start,scale});
 record('Source',JSON.stringify(config));
 assert.equal(config.end,end);assert.equal(config.width,width);assert.equal(config.height,height);assert(config.version);
 const args=['-y','-hide_banner','-loglevel','error','-nostats','-threads','4','-f','mjpeg','-framerate',String(F),'-i','pipe:0',
 '-an','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
 '-c:v','libx264','-preset',o.preset||'slow','-profile:v','high','-level:v','4.2','-crf',String(o.crf||19.7),'-threads','9','-maxrate',o.cap||'15M','-bufsize','33M',
 '-g','120','-keyint_min','24','-force_key_frames','expr:gte(t,n_forced*'+part+')','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
 '-f','segment','-segment_time',String(part),'-segment_format','mp4','-reset_timestamps','1',dir+'/part-%03d.mp4'];
 video=spawn('ffmpeg',args,{stdio:['pipe','ignore','pipe']});
 video.stderr.on('data',e=>appendFileSync(dir+'/encoder.log',e.toString()));
 video.stdin.on('error',e=>{writeError=true;record('pipe error',e.message)});
 exit=once(video,'close');
 const emitAt=options=>page.evaluate(([i,q])=>window.emitFrame(i,q),options);
 const mark=Date.now();
 const metadata={...config,F,start,W,H,finalSource:version,settings:o,errors,samples,frames:0};
 const quality=o.quality||.984;
 let lastBuf=null,duplicates=0;
 let pending=emitAt([0,quality]);
 const take=new Set((o.frames||[]).map(n=>Math.round(n*F)));
 for(let i=0;i<total;i++){
   const {jpeg,info}=await pending;
   if(i+1<total)pending=emitAt([i+1,quality]);
   const raw=Buffer.from(jpeg,'base64');assert(raw.length>4999&&raw[0]===255&&raw[1]===216);
   if(lastBuf&&lastBuf.equals(raw))duplicates++;
   lastBuf=raw;
   if(info)samples.push(info);
   if(i===0||i===total-1||take.has(i)||i%Math.round((o.every||10)*F)===0)writeFileSync(dir+'/frame-'+i+'.jpg',raw);
   assert(!writeError&&!errors.length);
   if(!video.stdin.write(raw))await once(video.stdin,'drain');
   if(i===0||(i+1)%(F*(o.interval||10))===0||i+1===total){
     const elapsed=(Date.now()-mark)/1e3;
     Object.assign(metadata,{frames:i+1,elapsed,fps:+((i+1)/elapsed).toFixed(2),duplicates,bytes:raw.length});
     writeFileSync(dir+'/stats.json',JSON.stringify(metadata,null,2));
     record('frames',i+1,'of',total,'seconds',elapsed.toFixed(1),'export fps',metadata.fps,'unchanged',duplicates);
   }
 }
 video.stdin.end();
 const [status]=await exit;
 assert.equal(status,0);
 assert.equal(errors.length,0);
 record('done',(Date.now()-began)*.001);
}finally{
 if(video?.stdin.writable)video.stdin.end();
 await browser.close();
}
