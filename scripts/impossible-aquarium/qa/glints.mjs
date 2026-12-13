// Measure one-frame brightness reversals on a slow pull back across
// the flank. Freeze lighting, simulation and film grain for this check.
// The target is a point on the body in fish-local coordinates. Output
// measures the moving image, without motion compensation.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const opt=JSON.parse(process.argv[2]||'{}'),dir=resolve(opt.dir||'qa/glints');
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),sweeps:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 const p=await b.newPage({viewport:opt.viewport||{width:960,height:600}});
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1200))});
 await p.goto((opt.url||pathToFileURL(resolve(opt.file||'build/index.html')).href)+'?still&clean');
 await p.waitForSelector('[data-ready=yes]',{timeout:45000});
 log.version=await p.evaluate(()=>reef.version);
 const shots=opt.shots||[
  ['silverside',0,57.18,[.045,.022,.058],2.63],
  ['copperband',1,114.63,[-.04,.072,.065],3.57],
  ['regal',2,156.08,[.007,.076,.071],3.24],
  ['yellow',4,125.15,[.017,.064,.061],3.24]
 ];
 for(const row of shots)for(const step of opt.steps||[1,.25]){
   const result=await p.evaluate(({row,step,count})=>{
     const [name,index,t,aim,end]=row;
     reef.seek(t);
     const w=reef.engine,f=w.life.actors[index],gl=w.renderer.getContext();
     const point=xyz=>f.p.clone().fromArray(xyz).multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
     const target=point(aim);
     w.camera.up.set(0,1,0).applyQuaternion(f.q);
     const W=78,H=28,bytes=new Uint8Array(W*H*4);
     const history=[0,0,0].map(()=>new Uint8Array(W*H));
     const stats=[],hist=new Uint32Array(256);
     const total=Math.ceil(count/step);
     for(let i=0;i<=total;i++){
       const u=i/total;
       const range=.312*Math.pow(end/.312,u);
       const angle=.24*Math.sin(3.84*u-.37);
       const pos=point([aim[0]+range*Math.sin(angle),aim[1]+range*(.108-.16*u),aim[2]+range*Math.cos(angle)]);
       const pose={pos,aim:target,fov:34,iris:0,focus:target.distanceTo(pos)};
       w.view(pose);w.render();
       gl.readPixels((gl.drawingBufferWidth-W)>>1,(gl.drawingBufferHeight-H)>>1,W,H,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
       const a=history[i%3],b=history[(i+2)%3],c=history[(i+1)%3];
       let luma=0,spikes=0,high=0,energy=0;
       for(let k=0;k<a.length;k++){
         const n=4*k;
         a[k]=Math.round(.2126*bytes[n]+.7152*bytes[n+1]+.0722*bytes[n+2]);
         luma+=a[k];
         if(i<2)continue;
         const d1=a[k]-b[k],d2=b[k]-c[k];
         const flip=d1*d2<0?Math.min(Math.abs(d1),Math.abs(d2)):0;
         if(flip>20)spikes++;
         hist[flip]++;
         high=Math.max(high,flip);
         energy+=Math.abs(d1);
       }
       if(i>=2)stats.push({i,luma:luma/a.length,change:energy/a.length,spikes,high});
     }
     const sorted=stats.map(x=>x.change).sort((a,b)=>a-b),len=sorted.length;
     const ns=stats.length*W*H;
     let cumulative=0,p99=0;
     for(let j=0;j<256;j++){cumulative+=hist[j];if(cumulative>=ns*.99){p99=j;break}}
     const worst=stats.reduce((a,b)=>a.spikes>b.spikes?a:b);
     return {name,step,frames:total+1,p99,meanChange:sorted.reduce((a,b)=>a+b,0)/len,
       p99Change:sorted[Math.floor(len*.99)],peakChange:sorted[len-1],
       spikeRate:stats.reduce((n,x)=>n+x.spikes,0)/ns,worstFrame:worst.i,worstRate:worst.spikes/(W*H),stats};
   },{row,step,count:opt.frames||164});
   log.sweeps.push(result);save();
   const {name,frames,p99,spikeRate,worstRate,peakChange}=result;
   console.log(name,step+'x',frames,'p99',p99,'spikes',spikeRate.toFixed(6),'worst fraction',worstRate.toFixed(4),'peak mean',peakChange.toFixed(3));
   if(log.errors.length)throw new Error(log.errors[0]);
 }
 log.pass=log.sweeps.every(s=>s.p99<=8&&s.worstRate<.065);
 if(!log.pass)process.exitCode=1;
}finally{save();await b.close()}
