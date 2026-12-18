// Check the moving geometry against the actual light map. Read back
// depth-weighted skin and fin coverage at two resolutions, across two
// mouthfuls, including a turn of the sun and a return to a distant view.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
const o=JSON.parse(process.argv[2]||'{}'),dir=o.dir||'qa/penumbra';
mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),results:[],errors:[]};
try{
 for(const touch of [false,true]){
   const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1104,height:690},hasTouch:touch,isMobile:touch});
   p.on('pageerror',e=>log.errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,1350))});
   await p.goto(url+'?still&clean&view=goby');
   await p.waitForSelector('[data-ready=yes]',{timeout:40000});
   const state=await p.evaluate(async({touch,o})=>{
     const {engine:w,app,version}=reef;
     const map=w.localShade.map,s=map.width;
     const N=o.samples||129,bytes=new Uint8Array(s*s*4);
     const f=w.life.goby,pt=f.p.clone();
     let bodyMin=1,bodyMax=0,finMin=1,finMax=0,open=0,shadowMin=0,shadowMax=0;
     let solidPoints=0,probes=0,bad=0,boundary=0,chipMax=0,coarse=0,near=0,warm=false;
     const jobs=w.renderer.info.programs.length;
     const camera=app.pose.pos.clone().sub(f.p).applyQuaternion(f.q.clone().invert());
     const rows=[],pos=f.p.clone();
     for(let i=0;i<N;i++){
       if(i%9===0)await new Promise(r=>requestAnimationFrame(r));
       const t=154.41+i*.043;
       reef.seek(t);
       if(i>=N-10){app.sky.use('set',i%2===0?555:981,true);app.sky.apply()}
       pos.copy(camera).applyQuaternion(f.q).add(f.p);
       w.view({pos,aim:f.p,fov:42});
       w.sift();w.render();
       if(w.U.sandStrength.value===1)near++;
       if(w.renderer.info.programs.length!==jobs)warm=true;
       w.renderer.readRenderTargetPixels(map,0,0,s,s,bytes);
       let body=0,fin=0,mask=0,edge=0;
       for(let j=0;j<s*s;j++){
         const off=4*j;
         const r=bytes[off],g=bytes[off+1],b=bytes[off+2],a=bytes[off+3];
         if(!r&&!b)continue;
         if(j<s||j>=s*(s-1)||j%s===0||j%s===s-1)edge++;
         if(r>0){
           body++;
           if(g<.16*r||g>.84*r)bad++;
         }
         if(b>0&&!r){
           fin++;mask+=b/255;
           if(a>b+1||a===0)bad++;
         }
       }
       boundary+=edge;
       for(let j=0;j<10;j++){
         pt.set(-.061+j*.048,0,0).multiplyScalar(f.size).applyQuaternion(f.q).add(f.p).applyMatrix4(w.U.sandSun.value);
         const u=Math.floor((pt.x*.5+.5)*s),v=Math.floor((pt.y*.5+.5)*s);
         probes++;if(bytes[4*(v*s+u)]>248)solidPoints++;
       }
       const chips=w.sift.grains.count,fine=w.sift.cloud.geometry.drawRange.count;
       coarse+=chips;open+=fine;
       chipMax=Math.max(chipMax,fine);
       body/=s*s;fin/=s*s;
       bodyMin=Math.min(body,bodyMin);bodyMax=Math.max(body,bodyMax);
       finMin=Math.min(fin,finMin);finMax=Math.max(fin,finMax);
       mask/=s*s;shadowMax=Math.max(shadowMax,mask);shadowMin=i?Math.min(shadowMin,mask):mask;
       rows.push([t,body,fin,mask,chips,fine]);
     }
     reef.seek(18.6);w.render();
     const distant=w.U.sandStrength.value===0&&!w.sift.grains.visible&&!w.sift.cloud.visible;
     return {version,touch,s,N,bodyMin,bodyMax,finMin,finMax,bad,boundary,shadowMin,shadowMax,solidPoints,probes,coarse,open,chipMax,near,jobs,warm,distant,rows};
   },{o,touch});
   log.results.push(state);
   const {rows,...report}=state;console.log(report);
   assert(state.s===(touch?256:512));
   assert(!log.errors.length&&!state.bad&&!state.boundary&&state.distant&&state.near===state.N);
   assert(state.solidPoints===state.probes&&state.finMin>.002&&state.bodyMin>.016&&state.coarse>0&&state.open>0);
   assert(state.shadowMax-state.shadowMin>.00005&&!state.warm);
   await p.close();
 }
 log.pass=true;
}finally{writeFileSync(dir+'/results.json',JSON.stringify(log,null,1));await b.close()}
