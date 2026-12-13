// Move the projected flagella across the sensor by one eighth of a
// pixel per frame. Isolate them over black to measure how much their
// light changes as they pass between pixels. Also sample the living
// background with and without the glass shell for a transmission check.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}'),dir=o.dir||'qa/antennae';
fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),results:[],errors:[]};
try{
 for(const touch of o.devices||[false,true]){
   const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1312,height:820},hasTouch:touch,isMobile:touch});
   p.on('pageerror',e=>log.errors.push(e.message));
   p.on('console',c=>{if(c.type()==='error'||/INVALID_|feedback loop/i.test(c.text()))log.errors.push(c.text().slice(0,500))});
   await p.goto(url+'?still&view=glass&clean',{timeout:58000});
   await p.waitForSelector('[data-ready=yes]',{timeout:44000});
   const result=await p.evaluate(async({touch,o})=>{
     const w=reef.engine,view=w.camera,r=w.renderer,gl=r.getContext();
     const detail={touch,version:reef.version,sets:[],transmission:[]};
     if(w.through){
       const through=w.through;
       for(const t of [271.1,273.62,274.19,276.43,279.172,307,98.1]){
         reef.seek(t);w.render();
         const {throughGain}=w.station.tenant.bodyMat.uniforms;
         const gain=throughGain.value,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
         const a=new Uint8Array(W*H*4),b=new Uint8Array(a.length);
         gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);
         w.through=()=>null;w.render();
         gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);
         w.through=through;
         let changed=0,power=0,peak=0,total=0;
         for(let k=0;k<a.length;k+=4){
           const amount=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]));
           if(amount>1)changed++;
           power+=amount;peak=Math.max(amount,peak);total++;
         }
         detail.transmission.push({t,gain,changed,power,peak,total});
       }
     }
     const target=w.localShade.map.clone();
     target.texture.generateMipmaps=false;target.texture.minFilter=target.texture.magFilter;
     const W=642,H=402;
     target.setSize(W,H);
     const eyes=w.U.eyeSize.value;
     const save=eyes.clone();
     view.aspect=W/H;
     for(const [who,second] of [['cleaner',189.414],['tenant',273.47]]){
       reef.seek(second);
       const f=w.station[who],filaments=f.root.getObjectByName('Flagella');
       const point=xyz=>f.p.clone().fromArray(xyz).multiplyScalar(f.root.scale.x).applyQuaternion(f.q).add(f.p);
       const xy=point([.991,.123,0]);
       view.up.set(0,1,0).applyQuaternion(f.q);
       for(const range of [.762,1.58,2.78]){
         const thickness=new Uint8Array(W*H*4);
         const history=Array.from({length:3},()=>new Uint8Array(W*H));
         const from=point([1.071,.24,range]);
         view.aspect=W/H;w.view({pos:from,aim:xy,iris:0,fov:41});
         f.root.updateMatrixWorld();
         eyes.set(W,H);
         const energy=[],max=[];
         let reversals=0,abrupt=0,stepSum=0,flips=0,mass=0,samples=0;
         for(let j=0;j<65;j++){
           view.projectionMatrix.elements[9]=(j-32)*.25/H;
           r.setRenderTarget(target);r.render(filaments,view);
           r.readRenderTargetPixels(target,0,0,W,H,thickness);
           let e=0,power=0;
           const a=history[j%3],b=history[(j+2)%3],c=history[(j+1)%3];
           for(let y=8;y<H-8;y++)for(let x=8;x<W-8;x++){
             const i=x+W*y,k=4*i;
             a[i]=Math.round((thickness[k]+thickness[k+1]+thickness[k+2])/3);
             if(!a[i]&&!b[i]&&!c[i])continue;
             e+=a[i];
             power=Math.max(power,a[i]);
             if(j<2)continue;
             const change=a[i]-b[i],prior=b[i]-c[i];
             if(change*prior<0){
               reversals+=Math.min(Math.abs(prior),Math.abs(change));
               if(Math.abs(prior)>24&&Math.abs(change)>24)flips++;
             }
             if(Math.abs(change)>95)abrupt++;
             stepSum+=Math.abs(change);mass+=a[i];samples++;
           }
           energy.push(e);max.push(power);
         }
         r.setRenderTarget(null);
         const mean=energy.reduce((a,b)=>a+b,0)/energy.length;
         const cv=Math.sqrt(energy.map(e=>(e-mean)**2).reduce((a,b)=>a+b,0)/energy.length)/mean;
         detail.sets.push({who,range,mean,cv,peak:Math.max(...max),power:stepSum/mass,reversals:reversals/mass,
           abrupt:abrupt/samples,flips:flips/samples,samples});
       }
       eyes.copy(save);
     }
     target.dispose();
     detail.gl=gl.getError();
     return detail;
   },{touch,o});
   log.results.push(result);
   console.log('touch',touch,result.sets.map(s=>[s.who,s.range,Math.round(s.mean),...['cv','power','abrupt','reversals'].map(k=>+s[k].toFixed(5))]));
   console.log('transmission',result.transmission.map(s=>[s.gain,s.changed,s.peak]));
   assert(!log.errors.length&&!result.gl);
   assert(result.sets.every(s=>s.mean>500&&Number.isFinite(s.cv)&&s.reversals<.008&&s.abrupt<.002));
   assert(result.transmission.every(s=>s.gain>0?s.changed>16:s.changed<8));
   await p.close();
 }
 log.pass=true;
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));await b.close()}
