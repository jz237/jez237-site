// Five minutes in one place. Music off, ambience enabled, every frame stationary.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/corner');fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--mute-audio']});
const page=await browser.newPage({viewport:{width:opts.width||1376,height:opts.height||860},deviceScaleFactor:1});
let issues=[];
const record=(line,detail='')=>{console.log(line,detail);fs.appendFileSync(dir+'/events.log',new Date().toISOString()+' '+line+' '+JSON.stringify(detail)+'\n')};
page.on('pageerror',err=>issues.push(err.message));page.on('console',msg=>{if(['error','warning'].includes(msg.type()))issues.push(msg.text().slice(-209))});
page.on('crash',()=>record('page crashed'));
try{
 const url=opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href;
 await page.goto(url+'?view=crown');
 await page.waitForSelector('[data-ready="yes"]',{timeout:30000});
 await page.locator('#config').click();await page.locator('#score').focus();await page.keyboard.press('Home');
 await page.keyboard.press('Escape');await page.keyboard.press('h');
 await page.waitForFunction(()=>reef.app.sound.space&&reef.app.sound.context.state==='running');
 await page.waitForTimeout(645);
 await page.evaluate(()=>{
   const w=reef.engine,a=reef.app,c=w.camera,s=w.visitors.shy;
   const pos=c.position.clone(),dir=c.getWorldDirection(pos.clone()),tmp=pos.clone();
   const sound=a.sound,an=sound.context.createAnalyser(),buf=new Float32Array(1024);an.fftSize=1024;sound.space.master.connect(an);
   window.corner={maxMove:0,maxTurn:0,frames:0,v:reef.version,gpu:reef.gpu,open:0,closed:0,cloud:0,fc:0,changed:0,bad:0,fps:[],samples:[],begin:null,seconds:0};
   const C=corner,fov=c.fov;let next=0,prev=0,last=false;
   function sample(ms){
     if(C.begin===null)C.begin=ms;
     const t=(ms-C.begin)*.001;
     C.seconds=t;
     const moved=c.position.distanceTo(pos),angle=dir.angleTo(c.getWorldDirection(tmp));
     C.maxMove=Math.max(C.maxMove,moved);C.maxTurn=Math.max(C.maxTurn,angle);
     C.frames++;if(prev)C.fps.push(ms-prev);prev=ms;
     if(c.fov!==fov||a.t!==158||sound.levels.score!==0||sound.levels.muted||!document.body.matches('.clean')||sound.context.state!=='running')C.bad++;
     if(s.crown.visible)C.open++;else C.closed++;
     if(s.cloud.group.visible)C.cloud++;
     if(last!==s.cloud.group.visible){if(!last)C.fc++;last=!last}
     if(t>=next){
       an.getFloatTimeDomainData(buf);
       let sum=0;for(let f of buf)sum+=f*f;
       const res=w.renderer.info.memory;
       C.samples.push([+t.toFixed(3),+s.still.toFixed(3),s.crown.visible?+s.crown.scale.y.toFixed(4):0,+s.cloud.group.visible,
        +Math.sqrt(sum/buf.length).toFixed(5),+(performance.memory.usedJSHeapSize/1048576).toFixed(1),res.geometries,res.textures,w.renderer.info.programs.length,w.scale]);
       next+=.5;
     }
     requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
 });
 let last=-50,ix=0;
 const sequence=[0,3,6,8,11,18,29,42,46,48,51,55,59,64,70,73,76,78,80,81,84,86,90,95,99,108,123,136,147,156,161,164,167,170,177,185,202,217,220,235,243,256,265,270,274,279,285,290,294,298,300];
 while(true){
   const [t,k]=await page.evaluate(()=>[corner.seconds,corner.samples.at(-1)]);
   if(t-last>=20){record('elapsed',k);last=t}
   if(ix<sequence.length&&t>=sequence[ix]){
     const mark=sequence[ix++];await page.screenshot({path:dir+'/frame-'+mark+'.jpg',type:'jpeg',quality:94});
   }else if(t>(opts.duration||300))break;
   await page.waitForTimeout(230);
 }
 const data=await page.evaluate(()=>{
    const a=corner.fps.sort((a,b)=>a-b),q=k=>+a[Math.min(a.length-1,Math.floor(k*a.length))].toFixed(1);
    const {fps,...rest}=corner;
    const values=i=>corner.samples.map(r=>r[i]);
    const span=i=>[Math.min(...values(i)),Math.max(...values(i))];
    return {...rest,meanFPS:+(fps.length/corner.seconds).toFixed(2),ms:[q(.5),q(.95),q(.99),q(1)],rms:span(4),heap:span(5),geometries:span(6),textures:span(7),programs:span(8)};
 });
 const {samples,...summary}=data;record('end',summary);
 fs.writeFileSync(dir+'/corner.json',JSON.stringify({...data,issues,browser:browser.version()},null,2));
 assert(data.maxMove<.000001&&data.maxTurn<.000001&&data.bad===0);
 assert(data.rms[1]>.001);assert.equal(issues.length,0);
 if(!opts.duration){assert(data.fc>=3&&data.cloud>0&&data.closed>0&&data.open>0&&data.seconds>=300)}
}finally{await browser.close()}
