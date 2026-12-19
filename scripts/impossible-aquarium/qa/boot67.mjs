import fs from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
const o=JSON.parse(process.argv[2]),rows=[],errors=[];fs.mkdirSync(o.dir,{recursive:true});
const dir=o.dir;
// Record only CPU time and throttle counters for the benchmark.
let ticker,stream
if(o.cpu){
 let dirName='/sys/fs/cgroup'+fs.readFileSync('/proc/self/cgroup','utf8').trim().split(':').pop()
 while(dirName.startsWith('/sys/fs/cgroup/')){
   if(fs.existsSync(dirName+'/cpu.max')&&!fs.readFileSync(dirName+'/cpu.max','utf8').startsWith('max'))break;
   dirName=path.resolve(dirName,'..')
 }
 if(!fs.existsSync(dirName+'/cpu.max'))throw Error('A Linux CPU limit was not found')
 console.log('CPU group budget and period in microseconds',fs.readFileSync(dirName+'/cpu.max','utf8').trim())
 stream=fs.createWriteStream(dir+'/quota.tsv')
 const record=()=>{
  const m=Object.fromEntries(fs.readFileSync(dirName+'/cpu.stat','utf8').trim().split('\n').map(x=>x.split(' ')));
  stream.write([Date.now()/1000,m.nr_throttled,m.throttled_usec,m.usage_usec].join(' ')+'\n')
 }
 record();ticker=setInterval(record,250);ticker.unref()
}

const cached=new Map(),sv=createServer((req,res)=>{
 const file=path.basename(req.url.split('?')[0])||'index.html';
 let b=cached.get(file);if(!b){res.writeHead(404);res.end();return}
 res.writeHead(200,b[0]);res.end(b[1]);
});
if(o.site){
 for(const f of fs.readdirSync(o.site,{recursive:true})){
   if(f.startsWith('load/reef-')&&!fs.readFileSync(o.site+'/index.html','utf8').includes(f))continue;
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
p.on('console',m=>{if(m.text().includes('GL_INVALID')||m.text().includes('VALIDATE_STATUS false'))errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,350))});
p.on('worker',w=>console.log('Worker started'));
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
const c=await p.context().newCDPSession(p);await c.send('Network.enable');
await p.addInitScript(()=>{
 window.loads=[];
 const native=Worker.prototype.postMessage;
 Worker.prototype.postMessage=function(d,...args){
   const k=d?.section;
   if(k){
     const start=Math.round(performance.now());
     this.addEventListener('message',e=>window.loads.push([k,start,Math.round(performance.now()),!!e.data?.cached]),{once:true})
   }
   return native.call(this,d,...args)
 };
 let w=new MutationObserver(()=>{if(document.body?.dataset.ready==='yes'){window.tReady=performance.now();w.disconnect()}});
 w.observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready']});
 window.longs=[];new PerformanceObserver(l=>window.longs.push(...l.getEntries().map(r=>Math.round(r.duration)))).observe({type:'longtask'});
});
for(let mode of (o.steps||['cold','warm','cold','warm'])){
 if(mode!=='warm')await c.send('Network.clearBrowserCache');
 await c.send('Network.emulateNetworkConditions',{offline:false,latency:mode==='slow'?60:0,downloadThroughput:mode==='slow'?2500000:-1,uploadThroughput:-1});
 await p.goto(o.url+(o.query||''),{waitUntil:'commit',timeout:40000});await p.waitForFunction(()=>!!window.tReady||document.body?.dataset.error,undefined,{timeout:260000});
 if(await p.evaluate(()=>!!document.body.dataset.error))throw Error(await p.locator('#notice').innerText());
 await p.waitForTimeout(400);
 let d=await p.evaluate(()=>{
 let [n]=performance.getEntriesByType('navigation'),all=[n,...performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin))],sum=k=>all.reduce((v,e)=>v+e[k],0);
 return {epoch:performance.timeOrigin,loads:window.loads,threads:navigator.hardwareConcurrency,source:reef.engine.modelSource,bed:reef.engine.bedSamples,edge:reef.engine.edgeStream,milestones:reef.milestones,programs:reef.engine.renderer.info.programs.length,downloads:all.map(r=>[r.name.split("/").pop(),r.transferSize,Math.round(r.startTime),Math.round(r.responseEnd)]),worker:!!reef.engine.settlerWorker,settlers:!!reef.engine.settlersCache,rock:!!reef.engine.rockCache,coral:!!reef.engine.coralCache,version:reef.version,ready:Math.round(tReady),firstPaint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),html:Math.round(n.responseEnd),htmlBytes:n.encodedBodySize,bytes:sum('transferSize'),big:Math.max(...longs),req:all.length,external:all.filter(e=>e.transferSize>0).map(e=>[e.name.split('/').pop(),e.transferSize]),gpu:reef.gpu}
 });d.mode=mode;rows.push(d);console.log(mode,d.version,d.rock,d.coral,d.settlers,d.ready,d.firstPaint,d.html,d.bytes,d.big,d.req);fs.writeFileSync(o.dir+'/results.json',JSON.stringify({rows,errors},null,2));
}
assert(!errors.length)
}finally{clearInterval(ticker);stream?.end();await b.close();sv.close()}
