// Smoke test a file with no network, WebGL loss and recovery, and the fallback.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const opts=JSON.parse(process.argv[2]||'{}');
const dir=resolve(opts.dir||'qa/offline');fs.mkdirSync(dir,{recursive:true});
const url=pathToFileURL(resolve(opts.file||'build/index.html')).href;
const report={};let phase='initial';
for(let software of [false,true]){
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:software?['--disable-webgl','--mute-audio']:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:1068,height:663},offline:true,acceptDownloads:true});
  const network=[],errors=[];
  page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))network.push(r.url())});
  page.on('pageerror',e=>errors.push([phase,e.message]));
  await page.goto(url);
  const wait=()=>page.waitForSelector('[data-ready="yes"]',{timeout:24000});
  if(software){
    await page.waitForSelector('[data-error="true"]',{timeout:7000});
    const message=await page.locator('#notice').innerText();
    report.fallback={message,network,errors};
    assert(/WebGL 2/i.test(message)&&!network.length&&!errors.length);
    assert(await page.locator('#reload').isVisible()&&await page.locator('#layer').evaluate(layer=>layer.inert));
    await page.screenshot({path:dir+'/fallback.jpg',quality:91,type:'jpeg'});
  }else{
    await wait();
    await page.evaluate(()=>document.fonts.ready);
    const before=await page.evaluate(()=>({state:navigator.onLine,version:reef.version,fonts:Array.from(document.fonts,f=>[f.family,f.status]),gpu:reef.gpu}));
    assert(!before.state&&before.fonts.every(e=>e[1]==='loaded'));
    await page.waitForTimeout(850);
    await page.screenshot({path:dir+'/offline.jpg',quality:93,type:'jpeg'});
    await page.locator('#watch').click();await page.keyboard.press('5');await page.waitForTimeout(1480);
    const started=await page.evaluate(()=>[reef.app.t,reef.app.mode,reef.app.sound.context.state]);
    assert(started[0]>=301&&started[1]==='play'&&started[2]==='running');
    const hidden=await page.evaluate(()=>{
      window.recovery=reef.engine.renderer.getContext().getExtension('WEBGL_lose_context');
      return !!window.recovery;
    });
    phase='lost';
    let reset=false,restored='n/a';
    if(hidden){
      await page.evaluate(()=>window.recovery.loseContext());
      await page.waitForSelector('[data-error="true"]',{timeout:7500});
      await page.waitForTimeout(620);
      const msg=await page.locator('#notice').innerText();assert(/lost/i.test(msg));
      const next=page.waitForNavigation({timeout:18000,waitUntil:'domcontentloaded'});
      await page.evaluate(()=>window.recovery.restoreContext());await next;
      phase='restored';await wait();
      await page.waitForTimeout(880);
      await page.locator('#enter').click();await page.waitForTimeout(950);
      restored=await page.evaluate(()=>[reef.version,reef.app.mode,reef.app.sound.context?.state]);
      reset=restored[0]===before.version&&restored[1]==='free'&&restored[2]==='running';
      assert(reset);
    }
    report.offline={before,started,recovered:reset,restored,network,errors};
    assert(!network.length&&errors.every(x=>x[0]==='lost'));
  }
  console.log(report);
  fs.writeFileSync(dir+'/offline.json',JSON.stringify(report,null,2));
 }finally{await browser.close()}
}
