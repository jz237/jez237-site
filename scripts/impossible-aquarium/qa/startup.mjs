// Look for work on the first input and the first frames of sound.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/start');fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const rows=[];
try{
 for(const mode of (opts.cases||['normal','mute','normal'])){
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    page.on('pageerror',e=>console.log('Page error',e.message));
    await page.goto(opts.url||pathToFileURL(resolve(opts.file||'build/index.html')).href);
    await page.waitForSelector('[data-ready="yes"]');
    await page.waitForTimeout(1150);
    if(mode==='mute')await page.locator('#sound').click();
    await page.evaluate(mode=>{
      let start,click=0,now=()=>performance.now();
      const rows=window.rec={events:[],frames:[],long:[],mode,code:reef.version};
      const log=(k,t)=>{if(start&&now()-start<1600)rows.events.push([k,+(t-start).toFixed(1),+(now()-t).toFixed(1)])};
      for(const evt of ['click','pointerdown','pointerup']){
         window.addEventListener(evt,()=>{if(!start)start=now();click=now()},true);
         window.addEventListener(evt,()=>log(evt,click));
      }
      const before=AudioContext;
      window.AudioContext=class Observed extends before{
        constructor(...a){let t=now();super(...a);log('context',t);this.addEventListener('statechange',()=>log('audio '+this.state,now()))}
        createPeriodicWave(...a){let t=now(),w=super.createPeriodicWave(...a);log('periodic',t);return w}
        createBuffer(...a){let t=now(),b=super.createBuffer(...a);log('buffer',t);return b}
      };
      const proto=ConvolverNode.prototype,d=Object.getOwnPropertyDescriptor(proto,'buffer');
      Object.defineProperty(proto,'buffer',{...d,set(v){const t=now();d.set.call(this,v);log('convolver',t)}});
      const a=reef.app,w=reef.engine;
      for(let [owner,k] of [[w,'render'],[w.life,'update'],[a.sound,'start'],[a.sound,'step'],[a.ui,'update']]){
        const old=owner[k];let n=0;
        owner[k]=(...args)=>{let t=now();let value=old(...args);if(start&&(n++<5||now()-t>3))log(k,t);return value};
      }
      new PerformanceObserver(L=>{
        for(let {startTime,duration} of L.getEntries())if(start)rows.long.push([+(startTime-start).toFixed(2),+duration.toFixed(2)]);
      }).observe({entryTypes:['longtask']});
      let prev=0;
      function frame(t){
        if(start&&t-start<1700)rows.frames.push([+(t-start).toFixed(2),+(t-prev).toFixed(2),+a.t.toFixed(3),+(now()-t).toFixed(2),a.sound.context?.state]);
        prev=t;if(!start||t-start<2000)requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },mode);
    await page.locator('#watch').click();if(mode!=='ui')await page.keyboard.press('h');
    await page.waitForTimeout(1940);
    const info=await page.evaluate(()=>rec);rows.push(info);
    console.log(mode,'long tasks',info.long,'frame peaks',info.frames.filter(f=>f[1]>23).slice(0,6),'work',info.events.filter(e=>e[2]>2));
    fs.writeFileSync(dir+'/timings.json',JSON.stringify(rows,null,2));await page.close();
 }
}finally{await browser.close()}
