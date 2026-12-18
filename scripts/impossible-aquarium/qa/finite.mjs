// Inspect floating-point radiance before the lens, after refraction and
// in the bloom pass. One invalid colour here can contaminate many final pixels.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/finite');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={views:{},errors:[],issues:0,pixels:0};
try{
 const p=await b.newPage({viewport:o.viewport||{width:1408,height:792},isMobile:!!o.touch,hasTouch:!!o.touch});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1400))});
 const target=new URL(url);
 target.searchParams.set('still','');target.searchParams.set('clean','');
 await p.goto(target.href,{timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 log.meta=await p.evaluate(()=>{
   const w=reef.engine,r=w.renderer;
   const before=r.setRenderTarget.bind(r);
   const calls=window.targets=[];
   r.setRenderTarget=(...args)=>{
     const t=args[0];
     if(t&&t.texture?.type===1016&&!t.isWebGLCubeRenderTarget&&!calls.includes(t))calls.push(t);
     return before(...args);
   };
   return {gpu:w.gpu,version:reef.version,end:reef.end,hdr:w.hdr};
 });
 const times=o.times||(log.meta.end>600?
   [83,19.5,154,252,363,496,651,852,991,1119,1276,1413.5,1498,1677,1772]:
   [83,46,19.5,1,58,154,190.11,252,307,347.6,384,417,466,512,571]);
 for(const t of times){
   for(const mode of o.modes||['normal']){
     const label=t+'-'+mode;
     const res=await p.evaluate(({t,mode,o})=>{
       const w=reef.engine,r=w.renderer;
       reef.seek(t);
       const skip=[];
       if(mode!=='normal'){
         const types=mode.split('+');
         const groups=['air','mist','fauna','land','ocean'].filter(k=>types.includes(k));
         for(const k of groups)w[k].traverse(obj=>{if(obj.material&&obj.visible){obj.visible=false;skip.push(obj)}});
         w.scene.traverse(obj=>{
           if(!obj.material||!obj.visible)return;
           if(!types.some(k=>k.startsWith('.')&&(obj.name.includes(k.slice(1))))&&!types.includes('#'+obj.material.id))return;
           obj.visible=false;skip.push(obj);
         });
       }
       window.targets.length=0;
       w.render();
       const info={count:0,pixels:0,readback:[]};
       const check=(a,i)=>a[i]>=0x7c00&&(a[i]&0x7c00)===0x7c00;
       for(let j=0;j<window.targets.length;j++){
         const target=window.targets[j],{width,height}=target;
         const type=target.texture===w.U.frame.value?'wet':target.texture===w.U.illum.value?'bloom':target.texture===w.U.entryMap.value?'entry':'pass'+j;
         if(o.quick&&!['wet','bloom'].includes(type))continue;
         const a=new Uint16Array(width*height*4);
         r.readRenderTargetPixels(target,0,0,width,height,a);
         const row={type,width,height,bad:0,locations:[],near:[]};
         info.pixels+=width*height;
         for(let i=0;i<a.length;i+=4){
           if(check(a,i)||check(a,i+1)||check(a,i+2)||check(a,i+3)){
             row.bad++;info.count++;
             if(row.locations.length<4)row.locations.push([(i>>2)%width,height-1-Math.floor((i>>2)/width),...a.slice(i,i+4)]);
           }
         }
         if(width===1408&&height===792&&t===83){
           for(const [x,y] of [[1018,415],[1012,704],[1320,779]]){
             const index=(x+(height-1-y)*width)*4;
             row.near.push(Array.from(a.slice(index,index+4)));
           }
         }
         info.readback.push(row);
       }
       // Give any hysteresis in the distance bands time to settle. The
       // clock, light, camera, simulation and exposure then stay fixed.
       // Compare final RGB and the full floating-point surface independently.
       if(o.repeat){
         const target=w.U.frame.value.renderTarget,gl=r.getContext();
         const {width,height}=target,n=width*height;
         const read=()=>{
            w.render();
            const rgb=new Uint8Array(n*4),wet=new Uint16Array(n*4);
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
            r.readRenderTargetPixels(target,0,0,width,height,wet);
            if(gl.getError())throw Error('Readback failed');
            return {rgb,wet};
         };
         const changes=(prev,a)=>{
            let pixels=0;
            for(let k=0;k<a.length;k+=4){
              if(a[k]!==prev[k]||a[k+1]!==prev[k+1]||a[k+2]!==prev[k+2]||a[k+3]!==prev[k+3])pixels++;
            }
            return pixels;
         };
         w.render();w.render();
         const first=read();
         const test=info.repeat={width,height,count:o.repeat,wet:[],screen:[]};
         for(let j=0;j<o.repeat;j++){
           const frame=read();
           test.wet.push(changes(first.wet,frame.wet));
           test.screen.push(changes(first.rgb,frame.rgb));
         }
       }
       if(o.materials){
         const ids=new Map();
         w.scene.traverse(obj=>{
           if(!obj.material||!obj.visible||ids.has(obj.material.id))return;
           ids.set(obj.material.id,[obj.material.id,obj.name||obj.parent?.name||'unnamed',obj.geometry?.attributes.position?.count]);
         });
         info.materials=Array.from(ids.values());
       }
       if(o.show)info.screen=r.domElement.toDataURL('image/jpeg',.974);
       for(const obj of skip)obj.visible=true;
       return info;
     },{t,mode,o});
     if(res.repeat){
        log.unstable=(log.unstable||0)+Math.max(...res.repeat.screen,...res.repeat.wet);
     }
     if(res.screen){fs.writeFileSync(dir+'/'+label+'.jpg',Buffer.from(res.screen.split(',')[1],'base64'));delete res.screen}
     log.views[label]=res;log.issues+=res.count;log.pixels+=res.pixels;
     if(res.count&&o.verbose)console.log(label,res.readback.filter(a=>a.bad).map(e=>[e.type,e.bad,e.locations[0].slice(0,2)]));
   }
   if(Object.keys(log.views).length%20===0)fs.writeFileSync(dir+'/results.json',JSON.stringify(log));
 }
 console.log({frames:Object.keys(log.views).length,pixels:log.pixels,issues:log.issues,errors:log.errors.length,unstable:log.unstable});
 if(log.issues||log.unstable||!log.pixels||log.errors.length||!log.meta.hdr)process.exitCode=1;
}finally{
 fs.writeFileSync(dir+'/results.json',JSON.stringify(log));await b.close();
}
