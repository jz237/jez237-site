import fs from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
const o=JSON.parse(process.argv[2]),rows=[],errors=[];fs.mkdirSync(o.dir,{recursive:true});
const cached=new Map(),sv=createServer((req,res)=>{
 const file=path.basename(req.url.split('?')[0])||'index.html';
 let b=cached.get(file);if(!b){res.writeHead(404);res.end();return}
 res.writeHead(200,b[0]);res.end(b[1]);
});
if(o.site){
 for(const f of fs.readdirSync(o.site,{recursive:true})){
   if(!fs.statSync(o.site+'/'+f).isFile())continue;
   let b=fs.readFileSync(o.site+'/'+f),ext=f.split('.').pop(),hdr={'Content-Type':({js:'application/javascript',html:'text/html',woff2:'font/woff2',webp:'image/webp'})[ext]||'application/octet-stream','Cache-Control':ext==='html'?'no-cache':'public, max-age=3600'};
   if(['js','html'].includes(ext)){b=gzipSync(b);hdr['Content-Encoding']='gzip'}
   cached.set(path.basename(f),[hdr,b]);
 }
 await new Promise(r=>sv.listen(0,'127.0.0.1',r));
 o.url='http://127.0.0.1:'+sv.address().port+'/';
}
const b=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
try{
const p=await b.newPage({viewport:o.viewport||{width:1440,height:900},hasTouch:!!o.touch,isMobile:!!o.touch});
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,185))});
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,350))});
p.on('worker',w=>console.log('Worker started'));
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
const c=await p.context().newCDPSession(p);await c.send('Network.enable');
await p.addInitScript(()=>{
 let w=new MutationObserver(()=>{if(document.body?.dataset.ready==='yes'){window.tReady=performance.now();w.disconnect()}});
 w.observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready']});
 window.longs=[];new PerformanceObserver(l=>window.longs.push(...l.getEntries().map(r=>Math.round(r.duration)))).observe({type:'longtask'});
});
for(let mode of (o.steps||['cold','warm','cold','warm'])){
 if(!['warm','return'].includes(mode))await c.send('Network.clearBrowserCache');
 await c.send('Network.emulateNetworkConditions',{offline:false,latency:mode==='slow'?60:0,downloadThroughput:mode==='slow'?2500000:-1,uploadThroughput:-1});
 await p.goto(o.url,{waitUntil:'commit',timeout:40000});if(!rows.length){await p.waitForTimeout(660);await p.screenshot({path:o.dir+'/early.png'})} await p.waitForFunction(()=>!!window.tReady||document.body?.dataset.error,undefined,{timeout:150000});
 if(await p.evaluate(()=>!!document.body.dataset.error))throw Error(await p.locator('#notice').innerText());
 await p.waitForTimeout(400);
 console.log('keys',await p.evaluate(()=>new Promise(resolve=>{let db=indexedDB.open('impossible-aquarium-mesh');db.onsuccess=()=>{if(!db.result.objectStoreNames.length)return resolve([]);const request=db.result.transaction('reef').objectStore('reef').getAllKeys();request.onsuccess=()=>resolve(request.result.filter(x=>x[1]===0))}})));
 await p.screenshot({path:o.dir+'/'+mode+'.png'});let d=await p.evaluate(()=>{
 let [n]=performance.getEntriesByType('navigation'),all=[n,...performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin))],sum=k=>all.reduce((v,e)=>v+e[k],0);
 return {rock:!!reef.engine.rockCache,coral:!!reef.engine.coralCache,version:reef.version,ready:Math.round(tReady),firstPaint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),html:Math.round(n.responseEnd),htmlBytes:n.encodedBodySize,bytes:sum('transferSize'),big:Math.max(...longs),req:all.length,external:all.filter(e=>e.transferSize>0).map(e=>[e.name.split('/').pop(),e.transferSize]),gpu:reef.gpu}
 });d.mode=mode;rows.push(d);console.log(mode,d.version,d.rock,d.coral,d.ready,d.firstPaint,d.html,d.bytes,d.big,d.req);fs.writeFileSync(o.dir+'/results.json',JSON.stringify({rows,errors},null,2));
}
assert(!errors.length)
}finally{await b.close();sv.close()}
