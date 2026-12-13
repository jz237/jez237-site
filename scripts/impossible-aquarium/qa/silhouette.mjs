// Use the displaced surface itself as the mask. Compare subpixel
// coverage to a finer raster of the same instant, then sweep the sensor
// across it in eighths of a pixel. Only the lens changes during a sweep.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}'),dir=o.dir||'qa/silhouette';
fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),shots:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,1));
try{
 const viewport=o.viewport||{width:1056,height:660};
 const p=await b.newPage({viewport,hasTouch:!!o.touch,isMobile:!!o.touch});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error'||/INVALID_|feedback loop/i.test(c.text()))log.errors.push(c.text().slice(0,450))});
 await p.goto(url+'?still&clean',{timeout:56000});
 await p.waitForSelector('[data-ready=yes]',{timeout:43000});
 log.host=await p.evaluate(()=>{
   const w=reef.engine,r=w.renderer;
   const target=r.setRenderTarget.bind(r);
   r.setRenderTarget=(...args)=>{
     if(args[0]&&args[0].texture===w.U.entryMap.value)window.entrance=args[0];
     return target(...args);
   };
   return {version:reef.version,gpu:w.gpu,hdr:w.hdr,low:w.U.low.value};
 });
 const defaults=o.drop?[16.14,16.42,16.61,17.094,17.879,18.96,19.491]:[15.731,17.561,18.87,25.46,34.56,47.95,578];
 for(const t of o.times||defaults){
   const row=await p.evaluate(({viewport,t,o})=>{
     const w=reef.engine,r=w.renderer,gl=r.getContext(),cam=w.camera;
     const W=viewport.width,H=viewport.height;
     const S=o.scale||3;
     const f16=x=>{
       const v=x&1023,e=(x>>10)&31;
       return (x&32768?-1:1)*(e===0?v/16777216:(v+1024)*2**(e-25));
     };
     const render=scale=>{
       w.size(W,H,scale);w.view(reef.app.pose);w.render();
       const width=W*scale,height=H*scale;
       const frame=new Uint8Array(width*height*4);
       const shape=new Uint16Array(frame.length);
       const mask=new Float32Array(width*height);
       gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,frame);
       r.readRenderTargetPixels(entrance,0,0,width,height,shape);
       const samples=entrance.samples;
       let empty;
       if(o.drop){
         empty=new Uint8Array(frame.length);
         w.spray.visible=false;
         w.render();gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,empty);
         w.spray.visible=true;
       }
       const hist=[0,0,0,0,0];
       for(let i=0;i<mask.length;i++){
         let n=0;
         if(empty){
           // Isolate pixels whose light changes with the spray.
           const k=4*i;
           const delta=Math.max(Math.abs(empty[k]-frame[k]),Math.abs(empty[k+1]-frame[k+1]),Math.abs(empty[k+2]-frame[k+2]));
           n=delta>9?4:0;
         }else if(shape[4*i+3]!==0){
           n=samples?Math.min(4,Math.max(1,Math.round(4*Math.hypot(f16(shape[4*i]),f16(shape[4*i+1]),f16(shape[4*i+2]))))):4;
         }
         mask[i]=n*.25;hist[n]++;
       }
       return {frame,mask,hist,samples};
     };
     reef.seek(t);
     if(o.drop){
       const axis=cam.position.clone().set(.94,.273,.167).normalize();
       const a=axis.clone().set(0,1,0).cross(axis).normalize();
       const b=axis.clone().cross(a).normalize();
       const at=(x,y,z)=>axis.clone().multiplyScalar(6+x).addScaledVector(a,y).addScaledVector(b,z);
       reef.app.pose={pos:at(.74,-(o.range||1.89),.094),aim:at(.421,0,0),iris:0,fov:38};
     }
     const high=render(S);
     const live=render(1);
     const points=[],metal=[],other=[];
     const summary=()=>{
       return {count:0,power:0,bias:0,opacity:0,alpha2:0,reversal:0,flips:0,jump:0};
     };
     const edge=summary(),brass=summary(),distant=summary();
     for(let y=7;y<H-7;y++)for(let x=7;x<W-7;x++){
       const i=y*W+x;
       let coverage=0,L=0,R=0,G=0,B=0;
       for(let j=0;j<S;j++)for(let k=0;k<S;k++){
         const n=(y*S+j)*W*S+x*S+k;
         coverage+=high.mask[n];
         R+=high.frame[4*n];G+=high.frame[4*n+1];B+=high.frame[4*n+2];
       }
       R/=S*S;G/=S*S;B/=S*S;
       coverage/=S*S;
       L=.2126*R+.7152*G+.0722*B;
       const actual=live.frame[4*i]*.2126+live.frame[4*i+1]*.7152+live.frame[4*i+2]*.0722;
       let m=null;
       if(coverage!==0&&coverage!==1){
         m=edge;points.push(i);
       }else if(coverage===0&&R>G*1.11+6&&G>B*1.07+4&&y<H*.76){
         m=brass;metal.push(i);
       }else if(coverage===0&&i%111===0){
         m=distant;other.push(i);
       }
       if(m){
         m.count++;m.power+=Math.abs(actual-L);m.bias+=actual-L;
         m.opacity+=Math.abs(live.mask[i]-coverage);
         m.alpha2+=(live.mask[i]-coverage)**2;
       }
     }
     const lists=[[points,edge],[metal,brass],[other,distant]];
     const f=live.frame,hist=[0,0,0].map(()=>new Uint8Array(W*H));
     const proj=cam.projectionMatrix.elements;
     const sx=proj[8],sy=proj[9];
     const frames=o.frames||33;
     for(let j=0;j<frames;j++){
       const s=(j-(frames-1)*.5)*.25;
       proj[8]=sx+.606*s/W;proj[9]=sy+.7955*s/H;
       cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
       w.render();
       gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,f);
       const a=hist[j%3],b=hist[(j+2)%3],c=hist[(j+1)%3];
       for(const [list,m] of lists)for(const i of list){
         a[i]=Math.round(f[i*4]*.2126+f[i*4+1]*.7152+f[i*4+2]*.0722);
         if(j<2)continue;
         const v=a[i]-b[i],u=b[i]-c[i];
         if(v*u<0){
           m.reversal+=Math.min(Math.abs(u),Math.abs(v));
           if(Math.min(Math.abs(u),Math.abs(v))>20)m.flips++;
         }
         if(Math.abs(v)>32)m.jump++;
       }
     }
     for(const [list,m] of lists)for(const key in m){
       if(key==='count'||!m.count)continue;
       m[key]/=m.count*(['jump','flips','reversal'].includes(key)?frames-2:1);
     }
     return {t,W,H,S,frames,samples:live.samples,hist:live.hist,large:high.hist,edge,brass,distant,err:gl.getError()};
   },{viewport,t,o});
   log.shots.push(row);save();
   if(o.touch||log.host.low||!log.host.hdr||row.W*row.H>2420000)assert.equal(row.samples,0);
   if(o.samples!==undefined)assert.equal(row.samples,o.samples);
   const fixed=v=>+v.toFixed(4);
   const numbers=m=>[m.count,...['opacity','power','bias','reversal','jump'].map(k=>fixed(m[k]))];
   console.log(row.t,row.samples,numbers(row.edge),numbers(row.brass),row.err);
   assert(row.err===0&&!log.errors.length&&row.edge.count>40);
 }
 log.pass=true;
}finally{save();await b.close()}
