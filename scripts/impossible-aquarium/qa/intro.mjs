import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}'),dir=o.dir||'qa/intro';
mkdirSync(dir,{recursive:true});
const file=pathToFileURL(resolve(o.file||'build/index.html')).href;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-dev-shm-usage','--mute-audio']});
try{
 const cases=o.cases||['intro','reduced','old','scriptless'];
 for(const name of cases){
   const small=name==='reduced';
   const p=await browser.newPage({viewport:small?{width:390,height:844}:{width:1104,height:690},offline:true,javaScriptEnabled:name!=='scriptless',hasTouch:small,isMobile:small,reducedMotion:small?'reduce':'no-preference'});
   const errors=[],cdp=await p.context().newCDPSession(p);
   const frames=[];let last=-200,begin;
   p.on('pageerror',e=>errors.push(e.message));
   cdp.on('Page.screencastFrame',async p=>{
    cdp.send('Page.screencastFrameAck',{sessionId:p.sessionId}).catch(()=>{});
    const at=p.metadata.timestamp*1000;
    if(!begin)begin=at;
    const ms=Math.round(at-begin);
    if(ms-last<166)return;
    last=ms;
    let filename=name+'-'+String(frames.length).padStart(2,'0')+'.jpg';
    writeFileSync(dir+'/'+filename,Buffer.from(p.data,'base64'));
    frames.push({ms,filename});
   });
   if(name==='old')await p.addInitScript(()=>{Uint8Array.fromBase64=undefined;window.createImageBitmap=undefined});
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1104,maxHeight:850,everyNthFrame:2});
   await p.goto(file+'?still&clean');
   let state;
   if(name==='scriptless'){
     await p.waitForSelector('noscript',{state:'visible',timeout:7000});
     await p.screenshot({path:dir+'/disabled.jpg'});
   }else{
     await p.waitForSelector('[data-ready=yes]',{timeout:40000});
     await p.waitForTimeout(930);
     state=await p.evaluate(()=>({time:performance.now(),version:reef.version,cover:getComputedStyle(document.getElementById('loading')).visibility,inert:document.querySelector('#layer').inert,animated:document.getAnimations().filter(a=>a.playState==='running').length,bitmap:Object.values(reef.engine.U.coats.value).map(x=>x.image.constructor.name)}));
     assert(!state.inert&&state.cover==='hidden');
   }
   await cdp.send('Page.stopScreencast');
   writeFileSync(dir+'/'+name+'.json',JSON.stringify({frames,state,errors},null,2));
   assert.deepEqual(errors,[]);
   console.log(name,state?.version,frames.length,frames.map(f=>f.ms).join(' '),state?.bitmap[1],state?.animated);
   await p.close();
 }
}finally{await browser.close()}
