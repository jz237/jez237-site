// Lock the composition and world time across a range of light angles.
// Save named frames, GPU timings for synchronous readback, and a small
// luminance histogram. For on-screen pacing use the live journey test.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dest=resolve(o.dir||'qa/lightbox');fs.mkdirSync(dest,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={views:{},browser:b.version(),errors:[]};
const sites=o.sites||{"chasm":[[-0.376,-2.38,3.72],[-2.16,-1.32,0.231],47,157.2,0],"bommies":[[0,0.49,5.34],[-0.22,-1.05,0.07],62,157.2,0],"behind":[[0.2,0.47,-5.27],[-0.32,-1.05,-0.1],62,157.2,0],"surface":[[0.3,-1.676,2.59],[-2.4,2.81,-1.65],64,156.3,0],"spires":[[-2.07,-2.58,1.42],[-2.14,-1.47,-1.73],69,156.3,0],"west":[[-4.02,0.833,2.52],[0.12,-0.54,-1.67],64,156.3,0],"gully":[[-0.02,-3.44,0.375],[-0.81,0.06,-5.42],62,156.3,0],"sand":[[0.37,-1.94,0.47],[0.02,-3.98,-1.46],66,156.3,0],"rose":[[0.12,0.23,-3.87],[-1.48,-0.36,-0.87],57,156.3,0],"crossing":[[2.99,-0.731,2.221],[-0.2,-1.14,-0.297],61,156.3,0],"arch":[[-2.121,-2.791,0.29],[-2.74,1.41,-4.279],62,156.3,0],"atop":[[0.213,3.627,1.619],[0.53,-1.783,-0.334],74,156.3,0.13]};
const clocks=o.clocks||{dawn:365,noon:719,sunset:1069,moon:1287};
let shots=o.shots;
if(!shots){
  shots={};
  for(const [name,time] of Object.entries(clocks))for(const [view,where] of Object.entries({
     gallery:27.91,ledge:57.32,butterfly:113.5,cleaner:187.91,
     spires:sites.spires,bommies:sites.bommies,channel:sites.gully,sand:sites.sand,
     surface:sites.surface,west:sites.west
  })){
     shots[name+'-'+view]=[where,time];
  }
  for(const t of [3.39,5.11,7.33,9.61,11.79,13.81,16.72,19.42,23.53]){
    shots['manta-'+t]=['manta',645,t];
  }
  for(const t of [19.11,54.2,87.62,113.83])shots['spawn-'+t]=['spawn',1230,t];
}
try{
 const p=await b.newPage({viewport:o.viewport||{width:1152,height:720},
    hasTouch:!!o.mobile,isMobile:!!o.mobile,deviceScaleFactor:1});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1500))});
 await p.goto(url+'?still&clean');
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 await p.addStyleTag({content:'*{transition:none!important}#loading{display:none!important}'});
 const env=await p.evaluate(()=>({version:reef.version,renderer:reef.gpu,handheld:reef.engine.mobile}));
 Object.assign(log,env);
 for(const [name,row] of Object.entries(shots)){
   if(o.only&&!o.only.includes(name))continue;
   log.views[name]=await p.evaluate(({row,o})=>{
      const [at,minutes,t]=row,{app,engine:w}=reef,{ray,spawn}=w.encounters;
      app.sky.use(minutes===undefined?'film':'set',minutes,true);
      if(Array.isArray(at))reef.inspect(...at);
      else if(typeof at==='number')reef.seek(at);
      else{
        reef.seek(156);app.visit(at);reef.freeze();document.body.classList.add('clean');
        w.U.dissolve.value=0;
        app.sky.use('set',minutes,true);
        w.U.day.value=app.sky.sample(1,0,true);
        if(at==='manta'){
           ray.pose(t);app.pose=ray.view(t,innerWidth/innerHeight,!!o.fixed);
           app.e=w.U.time.value=156+t-3.39;
           w.life.update(156,app.e,0,true,false);
        }
        if(at==='spawn'){spawn.set(t);w.U.time.value=app.e=156+t}
        w.view(app.pose);
      }
      if(o.lightOnly)w.U.shOn.value=0;
      if(o.mono)w.U.uMono.value=1;
      if(o.low)w.U.low.value=1;
      const gl=w.renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
      const buf=new Uint8Array(width*height*4),before=performance.now();
      w.render();
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,buf);
      const elapsed=performance.now()-before;
      const hist=new Array(16).fill(0);
      let sum=0,clipped=0,black=0;
      for(let i=0;i<buf.length;i+=4){
        const l=.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2];
        hist[l>>4]++;sum+=l;if(l>249)clipped++;if(l<6)black++;
      }
      const n=width*height;
      return {pose:reef.pose(),minutes,dir:w.U.sun.value.toArray(),day:w.U.day.value,
        mean:sum/n,black:black/n,clipped:clipped/n,hist,elapsed,scale:w.scale};
   },{row,o:{...o,shots:null,sites:null}});
   if(log.errors.length)throw Error(log.errors[0]);
   if(o.save!==false)await p.screenshot({path:dest+'/'+name+'.jpg',quality:96});
 }
 console.log(log.version,Object.keys(log.views).length,'views',log.errors.length,'errors');
 log.pass=!log.errors.length;
}finally{fs.writeFileSync(dest+'/results.json',JSON.stringify(log,null,2));await b.close()}
