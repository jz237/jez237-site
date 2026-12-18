// Render the same buses into an OfflineAudioContext and measure the result.
// No sound device or external files are required. This is not a listening test.
import {build} from 'esbuild';
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const opts=JSON.parse(process.argv[2]||'{}');
const duration=opts.short?600:1800;
const when=t=>duration===600?t:t>=460?t+1200:t>=300?t+780:t;
const dir=path.resolve(opts.dir||'qa/audio');
fs.mkdirSync(dir,{recursive:true});
function header(rate,length){
 const head=Buffer.alloc(44);
 head.write('RIFF');head.writeUInt32LE(36+length,4);head.write('WAVEfmt ',8);
 head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(2,22);
 head.writeUInt32LE(rate,24);head.writeUInt32LE(rate*4,28);head.writeUInt16LE(4,32);head.writeUInt16LE(16,34);
 head.write('data',36);head.writeUInt32LE(length,40);
 return head;
}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--mute-audio']});
try{
 const page=await b.newPage();
 await page.goto('about:blank');
 const bundle=await build({stdin:{contents:"import {acousticSpace} from './src/sound.js'; import {end,storyTime} from './src/programme.js'; window.buses=acousticSpace; window.lengthSeconds=end; window.animationTime=storyTime;",resolveDir:process.cwd()},define:{'globalThis.location':JSON.stringify({search:opts.short?'?cut=short':''})},write:false,bundle:true,minify:true,format:'iife'});
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 if(opts.path){
   const rows=JSON.parse(fs.readFileSync(opts.path,'utf8'));
   if(rows.at(-1)[0]!==duration)throw Error('The camera path must cover '+duration+' seconds.');
   const coordinates=rows.map(row=>[...row[1],...row[2],row[14]??Math.hypot(...row[1])]);
   await page.evaluate(poses=>window.track=poses,coordinates);
 }
 const test=async(task)=>{
   let data=await page.evaluate(async({name,length,rate=48000,ambience=.79,score=.73,mode='play',start=0,change=false})=>{
     const C=new OfflineAudioContext(2,Math.floor(length*rate),rate);
     const out=buses(C);
     let levels={muted:false,ambience,score};
     const dist=t=>t<=94?19:t<104?6.172-(t-94)*.0305-.04*Math.max(0,t-99)**2:t<=548?3:t<552?4.81+(t-548)*.328:16;
     // Schedule short windows, as in playback. Keep an overlap for note attacks.
     let finished;
     for(let s=0;s<length;s+=4){
       const next=Math.min(length,s+4);
       for(let i=s*18;i<next*18;i++){
       const at=i/18;
       let t=start+at,free=mode==='free';
       if(change){
         if(at>4)t=222+at;
         if(at>8)t=317+at;
         if(at>13){t=329;free=true}
         if(at>20){t=492+at;free=false}
         if(at>26){t=85+at;free=false}
         levels.muted=(at>23&&at<25);
       }
       let pose=null,d=dist(window.animationTime(t));
       if(window.track){
         const m=(window.track.length-1)*Math.min(t,window.lengthSeconds)/window.lengthSeconds,k=Math.floor(m);
         const q=window.track[k],r=window.track[Math.min(window.track.length-1,k+1)];
         const [x,y,z,dx,dy,dz,boundary]=q.map((v,i)=>v+(m-k)*(r[i]-v));
         pose={pos:{x,y,z},aim:{x:x+dx,y:y+dy,z:z+dz}};d=boundary;
       }
       out.tick(t,d,levels,free,at,i===0,pose);
       if(change&&i>299&&i<347&&i%3===0)out.gesture(.76,.35,at);
     }
           const split=next<length?C.suspend(next-.046):null;
       if(s===0)finished=C.startRendering();
       else await C.resume();
       if(split)await split;
     }
     const buf=await finished;
     const l=buf.getChannelData(0),r=buf.getChannelData(1);
     window.take={l,r,rate};
     const db=x=>+(20*Math.log10(Math.max(.00000001,x))).toFixed(3);
     let seconds=[],ss=0,maximum=0,step=0,dc=0,clipped=0,bad=0,stereo=0,lr=0,ls=0,rs=0,above=0;
     for(let i=0;i<length;i++){
       let rms=0,peak=0,jump=0;
       for(let j=i*rate;j<(i+1)*rate;j++){
        let a=l[j],b=r[j],mean=(a*a+b*b)/2;
        let amp=Math.max(Math.abs(a),Math.abs(b));
        if(!Number.isFinite(amp))bad++;
        if(amp>=1)clipped++;
        if(amp>.5)above++;
        peak=Math.max(amp,peak);
        jump=Math.max(jump,Math.abs(a-(l[j-1]||0)),Math.abs(b-(r[j-1]||0)));
        rms+=mean;ss+=mean;
        stereo+=(a-b)**2;lr+=a*b;ls+=a*a;rs+=b*b;
        dc+=(a+b)*.5;
       }
       step=Math.max(jump,step);maximum=Math.max(peak,maximum);
       seconds.push({time:start+i,rms:db(Math.sqrt(rms/rate)),peak:db(peak),jump:db(jump)});
     }
     return {name,length,rate,mode,peak:db(maximum),rms:db(Math.sqrt(ss/l.length)),jump:db(step),dc:dc/l.length,clipped,bad,above,
      stereoDifference:db(Math.sqrt(stereo/l.length)),correlation:+(lr/(Math.sqrt(ls*rs)||1)).toFixed(3),seconds};
   },task);
   fs.writeFileSync(path.join(dir,task.name+'.json'),JSON.stringify(data,null,2));
   const {seconds,...rest}=data;
   const peak=seconds.reduce((a,b)=>a.peak>b.peak?a:b);
   console.log(rest,'peak second',peak.time);
   if(task.name==='score')console.log('Silence',[521,524,528,536,539,544].map(when).map(s=>seconds[s]?.rms));
   if(task.name==='mix')console.log('Transitions',[0,1,3,62,98,99,100,101,117,305,348,397,440,522,530,540,549,551,552,584,599].map(when).map(s=>[s,seconds[s]?.rms]));
   if(data.clipped||data.bad||data.peak>=-.25||data.rms< -55)process.exitCode=1;
   if((opts.samples||opts.exportMix)&&task.name==='mix'){
     const file=path.join(dir,'mix.wav');
     if(opts.exportMix)fs.writeFileSync(file,header(data.rate,data.rate*4*data.length));
     const chunks=opts.exportMix?Array.from({length:Math.ceil(data.length/12)},(_,j)=>12*j):[];
     for(const start of new Set([...chunks,...(opts.samples||[])])){
       const wav=await page.evaluate(start=>{
         const {l,r,rate}=window.take;
         const n=Math.min(l.length-start*rate,12*rate);
         const samples=new Int16Array(n*2);
         for(let i=0;i<n;i++){
           let j=i+start*rate;
           samples[i*2]=Math.round(l[j]*31500);samples[i*2+1]=Math.round(r[j]*31500);
         }
         let chunk=new Uint8Array(samples.buffer),s='';
         for(let i=0;i<chunk.length;i+=16384)s+=String.fromCharCode(...chunk.subarray(i,i+16384));
         return btoa(s);
       },start);
       let pcm=Buffer.from(wav,'base64');
       if(chunks.includes(start))fs.appendFileSync(file,pcm);
       if(opts.samples?.includes(start))fs.writeFileSync(path.join(dir,'cue-'+start+'.wav'),Buffer.concat([header(data.rate,pcm.length),pcm]));
     }
   }
   await page.evaluate(()=>{window.take=null});
 };
 for(let task of opts.cases||[{name:'mix',length:duration},{name:'score',length:duration,ambience:0},{name:'inside',length:40,score:0,start:135},
  {name:'outside',length:40,score:0},{name:'switch',length:34,change:true},{name:'roam',length:91,mode:'free',start:211}])await test(task);
}finally{await b.close()}
