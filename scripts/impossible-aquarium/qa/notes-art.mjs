// Generate the contact prints used in Field notes from the actual WebGL scene.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
try{
 const p=await b.newPage({viewport:{width:810,height:540}});
 await p.goto(pathToFileURL(resolve('build/index.html')).href+'?still&clean&cut=short');
 await p.waitForSelector('[data-ready=yes]',{timeout:35000});
 for(const name of (process.argv.length>2?process.argv.slice(2):['octopus','manta','spawn','lanterns','crown','carrier','vault','guide','surface','drop','silver','copperband','probe','goby','tang','cleaner','black','yellow','graze','glass','polyps','wall','torch','anemone','fan','lace','pair','spirals','shelves','offering','mantle','clam','urchin','comb'])){
   const print=await p.evaluate(name=>{
     const {engine:w,app}=reef;
     app.visit(name);reef.freeze();
     if(app.study){
       const t=app.note;
       reef.seek(t);app.visit(name);reef.freeze();
       if(name==='graze'||name==='probe'){
         const e=app.e+(name==='probe'?1.139:1.01);
         w.U.time.value=e;w.life.update(t,e,0,true,false);
       }
       if(name==='offering'){
         const e=app.e=188.47;
         w.U.time.value=e;w.life.update(t,e,0,true,false);
         app.pose=app.study.view(1.5,e,1/60,false);
       }
       if(name==='drop'){app.e=17.429;w.U.time.value=app.e;w.refreshSurface()}
     }
     const {den,ray,spawn}=w.encounters;
     if(name==='octopus')den.setWatch(161.9);
     if(name==='manta'){ray.pose(19.4);app.pose=ray.view(19.4,1.5)}
     if(name==='spawn')spawn.set(22.65);
     if(name==='crown')w.visitors.shy.update(158,172.29,14.29,false);
     if(name==='lanterns'){w.U.time.value=191.8;w.life.update(174.94,191.8,0,true,false)}
     if(name==='guide'){
       reef.seek(600);app.visit('guide');reef.freeze();
       const {p,q}=w.life.young;
       w.U.reveal.value=.96;
       app.guide.prep(600,605.6,0,true);w.life.update(600,605.6,0,true,true);
       app.pose={pos:p.clone().set(.065,-.01,.224).applyQuaternion(q).add(p),aim:p.clone(),fov:37,iris:.119};
     }
     const c=document.createElement('canvas');c.width=180;c.height=120;
     const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
     w.U.dissolve.value=0;w.view(app.pose);w.render();
     ctx.drawImage(document.getElementById('sea'),0,0,c.width,c.height);
     return c.toDataURL('image/webp',.89).split(',')[1];
   },name);
   const bytes=Buffer.from(print,'base64');
   if(bytes.length<650)throw new Error('Check '+name+' preview');
   fs.writeFileSync('src/data/note-'+name+'.webp',bytes);console.log(name,bytes.length);
 }
}finally{await b.close()}
